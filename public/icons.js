// Kulkasku - ikon bahan bergaya kawaii (gambar orisinal, SVG inline).
// Dipakai di browser lewat window.KulkasIcons dan bisa di-require di Node untuk tes.
;(function (root) {
  const INK = '#3a2418'

  // Wajah: dua mata, senyum, dan pipi merona.
  function face(x, y, s) {
    s = s || 1
    const e = 4.6 * s
    return (
      `<circle cx="${x - e}" cy="${y}" r="${1.7 * s}" fill="${INK}"/>` +
      `<circle cx="${x + e}" cy="${y}" r="${1.7 * s}" fill="${INK}"/>` +
      `<circle cx="${x - e + 0.6 * s}" cy="${y - 0.6 * s}" r="${0.55 * s}" fill="#fff"/>` +
      `<circle cx="${x + e + 0.6 * s}" cy="${y - 0.6 * s}" r="${0.55 * s}" fill="#fff"/>` +
      `<path d="M${x - 2.2 * s} ${y + 2.4 * s} q${2.2 * s} ${2.4 * s} ${4.4 * s} 0" stroke="${INK}" stroke-width="${1.3 * s}" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="${x - e - 2 * s}" cy="${y + 2.6 * s}" rx="${1.9 * s}" ry="${1.1 * s}" fill="#ff7a8a" opacity=".55"/>` +
      `<ellipse cx="${x + e + 2 * s}" cy="${y + 2.6 * s}" rx="${1.9 * s}" ry="${1.1 * s}" fill="#ff7a8a" opacity=".55"/>`
    )
  }

  const bottle = (c, label) =>
    `<rect x="19" y="4" width="10" height="7" rx="2" fill="${INK}"/><path d="M20 11h8v5c5 2 8 6 8 11v13a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V27c0-5 3-9 8-11z" fill="${c}"/><rect x="14" y="24" width="20" height="13" rx="3" fill="${label}"/>` +
    face(24, 29, 0.75)
  const bulb = (c, stroke, line) =>
    `<path d="M24 5c1 4 3 7 6 9 7 4 11 9 11 16 0 8-7 13-17 13S7 38 7 30c0-7 4-12 11-16 3-2 5-5 6-9z" fill="${c}" stroke="${stroke}" stroke-width="1.2"/><path d="M24 14v4M18 17c-3 4-4 8-4 12M30 17c3 4 4 8 4 12" stroke="${line}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".6"/><path d="M20 44l-1 3M24 44v3M28 44l1 3" stroke="#c9a27a" stroke-width="1.2" stroke-linecap="round"/>` +
    face(24, 30, 0.85)
  const leaf = (c, vein) =>
    `<path d="M24 45C10 40 6 26 12 14 16 7 22 4 24 3c2 1 8 4 12 11 6 12 2 26-12 31z" fill="${c}"/><path d="M24 44V35M24 18V9" stroke="${vein}" stroke-width="1.4" stroke-linecap="round"/>` +
    face(24, 26, 0.8)
  const bowl = (top) =>
    top + `<path d="M5 25h38c0 10-8 18-19 18S5 35 5 25z" fill="#ff8a5c"/><path d="M15 43h18" stroke="#e8553d" stroke-width="3" stroke-linecap="round"/>` + face(24, 32, 0.8)
  const rhizome = (c, s) =>
    `<path d="M8 30c-3-6 2-11 7-10 1-5 7-8 11-5 4-4 11-2 12 3 5 1 7 7 3 11 2 5-3 9-8 7-3 4-10 4-13 0-5 2-11-1-12-6z" fill="${c}" stroke="${s}" stroke-width="1.2"/>` +
    face(24, 28, 0.8)
  const pod = (c, d) =>
    `<path d="M9 40C6 37 8 33 12 30l20-20c3-3 7-4 9-2s1 6-2 9L19 37c-3 4-7 6-10 3z" fill="${c}"/><circle cx="16" cy="32" r="2.4" fill="${d}" opacity=".5"/><circle cx="31" cy="17" r="2.4" fill="${d}" opacity=".5"/><path d="M39 9l4-5" stroke="#4e8f3a" stroke-width="2" stroke-linecap="round"/>` +
    face(23, 25, 0.75)

  const ICONS = {
    telur: `<ellipse cx="24" cy="26" rx="14" ry="18" fill="#fffaf0" stroke="#f0d9b5" stroke-width="1.5"/><ellipse cx="19" cy="17" rx="3" ry="5" fill="#fff" opacity=".9"/>` + face(24, 29),
    tahu: `<rect x="7" y="11" width="34" height="30" rx="7" fill="#fff3c4" stroke="#e8cf7d" stroke-width="1.5"/><rect x="7" y="11" width="34" height="7" rx="4" fill="#ffe89a"/>` + face(24, 29),
    tempe: `<rect x="5" y="13" width="38" height="25" rx="6" fill="#ecd099"/><g fill="#c79a52"><circle cx="11" cy="18" r="1.5"/><circle cx="37" cy="17" r="1.5"/><circle cx="12" cy="33" r="1.5"/><circle cx="36" cy="33" r="1.5"/><circle cx="24" cy="17" r="1.2"/><circle cx="30" cy="35" r="1.2"/></g>` + face(24, 26),
    ayam: `<g stroke="#d9bf9a" stroke-width="1.2"><path d="M8 10l8 8" stroke-width="7" stroke-linecap="round"/><circle cx="6" cy="10" r="3.6" fill="#fffaf0"/><circle cx="10" cy="6" r="3.6" fill="#fffaf0"/></g><path d="M8 10l8 8" stroke="#fffaf0" stroke-width="4.6" stroke-linecap="round"/><ellipse cx="28" cy="28" rx="15" ry="13" transform="rotate(35 28 28)" fill="#e9a35b"/><ellipse cx="23" cy="22" rx="5" ry="3" transform="rotate(35 23 22)" fill="#f7c48a"/>` + face(29, 29, 0.85),
    'daging sapi': `<path d="M8 22c0-9 9-15 19-14 10 1 16 8 15 17-1 10-10 16-20 15C13 39 8 31 8 22z" fill="#e0605a"/><path d="M13 16c6-5 18-6 24 0" stroke="#ffd6cc" stroke-width="3" fill="none" stroke-linecap="round"/>` + face(25, 26),
    ikan: `<path d="M34 24l11-9v18z" fill="#5aa6dc"/><ellipse cx="21" cy="24" rx="16" ry="11" fill="#7cc0ec"/><path d="M22 14c2 3 2 17 0 20" stroke="#5aa6dc" stroke-width="1.4" fill="none" opacity=".6"/>` + face(15, 23, 0.8),
    udang: `<path d="M35 13A13 13 0 1 0 33 38" stroke="#ff8a5c" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M33 38l8 3-3 6z" fill="#ff8a5c"/><path d="M27 15l-2 6M33 22l-5 3M16 37l1-6" stroke="#ffb796" stroke-width="1.5" stroke-linecap="round"/><path d="M36 10l8-6M36 12l9-1" stroke="#e8553d" stroke-width="1.2" stroke-linecap="round"/>` + face(18, 23, 0.7),
    nasi: bowl(`<path d="M7 26c0-9 8-15 17-15s17 6 17 15z" fill="#fff"/><g fill="#efe6d6"><ellipse cx="15" cy="19" rx="1.6" ry=".9"/><ellipse cx="24" cy="15" rx="1.6" ry=".9"/><ellipse cx="32" cy="19" rx="1.6" ry=".9"/><ellipse cx="20" cy="22" rx="1.6" ry=".9"/></g>`),
    mi: bowl(`<path d="M7 26c0-8 8-13 17-13s17 5 17 13z" fill="#ffd56b"/><path d="M10 21q3-4 6 0t6 0 6 0 6 0 6 0M9 25q3-4 6 0t6 0 6 0 6 0 6 0" stroke="#e8b33e" stroke-width="1.4" fill="none"/><path d="M33 4l-8 18M39 6l-11 16" stroke="#b07a4a" stroke-width="2" stroke-linecap="round"/>`),
    sawi: `<path d="M24 46c-8 0-11-6-11-13V22h22v11c0 7-3 13-11 13z" fill="#e6f5cf"/><path d="M13 24C6 18 8 6 16 4c3-1 6 1 8 3 2-2 5-4 8-3 8 2 10 14 3 20-3 3-19 3-22 0z" fill="#5fba5a"/><path d="M24 8v16M17 9c0 5 2 10 5 14M31 9c0 5-2 10-5 14" stroke="#3f9a43" stroke-width="1.2" fill="none" stroke-linecap="round"/>` + face(24, 34, 0.8),
    kubis: `<circle cx="24" cy="26" r="18" fill="#b5df95"/><path d="M10 20c6-6 22-6 28 0M24 9c-5 6-5 28 0 34" stroke="#8cc46a" stroke-width="1.5" fill="none"/><path d="M8 26c-2-8 3-15 9-17" stroke="#8cc46a" stroke-width="3" fill="none" stroke-linecap="round"/>` + face(24, 29),
    brokoli: `<path d="M19 30h10l2 14H17z" fill="#a7d98a"/><g fill="#3f9a43"><circle cx="14" cy="20" r="9"/><circle cx="34" cy="20" r="9"/><circle cx="24" cy="13" r="10"/><circle cx="24" cy="25" r="10"/></g><g fill="#58b25a"><circle cx="18" cy="12" r="2"/><circle cx="30" cy="15" r="2"/><circle cx="12" cy="22" r="1.8"/></g>` + face(24, 24, 0.85),
    wortel: `<path d="M22 9c-4-3-7-6-7-6 4 0 7 2 9 4 1-3 4-5 7-6-1 3-3 6-6 8z" fill="#4fae4c"/><path d="M12 14c4-4 20-4 24 0 3 3 0 14-6 24-3 5-5 8-6 8s-3-3-6-8C12 28 9 17 12 14z" fill="#ff8c3a"/><path d="M15 31h4M30 25h3M20 38h3" stroke="#e8701e" stroke-width="1.4" stroke-linecap="round"/>` + face(24, 21, 0.9),
    kentang: `<path d="M7 27c-1-10 7-17 17-17 11 0 18 6 17 16-1 11-9 16-18 16S8 37 7 27z" fill="#ddb06c"/><g fill="#b9884a"><circle cx="13" cy="22" r="1.2"/><circle cx="36" cy="33" r="1.3"/><circle cx="33" cy="16" r="1"/></g>` + face(24, 27),
    tomat: `<circle cx="24" cy="27" r="17" fill="#ff5a4f"/><path d="M24 12l-4-6 4 3 4-3-4 6 8-2-6 5h-4l-6-5z" fill="#4fae4c"/><ellipse cx="16" cy="20" rx="3" ry="4" fill="#fff" opacity=".35"/>` + face(24, 29),
    cabai: `<path d="M30 8c-3 0-5 2-5 4" stroke="#4e8f3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 12c5-2 12 0 13 6 2 11-8 22-24 27-3 1-4-1-2-3 8-7 9-16 7-24 0-3 2-5 6-6z" fill="#e8322c"/><path d="M26 15c2 1 4 3 4 6" stroke="#ff7b70" stroke-width="2" fill="none" stroke-linecap="round"/>` + face(25, 24, 0.75),
    'cabai rawit': `<path d="M28 6l-3 6" stroke="#4e8f3a" stroke-width="3" stroke-linecap="round"/><path d="M20 13c4-3 10-2 10 4 0 9-5 19-12 26-2 2-4 1-3-1 3-8 2-17 1-22-1-3 1-5 4-7z" fill="#ff6a1f"/>` + face(22, 24, 0.7),
    'bawang merah': bulb('#b65aa6', '#94407f', '#e3a3d8'),
    'bawang putih': bulb('#fbf5ea', '#e0d2bb', '#d6c4a6'),
    'bawang bombai': bulb('#eab36c', '#c98d45', '#fff3dc'),
    jagung: `<path d="M10 40c-3-10 3-28 14-34 11 6 17 24 14 34z" fill="#ffd23f"/><g stroke="#e8b31b" stroke-width="1"><path d="M14 20h20M12 28h24M12 35h24M19 12v26M24 8v30M29 12v26"/></g><path d="M8 46c0-10 2-18 8-22-2 8 2 16 8 22zM40 46c0-10-2-18-8-22 2 8-2 16-8 22z" fill="#6ec05a"/>` + face(24, 24, 0.85),
    terung: `<path d="M30 7c2-2 6-2 8 0" stroke="#4e8f3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M27 10c6-2 13 3 11 11-3 11-11 22-22 23-7 1-10-5-7-11 4-7 10-9 12-15 1-4 2-7 6-8z" fill="#7a4fb0"/><path d="M26 10c3 2 9 2 12 0-1 4-5 6-8 5z" fill="#4fae4c"/>` + face(22, 30, 0.8),
    buncis: pod('#7cc95e', '#4e8f3a'),
    'kacang panjang': pod('#8fd16f', '#4e8f3a'),
    'labu siam': `<path d="M24 6c6 0 9 5 9 10 6 3 9 9 8 16-1 8-8 12-17 12S8 40 7 32c-1-7 2-13 8-16 0-5 3-10 9-10z" fill="#c7e6a0" stroke="#a5cf78" stroke-width="1.2"/><path d="M24 6v-3" stroke="#6b9a45" stroke-width="2" stroke-linecap="round"/>` + face(24, 29),
    santan: `<circle cx="24" cy="26" r="18" fill="#8a5a3b"/><circle cx="24" cy="26" r="13" fill="#fffaf0"/><g fill="#5f3c26"><circle cx="17" cy="11" r="1.3"/><circle cx="24" cy="9" r="1.3"/><circle cx="31" cy="11" r="1.3"/></g>` + face(24, 27),
    'kecap manis': bottle('#4a2a1d', '#ffd56b'),
    'kecap asin': bottle('#5c3a2a', '#ffefc2'),
    'saus tomat': bottle('#e8322c', '#fff3dc'),
    'saus sambal': bottle('#ff5a1f', '#fff3dc'),
    'saus tiram': bottle('#6b3e2a', '#ffd6a0'),
    jahe: rhizome('#e7c48f', '#c89f5f'),
    kunyit: rhizome('#f5a623', '#d4850c'),
    lengkuas: rhizome('#f3dcc0', '#d9b48a'),
    daun: leaf('#5fba5a', '#3f9a43'),
    serai: `<path d="M18 46V14c0-5 2-9 4-11M24 46V10c0-4 1-7 3-9M30 46V16c0-4 3-8 6-10" stroke="#8fcf6a" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="14" y="30" width="20" height="16" rx="5" fill="#f2f0c9"/>` + face(24, 37, 0.7),
    'jeruk nipis': `<circle cx="24" cy="26" r="17" fill="#9bd65a"/><circle cx="24" cy="26" r="12" fill="#d7f0a8" opacity=".5"/><path d="M24 9c2-3 6-4 8-3-1 3-4 5-8 3z" fill="#4fae4c"/>` + face(24, 27),
    pisang: `<path d="M8 14c4 18 18 28 34 24 2-1 2-3 0-3-14 0-24-9-28-23-1-3-5-2-6 2z" fill="#ffd93f"/><path d="M8 14l-2-4" stroke="#6b4a2a" stroke-width="3" stroke-linecap="round"/><path d="M40 37l4 1" stroke="#6b4a2a" stroke-width="3" stroke-linecap="round"/>` + face(25, 26, 0.75),
    susu: `<path d="M14 14l5-8h10l5 8v28a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" fill="#fff" stroke="#cfe3f5" stroke-width="1.5"/><path d="M14 26h20v12H14z" fill="#6fb3e8"/><path d="M19 6h10" stroke="#6fb3e8" stroke-width="3" stroke-linecap="round"/>` + face(24, 20, 0.75),
    keju: `<path d="M5 36l32-24 6 6v18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#ffd24c"/><path d="M5 36h38" stroke="#f2b51f" stroke-width="1.5"/><g fill="#f2b51f"><circle cx="34" cy="22" r="2.5"/><circle cx="14" cy="34" r="0"/><circle cx="39" cy="33" r="2"/></g>` + face(22, 32, 0.8),
    'roti tawar': `<path d="M9 18c-5-1-6-12 4-13 4 0 7 2 11 2s7-2 11-2c10 1 9 12 4 13v24a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#d99a52"/><path d="M12 19c-3-1-4-9 3-9 3 0 6 2 9 2s6-2 9-2c7 0 6 8 3 9v22H12z" fill="#fff1d6"/>` + face(24, 28),
    sosis: `<rect x="5" y="16" width="38" height="17" rx="8.5" fill="#e8685a"/><path d="M5 24.5H2M43 24.5h3" stroke="#c4473a" stroke-width="3" stroke-linecap="round"/><path d="M12 20q6-2 12 0" stroke="#ffb3a6" stroke-width="2" fill="none" stroke-linecap="round"/>` + face(24, 25, 0.85),
    bakso: `<circle cx="24" cy="26" r="17" fill="#b5825a"/><g fill="#9a6a45"><circle cx="13" cy="21" r="1.5"/><circle cx="35" cy="20" r="1.5"/><circle cx="33" cy="35" r="1.3"/></g><ellipse cx="17" cy="16" rx="4" ry="2.5" fill="#d9a77c" opacity=".7"/>` + face(24, 27),
    tepung: `<path d="M12 14c-3 6-4 22-1 28 1 3 25 3 26 0 3-6 2-22-1-28z" fill="#fbf7ef" stroke="#e5d7bf" stroke-width="1.5"/><path d="M12 14c2-3 22-3 24 0M16 8l4 5 4-4 4 4 4-5" stroke="#d6b98a" stroke-width="1.6" fill="none" stroke-linecap="round"/>` + face(24, 30),
    mentega: `<path d="M6 22l8-8h28v20l-8 8H6z" fill="#ffe27a"/><path d="M6 22h28v20M34 22l8-8" stroke="#f2c42f" stroke-width="1.4" fill="none"/>` + face(20, 31, 0.8),
    'kacang tanah': `<path d="M24 5c7 0 11 5 11 11 0 4-3 6-3 8s3 4 3 8c0 6-4 11-11 11s-11-5-11-11c0-4 3-6 3-8s-3-4-3-8C13 10 17 5 24 5z" fill="#e3bd82" stroke="#c99c5a" stroke-width="1.2"/>` + face(24, 31, 0.8),
    pandan: leaf('#2f9e5b', '#1f7a43'),
    kemangi: leaf('#6fc46a', '#3f9a43'),
    seledri: leaf('#8fd16f', '#5aa83e'),
    'daun bawang': `<path d="M20 46V20c0-6-3-12-6-17M28 46V18c0-6 3-11 6-15" stroke="#5fba5a" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="15" y="30" width="18" height="16" rx="6" fill="#f3f7e8"/>` + face(24, 37, 0.7),
    rempah: `<rect x="12" y="8" width="24" height="7" rx="3" fill="#e8553d"/><path d="M13 15h22v25a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4z" fill="#fff4e6" stroke="#e8cbb0" stroke-width="1.2"/><path d="M13 32h22v8a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4z" fill="#c98a4b"/>` + face(24, 24, 0.8),
    kelapa: null,
    // Ikon cuaca
    'cuaca-cerah': `<g stroke="#ffb31a" stroke-width="3" stroke-linecap="round"><path d="M24 2v5M24 41v5M2 24h5M41 24h5M8.4 8.4l3.6 3.6M36 36l3.6 3.6M8.4 39.6l3.6-3.6M36 12l3.6-3.6"/></g><circle cx="24" cy="24" r="13" fill="#ffd23f"/>` + face(24, 25, 0.85),
    'cuaca-berawan': `<g stroke="#ffb31a" stroke-width="2.5" stroke-linecap="round"><path d="M16 3v4M5 14h4M7.5 6.5l2.8 2.8M24.5 6.5l-2.8 2.8"/></g><circle cx="16" cy="15" r="8" fill="#ffd23f"/><path d="M13 40c-5 0-9-3.6-9-8 0-4 3-7.4 7-8 1-6 6-10 12-10 6.5 0 11.5 4.6 12 10.5 4.5.5 8 4 8 7.8 0 4.3-3.8 7.7-8.5 7.7z" fill="#fff" stroke="#d6e4f0" stroke-width="1.5"/>` + face(25, 31, 0.8),
    'cuaca-mendung': `<path d="M12 41c-5.5 0-10-3.8-10-8.5 0-4.3 3.3-7.8 7.7-8.4C11 17.6 16.6 13 23.3 13c7.2 0 12.8 5 13.3 11.5 5 .5 8.9 4.3 8.9 8.4 0 4.6-4.2 8.1-9.4 8.1z" fill="#c9d6e3"/><path d="M33 12c1-3.5 4-5.5 7.5-5.5 4.3 0 7.5 3.2 7.5 7.2 0 1.5-.5 2.8-1.3 3.8" fill="#e3ebf3"/>` + face(24, 31, 0.85),
    'cuaca-hujan': `<path d="M12 32c-5.5 0-10-3.6-10-8 0-4 3.3-7.4 7.7-8C11 10 16.6 5.5 23.3 5.5c7.2 0 12.8 4.8 13.3 11 5 .5 8.9 4 8.9 7.8 0 4.4-4.2 7.7-9.4 7.7z" fill="#a9c4de"/><g stroke="#4a90e2" stroke-width="3" stroke-linecap="round"><path d="M14 37l-2 6M24 37l-2 7M34 37l-2 6"/></g>` + face(24, 22, 0.8),
    'cuaca-badai': `<path d="M12 30c-5.5 0-10-3.6-10-8 0-4 3.3-7.4 7.7-8C11 8 16.6 3.5 23.3 3.5c7.2 0 12.8 4.8 13.3 11 5 .5 8.9 4 8.9 7.8 0 4.4-4.2 7.7-9.4 7.7z" fill="#8a9bb3"/><path d="M26 30l-7 9h6l-4 8 10-11h-6l4-6z" fill="#ffd23f"/><g stroke="#4a90e2" stroke-width="2.5" stroke-linecap="round"><path d="M12 35l-2 5M38 35l-2 5"/></g>` + face(24, 20, 0.8),
    'cuaca-kabut': `<path d="M12 28c-5.5 0-10-3.6-10-8 0-4 3.3-7.4 7.7-8C11 6 16.6 2 23.3 2c7.2 0 12.8 4.8 13.3 11 5 .5 8.9 4 8.9 7.8 0 4.4-4.2 7.3-9.4 7.3z" fill="#dfe6ee"/><g stroke="#b8c6d6" stroke-width="3" stroke-linecap="round"><path d="M6 35h30M12 41h30M8 47h22"/></g>` + face(24, 18, 0.8),
    'cuaca-malam': `<path d="M30 6a18 18 0 1 0 12 28A15 15 0 0 1 30 6z" fill="#ffe27a"/><g fill="#ffe27a"><circle cx="40" cy="10" r="1.6"/><circle cx="44" cy="20" r="1.1"/></g>` + face(22, 27, 0.85),
    lainnya: `<path d="M24 46V26" stroke="#6b9a45" stroke-width="3" stroke-linecap="round"/><path d="M24 28C14 30 7 24 7 14c10 0 17 5 17 14zM24 24c0-10 7-17 17-17 0 10-7 17-17 17z" fill="#6fc46a"/><circle cx="24" cy="32" r="9" fill="#a6dc85"/>` + face(24, 32, 0.7),
  }
  ICONS.kelapa = ICONS.santan

  // Nama bahan -> kunci ikon. Urutan penting: yang lebih spesifik dicek dulu.
  const RULES = [
    ['cabai rawit', 'cabai rawit'], ['cabe rawit', 'cabai rawit'],
    ['bawang merah', 'bawang merah'], ['bawang putih', 'bawang putih'], ['bawang bombai', 'bawang bombai'], ['bombay', 'bawang bombai'],
    ['daun bawang', 'daun bawang'], ['prei', 'daun bawang'], ['daun pandan', 'pandan'], ['daun', 'daun'],
    ['kecap asin', 'kecap asin'], ['kecap', 'kecap manis'],
    ['saus tomat', 'saus tomat'], ['saus sambal', 'saus sambal'], ['saus tiram', 'saus tiram'], ['saus', 'saus sambal'],
    ['kacang panjang', 'kacang panjang'], ['kacang tanah', 'kacang tanah'], ['kacang', 'kacang tanah'],
    ['labu siam', 'labu siam'], ['jeruk', 'jeruk nipis'], ['roti', 'roti tawar'],
    ['telur', 'telur'], ['telor', 'telur'], ['tahu', 'tahu'], ['tempe', 'tempe'], ['ayam', 'ayam'],
    ['sapi', 'daging sapi'], ['daging', 'daging sapi'], ['kambing', 'daging sapi'],
    ['udang', 'udang'], ['ikan', 'ikan'], ['teri', 'ikan'], ['lele', 'ikan'], ['tongkol', 'ikan'], ['nila', 'ikan'],
    ['nasi', 'nasi'], ['beras', 'nasi'], ['bihun', 'mi'], ['mie', 'mi'], ['mi', 'mi'],
    ['kangkung', 'sawi'], ['bayam', 'sawi'], ['sawi', 'sawi'], ['pakcoy', 'sawi'], ['selada', 'sawi'],
    ['kembang kol', 'brokoli'], ['kubis', 'kubis'], ['kol', 'kubis'], ['brokoli', 'brokoli'],
    ['wortel', 'wortel'], ['kentang', 'kentang'], ['tomat', 'tomat'], ['cabai', 'cabai'], ['cabe', 'cabai'], ['lombok', 'cabai'],
    ['jagung', 'jagung'], ['terung', 'terung'], ['terong', 'terung'], ['buncis', 'buncis'],
    ['santan', 'santan'], ['kelapa', 'kelapa'],
    ['jahe', 'jahe'], ['kunyit', 'kunyit'], ['lengkuas', 'lengkuas'], ['laos', 'lengkuas'], ['temu', 'jahe'],
    ['serai', 'serai'], ['sereh', 'serai'], ['pandan', 'pandan'], ['kemangi', 'kemangi'], ['seledri', 'seledri'],
    ['pisang', 'pisang'], ['susu', 'susu'], ['keju', 'keju'], ['sosis', 'sosis'], ['bakso', 'bakso'],
    ['tepung', 'tepung'], ['maizena', 'tepung'], ['mentega', 'mentega'], ['margarin', 'mentega'],
    ['gula', 'rempah'], ['garam', 'rempah'], ['merica', 'rempah'], ['lada', 'rempah'], ['ketumbar', 'rempah'], ['kemiri', 'rempah'],
    ['pala', 'rempah'], ['cengkih', 'rempah'], ['kayu manis', 'rempah'], ['terasi', 'rempah'], ['asam', 'rempah'], ['kaldu', 'rempah'],
  ]

  function keyFor(name) {
    const n = String(name || '').toLowerCase().trim()
    if (ICONS[n]) return n
    for (const [kw, key] of RULES) {
      const re = new RegExp('(^|\\s)' + kw.replace(/\s+/g, '\\s+') + '(\\s|$)')
      if (re.test(n)) return key
    }
    return 'lainnya'
  }

  function svg(name, size) {
    size = size || 24
    return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${ICONS[keyFor(name)]}</svg>`
  }

  const api = { svg, keyFor, keys: Object.keys(ICONS) }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.KulkasIcons = api
})(typeof window !== 'undefined' ? window : globalThis)
