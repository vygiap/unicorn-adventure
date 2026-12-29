// The play log: what Anna did, kept in this browser on this iPad. It leaves the iPad only when a grown-up copies a report,
// or has typed a sending code on the Parents page: then it also goes to their own private Google Sheet (see "sending it"). index.html calls PLAYLOG at a few places (search for "PL.").
// A mistake in here must never stop the game, so every call from the game is wrapped (see the end of the file).
var PLAYLOG = (() => {
const PRE = 'ua-log:', KEEP = 60, MAXDAY = 1500, REPORTDAYS = 28;
const pad = n => String(n).padStart(2, '0'), dayOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const back = n => { const d = new Date(); d.setDate(d.getDate() - n); return dayOf(d); };
const clock = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const short = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// ---------- keeping it ----------
let day = '', list = [], timer = 0;
const read = d => { try { const x = JSON.parse(localStorage.getItem(PRE + d)); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
// up to version 23 a house question that was missed was written down twice: at the miss, and again without a pick when she got it right
const once = l => { let p = null; return l.filter(x => { if (x.e) return true; const twin = p && /^h(read|maths)$/.test(x.k) && x.r === 0 && x.o && !x.w && p.r === 0 && p.k === x.k && p.id === x.id; if (!twin) p = x; return !twin; }); };
const days = () => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PRE)) o.push(k.slice(PRE.length)); } return o.sort(); };
function write() {
  clearTimeout(timer); timer = 0; if (!day || !list.length) return;
  const put = () => localStorage.setItem(PRE + day, JSON.stringify(list));
  // when the browser's space is full, the oldest day makes room, so the log never pushes out her progress
  try { put(); } catch (e) { const old = days().filter(d => d !== day)[0]; if (old) { localStorage.removeItem(PRE + old); try { put(); } catch (e2) {} } }
}
const soon = () => { if (!timer) timer = setTimeout(write, 500); };
function add(x) {
  const d = dayOf(new Date());
  if (d !== day) { write(); day = d; list = read(d); days().filter(k => k < back(KEEP)).forEach(k => localStorage.removeItem(PRE + k)); }
  x.t = clock(); if (list.length < MAXDAY) { list.push(x); soon(); } return x;
}

