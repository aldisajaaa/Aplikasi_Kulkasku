import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import app from '../src/index'

const ctx: any = {}
ctx.globalThis = ctx
runInNewContext(readFileSync(new URL('../public/cuaca.js', import.meta.url), 'utf8'), ctx)
const C = ctx.KulkasCuaca

describe('cuaca', () => {
  it('menerjemahkan kode cuaca WMO', () => {
    expect(C.describe(0, 1)).toMatchObject({ teks: 'Cerah', ikon: 'cuaca-cerah' })
    expect(C.describe(0, 0).ikon).toBe('cuaca-malam')
    expect(C.describe(63, 1)).toMatchObject({ teks: 'Hujan sedang', ikon: 'cuaca-hujan' })
    expect(C.describe(95, 1).ikon).toBe('cuaca-badai')
    expect(C.describe(1234, 1).teks).toBe('Cuaca tidak diketahui')
  })
  it('memberi saran masakan sesuai cuaca', () => {
    expect(C.tip('hujan', 25, true)).toMatch(/berkuah/)
    expect(C.tip('cerah', 33, true)).toMatch(/segar/)
    expect(C.tip('cerah', 26, false)).toMatch(/malam/)
  })
  it('memformat tanggal dalam bahasa Indonesia', () => {
    expect(C.formatDate(new Date(2026, 11, 11))).toBe('Jumat, 11 Desember 2026')
  })
  it('menyusun URL cuaca', () => {
    expect(C.forecastUrl(-5.1477, 119.4327)).toBe('/api/cuaca?lat=-5.15&lon=119.43')
  })
})

describe('GET /api/lokasi', () => {
  it('mengembalikan lokasi dari data Cloudflare', async () => {
    const req = new Request('http://x/api/lokasi')
    Object.defineProperty(req, 'cf', { value: { city: 'Makassar', latitude: '-5.14', longitude: '119.42', country: 'ID', timezone: 'Asia/Makassar' } })
    const res = await app.fetch(req, {})
    expect(await res.json()).toMatchObject({ kota: 'Makassar', lat: -5.14, lon: 119.42, negara: 'ID' })
  })
  it('mengembalikan null bila data tidak ada', async () => {
    const res = await app.request('/api/lokasi', {}, {})
    expect(await res.json()).toMatchObject({ kota: null, lat: null })
  })
})

describe('GET /api/cuaca', () => {
  it('menolak koordinat tidak valid', async () => {
    const res = await app.request('/api/cuaca?lat=abc&lon=1', {}, {})
    expect(res.status).toBe(400)
  })
  it('meneruskan data Open-Meteo', async () => {
    const orig = globalThis.fetch
    let called = ''
    globalThis.fetch = (async (u: string) => {
      called = String(u)
      return new Response(JSON.stringify({ current: { temperature_2m: 29.4, weather_code: 3, is_day: 1 }, daily: { temperature_2m_max: [31], temperature_2m_min: [24] }, extra: 1 }))
    }) as any
    try {
      const res = await app.request('/api/cuaca?lat=-5.1477&lon=119.4327', {}, {})
      const data: any = await res.json()
      expect(called).toContain('https://api.open-meteo.com/v1/forecast?latitude=-5.15&longitude=119.43')
      expect(data.current.weather_code).toBe(3)
      expect(data.extra).toBeUndefined()
    } finally {
      globalThis.fetch = orig
    }
  })
})
