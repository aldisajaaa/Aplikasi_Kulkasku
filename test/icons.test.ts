import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { RECIPES } from '../src/recipes'

const ctx: any = {}
ctx.globalThis = ctx
runInNewContext(readFileSync(new URL('../public/icons.js', import.meta.url), 'utf8'), ctx)
const I = ctx.KulkasIcons

describe('ikon bahan', () => {
  it('memetakan nama bahan ke ikon yang tepat', () => {
    expect(I.keyFor('telur')).toBe('telur')
    expect(I.keyFor('cabai rawit')).toBe('cabai rawit')
    expect(I.keyFor('kembang kol')).toBe('brokoli')
    expect(I.keyFor('daun jeruk')).toBe('daun')
    expect(I.keyFor('kemiri')).toBe('rempah')
    expect(I.keyFor('2 butir telur')).toBe('telur')
    expect(I.keyFor('bahan misterius')).toBe('lainnya')
  })
  it('semua bahan utama di resep bawaan punya ikon khusus', () => {
    const missing = new Set<string>()
    for (const r of RECIPES) for (const b of r.bahan) if (b.utama && I.keyFor(b.nama) === 'lainnya') missing.add(b.nama)
    expect([...missing]).toEqual([])
  })
  it('menghasilkan SVG', () => {
    expect(I.svg('wortel', 30)).toMatch(/^<svg class="ico" width="30"/)
  })
})