// ---------- one question ----------
// Q: the question on screen. e is its line in the log, made at the first answer; later wrong picks are added to the same line.
let Q = null, tap = null, won = false;
const shown = () => [...document.querySelectorAll('main .passage, main .say-t')].map(x => x.textContent).join('|');
const begin = () => { Q = { at: Date.now(), hear: 0, words: 0, wrong: [], e: null, away: false }; tap = null; won = false; };
const SPEEDS = { 1: 'Joeys', 2: 'Explorer', 3: 'Super Scout', 4: 'Star Ranger' };
const GENERIC = /^(try again|good try|not fair yet)/i;
function picked(b) {
  if (!b || !b.isConnected) return '';
  if (/^(check|chk)$/.test(b.dataset.a)) {
    const t = [...document.querySelectorAll('.slotrow .tile')].map(x => x.textContent.trim());
    if (t.length) return short(t.join(t.some(x => x.length > 3) || b.closest('.sc-panel') || document.querySelector('.slotrow .wtile') ? ' ' : ''), 80);
    const sel = [...document.querySelectorAll('.dt-card.sel')].map(x => x.dataset.w); if (sel.length) return sel.join(' + ');
    const v = document.querySelector('.mval'); return v ? short(v.textContent, 12) : '';
  }
  const fact = b.closest('.sc-fact'); if (fact) return short(fact.querySelector('.passage').textContent, 60) + ' > ' + b.textContent.trim();
  return short(b.dataset.w || b.dataset.f || b.textContent || b.getAttribute('aria-label') || b.dataset.k, 60);
}
const api = {
  begin,
  // the word or thing she is asked for, when it is only said out loud
  about(q) { if (Q) Q.about = q; },
  won() { won = true; },
  // a new question: she got the last one right, or other words are on the screen after the last one was answered
  drawn() { if (won || Q && Q.e && Q.text !== shown()) begin(); },
  tap(b) {
    const a = b.dataset.a; if (!Q) begin();
    if (a === 'w') { Q.words++; if (Q.e) return; } else if (/^(hear|help|hearway|hearclue|facts|show)$/.test(a)) { Q.hear++; if (S) S.h = (S.h || 0) + 1; } else tap = { b, at: Date.now() };
  },
  drag(src, to) { tap = { b: src.dataset.f || src.dataset.n || src.dataset.w ? src : to, at: Date.now() }; },
  oops() {
    if (!Q) return; const w = tap && Date.now() - tap.at < 4000 ? picked(tap.b) : ''; tap = null;
    if (Q.wrong.length < 6) Q.wrong.push(w);
    if (Q.e) { Q.e.w = Q.wrong; if (Q.e.r === 'h' && !Q.sure) Q.e.r = 0; soon(); }
  },
  // k activity, l level, ok right on the first try without help, right true if only help kept it from counting
  answer(k, l, ok, right, id, star, old) {
    if (!Q || Q.e) { const n = Q && Q.e; begin(); if (n) Q.away = true; }
    const s = Math.round((Date.now() - Q.at) / 1000), helped = Q.hear || Q.words > 2;
    Q.sure = right === true;
    const e = { k, l, r: ok ? 1 : right === true || right === undefined && !Q.wrong.length && helped ? 'h' : 0 };
    if (id || Q.about) e.id = short(id || Q.about, 70); else { const p = document.querySelector('main .passage, .sc-panel .passage') || document.querySelector('.say-t'); if (p) e.id = short(p.textContent, 70); }
    if (!Q.away && s < 600) e.s = s; if (Q.hear) e.h = Q.hear; if (Q.words) e.n = Q.words; if (star) e.c = 1; if (old) e.o = 1; if (Q.wrong.length) e.w = Q.wrong;
    Q.e = add(e); Q.text = shown(); if (S) S.q = (S.q || 0) + 1;
  },
  // the short message after an answer often says what she made or what was right
  told(ok, msg) {
    if (!Q || GENERIC.test(msg)) return; const n = Q.wrong.length;
    if (!ok && n && Q.wrong[n - 1] === '' && !/^(it|this) (was|is)\b/i.test(msg)) { Q.wrong[n - 1] = short(msg, 60); if (Q.e) { Q.e.w = Q.wrong; soon(); } }
    else if (Q.e && !Q.e.a && /^(it|this) (was|is)\b|=|\d/i.test(msg)) { Q.e.a = short(msg.replace(/^(it|this) (was|is):? /i, ''), 60); soon(); }
  },
  // ---------- where she is and for how long ----------
  screen(name) { if (S && S.p === name || !S && !name) return; leave(); if (name) { S = add({ e: 'play', p: name, s: 0, x: 1 }); secs = 0; since = Date.now(); done = false; } },
  done() { done = true; },
  // ---------- Unicorn Scouts trails ----------
  trail(n, lv) { leave(); api.screen('Trail: ' + n); R = add({ e: 'trail', p: n, lv: SPEEDS[lv] || 'speed ' + lv, st: 0, h: 0 }); },
  hit(k, hearts) { if (!R) return; R.h++; (R.b = R.b || {})[k] = (R.b[k] || 0) + 1; soon(); },
  faint() { if (R) { R.f = (R.f || 0) + 1; soon(); } },
  way(k) { if (R) { R.w = R.w ? R.w + '+' + k : k; soon(); } },
  stop() { if (R) { R.st++; soon(); } },
  finish(g, tot) { if (!R) return; R.g = g; R.of = tot; R.end = 1; R = null; done = true; soon(); },
  // anything else worth a line, such as PL.note('house', 'moved in the sofa')
  note(what, x) { add({ e: 'note', p: short(what, 40), x: short(x, 80) }); },
  reset() { clearTimeout(timer); timer = 0; days().forEach(d => localStorage.removeItem(PRE + d)); list = []; day = ''; Q = S = R = null; if (M.url) { M.sent = {}; M.id = newId(); keepM(); } },
  view, report,
  // who: a function that gives {version, names, lv, done, own}, asked for at every send
  sender(who) { facts = who; setTimeout(() => sendAll(), 8000); setInterval(() => { if (!document.hidden) sendAll(); }, 300000); },
  connect(url) { url = String(url).trim(); if (!CODE.test(url)) return Promise.resolve(false); M = { url, id: M.id || newId(), sent: {} }; keepM(); return sendAll(); },
  disconnect() { M = {}; keepM(); },
  sendNow: () => sendAll(),
  link: () => ({ on: !!M.url, at: M.at || '', err: M.err || '' })
};
// time on a screen, counted the way the game counts it: not while the iPad is asleep or left alone.
// The line is in the log from the start, marked x (left before the end), so nothing is lost when the iPad closes the game.
let S = null, R = null, since = 0, secs = 0, done = false, touch = Date.now();
function count(hiding) { const n = Date.now(), dt = n - since; since = n; if (S && (hiding || !document.hidden) && n - touch < 300000) { secs += Math.min(dt, 20000) / 1000; S.s = Math.round(secs); soon(); } }
function leave() {
  if (!S) return; count();
  if (done || S.p === 'My camp') delete S.x;
  if (S.s < 3 && !S.q && !R) list = list.filter(x => x !== S); // only passing through
  S = R = null; soon();
}
setInterval(() => count(), 10000);
addEventListener('pointerdown', () => { touch = Date.now(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { count(true); if (Q) Q.away = true; write(); sendAll(true); } else since = Date.now(); });
addEventListener('pagehide', write);

// ---------- sending it to the grown-up's Google Sheet ----------
// The sending code is the address of the script inside that sheet (tools/play-sheet.gs). It is kept on this iPad only.
// A day is sent whole whenever it has changed, and the sheet replaces what it had, so a lost or repeated send does no harm.
const MKEY = 'ua-send', CODE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/;
const newId = () => { let t = ''; while (t.length < 12) t += Math.random().toString(36).slice(2); return t.slice(0, 12); };
let M = {}, facts = null, busy = null; try { M = JSON.parse(localStorage.getItem(MKEY)) || {}; } catch (e) {}
const keepM = () => { try { localStorage.setItem(MKEY, JSON.stringify(M)); } catch (e) {} };
const mark = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return t.length + '.' + h; };
const week = d => { const [y, m, n] = d.split('-').map(Number), x = new Date(y, m - 1, n); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return dayOf(x); };
// the columns are named in tools/play-sheet.gs
function rows(d, l, f) {
  const nm = k => f.names[k] || k, w = week(d), B = '';
  return l.map(x => {
    const a = x.e === 'play' ? ['play', x.p, B, B, B, B, B, B, B, x.h || 0, B, B, B, Math.round((x.s || 0) / 6) / 10, x.x ? 'yes' : B, B]
      : x.e === 'trail' ? ['trail', x.p, B, B, x.end ? 'finished' : 'left after stop ' + x.st, B, B, B, B, B, B, B, B, B, x.end ? B : 'yes', [x.lv, 'hearts lost ' + x.h, x.f ? 'fainted ' + x.f : '', x.b ? 'hit by ' + Object.entries(x.b).map(([o, n]) => o + ' ' + n).join(', ') : '', x.w ? 'ways ' + x.w : '', x.end ? 'gems ' + x.g + ' of ' + x.of : ''].filter(Boolean).join('; ')]
      : x.e ? ['note', x.p, B, B, B, B, B, B, B, B, B, B, B, B, B, x.x]
      : ['answer', nm(x.k), x.l || 0, x.r === 1 ? 1 : 0, x.r === 1 ? 'right' : x.r === 'h' ? 'help' : 'miss', x.id || B, (x.w || []).filter(Boolean).join('; '), x.a || B, x.s == null ? B : x.s, x.h || 0, x.n || 0, x.c ? 'yes' : B, x.o ? 'yes' : B, B, B, B];
    return [d, x.t, ...a, w, M.id];
  });
}
function pack(d, l) {
  const f = facts(), ans = l.filter(x => !x.e), x = { format: 1, id: M.id, date: d, rows: rows(d, l, f) };
  // the levels and chapters are those of today, so only today gets a line with them
  if (d === dayOf(new Date())) x.day = [d, week(d), f.version, Math.round(l.reduce((n, y) => n + (y.e === 'play' ? y.s || 0 : 0), 0) / 60), ans.length, ans.filter(y => y.r === 1).length, f.done, Object.keys(f.names).filter(k => f.lv[k]).map(k => f.names[k] + ' ' + f.lv[k]).join(', '), f.own.join(' | '), M.id];
  return JSON.stringify(x);
}
// true when everything has arrived. leaving: the game is being put away, so only what fits in a last quick message
function sendAll(leaving) {
  if (!M.url || !facts) return Promise.resolve(false); if (busy && !leaving) return busy;
  write(); const url = M.url, id = M.id, job = (async () => {
    for (const d of days()) {
      const l = once(read(d)), m = mark(JSON.stringify(l)); if (!l.length || M.sent[d] === m) continue;
      const body = pack(d, l), opt = { method: 'POST', body, credentials: 'omit', referrerPolicy: 'no-referrer' };
      if (leaving) { if (new Blob([body]).size > 60000) continue; opt.keepalive = true; }
      const res = await fetch(url, opt), ans = await res.json(); if (!ans.ok) throw new Error(ans.error || 'The sheet did not take it');
      if (M.url !== url || M.id !== id) return false; M.sent[d] = m;
    }
    const keep = days(); Object.keys(M.sent).forEach(d => { if (!keep.includes(d)) delete M.sent[d]; });
    M.at = dayOf(new Date()) + ' ' + clock(); M.err = ''; keepM(); return true;
  })().catch(e => { if (M.url === url) { M.err = navigator.onLine === false ? 'no internet' : String(e.message || e).slice(0, 80); keepM(); } return false; }).finally(() => { if (busy === job) busy = null; });
  if (!leaving) busy = job; return job;
}

