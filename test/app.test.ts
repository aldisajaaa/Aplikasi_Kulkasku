import { describe, expect, it } from 'vitest'
import { normalize, parseList } from '../src/ingredients'
import { buildShoppingList, matchRecipes } from '../src/match'
import { parseAiRecipes, extractText } from '../src/ai'
import { RECIPES } from '../src/recipes'
import app from '../src/index'

describe('normalisasi bahan', () => {
  it('menyatukan alias', () => {
    expect(normalize('Telor')).toBe('telur')
    expect(normalize(' cabe  rawit ')).toBe('cabai rawit')
    expect(normalize('Indomie')).toBe('mi')
    expect(parseList('telur, telor, Tahu\ntempe')).toEqual(['telur', 'tahu', 'tempe'])
  })
})

describe('data resep', () => {
  it('id unik dan tiap resep punya bahan utama dan langkah', () => {
    const ids = RECIPES.map((r) => r.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const r of RECIPES) {
      expect(r.bahan.some((b) => b.utama), r.id).toBe(true)
      expect(r.langkah.length, r.id).toBeGreaterThan(0)
    }
  })
})

describe('pencocokan resep', () => {
  it('resep yang semua bahannya ada berstatus siap dan muncul paling atas', () => {
    const m = matchRecipes(['telur', 'daun bawang', 'bawang merah'])
    expect(m[0].recipe.id).toBe('telur-dadar')
    expect(m[0].status).toBe('siap')
    expect(m[0].kurang).toEqual([])
  })
  it('bumbu dasar tidak dihitung sebagai kekurangan', () => {
    const m = matchRecipes(['telur', 'daun bawang', 'bawang merah'])
    expect(m[0].kurang.map((k) => k.nama)).not.toContain('garam')
  })
  it('resep tanpa bahan utama di kulkas tidak muncul', () => {
    const m = matchRecipes(['bawang merah', 'bawang putih'])
    expect(m).toEqual([])
  })
})

describe('daftar belanja', () => {
  it('menggabungkan bahan kurang dari beberapa resep tanpa duplikat', () => {
    const list = buildShoppingList(['telur'], ['telur-dadar', 'nasi-goreng'])
    const names = list.map((x) => x.nama)
    expect(names).toContain('bawang merah')
    expect(new Set(names).size).toBe(names.length)
    expect(names).not.toContain('telur')
    expect(list.find((x) => x.nama === 'bawang merah')!.untuk.length).toBe(2)
  })
})

describe('parser AI', () => {
  it('membaca JSON di tengah teks', () => {
    const t = 'Berikut: {"resep":[{"nama":"Tumis Tahu","waktu":"15","bahan":["tahu"],"belanja":[],"langkah":["tumis"]}]} selesai'
    expect(parseAiRecipes(t)[0]).toMatchObject({ nama: 'Tumis Tahu', waktu: 15 })
  })
  it('mengembalikan array kosong untuk teks rusak', () => {
    expect(parseAiRecipes('maaf saya tidak bisa')).toEqual([])
  })
  it('menangani bentuk respons berbeda', () => {
    expect(extractText({ response: 'a' })).toBe('a')
    expect(extractText({ choices: [{ message: { content: 'b' } }] })).toBe('b')
    expect(extractText({ response: { resep: [] } })).toBe('{"resep":[]}')
  })
})

describe('API', () => {
  it('GET / menampilkan halaman', async () => {
    const res = await app.request('/', {}, {})
    expect(res.status).toBe(200)
    expect(await res.text()).toContain('Kulkasku')
  })
  it('POST /api/rekomendasi', async () => {
    const res = await app.request('/api/rekomendasi', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bahan: ['telur', 'nasi'] }) }, {})
    expect(res.status).toBe(200)
    const data: any = await res.json()
    expect(data.hasil.some((h: any) => h.id === 'nasi-goreng')).toBe(true)
  })
  it('POST /api/rekomendasi menolak body salah', async () => {
    const res = await app.request('/api/rekomendasi', { method: 'POST', body: 'x' }, {})
    expect(res.status).toBe(400)
  })
  it('POST /api/ide-ai memakai binding AI', async () => {
    const AI = { run: async () => ({ response: '{"resep":[{"nama":"Telur Ceplok","waktu":5,"bahan":["telur"],"belanja":[],"langkah":["goreng"]}]}' }) }
    const res = await app.request('/api/ide-ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bahan: ['telur'] }) }, { AI })
    expect(res.status).toBe(200)
    expect(((await res.json()) as any).resep[0].nama).toBe('Telur Ceplok')
  })
  it('POST /api/ide-ai tanpa binding mengembalikan 503', async () => {
    const res = await app.request('/api/ide-ai', { method: 'POST', body: JSON.stringify({ bahan: ['telur'] }) }, {})
    expect(res.status).toBe(503)
  })
})
