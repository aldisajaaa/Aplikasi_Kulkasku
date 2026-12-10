// Kulkasku - skrip sisi browser. Data disimpan di localStorage.
(() => {
  const KEY_FRIDGE = 'kulkasku:bahan'
  const KEY_SHOP = 'kulkasku:belanja'
  const $ = (s) => document.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v))

  let fridge = load(KEY_FRIDGE, [])
  let shop = load(KEY_SHOP, []) // [{nama, untuk:[], beli:bool}]
  let lastResults = []
  let fotos = {}

  const ic = (n, size) => (window.KulkasIcons ? window.KulkasIcons.svg(n, size) : '')
  const pills = (list) => list.map((k) => `<span class="pill">${ic(k, 18)}${esc(k)}</span>`).join('')
  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim()

  function addFridge(text) {
    const items = text.split(/[,;\n]+/).map(norm).filter(Boolean)
    for (const it of items) if (!fridge.includes(it)) fridge.push(it)
    save(KEY_FRIDGE, fridge)
    renderFridge()
    refresh()
  }

  function renderFridge() {
    const el = $('#fridge')
    el.innerHTML = fridge.length
      ? fridge.map((b, i) => `<span class="chip">${ic(b, 22)}${esc(b)}<button type="button" aria-label="Hapus ${esc(b)}" data-del="${i}">×</button></span>`).join('')
      : '<p class="muted">Kulkas masih kosong.</p>'
  }

  const STATUS = { siap: ['Bisa dimasak sekarang', 'ok'], hampir: ['Kurang sedikit', 'warn'], 'perlu-belanja': ['Perlu belanja', 'need'] }

  async function refresh() {
    const res = $('#results')
    if (!fridge.length) { res.innerHTML = '<p class="muted">Tambahkan bahan dulu untuk melihat ide masakan.</p>'; return }
    res.innerHTML = '<p class="muted">Mencari resep…</p>'
    try {
      const r = await fetch('/api/rekomendasi', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bahan: fridge }) })
      const data = await r.json()
      lastResults = data.hasil || []
      renderResults()
    } catch {
      res.innerHTML = '<p class="error">Gagal memuat rekomendasi. Periksa koneksi lalu coba lagi.</p>'
    }
  }

  function renderResults() {
    const res = $('#results')
    if (!lastResults.length) { res.innerHTML = '<p class="muted">Belum ada resep bawaan yang cocok. Coba tambah bahan lain atau minta ide dari AI.</p>'; return }
    res.innerHTML = lastResults.map((m) => {
      const [label, cls] = STATUS[m.status]
      const bahan = m.bahan.map((b) => {
        const missing = m.kurang.includes(b.nama)
        return `<li class="ing ${missing ? 'missing' : ''}">${ic(b.nama, 22)}<span>${esc(b.jumlah)} ${esc(b.nama)}</span>${missing ? ' <em>(belum ada)</em>' : ''}</li>`
      }).join('')
      const langkah = m.langkah.map((l) => `<li>${esc(l)}</li>`).join('')
      const btn = m.kurang.length ? `<button type="button" class="secondary small" data-shop="${esc(m.id)}">Tambah ${m.kurang.length} bahan ke Daftar Belanja</button>` : ''
      const utama = (m.bahan.find((b) => b.utama) || m.bahan[0]).nama
      return `<article class="recipe">
        ${photo(m.id, m.nama, utama)}
        <div class="recipe-head"><span class="avatar">${ic((m.bahan.find((b) => b.utama) || m.bahan[0]).nama, 40)}</span><h3>${esc(m.nama)}</h3><span class="badge ${cls}">${label}</span></div>
        <p class="meta">${m.waktu} menit · ${m.porsi} porsi · cocok ${m.skor}%</p>
        ${m.kurang.length ? `<div class="kurang"><span>Kurang:</span> ${pills(m.kurang)}</div>` : ''}
        <details><summary>Bahan &amp; Cara Masak</summary><h4>Bahan</h4><ul>${bahan}</ul><h4>Cara masak</h4><ol>${langkah}</ol></details>
        ${btn}
      </article>`
    }).join('')
  }

  // Foto masakan jadi, atau ilustrasi bahan utama kalau fotonya tidak ada.
  function photo(id, nama, utama) {
    const f = fotos[id]
    if (!f) return `<div class="photo illus" aria-hidden="true">${ic(utama, 88)}</div>`
    const credit = [f.credit, f.license].filter(Boolean).map(esc).join(' · ')
    return `<figure class="photo"><img src="${esc(f.src)}" alt="Foto ${esc(nama)}" loading="lazy" decoding="async"${f.width ? ` width="${f.width}" height="${f.height}"` : ''} onerror="this.closest('figure').classList.add('broken')"/>` +
      `<figcaption><a href="${esc(f.page)}" target="_blank" rel="noopener">Foto: ${credit || 'Wikimedia Commons'}</a></figcaption></figure>`
  }

  async function loadFotos() {
    try {
      const r = await fetch('/api/foto')
      if (!r.ok) return
      const data = await r.json()
      fotos = data.foto || {}
      if (lastResults.length) renderResults()
    } catch {}
  }

  function addShop(items, untuk) {
    for (const nama of items) {
      const n = norm(nama)
      if (!n) continue
      const ex = shop.find((s) => norm(s.nama) === n)
      if (ex) { if (untuk && !ex.untuk.includes(untuk)) ex.untuk.push(untuk); ex.beli = false }
      else shop.push({ nama: n, untuk: untuk ? [untuk] : [], beli: false })
    }
    save(KEY_SHOP, shop)
    renderShop()
  }

  function shopText() {
    return 'Daftar belanja Kulkasku:\n' + shop.filter((s) => !s.beli).map((s) => '- ' + s.nama).join('\n')
  }

  function renderShop() {
    const el = $('#shopping')
    el.innerHTML = shop.length
      ? shop.map((s, i) => `<li class="${s.beli ? 'done' : ''}"><label><input type="checkbox" data-buy="${i}" ${s.beli ? 'checked' : ''}/> ${ic(s.nama, 26)}<span>${esc(s.nama)}</span></label>${s.untuk.length ? `<small>untuk ${s.untuk.map(esc).join(', ')}</small>` : ''}<button type="button" class="x" aria-label="Hapus ${esc(s.nama)}" data-sdel="${i}">×</button></li>`).join('')
      : '<li class="muted">Belum ada barang. Tekan "Tambah ke Daftar Belanja" di kartu resep.</li>'
    $('#wa-shop').href = 'https://wa.me/?text=' + encodeURIComponent(shopText())
  }

  // Event
  $('#add-form').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#bahan-input'); if (i.value.trim()) { addFridge(i.value); i.value = '' } })
  document.querySelectorAll('[data-quick]').forEach((b) => b.addEventListener('click', () => addFridge(b.dataset.quick)))
  $('#fridge').addEventListener('click', (e) => {
    const i = e.target.dataset?.del
    if (i === undefined) return
    fridge.splice(Number(i), 1); save(KEY_FRIDGE, fridge); renderFridge(); refresh()
  })
  $('#clear-fridge').addEventListener('click', () => { fridge = []; save(KEY_FRIDGE, fridge); renderFridge(); refresh() })
  $('#results').addEventListener('click', (e) => {
    const id = e.target.dataset?.shop
    if (!id) return
    const m = lastResults.find((x) => x.id === id)
    if (m) { addShop(m.kurang, m.nama); e.target.textContent = 'Sudah di Daftar Belanja ✓'; e.target.disabled = true }
  })
  $('#shop-form').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#shop-input'); if (i.value.trim()) { addShop(i.value.split(/[,;]+/)); i.value = '' } })
  $('#shopping').addEventListener('change', (e) => {
    const i = e.target.dataset?.buy
    if (i === undefined) return
    shop[Number(i)].beli = e.target.checked; save(KEY_SHOP, shop); renderShop()
  })
  $('#shopping').addEventListener('click', (e) => {
    const i = e.target.dataset?.sdel
    if (i === undefined) return
    shop.splice(Number(i), 1); save(KEY_SHOP, shop); renderShop()
  })
  $('#clear-done').addEventListener('click', () => { shop = shop.filter((s) => !s.beli); save(KEY_SHOP, shop); renderShop() })
  $('#copy-shop').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(shopText()); e.target.textContent = 'Tersalin ✓' } catch { e.target.textContent = 'Gagal menyalin' }
    setTimeout(() => (e.target.textContent = 'Salin'), 1500)
  })

  const aiBtn = $('#ai-btn')
  if (aiBtn) aiBtn.addEventListener('click', async () => {
    const out = $('#ai-results')
    if (!fridge.length) { out.innerHTML = '<p class="muted">Tambahkan bahan dulu.</p>'; return }
    aiBtn.disabled = true; out.innerHTML = '<p class="muted">AI sedang menyusun ide…</p>'
    try {
      const r = await fetch('/api/ide-ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bahan: fridge }) })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Gagal')
      window.__aiResep = data.resep
      out.innerHTML = '<p class="hint">Ide dari AI bisa kurang tepat, cek dulu sebelum memasak.</p>' + data.resep.map((x, i) => `<article class="recipe ai-card">
        <div class="photo illus" aria-hidden="true">${ic(x.bahan[0] || x.nama, 88)}</div>
        <div class="recipe-head"><span class="avatar">${ic(x.bahan[0] || x.nama, 40)}</span><h3>${esc(x.nama)}</h3><span class="badge ai">AI</span></div>
        ${x.waktu ? `<p class="meta">${esc(x.waktu)} menit</p>` : ''}
        ${x.belanja.length ? `<div class="kurang"><span>Perlu dibeli:</span> ${pills(x.belanja)}</div>` : ''}
        <details><summary>Bahan &amp; Cara Masak</summary><h4>Bahan</h4><ul>${x.bahan.map((b) => `<li class="ing">${ic(b, 22)}<span>${esc(b)}</span></li>`).join('')}</ul><h4>Cara masak</h4><ol>${x.langkah.map((l) => `<li>${esc(l)}</li>`).join('')}</ol></details>
        ${x.belanja.length ? `<button type="button" class="secondary small" data-aishop="${i}">Tambah ke Daftar Belanja</button>` : ''}
      </article>`).join('')
    } catch (err) {
      out.innerHTML = `<p class="error">${esc(err.message || 'Gagal menghubungi AI.')}</p>`
    } finally { aiBtn.disabled = false }
  })
  const aiOut = $('#ai-results')
  if (aiOut) aiOut.addEventListener('click', (e) => {
    const i = e.target.dataset?.aishop
    if (i === undefined) return
    const x = (window.__aiResep || [])[Number(i)]
    if (x) { addShop(x.belanja, x.nama); e.target.textContent = 'Sudah di Daftar Belanja ✓'; e.target.disabled = true }
  })

  // Tampilkan judul di bilah navigasi setelah judul besar tergulir.
  const nav = $('#navbar')
  const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 40)
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll()

  // Ikon untuk tombol tambah cepat dan maskot di header.
  document.querySelectorAll('[data-quick]').forEach((b) => { b.textContent = b.dataset.quick; b.insertAdjacentHTML('afterbegin', ic(b.dataset.quick, 20)) })
  const mascots = $('#hero-mascots')
  if (mascots) mascots.innerHTML = ['wortel', 'sawi', 'tomat', 'brokoli', 'telur'].map((k, i) => `<span class="mascot m${i}">${ic(k, 56)}</span>`).join('')

  renderFridge(); renderShop(); refresh(); loadFotos()
})()
