// The welcome game: "Then to now". Five rounds, lock then reveal, a timeline that fills in as you get things right.
// Runs entirely on the phone (no server). If the page was built with a collector (window.CCA_COLLECT_URL) the finished score is sent to it.
// No points, lives, timers or leaderboard. Five out of five enters the prize draw.
// FACTS: every fact below comes from a source listed in docs/WELCOME_GAME_FACTS.md. They are still marked UNVERIFIED there until the owner confirms them.
(function () {
  'use strict';
  var doc = document, SFX = window.CCASfx, root = doc.getElementById('wg');
  if (!root) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Five rounds, one arc: wonder, the gap, the cost, the distance, the horizon. Each reveal gives the fact, then ONE line that teaches something new.
  var ROUNDS = [
    { mood: 'Wonder', tag: '1968', stop: 'Africa has topped the US chart before', tone: 'wonder',
      q: 'Which of these African hits reached No. 1 on the US Billboard Hot 100?',
      opts: ['Pata Pata \u00b7 Miriam Makeba, 1967', 'Grazing in the Grass \u00b7 Hugh Masekela, 1968', 'Essence \u00b7 Wizkid ft. Tems, 2021', 'Calm Down \u00b7 Rema, 2023'], ans: 1,
      bars: [['Pata Pata, 1967', 12], ['Grazing in the Grass, 1968', 1], ['Essence, 2021', 9], ['Calm Down, 2023', 3]],
      line: 'A South African instrumental from 1968 climbed higher than Essence (No. 9) and Calm Down (No. 3).',
      learn: 'Africa has been reaching the world\u2019s biggest music market for almost sixty years.' },
    { mood: 'The gap', tag: '0.4%', stop: 'Sub-Saharan Africa earns about 0.4% of the world\u2019s recorded-music money', tone: 'gap',
      q: 'What share of the world\u2019s recorded-music revenue does sub-Saharan Africa earn?',
      opts: ['About 8%', 'About 4%', 'About 1.5%', 'Under 0.5%'], ans: 3, big: '0.4%',
      line: 'US$120 million of US$31.7 billion in 2025 (IFPI), about 0.4%.',
      learn: 'IFPI counts the money paid through to labels, distributors and artists, so it shows who gets paid, not who is listening.' },
    { mood: 'The cost', tag: '1939', stop: 'Solomon Linda sold the rights to a song worth millions', tone: 'cost',
      q: 'Solomon Linda recorded \u201cMbube\u201d in 1939. It became \u201cThe Lion Sleeps Tonight\u201d. When he died in 1962, how much was in his bank account?',
      opts: ['About $25 to $40', 'About $2,500', 'About $25,000', 'About $250,000'], ans: 0, big: 'Under R150',
      line: 'He had sold the rights. The song is estimated to have earned $15 million or more for others. In 2006 his heirs won 25% of future royalties.',
      learn: 'Whoever owns a song\u2019s rights owns its future, so ownership matters as much as the hit.' },
    { mood: 'The distance', tag: '787k', stop: 'One cinema screen for about 787,000 people (France: 11,000)', tone: 'gap',
      q: 'Africa makes thousands of films a year. About how many people share each cinema screen on the continent (UNESCO, 2019)?',
      opts: ['About 8,000', 'About 80,000', 'About 790,000', 'About 7.9 million'], ans: 2, big: '1 per 787,000',
      line: 'About 1,650 screens in Africa. France has one for about 11,000 people. Piracy is estimated to take 50 to 75% of film revenue.',
      learn: 'Nigeria alone makes about 2,500 films a year, but Africa has fewer cinema screens per person than any other continent.' },
    { mood: 'The horizon', tag: '20M', stop: 'UNESCO: film alone could create over 20 million jobs', tone: 'hope',
      q: 'Africa\u2019s film industry employs about 5 million people today. UNESCO says it could create how many jobs?',
      opts: ['About 8 million', 'About 12 million', 'Over 20 million', 'About 50 million'], ans: 2, big: '20 million+',
      line: 'Over 20 million jobs and $20 billion added to the continent\u2019s GDP.',
      learn: 'That is four times today\u2019s size. The horizon is real. The question is who builds it.' }
  ];
  var TOTAL = ROUNDS.length, state = { i: 0, answers: [], right: [], name: '', code: '' };

  function h(tag, attrs, kids) { var e = doc.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else e.setAttribute(k, attrs[k]); }); (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function clear() { while (root.firstChild) root.removeChild(root.firstChild); }
  function s(name) { if (SFX && SFX[name]) { try { SFX[name](); } catch (e) {} } }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  // ---- intro: name and code (from the onboarding if it was done on this phone) ----
  function intro() {
    var L = null; try { L = JSON.parse(load('cca-last') || 'null'); } catch (e) {}
    var first = (L && L.rec && L.rec.first_name) || '', code = (L && L.rec && L.rec.code) || '';
    clear(); doc.body.className = 'wg intro';
    root.appendChild(h('p', { class: 'wg-kicker', text: 'CCA 2026 · Welcome game' }));
    root.appendChild(h('h1', { class: 'wg-title', html: 'Then <em>to</em> now' }));
    root.appendChild(h('p', { class: 'wg-lead', text: 'Five rounds. Africa’s culture, from the charts of the 1960s to today.' }));
    root.appendChild(h('p', { class: 'wg-prize', html: '<b>5 for 5 enters the prize draw.</b> Drawn live on the main stage.' }));
    var f = h('div', { class: 'wg-form' }, [
      h('label', { for: 'wg-name', text: 'Your first name' }), h('input', { id: 'wg-name', type: 'text', maxlength: '40', autocomplete: 'given-name', value: first }),
      h('label', { for: 'wg-code', text: 'Your code from the first part (if you have it)' }), h('input', { id: 'wg-code', type: 'text', inputmode: 'numeric', maxlength: '4', value: code })
    ]);
    root.appendChild(f);
    var go = h('button', { type: 'button', class: 'wg-btn', text: 'Start' });
    go.addEventListener('click', function () {
      var n = doc.getElementById('wg-name').value.trim();
      if (!n) { doc.getElementById('wg-name').focus(); doc.getElementById('wg-name').classList.add('bad'); return; }
      state.name = n; state.code = doc.getElementById('wg-code').value.trim(); s('tick'); round(0);
    });
    root.appendChild(go);
  }

  // ---- a round ----
  function meta(i) {
    var m = h('div', { class: 'wg-meta' }, [h('span', { class: 'wg-count', html: ('0' + (i + 1)).slice(-2) + '<i> / 0' + TOTAL + '</i>' })]);
    var t = h('span', { class: 'wg-ticks', 'aria-hidden': 'true' }); for (var k = 0; k < TOTAL; k++) t.appendChild(h('i', { class: k < i ? (state.right[k] ? 'ok' : 'miss') : k === i ? 'now' : '' })); m.appendChild(t); return m;
  }
  function round(i) {
    state.i = i; var R = ROUNDS[i]; clear(); doc.body.className = 'wg play';
    root.appendChild(meta(i));
    root.appendChild(h('p', { class: 'wg-mood', text: R.mood }));
    root.appendChild(h('h2', { class: 'wg-q', text: R.q }));
    var area = h('div', { class: 'wg-area' }); root.appendChild(area);
    options(area, R, i);
  }
  function options(area, R, i) {
    var box = h('div', { class: 'wg-opts' });
    R.opts.forEach(function (o, k) {
      var b = h('button', { type: 'button', class: 'wg-opt' }, [h('span', { text: o })]);
      b.addEventListener('click', function () { lock(box, b, k, i); }); box.appendChild(b);
    });
    area.appendChild(box);
  }
  function lock(box, btn, k, i) {
    [].slice.call(box.children).forEach(function (c) { c.disabled = true; c.classList.add(c === btn ? 'locked' : 'fade'); });
    s('lock'); settle(box.parentNode, ROUNDS[i], i, k === ROUNDS[i].ans, { pick: k });
  }
  // the beat: locked, a short drum roll, then the reveal
  function settle(area, R, i, ok, extra) {
    state.answers[i] = extra.pick !== undefined ? extra.pick : extra.guess; state.right[i] = ok;
    var n = 0, roll = setInterval(function () { n++; s('tick'); if (n >= (calm ? 1 : 4)) { clearInterval(roll); setTimeout(function () { reveal(area, R, i, ok, extra); }, 200); } }, 190);
  }
  function reveal(area, R, i, ok, extra) {
    s(ok ? 'chime' : 'miss'); if (R.tone === 'cost') setTimeout(function () { s('cliff'); }, 500);
    var p = h('div', { class: 'wg-reveal ' + (ok ? 'ok' : 'miss') + ' tone-' + R.tone });
    p.appendChild(h('p', { class: 'wg-verdict', text: ok ? 'Correct' : 'Not quite' }));
    if (!ok) p.appendChild(h('p', { class: 'wg-you', text: 'The answer: ' + R.opts[R.ans].split(' \u00b7 ')[0] + '.' }));
    if (R.big) p.appendChild(h('p', { class: 'wg-big', text: R.big }));
    if (R.bars) { var bx = h('div', { class: 'wg-bars' }); R.bars.forEach(function (b) { var w = Math.round((13 - b[1]) / 12 * 100); bx.appendChild(h('div', { class: 'wg-bar' + (b[1] === 1 ? ' top' : '') }, [h('span', { class: 'wg-bl', text: b[0] }), h('span', { class: 'wg-bt' }, [h('i', { style: 'width:' + w + '%' })]), h('span', { class: 'wg-bn', text: 'No. ' + b[1] })])); }); p.appendChild(bx); }
    p.appendChild(h('p', { class: 'wg-line', text: R.line }));
    p.appendChild(h('p', { class: 'wg-learn', html: '<b>What this shows</b> ' + esc(R.learn) }));
    var nx = h('button', { type: 'button', class: 'wg-btn', text: i + 1 < TOTAL ? 'Next' : 'Where does that leave us?' });
    nx.addEventListener('click', function () { s('tick'); if (i + 1 < TOTAL) round(i + 1); else finish(); });
    p.appendChild(nx); area.innerHTML = ''; area.appendChild(p);
    var q = root.querySelector('.wg-q'); if (q) q.classList.add('small');
  }

  // ---- the end: the timeline, the score, the prize ----
  function finish() {
    var score = state.right.filter(Boolean).length, perfect = score === TOTAL;
    clear(); doc.body.className = 'wg end';
    root.appendChild(h('p', { class: 'wg-kicker', text: 'From wonder to work' }));
    root.appendChild(h('h2', { class: 'wg-final', html: perfect ? '5 for 5.<br><em>You\u2019re in the draw.</em>' : score + ' for 5.<br><em>Thanks for playing.</em>' }));
    var tl = h('ol', { class: 'wg-tl' });
    ROUNDS.forEach(function (R, k) { tl.appendChild(h('li', { class: state.right[k] ? 'lit' : 'dim' }, [h('b', { text: R.tag }), h('span', { text: R.stop })])); });
    root.appendChild(tl);
    root.appendChild(h('p', { class: 'wg-note', text: 'Africa\u2019s creativity already reaches the world. The money and the ownership do not yet. That is the work.' }));
    var pl = h('div', { class: 'wg-pledge' }, [h('label', { for: 'wg-pl', text: 'One thing I will do about it' }), h('input', { id: 'wg-pl', type: 'text', maxlength: '140', placeholder: 'Optional' })]);
    var pb = h('button', { type: 'button', class: 'wg-btn small', text: 'Add my pledge' }); pl.appendChild(pb); root.appendChild(pl);
    var st = h('p', { class: 'wg-sent', text: state.name + (state.code ? ' \u00b7 ' + state.code : '') }); root.appendChild(st);
    if (perfect) { s('boom'); if (!calm) setTimeout(function () { if (window.CCAConfetti) window.CCAConfetti(); }, 300); }
    var rec = send(score, st, perfect);
    pb.addEventListener('click', function () { var t = doc.getElementById('wg-pl').value.trim(); if (!t) return; pb.disabled = true; pb.textContent = 'Added'; pledge(rec, t); });
  }
  function pledge(rec, text) {
    var url = window.CCA_COLLECT_URL; store('cca-pledge', text); if (!url) return;
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ id: rec.id + '-p', update: rec.id, game: 'welcome', pledge: text }), keepalive: true }).catch(function () {});
  }
  function send(score, st, perfect) {
    var rec = { id: 'g' + Date.now() + Math.random().toString(36).slice(2, 6), game: 'welcome', time: new Date().toISOString(), name: state.name, code: state.code, score: score, answers: state.right.map(function (r) { return r ? '1' : '0'; }).join('') };
    store('cca-game-last', JSON.stringify(rec));
    var url = window.CCA_COLLECT_URL; if (!url) { st.textContent += '  ·  Screenshot this to show your score.'; return rec; }
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(rec), keepalive: true }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); }).then(function (j) { if (!j || j.ok !== true) throw new Error('x'); st.textContent += '  ·  Your score has been sent.'; })
      .catch(function () { st.textContent += '  ·  Not sent yet: please screenshot this screen.'; });
    return rec;
  }

  // a small burst for 5 for 5, in the CCA colours (same as the onboarding ending)
  window.CCAConfetti = window.CCAConfetti || function () {
    var cv = doc.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; doc.body.appendChild(cv);
    var ctx = cv.getContext('2d'); if (!ctx) return; ctx.scale(dpr, dpr);
    var cols = ['#D9252B', '#CC3C3C', '#4F8B4F', '#E2AC4A', '#CC9C54', '#111111'], P = [], i;
    for (i = 0; i < 150; i++) { var side = i % 3, a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7, sp = 8 + Math.random() * 9; P.push({ x: side === 0 ? W * 0.12 : side === 1 ? W * 0.88 : W * 0.5, y: H * 0.6, vx: Math.cos(a) * sp * (side === 0 ? 1.15 : side === 1 ? -1.15 : (Math.random() - 0.5) * 1.5), vy: Math.sin(a) * sp, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length] }); }
    var t0 = Date.now(); (function frame() { var el = Date.now() - t0, alive = false; ctx.clearRect(0, 0, W, H); P.forEach(function (p) { p.vy += 0.28; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.r += p.vr; var f = el > 2900 ? Math.max(0, (3800 - el) / 900) : 1; if (p.y < H + 30 && f > 0) { alive = true; ctx.save(); ctx.globalAlpha = f; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); } }); if (alive && el < 3800) requestAnimationFrame(frame); else if (cv.parentNode) cv.parentNode.removeChild(cv); })();
  };

  intro();
})();
