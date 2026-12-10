// Kulkasku - tanggal hari ini dan cuaca sesuai lokasi.
// Cuaca dari Open-Meteo (gratis untuk non-komersial, lisensi CC BY 4.0), lewat endpoint /api/cuaca.
;(function (root) {
  // Kode cuaca WMO -> [keterangan, ikon]
  const WMO = {
    0: ['Cerah', 'cerah'], 1: ['Cerah berawan', 'berawan'], 2: ['Berawan sebagian', 'berawan'], 3: ['Mendung', 'mendung'],
    45: ['Berkabut', 'kabut'], 48: ['Kabut beku', 'kabut'],
    51: ['Gerimis ringan', 'hujan'], 53: ['Gerimis', 'hujan'], 55: ['Gerimis lebat', 'hujan'],
    56: ['Gerimis beku', 'hujan'], 57: ['Gerimis beku', 'hujan'],
    61: ['Hujan ringan', 'hujan'], 63: ['Hujan sedang', 'hujan'], 65: ['Hujan lebat', 'hujan'],
    66: ['Hujan beku', 'hujan'], 67: ['Hujan beku', 'hujan'],
    71: ['Salju ringan', 'kabut'], 73: ['Salju', 'kabut'], 75: ['Salju lebat', 'kabut'], 77: ['Butiran salju', 'kabut'],
    80: ['Hujan lokal ringan', 'hujan'], 81: ['Hujan lokal', 'hujan'], 82: ['Hujan lokal lebat', 'hujan'],
    85: ['Hujan salju', 'kabut'], 86: ['Hujan salju lebat', 'kabut'],
    95: ['Badai petir', 'badai'], 96: ['Badai petir & hujan es', 'badai'], 99: ['Badai petir & hujan es', 'badai'],
  }

  function describe(code, isDay) {
    const [teks, jenis] = WMO[code] || ['Cuaca tidak diketahui', 'berawan']
    const ikon = !isDay && (jenis === 'cerah' || jenis === 'berawan') ? 'malam' : jenis
    return { teks, ikon: 'cuaca-' + ikon, jenis }
  }

  function tip(jenis, suhu, isDay) {
    if (jenis === 'hujan' || jenis === 'badai') return 'Lagi hujan, enaknya masak yang berkuah hangat seperti sayur sop atau soto ayam.'
    if (suhu !== null && suhu >= 31) return 'Cuaca panas, cocok masak yang segar seperti sayur asem atau tumis kangkung.'
    if (!isDay) return 'Sudah malam, masak yang ringan dan cepat saja, misalnya telur dadar atau mi rebus.'
    if (suhu !== null && suhu <= 22) return 'Udara sejuk, pas untuk opor atau bubur ayam yang menghangatkan.'
    return 'Cuaca bersahabat, waktunya ke dapur dan masak untuk keluarga!'
  }

  function formatDate(d) {
    return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }

  function forecastUrl(lat, lon) {
    return '/api/cuaca?lat=' + lat.toFixed(2) + '&lon=' + lon.toFixed(2)
  }

  const api = { describe, tip, formatDate, forecastUrl }
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return }
  root.KulkasCuaca = api
  if (typeof document === 'undefined') return

  // ---- Bagian browser ----
  const $ = (s) => document.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const ic = (n, size) => (root.KulkasIcons ? root.KulkasIcons.svg(n, size) : '')
  const CACHE = 'kulkasku:cuaca'
  const PREF = 'kulkasku:pakai-gps'

  function renderDate() {
    const el = $('#today-date')
    if (el) el.textContent = formatDate(new Date())
  }

  async function lokasiIp() {
    try {
      const r = await fetch('/api/lokasi')
      return r.ok ? await r.json() : {}
    } catch { return {} }
  }

  function posisiGps() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('tidak didukung'))
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
        reject,
        { timeout: 10000, maximumAge: 30 * 60 * 1000 },
      )
    })
  }

  function render(data, kota, sumber) {
    const cur = data.current || {}
    const daily = data.daily || {}
    const isDay = cur.is_day !== 0
    const suhu = typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null
    const d = describe(cur.weather_code, isDay)
    const max = daily.temperature_2m_max && Math.round(daily.temperature_2m_max[0])
    const min = daily.temperature_2m_min && Math.round(daily.temperature_2m_min[0])
    $('#weather').innerHTML =
      `${ic(d.ikon, 48)}<div class="w-text"><strong>${suhu === null ? '–' : suhu + '°C'}</strong><span>${esc(d.teks)}</span>` +
      `<small>${kota ? '📍 ' + esc(kota) + (sumber === 'ip' ? ' (perkiraan)' : '') : ''}${max !== undefined && min !== undefined && !isNaN(max) ? ` · ${min}° / ${max}°` : ''}</small></div>`
    $('#weather-tip').textContent = tip(d.jenis, suhu, isDay)
  }

  function gagal(pesan) {
    $('#weather').innerHTML = `<span class="muted-light">${esc(pesan)}</span>`
    $('#weather-tip').textContent = ''
  }

  async function muat(pakaiGps) {
    const btn = $('#loc-btn')
    try {
      const ip = await lokasiIp()
      let pos = null, sumber = 'ip'
      if (pakaiGps) {
        try { pos = await posisiGps(); sumber = 'gps' } catch {
          localStorage.removeItem(PREF)
          if (btn) btn.hidden = false
        }
      }
      if (!pos && typeof ip.lat === 'number' && typeof ip.lon === 'number') pos = { lat: ip.lat, lon: ip.lon }
      if (!pos) return gagal('Lokasi belum diketahui. Tekan "Pakai lokasi tepat".')
      const kota = sumber === 'gps' ? (ip.kota ? 'Sekitar ' + ip.kota : 'Lokasimu') : ip.kota

      const key = pos.lat.toFixed(2) + ',' + pos.lon.toFixed(2)
      let cached = null
      try { cached = JSON.parse(sessionStorage.getItem(CACHE)) } catch {}
      let data
      if (cached && cached.key === key && Date.now() - cached.t < 30 * 60 * 1000) data = cached.data
      else {
        const r = await fetch(forecastUrl(pos.lat, pos.lon))
        if (!r.ok) throw new Error('HTTP ' + r.status)
        data = await r.json()
        sessionStorage.setItem(CACHE, JSON.stringify({ key, t: Date.now(), data }))
      }
      render(data, kota, sumber)
      if (btn && sumber === 'gps') btn.hidden = true
    } catch {
      gagal('Cuaca belum bisa dimuat. Coba lagi nanti.')
    }
  }

  function init() {
    renderDate()
    // Perbarui tanggal setiap menit, berguna kalau halaman dibiarkan terbuka melewati tengah malam.
    setInterval(renderDate, 60 * 1000)
    const btn = $('#loc-btn')
    const pakaiGps = localStorage.getItem(PREF) === '1'
    if (btn) {
      if (pakaiGps) btn.hidden = true
      btn.addEventListener('click', () => {
        localStorage.setItem(PREF, '1')
        $('#weather').innerHTML = '<span class="muted-light">Mencari lokasimu…</span>'
        muat(true)
      })
    }
    muat(pakaiGps)
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})(typeof window !== 'undefined' ? window : globalThis)
