import { Hono } from 'hono'
import { parseList } from './ingredients'
import { buildShoppingList, knownIngredients, matchRecipes } from './match'
import { suggestWithAi } from './ai'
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

app.get('/api/health', (c) => c.json({ ok: true }))

export default app
