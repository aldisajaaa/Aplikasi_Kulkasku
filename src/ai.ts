export type AiRecipe = { nama: string; waktu: number; bahan: string[]; belanja: string[]; langkah: string[] }

type AiBinding = { run: (model: string, input: unknown) => Promise<unknown> }

export function buildPrompt(bahan: string[]): string {
  return [
    `Bahan yang ada di kulkas saya: ${bahan.join(', ')}.`,
    'Buat 3 ide masakan rumahan Indonesia yang sebagian besar memakai bahan tersebut.',
    'Anggap garam, gula, minyak goreng, air, dan merica selalu tersedia.',
    'Jawab HANYA dengan JSON tanpa teks lain, dengan bentuk:',
    '{"resep":[{"nama":"...","waktu":20,"bahan":["2 butir telur", "..."],"belanja":["bahan yang harus dibeli"],"langkah":["...","..."]}]}',
    'Gunakan bahasa Indonesia. "belanja" berisi bahan yang tidak ada di daftar saya, boleh kosong.',
  ].join('\n')
}

// Ambil teks dari berbagai bentuk respons Workers AI.
export function extractText(out: unknown): string {
  if (typeof out === 'string') return out
  const o = out as any
  if (o?.response !== undefined) return typeof o.response === 'string' ? o.response : JSON.stringify(o.response)
  const c = o?.choices?.[0]?.message?.content
  if (typeof c === 'string') return c
  return JSON.stringify(out ?? '')
}

export function parseAiRecipes(text: string): AiRecipe[] {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) return []
  let data: any
  try {
    data = JSON.parse(text.slice(start, end + 1))
  } catch {
    return []
  }
  const list = Array.isArray(data?.resep) ? data.resep : []
  const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.slice(0, 200)) : [])
  return list
    .filter((x: any) => x && typeof x.nama === 'string')
    .slice(0, 5)
    .map((x: any) => ({
      nama: x.nama.slice(0, 100),
      waktu: Number.isFinite(Number(x.waktu)) ? Number(x.waktu) : 0,
      bahan: strs(x.bahan),
      belanja: strs(x.belanja),
      langkah: strs(x.langkah),
    }))
}

export async function suggestWithAi(ai: AiBinding, model: string, bahan: string[]): Promise<AiRecipe[]> {
  const out = await ai.run(model, {
    messages: [
      { role: 'system', content: 'Kamu adalah asisten masak yang menjawab dalam JSON valid.' },
      { role: 'user', content: buildPrompt(bahan) },
    ],
    max_tokens: 1500,
  })
  return parseAiRecipes(extractText(out))
}
