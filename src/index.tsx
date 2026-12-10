import { Hono } from 'hono'
import { parseList } from './ingredients'
import { buildShoppingList, knownIngredients, matchRecipes } from './match'
import { suggestWithAi } from './ai'
import { resolveFotos } from './foto'
import { Page } from './page'

type Env = { AI?: { run: (model: string, input: unknown) => Promise<unknown> }; AI_MODEL?: string }

const DEFAULT_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
const MAX_ITEMS = 60

const app = new Hono<{ Bindings: Env }>()

app.get('/', (c) => c.html('<!doctype html>' + (<Page known={knownIngredients()} aiEnabled={Boolean(c.env?.AI)} />).toString()))

async function readBahan(c: any): Promise<string[] | null> {
  const body: any = await c.req.json().catch(() => null)
  if (!body || (typeof body.bahan !== 'string' && !Array.isArray(body.bahan))) return null
  const raw = Array.isArray(body.bahan) ? body.bahan.filter((x: unknown) => typeof x === 'string') : body.bahan
  return parseList(raw).slice(0, MAX_ITEMS)
}

app.post('/api/rekomendasi', async (c) => {
  const bahan = await readBahan(c)
  if (!bahan) return c.json({ error: 'Field "bahan" wajib diisi.' }, 400)
  const hasil = matchRecipes(bahan).map((m) => ({
    id: m.recipe.id, nama: m.recipe.nama, waktu: m.recipe.waktu, porsi: m.recipe.porsi,
    status: m.status, skor: Math.round(m.skor * 100), punya: m.punya,
    kurang: m.kurang.map((k) => k.nama), bahan: m.recipe.bahan, langkah: m.recipe.langkah,
  }))
  return c.json({ bahan, hasil })
})

app.post('/api/belanja', async (c) => {
  const body: any = await c.req.json().catch(() => null)
  const bahan = Array.isArray(body?.bahan) ? parseList(body.bahan.filter((x: unknown) => typeof x === 'string')) : []
  const resep = Array.isArray(body?.resep) ? body.resep.filter((x: unknown) => typeof x === 'string').slice(0, 20) : []
  return c.json({ belanja: buildShoppingList(bahan, resep) })
})

app.post('/api/ide-ai', async (c) => {
  if (!c.env?.AI) return c.json({ error: 'Fitur AI belum aktif.' }, 503)
  const bahan = await readBahan(c)
  if (!bahan || bahan.length === 0) return c.json({ error: 'Tambahkan bahan dulu.' }, 400)
  try {
    const resep = await suggestWithAi(c.env.AI, c.env.AI_MODEL || DEFAULT_MODEL, bahan)
    if (resep.length === 0) return c.json({ error: 'AI belum memberi jawaban yang bisa dibaca. Coba lagi.' }, 502)
    return c.json({ resep })
  } catch (e) {
    console.error('ide-ai gagal', e)
    return c.json({ error: 'Gagal menghubungi AI. Coba lagi nanti.' }, 502)
  }
})

// Perkiraan lokasi dari alamat IP (disediakan Cloudflare), dipakai bila izin lokasi tidak diberikan.
app.get('/api/lokasi', (c) => {
  const cf = (c.req.raw as any).cf ?? {}
  const num = (v: unknown) => (v === undefined || v === null || v === '' ? null : Number(v))
  c.header('Cache-Control', 'private, no-store')
  return c.json({
    kota: typeof cf.city === 'string' ? cf.city : null,
    wilayah: typeof cf.region === 'string' ? cf.region : null,
    negara: typeof cf.country === 'string' ? cf.country : null,
    lat: num(cf.latitude),
    lon: num(cf.longitude),
    zonaWaktu: typeof cf.timezone === 'string' ? cf.timezone : null,
  })
})

// Cuaca dari Open-Meteo (gratis non-komersial, CC BY 4.0) lewat Worker supaya bisa di-cache.
app.get('/api/cuaca', async (c) => {
  const lat = Number(c.req.query('lat'))
  const lon = Number(c.req.query('lon'))
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return c.json({ error: 'Parameter lat dan lon tidak valid.' }, 400)
  }
  const q = new URLSearchParams({
    latitude: lat.toFixed(2), longitude: lon.toFixed(2),
    current: 'temperature_2m,weather_code,is_day',
    daily: 'temperature_2m_max,temperature_2m_min',
    timezone: 'auto', forecast_days: '1',
  })
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?' + q.toString(), {
      headers: { 'User-Agent': 'Kulkasku (Cloudflare Worker)' },
      cf: { cacheTtl: 900, cacheEverything: true },
    } as RequestInit)
    if (!r.ok) return c.json({ error: 'Layanan cuaca sedang bermasalah.' }, 502)
    const data: any = await r.json()
    c.header('Cache-Control', 'public, max-age=900')
    return c.json({ current: data.current ?? null, daily: data.daily ?? null })
  } catch (e) {
    console.error('cuaca gagal', e)
    return c.json({ error: 'Gagal menghubungi layanan cuaca.' }, 502)
  }
})

// Foto masakan jadi (Wikimedia, lisensi bebas). Hasil di-cache di edge selama 7 hari.
app.get('/api/foto', async (c) => {
  const cache = (globalThis as any).caches?.default as Cache | undefined
  const key = new Request(new URL('/api/foto?v=1', c.req.url).toString())
  if (cache) {
    const hit = await cache.match(key)
    if (hit) return hit
  }
  const foto = await resolveFotos()
  const res = new Response(JSON.stringify({ foto }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=86400' },
  })
  if (cache && Object.keys(foto).length > 0) {
    const toStore = res.clone()
    const stored = new Response(toStore.body, toStore)
    stored.headers.set('Cache-Control', 'public, max-age=604800')
    const put = cache.put(key, stored)
    try { c.executionCtx.waitUntil(put) } catch { await put }
  }
  return res
})

app.get('/api/health', (c) => c.json({ ok: true }))

export default app
