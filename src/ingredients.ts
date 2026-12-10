// Normalisasi nama bahan: alias -> nama baku.
export const ALIASES: Record<string, string> = {
  telor: 'telur', 'telur ayam': 'telur', 'telor ayam': 'telur',
  'daging ayam': 'ayam', 'dada ayam': 'ayam', 'paha ayam': 'ayam', 'ayam fillet': 'ayam', 'sayap ayam': 'ayam',
  sapi: 'daging sapi', 'daging giling': 'daging sapi', 'sapi giling': 'daging sapi',
  cabe: 'cabai', 'cabe merah': 'cabai', 'cabai merah': 'cabai', 'cabe rawit': 'cabai rawit', lombok: 'cabai',
  bamer: 'bawang merah', baput: 'bawang putih', 'bawang bombay': 'bawang bombai',
  mie: 'mi', 'mie telur': 'mi', 'mi telur': 'mi', 'mie instan': 'mi', 'mi instan': 'mi', indomie: 'mi', bihun: 'bihun',
  'nasi putih': 'nasi', 'nasi dingin': 'nasi', beras: 'beras',
  kol: 'kubis', kobis: 'kubis', 'sawi hijau': 'sawi', caisim: 'sawi', 'sawi putih': 'sawi putih', pakcoy: 'sawi',
  kecap: 'kecap manis', margarin: 'mentega', butter: 'mentega',
  terigu: 'tepung terigu', 'tepung beras': 'tepung beras', maizena: 'tepung maizena',
  'ikan teri': 'teri', 'ikan asin': 'ikan asin', 'ikan tongkol': 'ikan', 'ikan lele': 'ikan', 'ikan nila': 'ikan', lele: 'ikan', nila: 'ikan', tongkol: 'ikan',
  'udang kupas': 'udang', 'roti': 'roti tawar', 'susu cair': 'susu', 'susu uht': 'susu',
  sereh: 'serai', 'daun sereh': 'serai', laos: 'lengkuas', 'jeruk limau': 'jeruk nipis',
  'kacang': 'kacang tanah', 'saos tomat': 'saus tomat', 'saos sambal': 'saus sambal', 'saos tiram': 'saus tiram',
  'buncis muda': 'buncis', terong: 'terung', 'tomat merah': 'tomat', 'kentang kecil': 'kentang',
  'santan kara': 'santan', 'santan instan': 'santan', 'gula jawa': 'gula merah', 'gula aren': 'gula merah',
  'daun bawang prei': 'daun bawang', prei: 'daun bawang', 'bakso sapi': 'bakso', 'sosis ayam': 'sosis', 'sosis sapi': 'sosis',
}

// Bumbu dapur yang dianggap selalu ada, tidak masuk hitungan dan daftar belanja.
export const STAPLES = new Set(['garam', 'gula', 'gula pasir', 'minyak goreng', 'minyak', 'air', 'merica', 'lada', 'penyedap', 'kaldu bubuk'])

export function normalize(name: string): string {
  const n = name.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim()
  return ALIASES[n] ?? n
}

export function parseList(input: string | string[]): string[] {
  const parts = Array.isArray(input) ? input : input.split(/[,\n;]+/)
  const out = new Set<string>()
  for (const p of parts) {
    const n = normalize(p)
    if (n) out.add(n)
  }
  return [...out]
}
