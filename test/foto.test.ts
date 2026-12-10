import { describe, expect, it } from 'vitest'
import { FOTO_TITLES, resolveFotos, stripHtml } from '../src/foto'
import { RECIPES } from '../src/recipes'

describe('foto masakan', () => {
  it('setiap resep bawaan punya kandidat judul foto', () => {
    for (const r of RECIPES) expect(FOTO_TITLES[r.id], r.id).toBeTruthy()
  })

  it('membersihkan HTML dari nama fotografer', () => {
    expect(stripHtml('<a href="//x">Budi&nbsp;Santoso</a>')).toBe('Budi Santoso')
    expect(stripHtml('')).toBeNull()
  })

  it('memilih kandidat pertama yang punya foto bebas dan menyertakan lisensi', async () => {
    const calls: string[] = []
    const get = async (url: string) => {
      calls.push(url)
      const u = new URL(url)
      if (u.hostname === 'id.wikipedia.org') {
        return {
          query: {
            normalized: [{ from: 'Nasi goreng', to: 'Nasi goreng' }],
            redirects: [{ from: 'Telur dadar', to: 'Dadar' }],
            pages: [
              { title: 'Nasi goreng', pageimage: 'Nasi_Goreng.jpg', thumbnail: { source: 'https://upload.wikimedia.org/a/640px-Nasi_Goreng.jpg', width: 640, height: 480 } },
              { title: 'Dadar', missing: false },
            ],
          },
        }
      }
      if (u.hostname === 'en.wikipedia.org') {
        return { query: { pages: [{ title: 'Omelette', pageimage: 'Omelette.jpg', thumbnail: { source: 'https://upload.wikimedia.org/b/640px-Omelette.jpg', width: 640, height: 427 } }] } }
      }
      if (u.hostname === 'commons.wikimedia.org') {
        return {
          query: {
            normalized: [{ from: 'File:Nasi_Goreng.jpg', to: 'File:Nasi Goreng.jpg' }],
            pages: [
              { title: 'File:Nasi Goreng.jpg', imageinfo: [{ extmetadata: { Artist: { value: '<a>Ani</a>' }, LicenseShortName: { value: 'CC BY-SA 4.0' }, LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0' } } }] },
              { title: 'File:Omelette.jpg', imageinfo: [{ extmetadata: { Artist: { value: 'Joe' } } }] },
            ],
          },
        }
      }
      throw new Error('tak terduga ' + url)
    }
    const out = await resolveFotos({ 'nasi-goreng': ['id:Nasi goreng', 'en:Nasi goreng'], 'telur-dadar': ['id:Telur dadar', 'en:Omelette'] }, get)
    expect(out['nasi-goreng']).toMatchObject({ credit: 'Ani', license: 'CC BY-SA 4.0', file: 'Nasi_Goreng.jpg' })
    expect(out['nasi-goreng'].page).toBe('https://commons.wikimedia.org/wiki/File:Nasi_Goreng.jpg')
    // Omelette tanpa lisensi -> dilewati, bukan ditampilkan tanpa atribusi.
    expect(out['telur-dadar']).toBeUndefined()
    expect(calls.some((c) => c.includes('pilicense=free'))).toBe(true)
  })

  it('tetap jalan bila Wikipedia gagal', async () => {
    const out = await resolveFotos({ a: ['id:X'] }, async () => { throw new Error('down') })
    expect(out).toEqual({})
  })
})
