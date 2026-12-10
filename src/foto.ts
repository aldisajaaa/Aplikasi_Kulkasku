// Foto masakan jadi dari Wikipedia/Wikimedia Commons (hanya gambar berlisensi bebas).
// Tiap resep punya daftar judul artikel kandidat; yang pertama punya foto bebas dipakai.

export const FOTO_TITLES: Record<string, string[]> = {
  'nasi-goreng': ['id:Nasi goreng', 'en:Nasi goreng'],
  'telur-dadar': ['id:Telur dadar', 'en:Omelette'],
  'telur-balado': ['id:Telur balado', 'id:Balado', 'en:Balado (food)'],
  'tumis-kangkung': ['id:Tumis kangkung', 'en:Kangkung belacan'],
  'cah-sawi': ['id:Tumis', 'en:Choy sum'],
  'sayur-bayam': ['id:Sayur bening', 'id:Sayur bayam'],
  'sayur-sop': ['id:Sayur sop', 'en:Sayur sop'],
  'sayur-asem': ['id:Sayur asem', 'en:Sayur asem'],
  'sayur-lodeh': ['id:Sayur lodeh', 'en:Sayur lodeh'],
  'tempe-goreng': ['id:Tempe goreng', 'en:Tempeh'],
  'orek-tempe': ['id:Orek tempe', 'en:Orek tempe'],
  'tahu-goreng': ['id:Tahu goreng', 'en:Tahu goreng'],
  'tahu-telur': ['id:Tahu telur', 'en:Tahu telur'],
  'perkedel-kentang': ['id:Perkedel', 'en:Perkedel'],
  'kentang-balado': ['id:Balado', 'en:Balado (food)'],
  'ayam-goreng': ['id:Ayam goreng', 'en:Ayam goreng'],
  'ayam-kecap': ['id:Ayam kecap', 'en:Ayam kecap'],
  'opor-ayam': ['id:Opor ayam', 'en:Opor ayam'],
  'soto-ayam': ['id:Soto ayam', 'en:Soto ayam'],
  'ayam-suwir': ['id:Ayam suwir', 'id:Ayam pedas'],
  'mi-goreng': ['id:Mi goreng', 'en:Mie goreng'],
  'mi-kuah': ['id:Mi rebus', 'en:Mee rebus'],
  'bihun-goreng': ['id:Bihun goreng', 'en:Fried bee hoon'],
  capcay: ['id:Cap cai', 'en:Cap cai'],
  'udang-saus-tiram': ['id:Udang saus tiram', 'en:Shrimp'],
  'ikan-goreng-sambal': ['id:Ikan goreng', 'en:Ikan goreng'],
  'pindang-ikan': ['id:Pindang', 'en:Pindang'],
  'sambal-teri': ['id:Teri kacang', 'id:Sambal teri'],
  rendang: ['id:Rendang', 'en:Rendang'],
  'semur-daging': ['id:Semur', 'en:Semur (Indonesian stew)'],
  'tumis-buncis': ['id:Tumis buncis', 'en:Green bean'],
  'terung-balado': ['id:Terung balado', 'id:Balado'],
  'sosis-asam-manis': ['id:Saus asam manis', 'en:Sweet and sour'],
  'roti-telur': ['id:Roti telur', 'en:French toast'],
  'bakwan-sayur': ['id:Bakwan', 'en:Bakwan'],
  'pisang-goreng': ['id:Pisang goreng', 'en:Pisang goreng'],
  'bubur-ayam': ['id:Bubur ayam', 'en:Bubur ayam'],
  'nasi-uduk': ['id:Nasi uduk', 'en:Nasi uduk'],
  'pepes-tahu': ['id:Pepes', 'en:Pepes'],
}

export type Foto = {
  src: string
  width?: number
  height?: number
  file: string
  page: string
  credit: string | null
  license: string | null
  licenseUrl: string | null
}

type Fetcher = (url: string) => Promise<any>

const UA = 'Kulkasku/1.0 (resep rumahan; Cloudflare Worker)'
const THUMB = 640

export function stripHtml(s: unknown): string | null {
  if (typeof s !== 'string') return null
  const t = s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim()
  return t ? t.slice(0, 120) : null
}

export const defaultFetcher: Fetcher = async (url) => {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } })
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url)
  return r.json()
}

function apiUrl(lang: string, params: Record<string, string>) {
  const q = new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params })
  return `https://${lang}.wikipedia.org/w/api.php?${q.toString()}`
}

