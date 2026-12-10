import type { FC } from 'hono/jsx'

const QUICK = ['telur', 'tahu', 'tempe', 'ayam', 'nasi', 'mi', 'kangkung', 'bayam', 'wortel', 'kentang', 'tomat', 'cabai', 'bawang merah', 'bawang putih', 'kecap manis', 'santan']

export const Page: FC<{ known: string[]; aiEnabled: boolean }> = ({ known, aiEnabled }) => (
  <html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Kulkasku: Masakan Ibu dari Isi Kulkas</title>
      <meta name="description" content="Masukkan bahan yang ada di kulkas, dapatkan ide masakan dan daftar belanja tambahan." />
      <link rel="icon" type="image/svg+xml" href="/logo.svg" />
      <link rel="apple-touch-icon" href="/logo-180.png" />
      <meta name="theme-color" content="#ff8a5c" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <link rel="stylesheet" href="/style.css" />
    </head>
    <body>
      <nav class="navbar" id="navbar" aria-hidden="true"><span><img src="/logo.svg" alt="" width="22" height="22" />Kulkasku</span></nav>
      <header class="hero">
        <div class="hero-inner">
          <img class="hero-logo" src="/logo.svg" alt="Logo Kulkasku" width="72" height="72" />
          <div>
            <p class="eyebrow">Dapur Ibu</p>
            <h1>Kulkasku</h1>
            <p class="tagline">Seperti ibu yang selalu tahu mau masak apa: buka kulkas, pilih bahan, dan masakan hangat penuh cinta siap dihidangkan.</p>
          </div>
        </div>
        <section class="today" aria-label="Hari ini dan cuaca">
          <div class="today-row">
            <div class="today-date">
              <span class="today-label">Hari ini</span>
              <strong id="today-date">&nbsp;</strong>
            </div>
            <div class="today-weather" id="weather" aria-live="polite">
              <span class="muted-light">Memuat cuaca…</span>
            </div>
          </div>
          <p class="today-tip" id="weather-tip"></p>
          <div class="today-foot">
            <button type="button" id="loc-btn" class="glass-btn">📍 Pakai lokasi tepat</button>
            <a href="https://open-meteo.com/" target="_blank" rel="noopener">Data cuaca: Open-Meteo</a>
          </div>
        </section>
        <div class="hero-mascots" id="hero-mascots" aria-hidden="true"></div>
      </header>
      <main>
        <h2 class="section-title">🥬 Isi Kulkas</h2>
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

        <h2 class="section-title">🍲 Mau Masak Apa Hari Ini?</h2>
        <section class="card plain">
          <div id="results"><p class="muted">Tambahkan bahan dulu untuk melihat ide masakan.</p></div>
          {aiEnabled ? (
            <div class="ai">
              <button type="button" id="ai-btn" class="secondary">Minta Ide dari AI</button>
              <div id="ai-results"></div>
            </div>
          ) : null}
        </section>

        <h2 class="section-title">🧺 Titipan Belanja ke Pasar</h2>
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
      <footer>Dimasak dengan cinta di dapur rumah. Data tersimpan di browser ini saja. Resep bawaan bersifat panduan umum, sesuaikan dengan selera.</footer>
      <script src="/icons.js" defer></script>
      <script src="/cuaca.js" defer></script>
      <script src="/app.js" defer></script>
    </body>
  </html>
)