// ---------- what it shows ----------
function gather(from, to) {
  const acts = {}, plays = {}, trails = {}, mix = {}, perDay = {};
  for (let i = from; i < to; i++) {
    const d = back(i); once(read(d)).forEach(x => {
      if (x.e === 'play') { const y = plays[x.p] || (plays[x.p] = { n: 0, s: 0, x: 0 }); y.n++; y.s += x.s || 0; if (x.x) y.x++; perDay[d] = (perDay[d] || 0) + (x.s || 0); return; }
      if (x.e === 'trail') { const k = x.p + ', ' + x.lv, y = trails[k] || (trails[k] = { n: 0, end: 0, h: 0, f: 0, b: {}, ways: {}, st: [0, 0, 0, 0, 0] }); y.n++; if (x.end) y.end++; else y.st[Math.min(x.st, 4)]++; y.h += x.h; y.f += x.f || 0; Object.entries(x.b || {}).forEach(([o, c]) => { y.b[o] = (y.b[o] || 0) + c; }); if (x.w) y.ways[x.w] = (y.ways[x.w] || 0) + 1; return; }
      if (x.e) return;
      const y = acts[x.k] || (acts[x.k] = { a: 0, c: 0, h: 0, s: [], lv: {}, star: [0, 0], old: [0, 0] }); y.a++; if (x.r === 1) y.c++; if (x.r === 'h') y.h++; if (x.s != null) y.s.push(x.s);
      const l = y.lv[x.l] || (y.lv[x.l] = [0, 0]); l[0]++; if (x.r === 1) l[1]++;
      if (x.c) { y.star[0]++; if (x.r === 1) y.star[1]++; } if (x.o) { y.old[0]++; if (x.r === 1) y.old[1]++; }
      (x.w || []).filter(Boolean).forEach(w => { if (!x.id) return; const k = x.id + ' → ' + w; mix[k] = (mix[k] || 0) + 1; });
    });
  }
  return { acts, plays, trails, mix, perDay };
}
const mid = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; }, pc = (c, a) => Math.round(100 * c / a);
const MIN = 5; // fewer answers than this say too little

