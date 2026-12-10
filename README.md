# 🧊 Kulkasku

Cek isi kulkas dan dapatkan rekomendasi resep. Masukkan bahan makanan yang ada di rumah, Kulkasku menyusun ide masakan dan daftar belanja tambahan.

## Fitur

- **Isi kulkas**: ketik bahan (boleh dipisah koma) atau pakai tombol tambah cepat. Ejaan sehari-hari dikenali, misalnya "telor", "cabe", "indomie".
- **Rekomendasi resep bawaan**: 39 resep rumahan Indonesia, diurutkan dari yang bisa dimasak sekarang, kurang sedikit, sampai yang perlu belanja. Garam, gula, minyak goreng, air, dan merica dianggap selalu ada.
- **Ide dari AI**: tombol "Minta ide dari AI" memakai Cloudflare Workers AI untuk menyusun 3 ide masakan dari bahan yang ada.
- **Daftar belanja**: masukkan bahan yang kurang dari resep dengan satu klik, tambah barang manual, centang yang sudah dibeli, salin, atau kirim ke WhatsApp.
- **Foto masakan jadi**: foto berlisensi bebas dari Wikipedia/Wikimedia Commons, dengan nama fotografer dan lisensi di setiap foto. Resep tanpa foto memakai ilustrasi bahan utama.
- **Tanggal & cuaca**: hari dan tanggal, serta cuaca setempat dari [Open-Meteo](https://open-meteo.com/) (gratis untuk penggunaan non-komersial, CC BY 4.0).
- Tanpa login. Isi kulkas dan daftar belanja disimpan di browser (localStorage).

## Teknologi

Cloudflare Worker (TypeScript) dengan [Hono](https://hono.dev) dan `hono/jsx`, aset statis di `public/`, dan binding Workers AI.

```
src/index.tsx      rute halaman dan API
src/page.tsx       tampilan halaman (JSX)
src/recipes.ts     data resep bawaan
src/ingredients.ts normalisasi nama bahan dan bumbu dasar
src/match.ts       pencocokan resep dan penyusunan daftar belanja
src/ai.ts          prompt dan parser Workers AI
public/            app.js (skrip browser) dan style.css
test/              tes Vitest
```

### API

| Metode | Path | Body | Keterangan |
| --- | --- | --- | --- |
| POST | `/api/rekomendasi` | `{"bahan": ["telur","tahu"]}` atau `"telur, tahu"` | Resep bawaan yang cocok |
| POST | `/api/belanja` | `{"bahan": [...], "resep": ["nasi-goreng"]}` | Gabungan bahan yang kurang |
| POST | `/api/ide-ai` | `{"bahan": [...]}` | Ide resep dari Workers AI |
| GET | `/api/foto` | | Foto masakan per resep (cache 7 hari) |
| GET | `/api/lokasi` | | Perkiraan lokasi dari IP (Cloudflare) |
| GET | `/api/cuaca?lat=&lon=` | | Cuaca saat ini (Open-Meteo) |
| GET | `/api/health` | | Cek status |

## Menjalankan secara lokal

```bash
npm install
npm test          # tes
npm run typecheck # cek tipe
npm run dev       # http://localhost:8787
```

`npm run dev` memakai binding Workers AI jarak jauh, jadi perlu login dengan `npx wrangler login`. Pemakaian AI saat pengembangan lokal tetap dihitung ke akun Cloudflare.

## Deploy ke Cloudflare (Workers Builds)

1. Buka dashboard Cloudflare, **Workers & Pages** lalu **Create** dan pilih **Import a repository**.
2. Hubungkan akun GitHub dan pilih repo `Aplikasi_Kulkasku`.
3. Biarkan build command kosong dan deploy command `npx wrangler deploy`. Nama Worker harus `aplikasi-kulkasku` (sama dengan `name` di `wrangler.jsonc`).
4. Setelah itu, setiap push ke `main` otomatis ter-deploy.

Model AI bisa diganti lewat variabel `AI_MODEL` di `wrangler.jsonc`. Nilai bawaannya `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. Cek [katalog model Workers AI](https://developers.cloudflare.com/workers-ai/models/) karena daftar model bisa berubah.
