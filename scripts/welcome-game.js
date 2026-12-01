// The page shell for the welcome game (public/welcome.js does the work). Built into welcome.html by scripts/build-preview.js.
export function welcomePage({ collect = false, base = '' } = {}) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>CCA Tourist Trap: CCA 2026 welcome game</title>
<link rel="icon" href="static/logos/africa-accent.png">
<link rel="preload" href="static/fonts/instrument-serif-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="static/app.css">
${collect ? '<script src="static/collect.js" defer></script>' : ''}<script src="static/sfx.js" defer></script><script src="static/welcome.js" defer></script>
</head><body class="wg intro"><main class="wg-main"><div id="wg"></div><noscript><p style="padding:24px;font:600 16px system-ui">This game needs JavaScript. Please open it in your phone's browser.</p></noscript></main></body></html>
`;
}

// The photo credits the open licences ask for
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAMES = { renaissance: 'African Renaissance Monument, Dakar', arch22: 'Arch 22, Banjul', accra: 'Independence Arch, Accra', djenne: 'Great Mosque of Djenné', lalibela: 'Bet Giyorgis, Lalibela', zimbabwe: 'Great Zimbabwe', meroe: 'Pyramids of Meroë', pyramid: 'Great Pyramid of Giza', abusimbel: 'Abu Simbel temples', capecoast: 'Cape Coast Castle', eljem: 'Amphitheatre of El Jem', hassan: 'Hassan II Mosque, Casablanca' };
export function creditsPage(list) {
  const rows = list.map((c) => `<li><b>${esc(NAMES[c.key] || c.key)}</b><br>Photo: ${esc(c.artist)}, <a href="${esc(c.page)}">${esc(c.license)}</a> via Wikimedia Commons. Cropped and resized.</li>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Photo credits</title><link rel="stylesheet" href="static/app.css"></head><body class="wg"><main class="wg-main"><h1 class="wg-title" style="font-size:36px">Photo credits</h1><ul class="wg-credits">${rows}</ul><p><a class="wg-btn" style="display:block;text-align:center;text-decoration:none" href="welcome.html">Back to the game</a></p></main></body></html>
`;
}
