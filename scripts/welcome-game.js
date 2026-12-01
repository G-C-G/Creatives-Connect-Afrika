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