// for the card on the Parents page. names: activity id to name
function view(names) {
  write(); const g = gather(0, 14), rows = Object.entries(g.acts).filter(([k, v]) => v.a >= MIN).map(([k, v]) => ({ n: names[k] || k, p: pc(v.c, v.a), a: v.a, help: pc(v.h, v.a), s: mid(v.s) })).sort((x, y) => y.p - x.p);
  const plays = {}; Object.entries(g.plays).forEach(([k, v]) => { const n = k.replace(/^(Chapter \d+|Game|Trail): /, ''), y = plays[n] || (plays[n] = { s: 0, x: 0, n: 0 }); y.s += v.s; y.x += v.x; y.n += v.n; });
  const hits = {}; Object.values(g.trails).forEach(t => Object.entries(t.b).forEach(([k, c]) => { hits[k] = (hits[k] || 0) + c; }));
  const top = (o, f, n) => Object.entries(o).filter(([, v]) => f(v) > 0).sort((a, b) => f(b[1]) - f(a[1])).slice(0, n);
  return {
    any: Object.keys(g.acts).length + Object.keys(g.plays).length > 0,
    well: rows.filter(r => r.p >= 85), hard: rows.filter(r => r.p < 65).reverse(), helped: rows.filter(r => r.help >= 30),
    mix: Object.entries(g.mix).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k.replace(' → ', ' (picked: ') + ')'),
    likes: top(plays, v => v.s, 4).map(([k, v]) => [k, Math.max(1, Math.round(v.s / 60))]),
    left: Object.entries(plays).filter(([, v]) => v.x > 1 && v.x / v.n >= .3).sort((a, b) => b[1].x - a[1].x).slice(0, 3).map(([k, v]) => [k, v.x, v.n]),
    hits: top(hits, v => v, 4)
  };
}

