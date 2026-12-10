import { normalize, STAPLES } from './ingredients'
import { RECIPES, type Recipe, type Ingredient } from './recipes'

export type Match = {
  recipe: Recipe
  punya: string[]
  kurang: Ingredient[]
  skor: number
  status: 'siap' | 'hampir' | 'perlu-belanja'
}

export function matchRecipes(owned: string[], recipes: Recipe[] = RECIPES, limit = 12): Match[] {
  const have = new Set(owned.map(normalize))
  const results: Match[] = []
  for (const recipe of recipes) {
    const counted = recipe.bahan.filter((b) => !STAPLES.has(normalize(b.nama)))
    const punya = counted.filter((b) => have.has(normalize(b.nama)))
    // Minimal satu bahan utama harus ada di kulkas.
    if (!punya.some((b) => b.utama)) continue
    const kurang = counted.filter((b) => !have.has(normalize(b.nama)))
    const missingMain = kurang.filter((b) => b.utama).length
    // Bahan utama bernilai 3, bahan pendukung bernilai 1.
    const w = (b: Ingredient) => (b.utama ? 3 : 1)
    const total = counted.reduce((s, b) => s + w(b), 0)
    const skor = total === 0 ? 0 : punya.reduce((s, b) => s + w(b), 0) / total
    const status = kurang.length === 0 ? 'siap' : missingMain === 0 && kurang.length <= 3 ? 'hampir' : 'perlu-belanja'
    results.push({ recipe, punya: punya.map((b) => b.nama), kurang, skor, status })
  }
  const order = { siap: 0, hampir: 1, 'perlu-belanja': 2 }
  results.sort((a, b) => order[a.status] - order[b.status] || b.skor - a.skor || a.kurang.length - b.kurang.length)
  return results.slice(0, limit)
}

export type ShoppingItem = { nama: string; untuk: string[] }

// Gabungkan bahan yang kurang dari beberapa resep menjadi satu daftar belanja.
export function buildShoppingList(owned: string[], recipeIds: string[], recipes: Recipe[] = RECIPES): ShoppingItem[] {
  const have = new Set(owned.map(normalize))
  const map = new Map<string, ShoppingItem>()
  for (const id of recipeIds) {
    const recipe = recipes.find((r) => r.id === id)
    if (!recipe) continue
    for (const b of recipe.bahan) {
      const n = normalize(b.nama)
      if (STAPLES.has(n) || have.has(n)) continue
      const item = map.get(n) ?? { nama: b.nama, untuk: [] }
      if (!item.untuk.includes(recipe.nama)) item.untuk.push(recipe.nama)
      map.set(n, item)
    }
  }
  return [...map.values()].sort((a, b) => b.untuk.length - a.untuk.length || a.nama.localeCompare(b.nama))
}

// Semua nama bahan yang dikenal, untuk saran isian.
export function knownIngredients(recipes: Recipe[] = RECIPES): string[] {
  const s = new Set<string>()
  for (const r of recipes) for (const b of r.bahan) if (!STAPLES.has(normalize(b.nama))) s.add(normalize(b.nama))
  return [...s].sort()
}
