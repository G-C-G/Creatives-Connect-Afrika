// Progressive enhancement. Without JS the whole form is one long page and still submits.
(function () {
  var doc = document, root = doc.documentElement;
  var IS_FR = doc.documentElement.lang === 'fr';
  var T = IS_FR ? { network: 'Envoi impossible. Vos r\u00e9ponses sont enregistr\u00e9es sur ce t\u00e9l\u00e9phone. Appuyez de nouveau sur Valider pour r\u00e9essayer.', fix: 'Veuillez compl\u00e9ter la question surlign\u00e9e.', max3: 'Vous pouvez en choisir 3 au maximum.' }
    : { network: 'Could not send. Your answers are saved on this phone. Tap Submit again to retry.', fix: 'Please complete the highlighted question.', max3: 'You can pick 3 at most.' };
  function fold(x) { return String(x || '').normalize ? String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '') : String(x || ''); }
  function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, SFX = window.CCASfx;
  // a small Sound pill on the questions and the ending (the opening has its own line instead)
  function ensurePill() {
    if (!SFX || doc.querySelector('.snd') || !doc.querySelector('main.wizard, main.cliff')) return;
    var pill = doc.createElement('button'); pill.type = 'button'; pill.className = 'snd';
    var pillLabel = function () { pill.textContent = SFX.isOn() ? 'Sound on' : 'Sound off'; };
    pill.addEventListener('click', function () { SFX.toggle(); pillLabel(); }); pillLabel(); doc.body.appendChild(pill);
  }
  ensurePill();
  // the opening title says "Before we begin" in one written African language after another. Edit this list freely; every line needs a native speaker's check before launch.
  var GREET = [['Before we begin', 'English', 'en'], ['Kabla ya kuanza', 'Swahili', 'sw'], ['K\u00ed a t\u00f3 b\u1eb9\u0300r\u1eb9\u0300', 'Yoruba', 'yo'], ['Avant de commencer', 'French', 'fr'],
    ['Kafin mu fara', 'Hausa', 'ha'], ['Ngaphambi kokuba siqale', 'Zulu', 'zu'], ['\u0642\u0628\u0644 \u0623\u0646 \u0646\u0628\u062f\u0623', 'Arabic', 'ar', 1], ['Ansa na y\u025br\u025bhy\u025b ase\u025b', 'Twi', 'tw'],
    ['\u12a8\u121d\u1300\u1218\u122b\u127b\u1295 \u1260\u134a\u1275', 'Amharic', 'am'], ['Tupu any\u1ecb amalite', 'Igbo', 'ig'], ['Antes de come\u00e7armos', 'Portuguese', 'pt'], ['Phambi kokuba siqale', 'Xhosa', 'xh'],
    ['Balaa nu t\u00e0mbalee', 'Wolof', 'wo'], ['Ka hor intaynaan bilaabin', 'Somali', 'so'], ['Mbere yo gutangira', 'Kinyarwanda', 'rw'], ['Voordat ons begin', 'Afrikaans', 'af'], ['Liboso ya kobanda', 'Lingala', 'ln'], ['Pele re qala', 'Sesotho', 'st']];
  var cyc = doc.querySelector('.cyc');
  if (cyc && !calm) {
    var ct = cyc.querySelector('.cyc-text'), cl = cyc.querySelector('.cyc-lang'), gi = 0;
    // every language stays on ONE line: shrink the type a little until it fits
    var fit = function () { ct.style.fontSize = ''; var fs = parseFloat(getComputedStyle(ct).fontSize); while (ct.getBoundingClientRect().width > cyc.clientWidth && fs > 15) { fs -= 1; ct.style.fontSize = fs + 'px'; } };
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fit); fit();
    setInterval(function () {
      cyc.classList.add('out');
      setTimeout(function () {
        gi = (gi + 1) % GREET.length; var g = GREET[gi];
        ct.textContent = g[0]; cl.textContent = g[1]; ct.setAttribute('lang', g[2]); ct.setAttribute('dir', g[3] ? 'rtl' : 'ltr');
        fit(); cyc.classList.remove('out');
      }, 320);
    }, 2800);
  }
  // the opening: "Sound on · Tap here for the full experience". Tapping plays the welcome motif so people can check their phone is ready.
  var sl = doc.querySelector('[data-soundline]');
  if (sl && SFX) {
    // honest label: until the music is really playing (phones wait for a first touch) it says so; once it plays it says Sound on
    var slLabel = function () { sl.textContent = !SFX.isOn() ? 'Turn sound on \u00b7 Tap here for the full experience' : (SFX.themePlaying() ? 'Sound on \u00b7 Tap here for the full experience' : 'Tap anywhere to start the music'); };
    setInterval(function () { if (doc.querySelector('main.landing')) slLabel(); }, 300);
    slLabel(); sl.addEventListener('click', function () { SFX.set(true); if (SFX.themePlaying()) { slLabel(); return; } SFX.welcome(); slLabel(); startSong(); });
  }
  // the welcome song plays as soon as the link opens. Phones usually refuse sound before a touch, so if it is refused it starts on the very first touch anywhere
  // (except the Let's go button). It carries on, low, under the questions.
  var theme = doc.querySelector('main.landing a.go');
  function startSong() { if (SFX && theme && SFX.isOn() && !SFX.themePlaying()) SFX.theme(theme.getAttribute('data-theme'), true); }
  if (SFX && theme) {
    SFX.prepare(theme.getAttribute('data-theme')); SFX.prepare(theme.getAttribute('data-next-theme'));
    var fxb = (theme.getAttribute('data-next-theme') || '').replace(/questions\.mp3$/, 'fx/'); if (fxb) { SFX.prepareFx(fxb + 'level-quiet.mp3'); SFX.prepareFx(fxb + 'level-stage.mp3'); SFX.prepareFx(fxb + 'wealth.mp3'); SFX.prepareFx(fxb + 'strength-5.mp3'); }
    startSong();
    // phones only count a finger LIFTING (touchend / pointerup / click) or a key as permission for sound, not the finger going down; keep trying until it is playing
    var first = function (e) { if (e.target && e.target.closest && e.target.closest('a.go')) return; startSong(); if (SFX.themePlaying()) ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { doc.removeEventListener(ev, first, true); }); };
    ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { doc.addEventListener(ev, first, true); });
  }
  // the ending: a low note as it starts, one hit as the big question lands
  // the ending: a low note as it starts, one hit as the big question lands, and a burst of confetti in the CCA colours with it. Runs on load and after the in-place swap.
  function confetti() {
    var cv = doc.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = window.innerWidth, H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; doc.body.appendChild(cv);
    var ctx = cv.getContext('2d'); if (!ctx) { cv.remove(); return; } ctx.scale(dpr, dpr);
    var cols = ['#D9252B', '#CC3C3C', '#4F8B4F', '#E2AC4A', '#CC9C54', '#111111'], P = [], i;
    for (i = 0; i < 160; i++) {
      var side = i % 3, x = side === 0 ? W * 0.12 : side === 1 ? W * 0.88 : W * 0.5, a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7, sp = 8 + Math.random() * 9;
      P.push({ x: x, y: H * 0.6, vx: Math.cos(a) * sp * (side === 0 ? 1.15 : side === 1 ? -1.15 : (Math.random() - 0.5) * 1.5), vy: Math.sin(a) * sp, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length] });
    }
    var t0 = Date.now(), DUR = 3800;
    (function frame() {
      var el = Date.now() - t0, alive = false; ctx.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.vy += 0.28; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        var fade = el > DUR - 900 ? Math.max(0, (DUR - el) / 900) : 1;
        if (p.y < H + 30 && fade > 0) { alive = true; ctx.save(); ctx.globalAlpha = fade; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
      });
      if (alive && el < DUR) requestAnimationFrame(frame); else if (cv.parentNode) cv.parentNode.removeChild(cv);
    })();
  }
  function initEnding() {
    if (doc.querySelector('main.cliff')) { try { setupSave(); setupYesNo(); } catch (x) {} }
    if (!doc.querySelector('main.cliff') || calm) return;
    if (SFX) { setTimeout(function () { SFX.cliff(); }, 250); setTimeout(function () { SFX.boom(); }, 2800); }
    setTimeout(confetti, 2800);
  }
  initEnding();
  // after "Lock it in" the ending replaces the questions in the SAME page, so the music keeps playing right through (it only stops when they leave the page)
  // ---- optional: send a readable copy of a finished onboarding to YOUR collector (a Google Sheet web app: see docs/COLLECT_TO_GOOGLE_SHEET.md). Only runs when the site was built with one. ----
  function labelOf(inp) { var s = inp && inp.nextElementSibling; if (!s) return ''; var n = s.firstChild; return String((n && n.nodeType === 3 ? n.textContent : s.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function sendRecord(rec) {
    var url = window.CCA_COLLECT_URL; if (!url) return Promise.resolve();
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(rec), keepalive: true }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); }).then(function (j) { if (!j || j.ok !== true) throw new Error('x'); });
  }
  function outbox() { try { return JSON.parse(load('cca-outbox') || '[]'); } catch (e) { return []; } }
  function flush() {
    var q = outbox(); if (!q.length || !window.CCA_COLLECT_URL) return;
    var rec = q[0]; sendRecord(rec).then(function () { var cur = outbox().filter(function (r) { return r.id !== rec.id; }); store('cca-outbox', cur.length ? JSON.stringify(cur) : null); flush(); }).catch(function () {});
  }
  function collect(form, code) {
    var v = function (n) { var e = form.elements[n]; return e && e.value ? e.value : ''; };
    var chosen = function (n) { var c = form.querySelector('input[name="' + n + '"]:checked'); return c ? labelOf(c) : ''; };
    var many = function (n) { return [].slice.call(form.querySelectorAll('input[name="' + n + '"]:checked')).map(labelOf).filter(Boolean); };
    var rec = { id: String(Date.now()) + Math.random().toString(36).slice(2, 7), time: new Date().toISOString(), code: code || '', language: doc.documentElement.lang || 'en',
      first_name: v('first_name'), surname: v('surname'), email: v('email'), country: v('country'),
      role: chosen('role') + (v('role_other') ? ': ' + v('role_other') : ''),
      activities: many('activity').concat([].slice.call(form.querySelectorAll('input[name="activity"][value^="custom:"]')).map(function (i) { return i.value.slice(7); })).join('; '),
      goals: many('goal').concat(v('goal_other') ? [v('goal_other')] : []).join('; '), memory: v('memory') };
    [].slice.call(form.querySelectorAll('input[name$="_stance"]')).forEach(function (i) {
      var id = i.name.replace(/^t_|_stance$/g, ''); if (rec[id + '_choice'] !== undefined) return;
      rec[id + '_choice'] = chosen('t_' + id + '_stance'); rec[id + '_strength'] = chosen('t_' + id + '_strength'); rec[id + '_level'] = chosen('t_' + id + '_level');
    });
    rec.consent = form.querySelector('input[name=consent_aggregate]:checked') ? 'yes' : '';
    keepResults(form, code, rec);   // this phone's own copy, for the "Email my results" and PDF buttons on the ending
    if (!window.CCA_COLLECT_URL) return;
    var q = outbox(); q.push(rec); store('cca-outbox', JSON.stringify(q)); flush();
  }
  flush();

  // ---- the ending: the person can email their results to Gold Coast Games or download them as a PDF (no server involved) ----
  var TXT = { en: { title: 'My CCA 2026 results', code: 'Code', name: 'Name', email: 'Email', country: 'Country', role: 'I am', work: 'I work in', goals: 'I want to leave with', memory: 'From my country\u2019s creative past', wants: 'Wants to know what everyone else thinks', yes: 'Yes', no: 'No', side: 'My side', strong: 'How strongly', out: 'Out loud', subject: 'My CCA 2026 results', note: 'Sent from my CCA 2026 onboarding.', sent: 'Your results have been sent to Gold Coast Games.', sending: 'Sending your results\u2026' },
              fr: { title: 'Mes r\u00e9sultats CCA 2026', code: 'Code', name: 'Nom', email: 'E-mail', country: 'Pays', role: 'Je suis', work: 'Je travaille dans', goals: 'Je veux repartir avec', memory: 'Du pass\u00e9 cr\u00e9atif de mon pays', wants: 'Veut savoir ce que pensent les autres', yes: 'Oui', no: 'Non', side: 'Mon camp', strong: '\u00c0 quel point', out: '\u00c0 voix haute', subject: 'Mes r\u00e9sultats CCA 2026', note: 'Envoy\u00e9 depuis mon onboarding CCA 2026.', sent: 'Vos r\u00e9sultats ont \u00e9t\u00e9 envoy\u00e9s \u00e0 Gold Coast Games.', sending: 'Envoi de vos r\u00e9sultats\u2026' } };
  function keepResults(form, code, rec) {
    var dil = {}, raw = function (n) { var c = form.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : ''; }, take = {};
    [].slice.call(form.querySelectorAll('input[name$="_stance"]')).forEach(function (i) {
      var id = i.name.replace(/^t_|_stance$/g, ''); if (dil[id]) return;
      var st = i.closest('[data-step]'), h2 = st && st.querySelector('h2.take'); dil[id] = h2 ? h2.textContent.replace(/\s+/g, ' ').trim() : id;
      take[id] = [raw('t_' + id + '_stance'), raw('t_' + id + '_strength'), raw('t_' + id + '_level')];
    });
    var data = { v: 1, code: code || '', at: new Date().toISOString(), lang: rec.language, name: (rec.first_name + ' ' + rec.surname).trim(), email: rec.email, country: rec.country, role: rec.role, work: rec.activities, goals: rec.goals, memory: rec.memory, takes: take };
    store('cca-last', JSON.stringify({ rec: rec, dil: dil, data: data }));
  }
  function resultsLines(L) {
    var X = TXT[L.rec.language === 'fr' ? 'fr' : 'en'], r = L.rec, out = [{ t: X.title, s: 20, b: 1 }, { t: ' ' }];
    [[X.code, r.code], [X.name, (r.first_name + ' ' + r.surname).trim()], [X.email, r.email], [X.country, r.country], [X.role, r.role], [X.work, r.activities], [X.goals, r.goals], [X.memory, r.memory], [X.wants, r.wants_results === 'yes' ? X.yes : r.wants_results === 'no' ? X.no : '']].forEach(function (p) { if (p[1]) out.push({ t: p[0] + ': ' + p[1], s: 11 }); });
    out.push({ t: ' ' });
    Object.keys(L.dil).forEach(function (id, i) {
      out.push({ t: (i + 1) + '. ' + L.dil[id], s: 11, b: 1 });
      out.push({ t: '    ' + X.side + ': ' + (r[id + '_choice'] || '-') + '   |   ' + X.strong + ': ' + (r[id + '_strength'] || '-') + '   |   ' + X.out + ': ' + (r[id + '_level'] || '-'), s: 10 });
    });
    return { lines: out, data: JSON.stringify(L.data), X: X };
  }
  // a small PDF made right on the phone (standard fonts, no library)
  function makePdf(lines, dataLine) {
    var W = 595, H = 842, M = 50, pages = [[]], y = H - M, fix = function (s) { return String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/[^\x00-\xff]/g, '?').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); };
    function put(text, size, bold) {
      var per = Math.floor((W - 2 * M) / (size * 0.52)), words = String(text).split(' '), line = '', rows = [];
      words.forEach(function (w) { if ((line + ' ' + w).length > per && line) { rows.push(line); line = w; } else line = line ? line + ' ' + w : w; }); rows.push(line);
      rows.forEach(function (row) { if (y < M + size) { pages.push([]); y = H - M; } if (row.trim()) pages[pages.length - 1].push('BT /F' + (bold ? 2 : 1) + ' ' + size + ' Tf ' + M + ' ' + y + ' Td (' + fix(row) + ') Tj ET'); y -= size * 1.45; });
    }
    lines.forEach(function (l) { put(l.t, l.s || 11, l.b); });
    y -= 8; put('DATA (for Gold Coast Games):', 7, 1);
    for (var k = 0; k < dataLine.length; k += 118) { if (y < M + 7) { pages.push([]); y = H - M; } pages[pages.length - 1].push('BT /F1 7 Tf ' + M + ' ' + y + ' Td (' + fix(dataLine.slice(k, k + 118)) + ') Tj ET'); y -= 9.5; }
    var objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'], kids = [];
    pages.forEach(function (pg, i) { var pn = objs.length + 1, cn = pn + 1, stream = pg.join('\n'); kids.push(pn + ' 0 R'); objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + cn + ' 0 R >>'); objs.push('<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream'); });
    objs[1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
    var pdf = '%PDF-1.4\n', offs = []; objs.forEach(function (o, i) { offs.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = pdf.length; pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n'; offs.forEach(function (o) { pdf += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
    var bytes = new Uint8Array(pdf.length); for (var i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 255;
    return new Blob([bytes], { type: 'application/pdf' });
  }
  function setupSave() {
    var box = doc.querySelector('[data-save]'); if (!box) return;
    if (box.getAttribute('data-ready')) { refreshSave(box); return; }
    var L = null; try { L = JSON.parse(load('cca-last') || 'null'); } catch (e) {} if (!L || !L.rec) return;
    box.setAttribute('data-ready', '1');
    var R = resultsLines(L), to = box.getAttribute('data-email'), body = R.lines.map(function (l) { return l.t; }).join('\n') + '\n\nDATA: ' + R.data + '\n\n' + R.X.note;
    var mail = box.querySelector('[data-save-mail]'), pdfBtn = box.querySelector('[data-save-pdf]'), wa = box.querySelector('[data-save-wa]');
    if (wa) wa.href = 'https://wa.me/' + box.getAttribute('data-wa') + '?text=' + encodeURIComponent(body);
    mail.href = 'mailto:' + to + '?subject=' + encodeURIComponent(R.X.subject + (L.rec.code ? ' (' + L.rec.code + ')' : '')) + '&body=' + encodeURIComponent(body);
    pdfBtn.addEventListener('click', function () {
      var L2 = null; try { L2 = JSON.parse(load('cca-last') || 'null'); } catch (e) {} var R2 = L2 ? resultsLines(L2) : R;
      var blob = makePdf(R2.lines, R2.data), name = 'CCA-2026-results' + (L.rec.code ? '-' + L.rec.code : '') + '.pdf';
      try { var file = new File([blob], name, { type: 'application/pdf' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: R.X.subject, text: to }).catch(function () {}); return; } } catch (e) {}
      var u = URL.createObjectURL(blob), l = doc.createElement('a'); l.href = u; l.download = name; doc.body.appendChild(l); l.click(); setTimeout(function () { URL.revokeObjectURL(u); l.remove(); }, 1500);
    });
    if (window.CCA_COLLECT_URL) {   // sent in the platform: no email app needed
      mail.hidden = true; if (wa) wa.hidden = true; var lead = box.querySelector('.save-lead'); if (lead) lead.hidden = true;
      var stEl = box.querySelector('[data-save-state]');
      if (stEl) { stEl.hidden = false; var tick = function () { stEl.textContent = outbox().length ? R.X.sending : R.X.sent; return !outbox().length; }; if (!tick()) { var iv = setInterval(function () { if (tick()) clearInterval(iv); }, 700); } }
    }
    box.hidden = false;
  }
  // keep the email link in step with what is in this phone's copy (e.g. after they answer the yes/no)
  function refreshSave(box) {
    var L = null; try { L = JSON.parse(load('cca-last') || 'null'); } catch (e) {} if (!L || !L.rec) return;
    var R = resultsLines(L), mail = box.querySelector('[data-save-mail]'), wa2 = box.querySelector('[data-save-wa]'), to = box.getAttribute('data-email');
    if (wa2) wa2.href = 'https://wa.me/' + box.getAttribute('data-wa') + '?text=' + encodeURIComponent(R.lines.map(function (l) { return l.t; }).join('\n') + '\n\nDATA: ' + R.data + '\n\n' + R.X.note);
    if (mail) mail.href = 'mailto:' + to + '?subject=' + encodeURIComponent(R.X.subject + (L.rec.code ? ' (' + L.rec.code + ')' : '')) + '&body=' + encodeURIComponent(R.lines.map(function (l) { return l.t; }).join('\n') + '\n\nDATA: ' + R.data + '\n\n' + R.X.note);
  }
  // the ending's question: "Do you want to know what everyone else thinks?" Yes / No. Saved with their results, and sent on if a collector is connected.
  function setupYesNo() {
    var yn = doc.querySelector('[data-yn]'); if (!yn || yn.getAttribute('data-ready')) return; yn.setAttribute('data-ready', '1');
    var thanks = yn.querySelector('[data-yn-thanks]');
    [].slice.call(yn.querySelectorAll('input[name=wants_results]')).forEach(function (r) { r.addEventListener('change', function () {
      var L = null; try { L = JSON.parse(load('cca-last') || 'null'); } catch (e) {}
      if (L && L.rec) { L.rec.wants_results = r.value; L.data.wants = r.value; store('cca-last', JSON.stringify(L));
        if (window.CCA_COLLECT_URL) { var q = outbox(); q.push({ id: L.rec.id + '-u' + Date.now(), update: L.rec.id, wants_results: r.value }); store('cca-outbox', JSON.stringify(q)); flush(); }
        var box = doc.querySelector('[data-save]'); if (box && box.getAttribute('data-ready')) refreshSave(box); }
      if (thanks) thanks.hidden = false;
    }); });
  }
  function goDone(url) {
    fetch(url, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('x'); return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), m = d.querySelector('main'), cur = doc.querySelector('main');
      if (!m || !cur) throw new Error('x');
      cur.className = m.className; cur.innerHTML = m.innerHTML; doc.body.className = d.body.className; doc.title = d.title;
      var lg = d.querySelector('.logos.top'); if (lg && !doc.querySelector('.logos.top')) doc.body.insertBefore(doc.importNode(lg, true), cur);
      try { history.pushState({}, '', url); } catch (x) {}
      window.scrollTo(0, 0); ensurePill(); initEnding();
    }).catch(function () { location.href = url; });
  }

  function initWizard() {
  var form = doc.querySelector('form[data-wizard]');
  if (!form) return;
  root.classList.add('js');
  form.noValidate = true;
  var steps = [].slice.call(form.querySelectorAll('[data-step]'));
  var progress = form.querySelector('[data-progress]'), nav = form.querySelector('[data-nav]');
  var back = form.querySelector('[data-back]'), next = form.querySelector('[data-next]');
  var submit = form.querySelector('[data-submit]'), errBox = form.querySelector('[data-error]');
  var key = 'cca-draft:' + form.getAttribute('data-draft'), cur = 0, sending = false;

  // ---- draft ----
  function serialize() {
    var o = {};
    [].slice.call(form.elements).forEach(function (el) {
      if (!el.name || el.type === 'hidden' || el.type === 'submit' || el.type === 'button') return;
      if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
      else if (el.type === 'checkbox') { (o[el.name] = o[el.name] || []); if (el.checked) o[el.name].push(el.value); }
      else o[el.name] = el.value;
    });
    return o;
  }
  function saveDraft() { store(key, JSON.stringify({ v: serialize(), s: cur })); }
  function restore() {
    var raw = load(key); if (!raw) return;
    try {
      var d = JSON.parse(raw), v = d.v || {};
      [].slice.call(form.elements).forEach(function (el) {
        if (!el.name || !(el.name in v)) return;
        if (el.type === 'radio') el.checked = v[el.name] === el.value;
        else if (el.type === 'checkbox') el.checked = (v[el.name] || []).indexOf(el.value) > -1;
        else if (!el.value) el.value = v[el.name];
      });
      cur = Math.min(d.s || 0, steps.length - 1);
    } catch (e) {}
  }
  form.addEventListener('input', saveDraft); form.addEventListener('change', saveDraft);
  // picking a country plays a short clip of its song (a file you add: public/audio/countries/<country>.mp3). No file, no sound. Moving on stops it.
  var countrySel = form.querySelector('select[name=country]'), audioBase = form.getAttribute('data-audio');
  function slug(c) { return String(c).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  var AFRICAN = {"algeria":1,"angola":1,"benin":1,"botswana":1,"burkina-faso":1,"burundi":1,"cabo-verde":1,"cameroon":1,"central-african-republic":1,"chad":1,"comoros":1,"congo-republic":1,"cote-d-ivoire":1,"djibouti":1,"dr-congo":1,"egypt":1,"equatorial-guinea":1,"eritrea":1,"eswatini":1,"ethiopia":1,"gabon":1,"gambia":1,"ghana":1,"guinea":1,"guinea-bissau":1,"kenya":1,"lesotho":1,"liberia":1,"libya":1,"madagascar":1,"malawi":1,"mali":1,"mauritania":1,"mauritius":1,"morocco":1,"mozambique":1,"namibia":1,"niger":1,"nigeria":1,"rwanda":1,"sao-tome-and-principe":1,"senegal":1,"seychelles":1,"sierra-leone":1,"somalia":1,"south-africa":1,"south-sudan":1,"sudan":1,"tanzania":1,"togo":1,"tunisia":1,"uganda":1,"zambia":1,"zimbabwe":1};
  if (countrySel && SFX && audioBase) countrySel.addEventListener('change', function () { if (countrySel.value) SFX.snippet(audioBase + (AFRICAN[slug(countrySel.value)] ? slug(countrySel.value) : 'ghana') + '.mp3'); else SFX.stopSnippet(); });   // non-African countries quietly get the Ghana clip

  // ---- "Continue in French?": offered under the country when it is a French-speaking one; yes swaps the rest of the onboarding to French without a reload (the music keeps playing) ----
  var offer = form.querySelector('[data-lang-offer]');
  if (offer && countrySel) {
    var FRC = []; try { FRC = JSON.parse(offer.getAttribute('data-fr') || '[]'); } catch (x) {}
    var declined = '';
    countrySel.addEventListener('change', function () { offer.hidden = FRC.indexOf(countrySel.value) < 0 || declined === countrySel.value; });
    offer.querySelector('[data-lang-no]').addEventListener('click', function () { declined = countrySel.value; offer.hidden = true; });
    offer.querySelector('[data-lang-yes]').addEventListener('click', function () {
      var country = countrySel.value, btn = this; btn.disabled = true;
      fetch(offer.getAttribute('data-fr-url'), { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('x'); return r.text(); }).then(function (t) {
        var d = new DOMParser().parseFromString(t, 'text/html'), m = d.querySelector('main'), cur = doc.querySelector('main');
        if (!m || !cur) throw new Error('x');
        doc.documentElement.lang = 'fr'; IS_FR = true; T = { network: 'Envoi impossible. Vos r\u00e9ponses sont enregistr\u00e9es sur ce t\u00e9l\u00e9phone. Appuyez de nouveau sur Valider pour r\u00e9essayer.', fix: 'Veuillez compl\u00e9ter la question surlign\u00e9e.', max3: 'Vous pouvez en choisir 3 au maximum.' };
        cur.className = m.className; cur.innerHTML = m.innerHTML; doc.body.className = d.body.className; doc.title = d.title;
        window.scrollTo(0, 0); initWizard(); ensurePill();
        var sel = doc.querySelector('form[data-wizard] select[name=country]'), nx = doc.querySelector('form[data-wizard] [data-next]');
        if (sel) { sel.value = country; if (nx) nx.click(); }
      }).catch(function () { btn.disabled = false; });
    });
  }

  // ---- role "Other": a box opens to say what they mean ----
  var roleBox = form.querySelector('[data-role-other]');
  if (roleBox) [].slice.call(form.querySelectorAll('input[name=role]')).forEach(function (r) { r.addEventListener('change', function () {
    var isOther = form.querySelector('input[name=role][value=other]').checked; roleBox.hidden = !isOther;
    var t = roleBox.querySelector('input'), st = r.closest('[data-step]'), nx = form.querySelector('[data-next]');
    if (nx) nx.hidden = !isOther;
    if (isOther && t) setTimeout(function () { try { t.focus(); } catch (x) {} }, 60);
  }); });

  // ---- values: max 3 ----
  [].slice.call(form.querySelectorAll('[data-maxcheck]')).forEach(function (g) {
    var max = +g.getAttribute('data-maxcheck'), msg = g.querySelector('[data-maxmsg]');
    var boxes = [].slice.call(g.querySelectorAll('input[type=checkbox]'));
    function upd() { var n = boxes.filter(function (b) { return b.checked; }).length;
      boxes.forEach(function (b) { b.disabled = n >= max && !b.checked; });
      if (msg) msg.textContent = n >= max ? T.max3 : ''; }
    boxes.forEach(function (b) { b.addEventListener('change', upd); }); upd();
  });
  // ---- "none changed" excludes the others ----
  [].slice.call(form.querySelectorAll('[data-nonegroup]')).forEach(function (g) {
    var none = g.querySelector('input[name=changed_none]'), others = [].slice.call(g.querySelectorAll('input[name=changed]'));
    g.addEventListener('change', function (e) {
      if (e.target === none && none.checked) others.forEach(function (o) { o.checked = false; });
      else if (e.target !== none && e.target.checked) none.checked = false; });
  });
  // ---- fact reveal ----
  [].slice.call(form.querySelectorAll('[data-reveal]')).forEach(function (r) {
    r.parentNode.addEventListener('change', function () { r.hidden = false; });
  });


  // ---- "Where do you play?": search, pick many, add your own, A to Z ----
  [].slice.call(form.querySelectorAll('[data-acts]')).forEach(function (box) {
    var q = box.querySelector('[data-acts-q]'), list = box.querySelector('[data-acts-list]'), sel = box.querySelector('[data-acts-sel]'),
      none = box.querySelector('[data-acts-none]'), custom = box.querySelector('[data-acts-custom]'), az = box.querySelector('[data-acts-az]');
    var rows = [].slice.call(list.querySelectorAll('.act')), heads = [].slice.call(list.querySelectorAll('.acts-h'));
    var ok = doc.createElement('input'); ok.type = 'text'; ok.className = 'sr'; ok.tabIndex = -1; ok.setAttribute('aria-hidden', 'true'); ok.required = true; ok.name = '_acts_ok'; box.appendChild(ok);
    var addRow = doc.createElement('button'); addRow.type = 'button'; addRow.className = 'act-add'; addRow.hidden = true; list.insertBefore(addRow, list.firstChild);
    function norm(x) { return (x || '').trim().replace(/\s+/g, ' '); }
    function customs() { return [].slice.call(custom.querySelectorAll('input')); }
    function refresh() {
      sel.textContent = '';
      var n = 0;
      rows.forEach(function (r) { var c = r.querySelector('input'); if (c.checked) { n++; chip(r.getAttribute('data-label'), r.textContent, function () { c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }); } });
      customs().forEach(function (i) { n++; chip(i.value, i.value.slice(7), function () { i.parentNode.removeChild(i); refresh(); form.dispatchEvent(new Event('change', { bubbles: true })); }); });
      ok.value = n ? '1' : '';
    }
    function chip(key, label, remove) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'act-chip'; b.textContent = label.trim() + ' \u00d7'; b.setAttribute('aria-label', 'Remove ' + label.trim()); b.addEventListener('click', remove); sel.appendChild(b);
    }
    function addCustom(text) {
      text = norm(text).slice(0, 60); if (!text) return;
      var exists = customs().some(function (i) { return i.value.toLowerCase() === ('custom:' + text).toLowerCase(); });
      if (!exists) { var i = doc.createElement('input'); i.type = 'hidden'; i.name = 'activity'; i.value = 'custom:' + text; custom.appendChild(i); }
      q.value = ''; filter(); refresh(); form.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function filter() {
      var v = fold(norm(q.value).toLowerCase()), shown = 0, exact = false;
      rows.forEach(function (r) { var l = r.getAttribute('data-label'), m = !v || l.indexOf(v) > -1; r.hidden = !m; if (m) shown++; if (l === v) exact = true; });
      heads.forEach(function (h) { var any = false, n = h.nextElementSibling; while (n && !n.classList.contains('acts-h')) { if (n.classList.contains('act') && !n.hidden) any = true; n = n.nextElementSibling; } h.hidden = !any; });
      none.hidden = true; az.style.visibility = v ? 'hidden' : 'visible';
      if (v && !exact) { addRow.hidden = false; addRow.textContent = IS_FR ? 'Ajouter \u00ab ' + norm(q.value) + ' \u00bb comme votre propre r\u00e9ponse' : 'Add \u201c' + norm(q.value) + '\u201d as your own'; } else addRow.hidden = true;
    }
    q.addEventListener('input', filter);
    q.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return; e.preventDefault(); e.stopPropagation();
      var v = fold(norm(q.value).toLowerCase()); if (!v) return;
      var first = rows.filter(function (r) { return !r.hidden; })[0];
      if (first && first.getAttribute('data-label') === v) { var c = first.querySelector('input'); c.checked = !c.checked; c.dispatchEvent(new Event('change', { bubbles: true })); q.value = ''; filter(); }
      else addCustom(q.value);
    });
    addRow.addEventListener('click', function () { addCustom(q.value); q.focus(); });
    // "Other" opens a box: what they type becomes their own entry
    var ob2 = box.querySelector('[data-acts-other]');
    if (ob2) { var oi2 = ob2.querySelector('input'), add2 = function () { if (norm(oi2.value)) { addCustom(oi2.value); oi2.value = ''; ob2.hidden = true; } };
      ob2.querySelector('button').addEventListener('click', add2);
      oi2.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); add2(); } }); }
    list.addEventListener('change', function () {
      // "Other" is a doorway, not a pick: it opens the box where they type their own
      var oth = list.querySelector('input[value="other_activity"]'), ob = box.querySelector('[data-acts-other]');
      if (oth && oth.checked && ob) { oth.checked = false; ob.hidden = false; var oi = ob.querySelector('input'); setTimeout(function () { try { oi.focus(); } catch (x) {} }, 60); }
      refresh();
    });
    az.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-jump]'); if (!b) return; var h = list.querySelector('[data-letter="' + b.getAttribute('data-jump') + '"]'); if (h) list.scrollTop = h.offsetTop; });
    refresh(); filter();
  });

  // ---- "pick as many as you like" groups that need at least one ----
  [].slice.call(form.querySelectorAll('[data-atleast]')).forEach(function (box) {
    var ok = doc.createElement('input'); ok.type = 'text'; ok.className = 'sr'; ok.tabIndex = -1; ok.setAttribute('aria-hidden', 'true'); ok.required = true; ok.name = '_atleast'; box.appendChild(ok);
    function upd() { ok.value = box.querySelector('input[type=checkbox]:checked') ? '1' : ''; }
    box.addEventListener('change', upd); upd();
    var other = box.querySelector('[data-goal-other]'), oc = box.querySelector('input[name=goal][value=other]');
    if (other && oc) oc.addEventListener('change', function () { other.hidden = !oc.checked; if (oc.checked) { var t = other.querySelector('input'); if (t) setTimeout(function () { t.focus(); try { other.scrollIntoView({ block: 'nearest' }); } catch (e) {} }, 50); } });
  });

  // ---- wizard ----
  function valid(step) {
    var bad = null;
    [].slice.call(step.querySelectorAll('input,select,textarea')).forEach(function (el) {
      if (!bad && !el.checkValidity()) bad = el;
    });
    return bad;
  }
  function show(i) {
    if (SFX) SFX.stopAnswer();   // an answer's sound never carries over to the next screen
    cur = Math.max(0, Math.min(i, steps.length - 1));
    steps.forEach(function (s, j) { s.classList.toggle('on', j === cur); });
    progress.hidden = false; nav.hidden = false;
    progress.textContent = 'Step ' + (cur + 1) + ' of ' + steps.length; // screen readers only; the visible progress is the count and ticks
    [].slice.call(steps[cur].querySelectorAll('.fade,.locked')).forEach(function (n) { n.classList.remove('fade', 'locked'); });
    var ackEl = steps[cur].querySelector('.ack'); if (ackEl) ackEl.textContent = '';
    back.style.visibility = cur === 0 ? 'hidden' : 'visible';
    var last = cur === steps.length - 1, auto = steps[cur].hasAttribute('data-auto'), skippable = steps[cur].hasAttribute('data-skippable');
    next.hidden = last || (auto && !skippable); submit.hidden = !last;
    nav.classList.toggle('solo', auto && !skippable);
    refreshSkip();
    errBox.hidden = true; saveDraft();
    if (SFX && SFX.stopSnippet) SFX.stopSnippet();   // moving on ends the country snippet
    if (steps[cur].scrollIntoView) window.scrollTo(0, 0);
  }
  // optional step: the button says Skip until something is filled in
  function refreshSkip() {
    var st = steps[cur]; if (!st || !(st.hasAttribute('data-optional') || st.hasAttribute('data-skippable'))) { next.textContent = next.getAttribute('data-label') || next.textContent; return; }
    if (!next.getAttribute('data-label')) next.setAttribute('data-label', next.textContent);
    var filled = [].slice.call(st.querySelectorAll('input,select,textarea')).some(function (el) {
      return (el.type === 'checkbox' || el.type === 'radio') ? el.checked : !!el.value; });
    next.textContent = filled ? next.getAttribute('data-label') : 'Skip';
  }
  form.addEventListener('keydown', function (e) {
    var t = e.target; if (e.key !== 'Enter' || !t || t.tagName !== 'INPUT' || /^(checkbox|radio|submit|button)$/.test(t.type)) return;
    e.preventDefault(); if (cur < steps.length - 1) next.click(); else submit.click();
  });
  form.addEventListener('input', refreshSkip); form.addEventListener('change', refreshSkip);
  // one-tap screens: the choice LOCKS (it fills, the others recede), a line acknowledges it, then it moves on.
  // click also fires when re-tapping an already chosen answer, so going Back and tapping again still works.
  form.addEventListener('click', function (e) {
    var st = steps[cur];
    if (!st || !st.hasAttribute('data-auto') || !e.target || e.target.type !== 'radio' || !st.contains(e.target) || st.classList.contains('locking')) return;
    if (e.target.name === 'role' && e.target.value === 'other') return;   // "Other" opens a box to explain, so it never auto-advances
    st.classList.add('locking');
    var chosen = e.target.closest('label');
    [].slice.call(st.querySelectorAll('label.choice, label.chip')).forEach(function (l) { l.classList.toggle('fade', l !== chosen); });
    if (chosen) chosen.classList.add('locked');
    var ack = st.querySelector('.ack'), amap = {}; try { amap = JSON.parse(st.getAttribute('data-acks') || '{}'); } catch (x) {}
    var line = amap[e.target.value] || st.getAttribute('data-ack') || '';
    if (st.getAttribute('data-last') && amap[e.target.value]) line = amap[e.target.value] + ' ' + st.getAttribute('data-last');
    if (ack) ack.textContent = line;
    // a small sound for how strongly they mean it, and for saying it on the stage
    if (SFX) { var nm0 = e.target.name; }
    var FX_HAVE = ['level-quiet', 'level-stage', 'wealth', 'strength-5'];   // the voice clips that exist (public/audio/fx/): add a name here when you add a file, so other answers play the tap sound with no wait
    if (SFX) {   // a voice expression for this answer if you added one (public/audio/fx/<slot>.mp3), otherwise the synthesised lock sound
      var nm = e.target.name.replace(/^t_T\d+_/, ''), slot = /^(role|sector|goal)$/.test(nm) ? nm : nm + '-' + e.target.value, fxBase = form.getAttribute('data-fx');
      if (e.target.name === 't_T1_stance' && e.target.value === 'disagree') slot = 'wealth';   // choosing a life of wealth over meaning has its own sound
      SFX.answer(fxBase && FX_HAVE.indexOf(slot) > -1 ? fxBase + slot + '.mp3' : null);
    }
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) {}
    var hold = (SFX && SFX.isOn() ? (slot === 'level-quiet' ? 3300 : slot === 'level-stage' ? 4600 : slot === 'wealth' ? 3900 : slot === 'strength-5' ? 3900 : 0) : 0);   // the two voice clips get to finish (about 3 s) before the next screen
    setTimeout(function () { st.classList.remove('locking'); if (steps[cur] === st && !valid(st)) show(cur + 1); }, calm ? 160 : (hold || (/_(strength|level)$/.test(e.target.name) ? 1000 : 750)));
  });
  next.addEventListener('click', function () {
    var bad = valid(steps[cur]);
    if (bad) { errBox.textContent = T.fix; errBox.hidden = false; bad.focus(); return; }
    show(cur + 1);
  });
  back.addEventListener('click', function () { show(cur - 1); });

  function stepOf(name) { var el = form.elements[name]; el = el && el.length && !el.tagName ? el[0] : el;
    for (var i = 0; i < steps.length; i++) if (el && steps[i].contains(el)) return i; return -1; }

  function post(body, tries) {
    return fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: body })
      .then(function (r) { if (r.status >= 500 && tries > 0) throw new Error('retry'); return r.json().then(function (j) { j.status = r.status; return j; }); })
      .catch(function (e) { if (tries <= 0) throw e;
        return new Promise(function (res) { setTimeout(res, (4 - tries) * 1000); }).then(function () { return post(body, tries - 1); }); });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (sending) return;
    for (var i = 0; i < steps.length; i++) { var bad = valid(steps[i]); if (bad) { show(i); errBox.textContent = T.fix; errBox.hidden = false; bad.focus(); return; } }
    sending = true; submit.disabled = true;
    var body = new URLSearchParams(new FormData(form)).toString();
    post(body, 3).then(function (j) {
      if (j && j.ok) { store(key, null); try { collect(form, j.code); } catch (x) {} goDone(j.redirect); return; }
      if (j && j.errors) { var first = Object.keys(j.errors)[0], si = stepOf(first); if (si > -1) show(si);
        errBox.textContent = (j.message || T.fix); errBox.hidden = false; return; }
      errBox.textContent = (j && j.message) || T.network; errBox.hidden = false;
    }).catch(function () { errBox.textContent = T.network; errBox.hidden = false; })
      .then(function () { sending = false; submit.disabled = false; });
  });

  restore(); show(cur);
  }
  initWizard();

  // The opening tap: start the welcome song inside this tap (phones only allow sound after a tap), then bring the questions into the SAME page
  // so the song keeps playing. If anything fails it falls back to a normal page load.
  var go = doc.querySelector('main.landing a.go');
  if (go) go.addEventListener('click', function (e) {
    e.preventDefault();
    var href = go.getAttribute('href');
    // a fresh start: nothing is ticked, even if an earlier try left answers behind on this phone
    try { Object.keys(localStorage).filter(function (k) { return /^cca-draft:/.test(k); }).forEach(function (k) { localStorage.removeItem(k); }); } catch (x) {}
    if (SFX) { SFX.themeNext(go.getAttribute('data-next-theme')); SFX.set(true); }   // the welcome song hands over to the quieter instrumental that plays under the questions. Pressing Let's go turns the sound on (this tap also unlocks audio on phones)
    fetch(href, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('x'); return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), m = d.querySelector('main'), cur = doc.querySelector('main');
      if (!m || !cur) throw new Error('x');
      cur.className = m.className; cur.innerHTML = m.innerHTML; doc.body.className = d.body.className;   // the question screens bring their own page colour
      var lg = doc.querySelector('.logos.top'); if (lg) lg.remove();
      doc.title = d.title; try { history.pushState({}, '', href); } catch (x) {}
      window.scrollTo(0, 0); initWizard(); ensurePill();
    }).catch(function () { location.href = href; });
  });
})();