// plain text for Claude: totals for four weeks, then every question that was not right first time, newest first
function report(c) {
  write(); const L = [], put = (...x) => L.push(...x), now = gather(0, 14), was = gather(14, REPORTDAYS), nm = k => c.names[k] || k;
  put('UNICORN ADVENTURE PLAY REPORT, format 1', `Made ${dayOf(new Date())} ${clock()}, game version ${c.version}`, '');
  put('MINUTES PLAYED: ' + (Object.entries(Object.assign({}, was.perDay, now.perDay)).sort().map(([d, s]) => d + ' ' + Math.round(s / 60)).join(', ') || 'none'));
  put('CHAPTERS DONE: ' + c.done, 'LEVELS NOW (1 to 5): ' + Object.keys(c.names).filter(k => c.lv[k]).map(k => nm(k) + ' ' + c.lv[k]).join(', '), '');
  [['LAST 14 DAYS', now], ['THE 14 DAYS BEFORE', was]].forEach(([t, g]) => {
    put('ANSWERS, ' + t + ' (activity: answers, right first try, right with help, usual seconds, by level right/all, Challenge right/all, came back right/all)');
    const a = Object.entries(g.acts); if (!a.length) put('none');
    a.sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a).forEach(([k, v]) => put(`${nm(k)}: ${v.a}, ${pc(v.c, v.a)}%, ${pc(v.h, v.a)}%, ${mid(v.s) == null ? '?' : mid(v.s) + 's'}, ${Object.entries(v.lv).map(([l, n]) => `L${l} ${n[1]}/${n[0]}`).join(' ')}, ${v.star[1]}/${v.star[0]}, ${v.old[1]}/${v.old[0]}`)); put('');
  });
  put('WHAT SHE PLAYED, LAST 14 DAYS (times, minutes, left before the end)');
  Object.entries(now.plays).sort((x, y) => y[1].s - x[1].s).slice(0, 60).forEach(([k, v]) => put(`${k}: ${v.n}, ${(v.s / 60).toFixed(1)}, ${v.x}`)); put('');
  put('TRAILS, LAST 14 DAYS');
  Object.entries(now.trails).forEach(([k, v]) => put(`${k}: started ${v.n}, finished ${v.end}, hearts lost ${v.h}, fainted ${v.f}; hit by ${Object.entries(v.b).sort((a, b) => b[1] - a[1]).map(([o, n]) => o + ' ' + n).join(', ') || 'nothing'}; ways ${Object.entries(v.ways).map(([o, n]) => o + ' ' + n).join(', ') || 'none'}; left after stop ${v.st.map((n, i) => n ? i + ' (' + n + ')' : '').filter(Boolean).join(', ') || 'never'}`)); put('');
  put('NOT RIGHT FIRST TIME, newest first (day time | activity level | question | what she picked | right answer if shown | seconds | miss or help)');
  let n = 0; for (let i = 0; i < REPORTDAYS && n < 200; i++) { const d = back(i); once(read(d)).reverse().forEach(x => { if (x.e || x.r === 1 || n >= 200) return; n++; put(`${d} ${x.t} | ${nm(x.k)} ${x.l || ''}${x.c ? ' Challenge' : ''}${x.o ? ' came back' : ''} | ${x.id || ''} | ${(x.w || []).filter(Boolean).join('; ')} | ${x.a || ''} | ${x.s == null ? '' : x.s} | ${x.r === 'h' ? 'help' : 'miss'}${x.h ? ', heard ' + x.h : ''}${x.n ? ', tapped ' + x.n + ' words' : ''}`); }); }
  put(''); const notes = []; for (let i = 0; i < REPORTDAYS; i++) read(back(i)).forEach(x => { if (x.e === 'note') notes.push(back(i) + ' ' + x.p + ': ' + x.x); });
  if (notes.length) put('NOTES', ...notes.slice(0, 60), '');
  if (c.own.length) put('HER OWN SENTENCES', ...c.own, '');
  put('END OF REPORT'); return L.join('\n');
}

const safe = {}; Object.keys(api).forEach(k => { safe[k] = (...a) => { try { return api[k](...a); } catch (e) { return undefined; } }; });
return safe;
})();
