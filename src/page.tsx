import type { FC } from 'hono/jsx'

const QUICK = ['telur', 'tahu', 'tempe', 'ayam', 'nasi', 'mi', 'kangkung', 'bayam', 'wortel', 'kentang', 'tomat', 'cabai', 'bawang merah', 'bawang putih', 'kecap manis', 'santan']

export const Page: FC<{ known: string[]; aiEnabled: boolean }> = ({ known, aiEnabled }) => (
  <html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Kulkasku: Cek Isi Kulkas &amp; Rekomendasi Resep</title>
      <meta name="description" content="Masukkan bahan yang ada di kulkas, dapatkan ide masakan dan daftar belanja tambahan." />
      <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🧊</text></svg>" />
      <meta name="theme-color" content="#f2f2f7" media="(prefers-color-scheme: light)" />
      <meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <link rel="stylesheet" href="/style.css" />
    </head>
    <body>
      <nav class="navbar" id="navbar" aria-hidden="true"><span>Kulkasku</span></nav>
      <main>
        <header class="large-title">
          <h1>Kulkasku</h1>
          <p>Cek isi kulkas, dapat ide masakan, dan susun daftar belanja.</p>
        </header>
        <h2 class="section-title">Isi Kulkas</h2>
        <section class="card">
          <form id="add-form" class="row" autocomplete="off">
            <input id="bahan-input" list="bahan-list" placeholder="Ketik bahan, pisahkan dengan koma (mis. telur, tahu)" aria-label="Bahan" />
            <button type="submit">Tambah</button>
          </form>
          <datalist id="bahan-list">
            {known.map((k) => <option value={k} />)}
          </datalist>
          <div class="quick" aria-label="Tambah cepat">
            {QUICK.map((q) => <button type="button" class="chip ghost" data-quick={q}>+ {q}</button>)}
          </div>
          <div id="fridge" class="chips" aria-live="polite"></div>
          <p class="hint">Garam, gula, minyak goreng, air, dan merica dianggap selalu ada.</p>
          <div class="row end">
            <button type="button" id="clear-fridge" class="link">Kosongkan</button>
          </div>
        </section>

        <h2 class="section-title">Rekomendasi Resep</h2>
        <section class="card plain">
          <div id="results"><p class="muted">Tambahkan bahan dulu untuk melihat ide masakan.</p></div>
          {aiEnabled ? (
            <div class="ai">
              <button type="button" id="ai-btn" class="secondary">Minta Ide dari AI</button>
              <div id="ai-results"></div>
            </div>
          ) : null}
        </section>

        <h2 class="section-title">Daftar Belanja</h2>
        <section class="card">
          <form id="shop-form" class="row" autocomplete="off">
            <input id="shop-input" placeholder="Tambah barang manual" aria-label="Barang belanja" />
            <button type="submit">Tambah</button>
          </form>
          <ul id="shopping" class="shop"></ul>
          <div class="row end gap">
            <button type="button" id="copy-shop" class="secondary">Salin</button>
            <a id="wa-shop" class="button secondary" target="_blank" rel="noopener">Kirim ke WhatsApp</a>
            <button type="button" id="clear-done" class="link">Hapus yang sudah dibeli</button>
          </div>
        </section>
      </main>
      <footer>Data tersimpan di browser ini saja. Resep bawaan bersifat panduan umum, sesuaikan dengan selera.</footer>
      <script src="/app.js" defer></script>
    </body>
  </html>
)