// Ambil gambar utama (berlisensi bebas) untuk banyak judul sekaligus di satu wiki.
async function pageImages(lang: string, titles: string[], get: Fetcher) {
  const out = new Map<string, { src: string; width?: number; height?: number; file: string }>()
  for (let i = 0; i < titles.length; i += 40) {
    const chunk = titles.slice(i, i + 40)
    const data = await get(apiUrl(lang, {
      action: 'query', titles: chunk.join('|'), redirects: '1',
      prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: String(THUMB), pilicense: 'free',
    }))
    // Petakan judul asli -> judul akhir (normalisasi & redirect).
    const alias = new Map<string, string>()
    for (const n of data?.query?.normalized ?? []) alias.set(n.from, n.to)
    for (const r of data?.query?.redirects ?? []) alias.set(r.from, r.to)
    const resolve = (t: string) => { let x = t; for (let k = 0; k < 3 && alias.has(x); k++) x = alias.get(x)!; return x }
    const byTitle = new Map<string, any>()
    for (const p of data?.query?.pages ?? []) byTitle.set(p.title, p)
    for (const t of chunk) {
      const p = byTitle.get(resolve(t))
      if (p?.thumbnail?.source && p?.pageimage) {
        out.set(t, { src: p.thumbnail.source, width: p.thumbnail.width, height: p.thumbnail.height, file: p.pageimage })
      }
    }
  }
  return out
}

// Ambil penulis dan lisensi dari Commons.
async function licenses(files: string[], get: Fetcher) {
  const out = new Map<string, { credit: string | null; license: string | null; licenseUrl: string | null }>()
  for (let i = 0; i < files.length; i += 40) {
    const chunk = files.slice(i, i + 40)
    const q = new URLSearchParams({
      format: 'json', formatversion: '2', origin: '*', action: 'query',
      titles: chunk.map((f) => 'File:' + f).join('|'),
      prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|Credit',
    })
    const data = await get('https://commons.wikimedia.org/w/api.php?' + q.toString())
    const alias = new Map<string, string>()
    for (const n of data?.query?.normalized ?? []) alias.set(n.to, n.from)
    for (const p of data?.query?.pages ?? []) {
      const m = p?.imageinfo?.[0]?.extmetadata ?? {}
      const original = (alias.get(p.title) ?? p.title).replace(/^File:/, '')
      out.set(original, {
        credit: stripHtml(m.Artist?.value) ?? stripHtml(m.Credit?.value),
        license: stripHtml(m.LicenseShortName?.value),
        licenseUrl: typeof m.LicenseUrl?.value === 'string' ? m.LicenseUrl.value : null,
      })
    }
  }
  return out
}

export async function resolveFotos(map: Record<string, string[]> = FOTO_TITLES, get: Fetcher = defaultFetcher): Promise<Record<string, Foto>> {
  const byLang = new Map<string, Set<string>>()
  for (const cands of Object.values(map)) for (const c of cands) {
    const [lang, title] = c.split(/:(.*)/s)
    if (!byLang.has(lang)) byLang.set(lang, new Set())
    byLang.get(lang)!.add(title)
  }
  const found = new Map<string, { src: string; width?: number; height?: number; file: string }>()
  await Promise.all([...byLang].map(async ([lang, titles]) => {
    try {
      const res = await pageImages(lang, [...titles], get)
      for (const [t, v] of res) found.set(lang + ':' + t, v)
    } catch (e) {
      console.error('foto: gagal mengambil dari', lang, e)
    }
  }))

  const chosen: Record<string, { src: string; width?: number; height?: number; file: string }> = {}
  for (const [id, cands] of Object.entries(map)) {
    const hit = cands.map((c) => found.get(c)).find(Boolean)
    if (hit) chosen[id] = hit
  }

  let lic = new Map<string, { credit: string | null; license: string | null; licenseUrl: string | null }>()
  try {
    lic = await licenses([...new Set(Object.values(chosen).map((c) => c.file))], get)
  } catch (e) {
    console.error('foto: gagal mengambil lisensi', e)
  }

  const out: Record<string, Foto> = {}
  for (const [id, c] of Object.entries(chosen)) {
    const l = lic.get(c.file)
    // Tanpa info lisensi kita tidak bisa mencantumkan atribusi dengan benar, jadi foto dilewati.
    if (!l?.license) continue
    out[id] = {
      ...c,
      page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c.file.replace(/ /g, '_')),
      credit: l.credit,
      license: l.license,
      licenseUrl: l.licenseUrl,
    }
  }
  return out
}
