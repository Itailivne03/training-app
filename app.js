{
  'use strict';
  const { H, D } = Core, app = document.getElementById('app'), $ = s => document.querySelector(s), doc = document.documentElement;
  doc.dir = 'rtl'; doc.lang = 'he';
  /* the same code runs inside Claude and as a site of its own; SOLO is the site, where the phone holds the only copy */
  const SOLO = !!window.SOLO, installed = !!navigator.standalone || matchMedia('(display-mode: standalone)').matches;

  /* ---------- small helpers ---------- */
  const h = (t, a, ...c) => {
    const [tag, ...cls] = t.split('.'), e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' ');
    for (const k in a || {}) { const v = a[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'svg') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); }
    for (const x of c.flat(9)) if (x != null && x !== false) e.append(x.nodeType ? x : String(x)); return e;
  };
  const fmt = x => String(Core.r1(+x || 0)), kg = x => fmt(x) + ' ק"ג', num = x => +(+x || 0);
  const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const now = () => Date.now(), day0 = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
  const dstr = t => { const d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1); }, hm = t => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const when = t => { const n = Math.round((day0(t) - day0(now())) / D); return (n === 0 ? 'היום' : n === 1 ? 'מחר' : 'ביום ' + DAYS[new Date(t).getDay()]) + ' ב-' + hm(t); };
  const plural = (n, one, many) => n === 1 ? one : n + ' ' + many;
  const MODE = { gym: ['חדר כושר', '#c8102e'], bw: ['מתח ומקבילים', '#0057b8'], wt: ['מתח ומקבילים עם תיק', '#f6b800'] };
  const LEFT = ['כשל', 'נשארה 1', 'נשארו 2+'];
  const ICON = {
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 12h20M6 6v12M18 6v12M3.5 9v6M20.5 9v6"/></svg>',
    lifts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-6 4 4 8-10M15 5h5v5"/></svg>',
    hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h3M13 17h7"/><circle cx="16" cy="7" r="2.6"/><circle cx="10" cy="17" r="2.6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
  };

  /* ---------- pictures: what is on the bar, in the hands, on the back ---------- */
  const PL = { 25: ['#c8102e', 92, 17], 20: ['#2277d6', 92, 15], 15: ['#f6b800', 92, 13], 10: ['#12964c', 92, 11], 5: ['#f4f4f2', 60, 9], 2.5: ['#c8102e', 46, 7], 1.25: ['#a3a9ae', 36, 6] };
  const pic = (vb, inner, txt) => h('div.pic', null, h('div', { svg: `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>` }), txt && h('p', null, txt));
  const sidePlates = list => { let x = 232, y = 108, s = ''; for (const p of list) { const [c, ht, w] = PL[p]; s += `<rect x="${x}" y="${56 - ht / 2}" width="${w}" height="${ht}" rx="3" fill="${c}"/><rect x="${y - w}" y="${56 - ht / 2}" width="${w}" height="${ht}" rx="3" fill="${c}"/>`; x += w + 2; y -= w + 2; } return s; };
  const picBar = (load, bar) => {
    const { out, rest } = Core.plates(num(load), bar), shaft = bar ? '<rect x="0" y="53" width="340" height="6" rx="3" fill="#b9bec2"/><rect x="110" y="46" width="7" height="20" rx="2" fill="#b9bec2"/><rect x="223" y="46" width="7" height="20" rx="2" fill="#b9bec2"/>' : '<rect x="112" y="24" width="116" height="64" rx="8" fill="#3a4044"/><rect x="60" y="53" width="220" height="6" rx="3" fill="#b9bec2"/>';
    const cnt = []; for (const p of out) { const l = cnt.at(-1); l && l[0] === p ? l[1]++ : cnt.push([p, 1]); }
    return pic('0 0 340 112', shaft + sidePlates(out), out.length ? 'בכל צד: ' + cnt.map(([p, n]) => n > 1 ? n + ' של ' + p : p).join(', ') + (rest > .01 ? ', ועוד ' + fmt(rest) : '') : bar ? 'מוט ריק' : 'בלי צלחות');
  };
  const picDb = load => { const d = x => `<g transform="translate(${x} 0)"><rect x="24" y="48" width="92" height="12" rx="4" fill="#b9bec2"/><path d="M8 32l8-8h22l8 8v44l-8 8H16l-8-8zM94 32l8-8h22l8 8v44l-8 8h-22l-8-8z" fill="#4a5156"/><text x="27" y="60" fill="#fff" font-size="16" font-weight="700" text-anchor="middle" font-family="Rubik,sans-serif">${fmt(load)}</text><text x="113" y="60" fill="#fff" font-size="16" font-weight="700" text-anchor="middle" font-family="Rubik,sans-serif">${fmt(load)}</text></g>`; return pic('0 14 340 80', d(14) + d(186), kg(load) + ' בכל יד'); };
  const picStack = (load, step) => { const n = Math.max(1, Math.min(8, Math.round(num(load) / Math.max(num(step), 1) / 1.6))); let s = ''; for (let i = 0; i < 9; i++) s += `<rect x="96" y="${4 + i * 11.6}" width="148" height="9.4" rx="2" fill="${i < n ? '#f4f4f2' : '#4a5156'}"/>`; const y = 4 + (n - 1) * 11.6 + 4.7; return pic('0 0 340 108', s + `<path d="M244 ${y}h34" stroke="#f6b800" stroke-width="5" stroke-linecap="round"/><circle cx="286" cy="${y}" r="8" fill="#f6b800"/>`, 'הפין על ' + fmt(load)); };
  /* one-line figures, thick round strokes */
  const FIG = {
    pullup: ['M22 14H98', 'M46 14L42 32 53 42M74 14L78 32 67 42M53 42H67M60 42V64M60 64L53 86M60 64L67 86', [60, 27], [66, 44, 17, 21]],
    dip: ['M30 52V94M90 52V94M22 52H38M82 52H98', 'M48 34H72M48 34L36 51M72 34L84 51M60 34V62M60 62L50 78 58 92M60 62L70 78 62 92', [60, 18], [68, 36, 17, 21]],
    pushup: ['M8 90H112', 'M88 56L22 82M86 58V86M22 82L16 88', [99, 47], [52, 46, 22, 15]],
    pushupfeet: ['M8 90H112M8 64H26V90', 'M88 62L22 58M86 64V88', [99, 54], [50, 40, 22, 15]],
    bulgarian: ['M8 62H34M12 62V90M30 62V90M44 92H112', 'M68 30L64 54M64 54L86 64 82 90M64 54L46 72 26 58M68 34L78 50', [71, 17], [47, 30, 16, 21]],
    hip: ['M8 58H36M12 58V90M32 58V90M44 92H112', 'M34 54L70 54M70 54L94 62 92 90M70 54L104 38', [24, 46], [56, 34, 20, 14]],
    slrdl: ['M30 92H112', 'M62 54V90M62 54L96 44M62 54L20 44M92 46V66', [107, 37], [84, 66, 18, 16]]
  }; FIG.chinup = FIG.pullup;
  const figure = (id, bag) => { const f = FIG[id] || FIG.pullup, b = f[3]; return `<path d="${f[0]}" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".5"/><path d="${f[1]}" stroke="currentColor" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="${f[2][0]}" cy="${f[2][1]}" r="8.5" fill="currentColor"/>` + (bag ? `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="5" fill="#f6b800" stroke="#17191b" stroke-width="2"/>` : ''); };
  const picBody = (id, load) => pic('-55 0 230 100', figure(id, load > 0), load > 0 ? kg(load) + (Core.ex(id).hold ? ' בידיים' : ' בתיק') : 'משקל גוף');
  const picture = (id, load) => { const x = Core.ex(id); return x.k === 'bar' ? picBar(load, 20) : x.k === 'sled' ? picBar(load, 0) : x.k === 'db' ? picDb(load) : x.k === 'stack' ? picStack(load, cfg(id).step) : picBody(Core.base(id), load); };
  const modePic = m => pic('0 0 120 98', m === 'gym' ? '<path d="M4 49H116" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><rect x="20" y="16" width="13" height="66" rx="3" fill="currentColor"/><rect x="87" y="16" width="13" height="66" rx="3" fill="currentColor"/><rect x="36" y="28" width="9" height="42" rx="3" fill="currentColor" opacity=".55"/><rect x="75" y="28" width="9" height="42" rx="3" fill="currentColor" opacity=".55"/>' : m === 'bw' ? figure('dip') : figure('pullup', true));

  /* ---------- storage: phone first, then the private database ---------- */
  const LS = 'lekeshel.v1', blank = () => ({ v: 1, u: 0, bm: [], phase: 'auto', cfg: {}, swap: {}, dipFloor: true, spotter: false, bagMax: 20, mins: 60, sound: true, lock: !window.SOLO, fast: false, noLegs: false, painOk: {}, seen: false });
  let store = { prof: blank(), ses: {}, dirty: [], touch: {}, act: null }, had = false;
  try { const x = JSON.parse(localStorage.getItem(LS)); if (x?.prof) { store = { ...store, ...x, prof: { ...blank(), ...x.prof } }; had = true; if (window.SOLO && !store.screenOn) store.prof.lock = false; } store.screenOn = 1; } catch { /* first visit or blocked storage */ }
  const keep = () => { try { localStorage.setItem(LS, JSON.stringify(store)); } catch { if (SOLO) { sync = 'failed'; setSync('failed'); toast('השמירה בטלפון נכשלה. כדאי להוריד גיבוי מההגדרות.'); } /* inside Claude the database still has it */ } };
  const N = (v, a, b, d) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  const clean = s => {
    if (!s || typeof s.id !== 'string' || !Number.isFinite(s.start)) return null; if (s.del) return { id: s.id, start: s.start, del: true, u: +s.u || 0, items: [] };
    const items = (Array.isArray(s.items) ? s.items : []).filter(i => i && typeof i.id === 'string' && Core.ex(i.id)).map(i => ({ ...i, pres: N(i.pres, 0, 4, 1), sets_: N(i.sets_, 0, 6, 1), load: N(i.load, 0, 999, 0), target: i.target == null ? null : N(i.target, 1, 60, null), sets: (Array.isArray(i.sets) ? i.sets : []).map(x => ({ ...x, t: x.t === 'w' ? 'w' : 'h', load: N(x.load, -99, 999, 0), reps: N(x.reps, 0, 100, 0), left: N(x.left, 0, 4, 0) })) }));
    return { ...s, u: +s.u || 0, bm: N(s.bm, 35, 250, 89), items, mode: MODE[s.mode] ? s.mode : 'gym', kind: ['normal', 'recovery', 'ill'].includes(s.kind) ? s.kind : 'normal' };
  };
  let refs = null, sync = 'local', busy = false, wait = 0, ready = had;
  const SYNC = { saved: ['', 'נשמר'], saving: ['w', 'שומר'], offline: ['w', 'נשמר בטלפון, יסונכרן כשיחזור החיבור'], local: SOLO ? ['', 'נשמר בטלפון'] : ['w', 'נשמר רק בטלפון הזה'], failed: ['x', SOLO ? 'השמירה בטלפון נכשלה' : 'השמירה בענן נכשלה. נשמר בטלפון'] };
  const setSync = s => { sync = s; const e = $('#sync'); if (e) e.replaceWith(syncEl()); };
  const syncEl = () => h('span', { id: 'sync' }, h('i.dot' + (SYNC[sync][0] ? '.' + SYNC[sync][0] : '')), SYNC[sync][1]);
  const save = (id, ...keys) => { const o = id === 'prof' ? store.prof : store.ses[id]; o.u = now(); if (id === 'prof') for (const k of keys) store.touch[k] = 1; if (!store.dirty.includes(id)) store.dirty.push(id); keep(); flush(); };
  async function flush() {
    if (busy || !refs || !store.dirty.length) return; busy = true; setSync('saving');
    while (store.dirty.length) {
      const id = store.dirty[0], o = id === 'prof' ? store.prof : store.ses[id]; if (!o) { store.dirty.shift(); continue; } const u = o.u;
      try {
        await Promise.race([(id === 'prof' ? refs.prof : refs.ses.doc(id)).set(JSON.parse(JSON.stringify(o))), new Promise((_, no) => setTimeout(() => no({ code: 'slow' }), 20000))]);
        const c = id === 'prof' ? store.prof : store.ses[id]; if (c && c.u === u) { store.dirty = store.dirty.filter(x => x !== id); if (id === 'prof') store.touch = {}; } keep(); wait = 0;
      } catch (e) { busy = false; setSync(['quota_exceeded', 'invalid_argument', 'revoked', 'not_granted'].includes(e?.code) ? 'failed' : 'offline'); wait = Math.min(6e4, (wait || 2500) * 2); setTimeout(flush, wait); return; }
    }
    busy = false; setSync('saved');
  }
  async function connect() {
    if (!window.claude?.use) { ready = true; changed(); return; }
    const slow = setTimeout(() => { if (!ready) { ready = true; changed(); toast('הנתונים בענן עוד לא ענו. אפשר להתאמן, והכול נשמר בטלפון.'); } }, 10000);
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), uid = await user?.id?.();
    if (!db || !uid) { clearTimeout(slow); ready = true; setSync('local'); changed(); return; }
    const p = db.doc('data/users/' + uid + '/app'); let gotP = false, gotS = false; const done = () => { if (gotP && gotS) { clearTimeout(slow); const first = !ready; ready = true; refs = { prof: p, ses: p.collection('sessions') }; if (store.dirty.length) flush(); else setSync('saved'); if (first) changed(); } };
    const dead = () => { clearTimeout(slow); ready = true; refs = null; setSync('failed'); changed(); };
    p.onSnapshot(s => {
      if (s.exists) { const r = s.data(); if (!store.dirty.includes('prof')) { if ((r.u || 0) > store.prof.u) { store.prof = { ...blank(), ...structuredClone(r) }; keep(); changed(); } } else if (Object.keys(store.touch).length) { const mine = store.prof, m = { ...blank(), ...structuredClone(r) }; for (const k in store.touch) m[k] = mine[k]; m.bm = [...(r.bm || []), ...mine.bm].filter((x, i, a) => a.findIndex(y => y.t === x.t) === i).sort((a, b) => a.t - b.t); m.u = mine.u; store.prof = m; keep(); } }
      if (!s.metadata.fromCache) { gotP = true; done(); }
    }, dead);
    p.collection('sessions').onSnapshot(q => {
      let ch = false, mine = false; for (const d of q.docs) { const x = clean(structuredClone(d.data())); if (!x) continue; const l = store.ses[x.id]; if (!l || x.u > l.u) { store.ses[x.id] = x; ch = true; if (x.id === store.act?.id) mine = true; } else if (x.u < l.u && !store.dirty.includes(x.id)) store.dirty.push(x.id); }
      if (ch) { keep(); if (mine && store.act.ph !== 'rest' && !store.ses[store.act.id].end && !open(cur())) store.act = null; if (!store.act || mine) changed(); else derive(); } /* another device wrote to the session open here: redraw from its copy */ if (!q.metadata.fromCache) { gotS = true; done(); }
    }, dead);
  }

  /* ---------- derived state ---------- */
  const prof = () => store.prof, cfg = id => Core.cfg(store.prof, id);
  let st, list; const derive = () => { list = Object.values(store.ses).filter(s => !s.del); st = Core.replay(list, prof()); };
  /* a session left running is picked up again even when this phone has no copy of its place in it */
  const lastAt = s => Math.max(s.start, ...s.items.flatMap(i => i.sets).map(x => x.at || 0));
  const adopt = () => {
    if (store.act && store.ses[store.act.id]?.end) store.act = null; if (store.act || !ready) return;
    for (const s of Object.values(store.ses)) {
      if (s.del || s.end || s.kind === 'ill' || s.id === 'test') continue; const any = s.items.some(i => hard(i).length), old = now() - lastAt(s) > 5 * H;
      if (!old) { const i = any ? s.items.findIndex(open) : -1; if (i >= 0) { store.act = { id: s.id, i, ph: s.items[i].w || hard(s.items[i]).length ? 'set' : 'warm' }; keep(); return; } }
      else if (any) { s.end = lastAt(s); save(s.id); } else { store.ses[s.id] = { id: s.id, start: s.start, del: true, items: [] }; save(s.id); }
    }
  };
  const changed = () => { adopt(); derive(); render(); };
  const setProf = o => { Object.assign(store.prof, o); save('prof', ...Object.keys(o)); derive(); };
  const setCfg = (id, o) => setProf({ cfg: { ...prof().cfg, [id]: { ...(prof().cfg[id] || {}), ...o } } });
  const bmNow = () => Core.bmAt(prof()), bmOld = () => { const b = prof().bm.at(-1); return !b || now() - b.t > 7 * D; };
  const addBm = v => { const t = now(), b = prof().bm.filter(x => day0(x.t) !== day0(t)); setProf({ bm: [...b, { t, kg: N(v, 35, 250, 89) }] }); };
  const loadTxt = (id, load) => { const x = Core.ex(id); return x.k === 'body' ? (load > 0 ? kg(load) + (x.hold ? ' בידיים' : ' בתיק') : 'משקל גוף') : kg(load) + (x.k === 'db' ? ' בכל יד' : ''); };
  const setTxt = (id, s) => (s.as ? 'גומייה' : Core.ex(id).k === 'body' && !(s.load > 0) ? 'גוף' : fmt(s.load)) + ' × ' + s.reps;

  /* ---------- sound, screen, clock ---------- */
  let ac = null, wl = null;
  const unlock = () => { try { if (!bg.end && navigator.audioSession) navigator.audioSession.type = prof().lock ? 'playback' : 'transient'; ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { /* no sound here */ } };
  const tone = (f, at, len, v = .5) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setValueAtTime(v, t + len - .03); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
  /* A locked phone stops page timers, but it keeps playing an audio file. So each rest is one: silence as long as the rest, with the ring at its end.
     It also puts the remaining time and the next set on the lock screen. Other apps' music stops while it plays. */
  const bg = { au: null, url: '', end: 0, go: 0, on: false };
  const wav = (left, tail = 2) => {
    const r = 8000, n = Math.ceil((left + tail) * r), b = new ArrayBuffer(44 + n * 2), v = new DataView(b), a = new Int16Array(b, 44), s4 = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    s4(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s4(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, r, true); v.setUint32(28, r * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s4(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i += 2) a[i] = i & 2 ? 1 : -1;
    const beep = (f, at, len, vol) => { const s = Math.round(at * r), m = Math.round(len * r); for (let i = 0; i < m && s + i < n; i++) if (s + i >= 0) a[s + i] = 32000 * vol * Math.min(1, i / 90, (m - i) / 240) * Math.asin(Math.sin(2 * Math.PI * f * i / r)) * 2 / Math.PI; };
    if (left > 10.5) beep(660, left - 10, .14, .45); beep(880, left, .16, .7); beep(880, left + .24, .16, .7); beep(1320, left + .48, .5, .85); return new Blob([b], { type: 'audio/wav' });
  };
  const bgStop = () => { if (!bg.end) return; bg.end = 0; bg.on = false; try { bg.au.pause(); if (navigator.audioSession) navigator.audioSession.type = 'transient'; if (navigator.mediaSession) navigator.mediaSession.metadata = null; } catch { /* nothing was playing */ } };
  /* called from the click that starts the rest, which is what lets it play */
  const bgStart = (end, next) => {
    if (!prof().sound || !prof().lock) return bgStop(); if (bg.end === end) return; const left = (end - now()) / 1000; if (left < 1) return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'; bg.au ??= new Audio(); const old = bg.url; bg.url = URL.createObjectURL(wav(left)); bg.end = end; bg.go = left; bg.on = false; bg.au.src = bg.url; if (old) URL.revokeObjectURL(old);
      bg.au.onended = () => { try { if (navigator.audioSession) navigator.audioSession.type = 'transient'; } catch { /* fine */ } };
      bg.au.play().then(() => { if (bg.end === end) bg.on = true; }, () => { if (bg.end === end) bg.on = false; });
      if (navigator.mediaSession && window.MediaMetadata) { const m = navigator.mediaSession; m.metadata = new MediaMetadata({ title: next, artist: 'מנוחה' }); for (const k of ['pause', 'stop']) try { m.setActionHandler(k, () => { bg.au.play().catch(() => { }); }); } catch { /* not here */ } }
    } catch { bg.on = false; }
  };
  /* site only: a real phone notification at the end of the rest, for when this page is not on the screen. A small server holds the time and wakes the phone.
     It is booked when the rest starts, and called off a few seconds before the end if the page is on the screen and will ring by itself. */
  const PUSH = SOLO && window.PUSH && 'PushManager' in window && 'Notification' in window ? window.PUSH.replace(/\/$/, '') : '', pu = { ep: '', end: 0 };
  const pushPost = (path, o) => fetch(PUSH + path, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: pu.ep, ...o }) });
  const pushSub = async ask => {
    const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
    if (!sub && ask) { const k = (await (await fetch(PUSH + '/key')).json()).key, raw = atob(k.replace(/-/g, '+').replace(/_/g, '/')); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, c => c.charCodeAt(0)) }); }
    return pu.ep = sub?.endpoint || '';
  };
  const pushOn = async () => {
    try { if (await Notification.requestPermission() !== 'granted') { toast('האייפון חסם התראות. מדליקים אותן בהגדרות הטלפון, תחת התראות.'); return; } await pushSub(true); toast('התראות דולקות. כדאי ללחוץ על בדיקת הטיימר ולנעול.'); }
    catch { toast('לא הצלחתי להדליק התראות. צריך אינטרנט, ולפתוח מהאייקון שבמסך הבית.'); } render();
  };
  const pushOff = async () => { try { pushCancel(); const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); await sub?.unsubscribe(); } catch { /* already off */ } pu.ep = ''; render(); };
  const pushRest = (end, next) => { if (!pu.ep || pu.end === end) return; const left = (end - now()) / 1000; if (left < 6) return; pu.end = end; caches.open('rest-note').then(c => c.put('note', new Response(next))).catch(() => { }); pushPost('/rest', { in: Math.round(left * 10) / 10 }).then(q => { if (!q.ok) throw 0; }).catch(() => { if (pu.end === end) { pu.end = 0; toast('אין חיבור, אז לא תגיע התראה בסוף המנוחה הזאת.'); } }); };
  const pushCancel = () => { if (!pu.end) return; const over = pu.end < now(); pu.end = 0; if (!over && pu.ep) pushPost('/cancel').catch(() => { }); };
  /* true when the audio file rings, or has already rung, for this rest */
  const bgRings = end => bg.on && bg.end === end && (!bg.au.paused || bg.au.ended || bg.au.currentTime >= bg.go);
  const ring = go => { if (!prof().sound || (store.act?.end && bgRings(store.act.end))) return; try { if (navigator.audioSession) navigator.audioSession.type = prof().lock ? 'playback' : 'transient'; unlock(); if (go) { tone(880, 0, .16); tone(880, .24, .16); tone(1320, .48, .5, .6); } else tone(660, 0, .14, .35); navigator.vibrate?.(go ? [160, 80, 160, 80, 320] : 60); } catch { /* no sound here */ } };
  const wake = async on => { try { if (!on) { await wl?.release(); wl = null; } else if (document.visibilityState === 'visible') wl = await navigator.wakeLock.request('screen'); } catch { wl = null; } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; if (store.act) wake(true); tick(); flush(); });
  addEventListener('online', flush); addEventListener('pointerdown', unlock, { once: true });

  /* ---------- overlay and toast ---------- */
  let ov = null; const close = () => { ov?.remove(); ov = null; };
  const sheet = (...c) => { close(); ov = h('div.ov', { role: 'dialog', 'aria-modal': 'true', onclick: e => { if (e.target === ov) close(); } }, h('div', null, c)); document.body.append(ov); ov.querySelector('button,input')?.focus({ preventScroll: true }); };
  const toast = m => { $('.toast')?.remove(); const e = h('div.toast', { role: 'status' }, m); document.body.append(e); setTimeout(() => e.remove(), 4200); };
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  const stepper = (label, id, get, set, { step = 1, min = 0, max = 999 } = {}) => {
    const inp = h('input', { id, inputmode: step % 1 ? 'decimal' : 'numeric', 'aria-label': label, value: fmt(get()), autocomplete: 'off' }), put = v => { set(Core.r1(Math.max(min, Math.min(max, v)))); inp.value = fmt(get()); };
    inp.addEventListener('focus', () => inp.select()); inp.addEventListener('change', () => { const v = parseFloat(inp.value.replace(',', '.')); put(Number.isFinite(v) ? v : get()); });
    return h('div.stp', null, h('label', { for: id }, label), h('div.in', null, h('button', { type: 'button', 'aria-label': 'פחות', onclick: () => put(get() - step) }, '−'), inp, h('button', { type: 'button', 'aria-label': 'יותר', onclick: () => put(get() + step) }, '+')));
  };
  const effort = (get, set) => { const w = h('div.tri', { role: 'radiogroup', 'aria-label': 'כמה נשאר' }); const draw = () => w.replaceChildren(...LEFT.map((t, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(get() === i), onclick: () => { set(i); draw(); } }, t))); draw(); return w; };
  const toggle = (label, sub, on, f) => h('button.sw', { type: 'button', role: 'switch', 'aria-checked': String(!!on), onclick: () => { f(!on); render(); } }, h('span', null, h('b', null, label), sub && h('div.mut.sm', null, sub)), h('i'));

  /* ---------- home ---------- */
  let view = 'home', arg = null, prep = { mode: null, feel: 'ok', swap: {}, skip: {}, force: false };
  const go = (v, a = null) => { view = v; arg = a; close(); render(); scrollTo(0, 0); };
  const planNow = kind => { const p = Core.plan(st, { ...prof(), swap: { ...prof().swap, ...prep.swap } }, { mode: prep.mode, t: now(), kind }); p.items = p.items.filter(i => !prep.skip[i.slot]); return p; };
  const itemLine = i => i.target == null ? 'בוחרים משקל' : (i.k === 'body' && !(i.load > 0) ? '' : fmt(i.load) + ' ק"ג × ') + i.target + (i.k === 'body' && !(i.load > 0) ? ' חזרות' : '');
  function adviceNote(a) {
    if (a.code === 'easy') return h('div.note.g', null, h('h3', null, 'שבוע קל'), 'הירידה נמשכה גם אחרי אימון ההתאוששות. עד ' + dstr(a.until) + ' עושים רק אימונים קלים, או נחים. שווה לבדוק שינה, אוכל ולחץ. אם זה נמשך 3 שבועות, כדאי לראות רופא.');
    if (a.code === 'trigger') { const s = st.scores.filter(x => x.s != null).slice(-2).map(x => x.s), m = -(s[0] + s[1]) / 2; return h('div.note.g', null, h('h3', null, 'היום עדיף אימון התאוששות'), (m >= 2 ? 'התוצאות ירדו בכ-' + Math.round(m) + '% בשני האימונים האחרונים' : 'סימנת עייפות בכמה אימונים, ואין התקדמות') + '. סט אחד לתרגיל, אותו משקל, חצי מהחזרות. אפשר גם פשוט לנוח.'); }
    if (a.code === 'early') return h('div.note.g', null, h('h3', null, 'עוד מוקדם לאימון מלא'), 'עברו פחות מ-20 שעות. אפשר לנוח או לעשות אימון קל. אימון מלא כדאי ' + when(a.full) + ' או אחר כך.');
    if (a.code === 'week') return h('div.note.g', null, h('h3', null, 'כבר 4 אימונים ב-7 ימים'), 'היום עדיף לנוח, או אימון קל.');
    if (a.code === 'short') return h('div.note.y', null, h('h3', null, 'עברו פחות מ-40 שעות'), 'אפשר להתאמן. עוצרים חזרה אחת לפני כשל בכל תרגיל, והתוצאה לא תוריד לך משקלים.');
    if (a.code === 'back') return h('div.note.y', null, h('h3', null, 'חוזרים אחרי ' + a.days + ' ימים'), 'היום סט אחד לכל תרגיל, ומשקלים מופחתים. הכוח חוזר מהר.');
    if (a.code === 'afterill') return h('div.note.y', null, h('h3', null, 'חוזרים אחרי מחלה'), 'היום סט אחד לכל תרגיל, ועוצרים חזרה אחת לפני כשל.');
    const drop = Core.cutDrop(st); if (st.cutRef && drop !== null && drop < -.05 && now() - st.cutRef.t > 14 * D) return h('div.note.y', null, h('h3', null, 'הכוח ירד ב-' + Math.round(-drop * 100) + '% מתחילת החיטוב'), 'הירידה במשקל כנראה מהירה מדי. כדאי להוסיף כ-200 קלוריות ביום, ולא להוריד משקלים.');
    const tip = st.tips.find(x => !Object.keys(prof().swap).some(k => Core.alternatives(k, '').includes(Core.base(x.id)) && prof().swap[k] !== x.id)); if (tip) return h('div.note', null, h('h3', null, Core.MUS[tip.m] + ': אין התקדמות ב-18 אימונים'), 'כדאי להחליף את ' + Core.name(tip.id) + ' בווריאציה אחרת. נוגעים בתרגיל ברשימה למטה.');
    return null;
  }
  const week = () => { const d = new Date(), s = day0(now()) - d.getDay() * D; return list.filter(x => x.start >= s - 36e5 && x.end && x.kind !== 'ill').sort((a, b) => a.start - b.start); };
  function heroBar(done) { let s = '<rect x="0" y="53" width="340" height="6" rx="3" fill="#b9bec2"/><rect x="110" y="46" width="7" height="20" rx="2" fill="#b9bec2"/><rect x="223" y="46" width="7" height="20" rx="2" fill="#b9bec2"/>'; for (let i = 0; i < Math.max(3, done.length); i++) { const x = 232 + i * 24, y = 88 - i * 24, d = done[i]; if (i > 3) break; const c = d ? (d.kind === 'recovery' ? '#12964c' : d.mode === 'bw' ? '#2277d6' : MODE[d.mode][1]) : null; for (const q of [x, y]) s += c ? `<rect x="${q}" y="10" width="20" height="92" rx="4" fill="${c}"/>` : `<rect x="${q + 1}" y="11" width="18" height="90" rx="4" fill="none" stroke="#6c7378" stroke-width="2" stroke-dasharray="5 5"/>`; } return pic('0 0 340 112', s); }

  function home() {
    const t = now(), a = Core.advice(st, prof(), t), sg = Core.suggest(st, prof(), list, t); prep.mode ??= sg.mode;
    const easy = a.kind === 'recovery' && !prep.force, p = planNow(easy ? 'recovery' : 'normal'), done = week(), ph = Core.phaseAt(prof(), t), n = done.filter(x => x.kind === 'normal').length;
    const FEEL = [['ok', 'רגיל'], ['badnight', 'לילה רע או אכלתי מעט'], ['tired', 'עדיין כואב או עייף מהאימון'], ['ill', 'חולה']];
    return h('main', null,
      h('div.hero', null, h('div.w', null, h('div.top', null, h('b', null, 'אימון לכשל'), syncEl()),
        h('h1', null, n ? (n >= 3 ? 'השבוע הושלם' : 'השבוע: ' + n + ' מתוך 3') : st.count ? 'אימון מספר ' + (st.count + 1) : 'האימון הראשון'), heroBar(done),
        h('div.sm', null, ph === 'cut' ? 'תקופת חיטוב. המטרה היא לשמור על הכוח.' : 'עלייה במסה.' + (st.count >= 3 && st.count < 6 ? ' אימונים 4 עד 6: עד 2 סטים לתרגיל.' : '')))),
      h('div.w', null,
        SOLO && !installed && !list.length && h('div.note.y', null, h('h3', null, 'קודם להוסיף למסך הבית'), 'ב-Safari לוחצים על כפתור השיתוף ואז על "הוספה למסך הבית", ופותחים משם. מה שנשמר כאן בדפדפן לא עובר לאייקון.'),
        adviceNote(a),
        h('section', null, h('h2', null, 'מה עושים היום?'), h('div.modes', { role: 'radiogroup', 'aria-label': 'סוג אימון' }, ['gym', 'bw', 'wt'].map(m => { const sub = m === 'gym' ? 'אימון ' + (st.gymN % 2 ? "ב'" : "א'") : m === 'bw' ? 'משקל גוף' : 'עם תיק'; return h('button.mode', { type: 'button', role: 'radio', 'aria-label': (m === 'gym' ? 'חדר כושר, ' : 'מתח ומקבילים, ') + sub, 'aria-checked': String(prep.mode === m), onclick: () => { prep.mode = m; prep.swap = {}; prep.skip = {}; render(); } }, modePic(m), h('b', null, m === 'gym' ? 'חדר כושר' : 'מתח ומקבילים'), h('span', null, sub)); })), sg.why && !easy && h('p.rec', null, h('b', null, 'מומלץ: ' + MODE[sg.mode][0] + '. '), sg.why)),
        PUSH && installed && !pu.ep && Notification.permission !== 'denied' && h('section', null, h('div.note', null, h('h3', null, 'התראה כשהמנוחה נגמרת'), h('p', null, 'גם כשהטלפון נעול, בלי לעצור מוזיקה.'), h('button.btn.k.s', { type: 'button', style: 'margin-top:10px', onclick: pushOn }, 'להדליק התראות'))),
        !st.count && !prof().seen && setup(),
        h('section', null, h('h2', null, 'איך הגוף היום?'), h('div.chips', { role: 'radiogroup', 'aria-label': 'איך הגוף היום' }, FEEL.map(([k, l]) => h('button.chip', { type: 'button', role: 'radio', 'aria-checked': String(prep.feel === k), onclick: () => { prep.feel = k; render(); } }, l))), prep.feel === 'ill' && h('p.note', null, 'עם חום, כאב בחזה או תסמיני בטן לא מתאמנים. האימון הבא אחרי המחלה יהיה קל.')),
        (st.count || prof().seen) && bmOld() && h('section', null, h('h2', null, 'משקל גוף השבוע'), h('div.two', null, stepper('ק"ג', 'bm', () => prep.bm ?? bmNow(), v => { prep.bm = v; }, { step: .5, min: 35, max: 250 }), h('button.btn.p', { type: 'button', style: 'align-self:end', onclick: () => { addBm(prep.bm ?? bmNow()); prep.bm = null; render(); } }, 'שמירה'))),
        prep.feel !== 'ill' && !(easy && p.items.length < 2) && h('section', null, h('h2', null, (easy ? 'אימון התאוששות' : 'התכנית להיום') + ' · כ-' + Core.minutes(p.items) + ' דקות'), !easy && st.count < 3 && !p.ctx.back && h('p.sm', { style: 'margin-bottom:10px' }, prof().fast ? 'התחלה עם 2 סטים קשים לתרגיל. ' : 'קצר בכוונה: ב-3 האימונים הראשונים סט קשה אחד לתרגיל, כי אתה חוזר מהפסקה. ', h('button.link', { type: 'button', onclick: () => { setProf({ fast: !prof().fast }); render(); } }, prof().fast ? 'לחזור להתחלה הדרגתית' : 'להתחיל כבר עם 2 סטים')), h('ul.rows', null, p.items.map(i => h('li', null, h('button.row', { type: 'button', onclick: () => itemSheet(i) }, h('span.g', null, h('b', null, i.name), h('div.mut.sm', null, 'חימום + ' + plural(i.sets, 'סט קשה אחד', 'סטים קשים').replace('סט קשה אחד', i.easy ? 'סט אחד' : 'סט קשה אחד') + ' · ' + (i.easy ? 'קל' : i.pres ? 'חזרה לפני כשל' : 'עד כשל'))), h('span.r', null, itemLine(i)))))))),
      h('div.cta', null, h('div.w', null, prep.feel === 'ill' ? h('button.btn.k', { type: 'button', onclick: logIll }, 'לרשום שאני חולה ולנוח') : easy && p.items.length < 2 ? h('div.note.b', { style: 'margin:0;text-align:center' }, 'היום נחים') : h('button.btn' + (easy ? '.g' : ''), { type: 'button', onclick: () => start(easy ? 'recovery' : 'normal') }, easy ? 'להתחיל אימון התאוששות' : 'להתחיל אימון'), a.kind === 'recovery' && prep.feel !== 'ill' && h('button.link', { type: 'button', style: 'width:100%', onclick: () => { prep.force = !prep.force; render(); } }, easy ? 'בכל זאת אימון רגיל' : 'חזרה לאימון ההתאוששות'))));
  }
  function setup() {
    return h('section', null, h('h2', null, 'לפני האימון הראשון'), h('div.two', null, stepper('משקל גוף (ק"ג)', 'bm0', () => prep.bm ?? bmNow(), v => { prep.bm = v; }, { step: .5, min: 35, max: 250 }), h('button.btn.p', { type: 'button', style: 'align-self:end', onclick: testTimer }, 'בדיקת הטיימר')),
      toggle('במקבילים הרגליים מגיעות לרצפה או לקופסה', 'אם לא, עוצרים חזרה אחת לפני כשל', prof().dipFloor, v => setProf({ dipFloor: v })), toggle('יש לי שומר או מעצורים בלחיצת חזה', 'רק אז עושים אותה עד כשל', prof().spotter, v => setProf({ spotter: v })));
  }
  function itemSheet(i) {
    const alts = Core.alternatives(i.slot, i.id), two = Core.base(i.id) + (i.id.includes('~') ? '' : '~2'); let always = false;
    const box = h('input', { type: 'checkbox', id: 'always', style: 'width:22px;height:22px', onchange: e => { always = e.target.checked; } }), use = id => { if (always) setProf({ swap: { ...prof().swap, [i.slot]: id } }); else prep.swap[i.slot] = id; close(); render(); };
    sheet(h('h2', null, i.name), h('p', null, i.why), h('p.mut.sm', { style: 'margin-top:8px' }, i.cue),
      h('h2', { style: 'margin-top:20px' }, 'להחליף ב'), h('div.chips', null, alts.map(k => h('button.chip', { type: 'button', onclick: () => use(k) }, Core.name(k))), i.k !== 'body' && h('button.chip', { type: 'button', onclick: () => use(two) }, i.id.includes('~') ? 'המכשיר הרגיל' : 'אותו תרגיל, מכשיר אחר')),
      h('label', { for: 'always', style: 'display:flex;gap:10px;align-items:center;margin-top:14px;min-height:44px' }, box, 'לזכור גם לפעמים הבאות'),
      h('button.btn.p', { type: 'button', onclick: () => { prep.skip[i.slot] = true; close(); render(); } }, 'בלי התרגיל הזה היום'), h('button.btn.k', { type: 'button', onclick: close }, 'סגירה'));
  }
  const logIll = () => { const t = now(), id = 'i' + t.toString(36); store.ses[id] = { v: 1, id, start: t, end: t, kind: 'ill', mode: 'gym', feel: 'ill', bm: bmNow(), phase: Core.phaseAt(prof(), t), items: [] }; save(id); prep.feel = 'ok'; toast('נרשם. תרגיש טוב, האימון הבא יהיה קל.'); changed(); };

  /* ---------- training ---------- */
  const act = () => store.act, ses = () => store.ses[store.act?.id], cur = () => ses().items[act().i], hard = it => it.sets.filter(s => s.t === 'h'), open = it => !it.skip && hard(it).length < Core.setsWanted(it);
  function start(kind) {
    const t = now(); unlock(); if (prep.bm) addBm(prep.bm); else if (!prof().bm.length) addBm(bmNow()); if (!prof().seen) setProf({ seen: true });
    const p = planNow(kind); if (!p.items.length) return toast('אין תרגילים באימון הזה. תבחר סוג אחר.'); const id = 's' + t.toString(36) + Math.random().toString(36).slice(2, 5);
    store.ses[id] = { v: 1, id, start: t, end: null, mode: p.mode, variant: p.variant, kind, feel: prep.feel, bm: bmNow(), phase: Core.phaseAt(prof(), t), items: p.items.map(q => ({ ...q, sets_: q.sets, sets: [] })) };
    store.act = { id, i: 0, ph: 'warm' }; save(id); prep = { mode: null, feel: 'ok', swap: {}, skip: {}, force: false }; wake(true); go('home');
  }
  const persist = () => save(act().id);
  const place = (i, ph, extra = {}) => { store.act = { id: act().id, i, ph, ...extra }; keep(); render(); scrollTo(0, 0); };
  const rest = (sec, i, ph, kind) => { const t = now(); store.act = { id: act().id, i, ph: 'rest', end: t + sec * 1000, sec, to: ph, kind, back: act().i }; keep(); render(); scrollTo(0, 0); };
  function onward() {
    const s = ses(), i = act().i, it = s.items[i]; if (open(it)) return rest(Core.REST(it, 'h'), i, 'set', 'h');
    const n = [...s.items.keys()], order = [...n.slice(i + 1), ...n.slice(0, i)], j = order.find(k => open(s.items[k])); if (j === undefined) return finish(); rest(Core.REST(it, 'next'), j, s.items[j].w || hard(s.items[j]).length ? 'set' : 'warm', 'next');
  }
  function endRest(late) { if (testing) return testDone(); const a = act(); place(a.i, a.to, { over: late ? a.end : null }); }
  function finish() {
    const s = ses(); if (!s.items.some(it => hard(it).length)) { discard(); return; } s.end = now(); const id = s.id; save(id); store.act = null; keep(); wake(false); derive(); go('sum', id);
  }
  function discard() { const s = ses(); store.ses[s.id] = { id: s.id, start: s.start, del: true, items: [] }; save(s.id); store.act = null; keep(); wake(false); derive(); go('home'); }

  const topbar = () => { const s = ses(), a = act(), n = s.items; return h('div.bar', null, h('button.ib', { type: 'button', 'aria-label': 'עצירה', onclick: stopSheet, svg: ICON.x }), h('div.seg5', { 'aria-label': 'תרגיל ' + (a.i + 1) + ' מתוך ' + n.length }, n.map((it, i) => h('i' + (!open(it) ? '.d' : i === a.i ? '.c' : '')))), h('span.sm', { id: 'el' }, elapsed()), h('button.ib', { type: 'button', 'aria-label': 'כל התרגילים', onclick: listSheet, svg: ICON.list })); };
  const elapsed = () => Math.max(0, Math.floor((now() - ses().start) / 6e4)) + " דק'";
  function stopSheet() { if (testing) return testDone(); const any = ses().items.some(it => hard(it).length); sheet(h('h2', null, 'לעצור את האימון?'), h('p', null, any ? 'מה שכבר עשית יישמר, ותרגילים שלא עשית לא נחשבים ככישלון.' : 'עוד לא נשמר אף סט.'), any && h('button.btn', { type: 'button', onclick: () => { close(); finish(); } }, 'לסיים ולשמור'), h('button.btn.p', { type: 'button', onclick: close }, 'להמשיך באימון'), h('button.link', { type: 'button', style: 'width:100%', onclick: () => { close(); discard(); } }, 'למחוק את האימון')); }
  function listSheet() {
    if (testing) return testDone(); const s = ses(); sheet(h('h2', null, 'תרגילים באימון'), h('ul.rows', null, s.items.map((it, i) => h('li', null, h('button.row', { type: 'button', disabled: !open(it), style: open(it) ? '' : 'opacity:.6', onclick: () => { close(); place(i, it.w || hard(it).length ? 'set' : 'warm'); } }, h('span.g', null, h('b', null, it.name), h('div.mut.sm', null, it.skip ? 'דילגת' : hard(it).length ? hard(it).map(x => setTxt(it.id, x)).join(' · ') : itemLine(it))), h('span.r.sm', null, !open(it) ? 'הושלם' : i === act().i ? 'עכשיו' : 'לעבור'))))), h('button.btn.k', { type: 'button', onclick: close }, 'סגירה'));
  }
  function moreSheet() {
    const it = cur(), fresh = !hard(it).length, swap = id => { const s = ses(), c = Core.context(st, prof(), s.start), q = Core.prescribe(st, prof(), id, { ...c, bm: s.bm, slot: it.slot, mode: s.mode, kind: s.kind }); s.items[act().i] = { ...q, sets_: q.sets, sets: [] }; close(); persist(); place(act().i, 'warm'); };
    sheet(h('h2', null, it.name), h('p', null, it.cue), h('p.mut.sm', { style: 'margin-top:6px' }, 'כשל = ניסית עוד חזרה ולא הצלחת לסיים אותה. היא לא נספרת.'),
      fresh && [h('h2', { style: 'margin-top:20px' }, 'המכשיר תפוס? להחליף ב'), h('div.chips', null, Core.alternatives(it.slot, it.id).filter(k => !ses().items.some(x => x.id === k)).map(k => h('button.chip', { type: 'button', onclick: () => swap(k) }, Core.name(k))), it.k !== 'body' && !it.id.includes('~') && h('button.chip', { type: 'button', onclick: () => swap(it.id + '~2') }, 'אותו תרגיל, מכשיר אחר'))],
      it.k !== 'body' && h('div', { style: 'margin-top:18px' }, h('span.lab', null, 'קפיצה בין משקלים'), stepChips(it.id, () => { })),
      h('button.btn.p', { type: 'button', onclick: () => { it.skip = true; close(); persist(); skipOn(); } }, fresh ? 'לדלג על התרגיל' : 'לסיים את התרגיל כאן'), h('button.btn.o', { type: 'button', style: 'color:var(--redt)', onclick: painSheet }, 'כואב לי'), h('button.btn.k', { type: 'button', onclick: close }, 'סגירה'));
  }
  const skipOn = () => { const s = ses(), n = [...s.items.keys()], i = act().i, j = [...n.slice(i + 1), ...n.slice(0, i)].find(k => open(s.items[k])); j === undefined ? finish() : place(j, s.items[j].w || hard(s.items[j]).length ? 'set' : 'warm'); };
  function painSheet() { sheet(h('h2', null, 'עוצרים את התרגיל'), h('p', null, 'כאב חד במפרק או בשריר הוא סיבה לעצור. התרגיל יוחלף לשבוע, ואז יחזור עם 20% פחות וסט אחד. אם יכאב שוב, הוא ייחסם עד שתחזיר אותו בעצמך.'), h('p', { style: 'margin-top:10px' }, 'כאב של יותר משבועיים, נימול או חולשה: לרופא. שתן כהה או כאב בחזה: עוד היום.'), h('button.btn', { type: 'button', onclick: () => { const it = cur(); it.pain = true; it.skip = true; close(); persist(); skipOn(); } }, 'לעצור ולסמן כאב'), h('button.btn.p', { type: 'button', onclick: close }, 'טעות, להמשיך')); }
  const stepChips = (id, after) => { const w = h('div.chips'), o = Core.ex(id).k === 'db' ? [1, 2, 2.5] : Core.ex(id).k === 'bar' ? [2.5, 5] : Core.ex(id).k === 'body' ? [1.25, 2.5, 5] : [2.5, 5, 7, 10, 20], draw = () => w.replaceChildren(...o.map(v => h('button.chip', { type: 'button', role: 'radio', 'aria-checked': String(cfg(id).step === v), onclick: () => { setCfg(id, { step: v }); draw(); after(); } }, kg(v)))); draw(); return w; };

  const stepSheet = id => sheet(h('h2', null, 'קפיצה בין משקלים'), h('p', null, 'כמה ק"ג יש בין משקל למשקל הבא במכשיר הזה? ההמלצות יעלו וירדו בקפיצות האלה.'), stepChips(id, () => { close(); render(); }), h('button.btn.k', { type: 'button', onclick: close }, 'סגירה'));
  function setDots(it, now) { const n = Core.setsWanted(it), k = hard(it).length; return h('div.sets', null, h('span' + (now === 'w' ? '.c' : ''), null, 'חימום'), Array.from({ length: Math.max(n, k) }, (_, i) => h('span' + (now === 'h' && i === k ? '.c' : ''), null, i < k ? setTxt(it.id, hard(it)[i]) : 'סט ' + (i + 1)))); }
  function warmView() {
    const it = cur(), w = it.warm, body = it.k === 'body' && !(w.load > 0), done = x => { it.w = x; if (x === 1) it.sets.push({ t: 'w', load: w.load, reps: w.reps, at: now() }); persist(); x === 1 ? rest(Core.REST(it, 'w'), act().i, 'set', 'w') : place(act().i, 'set'); };
    document.body.dataset.s = 'warm';
    return h('div.live', null, h('div.w', null, topbar(), overNote(), title(it), h('p.cue', null, it.cue), setDots(it, 'w'), h('div.big', null, !body && [h('div', null, h('span.num', null, fmt(w.load)), h('small', null, it.k === 'db' ? 'ק"ג בכל יד' : 'ק"ג')), h('span.x', null, '×')], h('div', null, h('span.num', null, w.reps), h('small', null, 'חזרות קלות'))), picture(it.id, w.load), h('p.why', null, it.ask ? 'החימום לפי ניחוש. לסט הקשה בוחרים משקל שבטוח תרים 12 פעמים.' : 'סט חימום אחד. לא מתעייפים.'), h('div.gap')),
      h('div.sheet', null, h('div.w', null, h('button.btn.k', { type: 'button', onclick: () => done(1) }, 'סיימתי חימום'), h('div', { style: 'text-align:center' }, h('button.link', { type: 'button', onclick: () => done(2) }, 'לדלג על החימום')))));
  }
  const title = it => h('div.ttl', null, h('h1', null, it.name), h('button', { type: 'button', 'aria-label': 'להחליף, לדלג או לסמן כאב', onclick: moreSheet }, 'עוד'));
  const overNote = () => act().over ? h('p.go', { id: 'over', role: 'status' }, 'להתחיל! המנוחה נגמרה לפני ' + mmss((now() - act().over) / 1000)) : null;
  function setView() {
    const s = ses(), a = act(), it = cur(), nx = Core.nextSet(st, prof(), it, s.bm), k = hard(it).length, ask = it.first && it.ask && !k, assist = !!nx.as;
    document.body.dataset.s = it.easy ? 'easy' : 'set'; if (!a.d || a.d.k !== k || a.d.id !== it.id) a.d = { k, id: it.id, reps: nx.target ?? (assist ? 8 : 10), load: nx.load, left: it.easy ? 2 : Math.min(2, it.pres) };
    const d = a.d, body = it.k === 'body', plain = body && !(d.load > 0), L = st.last[it.id];
    const nums = h('div.big'), what = h('div'), draw = () => { what.replaceChildren(assist ? h('div.note', { style: 'color:var(--ink)' }, h('b', null, 'עם גומייה'), h('div', null, nx.note)) : picture(it.id, d.load)); nums.replaceChildren(...[ !plain && !assist && [h('div', null, h('span.num', null, fmt(d.load)), h('small', null, it.k === 'db' ? 'ק"ג בכל יד' : body ? (it.hold ? 'ק"ג בידיים' : 'ק"ג בתיק') : 'ק"ג')), h('span.x', null, '×')], h('div', null, h('span.num', null, assist ? '6–10' : nx.target ?? (it.easy ? it.target : it.cap)), h('small', null, it.easy ? 'חזרות קלות' : assist ? 'חזרות' : nx.target == null ? 'חזרות לכל היותר' : 'חזרות או יותר'))].flat().filter(Boolean)); }; draw();
    const last = !it.easy && !it.first && L && !k ? 'פעם שעברה ' + dstr(L.t) + ': ' + setTxt(it.id, L) + (L.left ? ', ' + LEFT[Math.min(2, L.left)] : '') + '. ' : '';
    const saveSet = () => { const inp = document.activeElement; if (inp?.tagName === 'INPUT') inp.blur(); const x = { t: 'h', load: assist ? 0 : d.load, reps: d.reps, left: d.left, at: now() }; if (assist) x.as = true; it.sets.push(x); it.w ||= 2; if (ask) it.load = d.load; delete a.d; persist(); if (k === 0 && it.first && it.ask && d.reps >= it.cap) toast('היה קל. עוד סט אחד כדי למצוא את המשקל הנכון.'); onward(); };
    return h('div.live', null, h('div.w', null, topbar(), overNote(), title(it), it.first && h('p.cue', null, it.cue), setDots(it, 'h'), nums, h('div', null, h('span.rule', null, it.easy ? 'קל. עוצרים הרבה לפני כשל' : it.pres >= 2 ? 'לעצור 2–3 חזרות לפני כשל' : it.pres ? 'לעצור חזרה אחת לפני כשל' : 'עד כשל')), what, h('p.why', null, last + (assist ? '' : k ? nx.note : it.why) + (it.uni ? ' 30 שניות מנוחה בין הרגליים.' : '')), h('div.gap')),
      h('div.sheet', null, h('div.w', null, h('div.hd', null, h('b', null, ask ? 'איזה משקל, וכמה הצלחת?' : 'כמה הצלחת?'), ask && h('button.link', { type: 'button', onclick: () => stepSheet(it.id) }, 'קפיצות של ' + kg(cfg(it.id).step))),
        h('div.two', null, assist ? h('p.mut.sm', { style: 'align-self:center' }, 'רושמים רק חזרות') : stepper(it.k === 'db' ? 'ק"ג בכל יד' : body ? 'ק"ג נוספים' : 'ק"ג', 'load', () => d.load, v => { d.load = v; keep(); draw(); }, { step: cfg(it.id).step, min: body ? 0 : cfg(it.id).min, max: 600 }), stepper(it.uni ? 'חזרות, הרגל החלשה' : 'חזרות', 'reps', () => d.reps, v => { d.reps = v; keep(); }, { max: 100 })),
        effort(() => d.left, v => { d.left = v; keep(); }), h('button.btn' + (it.easy ? '.g' : ''), { type: 'button', onclick: saveSet }, 'לשמור ולנוח'))));
  }
  const bgNext = () => { const a = act(), s = ses(), it = s.items[a.i], nx = a.to === 'set' ? Core.nextSet(st, prof(), it, s.bm) : null, load = nx ? nx.load : it.warm.load, reps = nx ? nx.target ?? it.cap : it.warm.reps; return it.name + (nx ? ' · ' : ' · חימום ') + (load > 0 ? kg(load) + ' × ' : '') + (nx?.as ? '6–10 חזרות' : reps + ' חזרות'); };
  function restView() {
    const a = act(), s = ses(), it = s.items[a.i], nx = a.to === 'set' ? Core.nextSet(st, prof(), it, s.bm) : null, prev = s.items[a.back], last = prev && hard(prev).at(-1), body = it.k === 'body';
    document.body.dataset.s = 'rest'; const load = nx ? nx.load : it.warm.load, reps = nx ? nx.target : it.warm.reps, plain = body && !(load > 0), late = a.kind === 'next' && over60(); bgStart(a.end, bgNext()); pushRest(a.end, bgNext());
    return h('div.live', null, h('div.lvl', { id: 'lvl' }), h('div.w', null, topbar(), h('p.restt', { id: 'rt' }, 'מנוחה'), h('div.num.clock', { id: 'ck', role: 'timer' }, '0:00'),
      h('div.nextb', null, h('div.sm', { style: 'color:#565c62' }, a.kind === 'next' ? 'התרגיל הבא' : nx ? 'סט ' + (hard(it).length + 1) : 'הבא'), h('b', { style: 'font-size:20px' }, it.name), h('div.big', null, nx?.as ? h('div', null, h('span.num', null, '6–10'), h('small', null, 'עם גומייה')) : [!plain && [h('div', null, h('span.num', null, fmt(load)), h('small', null, it.k === 'db' ? 'ק"ג בכל יד' : 'ק"ג')), h('span.x', null, '×')], h('div', null, h('span.num', null, reps ?? it.cap), h('small', null, nx ? (reps == null ? 'חזרות לכל היותר' : it.easy ? 'חזרות קלות' : 'חזרות או יותר') : 'חימום'))]), nx?.note && h('p.why', null, nx.note), nx && it.ask && !hard(it).length && h('p.why', null, 'המשקל הזה הוא ניחוש. לבחור משקל שבטוח תרים 12 פעמים.'), a.kind === 'next' && !it.ask && h('p.why', null, 'סט קשה: ' + itemLine(it))),
      late && h('div.nextb', { style: 'margin-top:12px' }, h('b', null, 'בקצב הזה תסיים אחרי ' + late.at + ' דקות'), h('button.btn.k.s', { type: 'button', style: 'margin-top:10px', onclick: () => { late.cut(); persist(); if (!open(s.items[a.i])) return skipOn(); render(); } }, 'לקצר את מה שנשאר'))),
      h('div.bot', null, h('div.w', { style: 'width:100%;display:grid;gap:10px' }, h('div.two', null, h('button.btn.o', { type: 'button', onclick: () => { a.end = Math.max(now(), a.end) + 30000; a.sec += 30; rang = 0; bgStart(a.end, bgNext()); pushRest(a.end, bgNext()); keep(); tick(); } }, 'עוד 30 שניות'), h('button.btn', { type: 'button', style: 'background:#fff;color:#0057b8', onclick: () => endRest(false) }, 'להתחיל עכשיו')), last && h('button.link', { type: 'button', onclick: () => editSet(s, prev, prev.sets.lastIndexOf(last), () => render()) }, 'לתקן את הסט האחרון: ' + setTxt(prev.id, last)))));
  }
  function over60() {
    const s = ses(), spent = (now() - s.start) / 6e4, rem = s.items.filter(open); const cost = l => l.reduce((x, i) => { const n = Core.setsWanted(i) - hard(i).length; return x + (30 + Core.REST(i, 'w') + n * 45 + Math.max(0, n - 1) * Core.REST(i, 'h') + 90) / 60; }, 0), at = Math.round(spent + cost(rem)); if (at <= prof().mins + 5) return null;
    return { at, cut() { for (const i of rem) if (spent + cost(rem.filter(open)) > prof().mins && i.sets_ > 2 && hard(i).length <= 2) i.sets_ = 2; for (const i of [...rem].reverse()) if (spent + cost(rem.filter(open)) > prof().mins && !i.c && !hard(i).length) i.skip = true; } };
  }
  let rang = 0;
  function tick() {
    const e = $('#el'); if (e && act()) e.textContent = elapsed(); const a = act(); if (!a) return;
    if (a.over) { const o = $('#over'); if (o) o.textContent = 'להתחיל! המנוחה נגמרה לפני ' + mmss((now() - a.over) / 1000); }
    if (a.ph !== 'rest') return; const left = (a.end - now()) / 1000, ck = $('#ck'); if (left <= 0) { const late = -left; if (rang !== a.end) { rang = a.end; if (late < 90) ring(true); } if (testing) return testDone(); return endRest(true); }
    if (left <= 4 && pu.end === a.end && document.visibilityState === 'visible') { pushCancel(); pu.end = 0; }
    if (!ck) return; ck.textContent = mmss(Math.ceil(left)); $('#lvl').style.transform = 'scaleY(' + Math.min(1, left / a.sec).toFixed(4) + ')'; const soon = left <= 10; $('#rt').textContent = soon ? 'להתכונן' : 'מנוחה'; if (soon && rang !== -a.end) { rang = -a.end; ring(false); }
  }
  setInterval(tick, 250);
  /* the real rest screen for 20 seconds, on nothing */
  let testing = null;
  function testTimer() {
    unlock(); const id = 'test'; store.ses[id] = { id, start: now(), end: null, mode: 'gym', kind: 'normal', bm: 89, items: [{ ...Core.prescribe(Core.fresh(), prof(), 'bench', { ...Core.context(Core.fresh(), prof(), now()), slot: 'A2', mode: 'gym', kind: 'normal' }), sets_: 1, sets: [], first: false, ask: false, load: 60, target: 8 }] };
    testing = { on: 1 }; store.act = { id, i: 0, ph: 'rest', end: now() + 20000, sec: 20, to: 'set', kind: 'w', back: 0 }; wake(true); render(); scrollTo(0, 0);
  }
  function testDone() { testing = null; delete store.ses.test; store.act = null; keep(); wake(false); derive(); render(); sheet(h('h2', null, 'ככה זה נראה בסוף המנוחה'), h('p', null, !prof().lock ? 'שמעת צלצול? אם לא, הטלפון כנראה על שקט. מוזיקה מאפליקציה אחרת אמורה להמשיך לנגן ברקע, והמסך נשאר דולק עד סוף האימון.' + (pu.ep ? ' כדי לבדוק את ההתראה, לוחצים על "לבדוק שוב" ונועלים מיד.' : '') : 'שמעת צלצול? כדאי לבדוק פעם אחת גם נעול: לוחצים על "לבדוק שוב", נועלים מיד את הטלפון ומחכים 20 שניות.'), prof().lock && h('p', { style: 'margin-top:8px' }, SOLO && navigator.wakeLock ? 'לא צלצל כשהיה נעול? אז לא נועלים אותו בזמן אימון. המסך נשאר דולק לבד.' : 'לא צלצל כשהיה נעול? אז צריך להשאיר את המסך דולק: בהגדרות הטלפון, באזור המסך והבהירות, קובעים נעילה אוטומטית אחרי 5 דקות.'), toggleRow('לצלצל גם כשהטלפון נעול (עוצר מוזיקה)', () => prof().lock, v => setProf({ lock: v })), h('button.btn.k', { type: 'button', onclick: () => { close(); testTimer(); } }, 'לבדוק שוב'), h('button.btn.p', { type: 'button', onclick: close }, 'סגירה')); }
  const toggleRow = (l, get, set) => { const b = h('button.sw', { type: 'button', role: 'switch', 'aria-checked': String(!!get()), onclick: () => { set(!get()); b.setAttribute('aria-checked', String(!!get())); } }, h('b', null, l), h('i')); return b; };

  function editSet(s, it, idx, after) {
    const x = it.sets[idx], d = { ...x }; sheet(h('h2', null, it.name || Core.name(it.id)), h('div.two', null, stepper('חזרות', 'e-reps', () => d.reps, v => { d.reps = v; }, { max: 100 }), x.as ? h('p.mut', null, 'עם גומייה') : stepper('ק"ג', 'e-load', () => d.load, v => { d.load = v; }, { step: cfg(it.id).step })), effort(() => Math.min(2, d.left), v => { d.left = v; }),
      h('button.btn', { type: 'button', onclick: () => { document.activeElement?.blur?.(); it.sets[idx] = d; close(); save(s.id); derive(); after(); } }, 'שמירה'), h('button.link', { type: 'button', style: 'width:100%', onclick: () => { it.sets.splice(idx, 1); close(); save(s.id); derive(); if (act() && act().ph === 'rest' && s.id === act().id) { const i = s.items.indexOf(it); if (open(it)) store.act = { ...act(), i, to: 'set', kind: 'h' }; } after(); } }, 'למחוק את הסט'));
  }

  /* ---------- after training ---------- */
  function summary(id) {
    const s = store.ses[id]; if (!s) return home(); const sc = st.scores.find(x => x.id === id), t = s.end + 2 * D, c = Core.context(st, prof(), t), did = s.items.filter(i => hard(i).length), sets = did.reduce((a, i) => a + hard(i).length, 0);
    const rec = i => { const hs = st.hist[i.id] || [], k = hs.findIndex(x => x.sid === id); return k >= 3 && Core.E(hs[k].sys, hs[k].R) > Math.max(...hs.slice(0, k).map(x => Core.E(x.sys, x.R))) + 1e-6; };
    const word = sc?.s == null ? null : sc.s >= 1 ? 'מעל הצפוי' : sc.s > -2 ? 'כצפוי' : 'מתחת לצפוי', full = s.start + 40 * H, a = Core.advice(st, prof(), Math.max(now(), full));
    return h('main', null, h('div.hero', { style: s.kind === 'recovery' ? 'background:var(--grn)' : '' }, h('div.w', null, h('div.top', null, h('b', null, MODE[s.mode][0]), syncEl()), h('h1', null, s.kind === 'recovery' ? 'אימון קל, הושלם' : 'האימון נשמר'), h('div.stat', null, h('div', null, h('span.num', null, Math.round((s.end - s.start) / 6e4)), h('small', { style: 'color:#d6d9db' }, 'דקות')), h('div', null, h('span.num', null, sets), h('small', { style: 'color:#d6d9db' }, 'סטים קשים')), word && h('div', null, h('span.num', { style: 'font-size:26px;line-height:34px' }, word), h('small', { style: 'color:#d6d9db' }, 'ביחס לאימונים הקודמים'))))),
      h('div.w', null, a.kind === 'recovery' && s.kind === 'normal' ? adviceNote(a) : h('div.note', null, h('b', null, 'האימון המלא הבא: '), when(Math.max(full, now())) + ' או אחר כך.'),
        s.kind !== 'recovery' && h('section', null, h('h2', null, 'מה הלאה בכל תרגיל'), h('ul.rows', null, did.map(i => { const l = Core.lead(i), n = st.est[i.id] && !Core.painState(st, prof(), i.id, t) ? Core.prescribe(st, prof(), i.id, { ...c, short: false, back: false, slot: i.slot, mode: s.mode, kind: 'normal' }) : null, up = n && l && n.load > l.load; return h('li.row', null, h('span.g', null, h('b', null, i.name), rec(i) && h('span.sm', { style: 'color:var(--redt);font-weight:700' }, ' שיא חדש'), h('div.mut.sm', null, 'היום: ' + hard(i).map(x => setTxt(i.id, x)).join(' · '))), h('span.r', null, h('div.mut.sm', null, 'פעם הבאה'), i.pain ? 'בהפסקה' : n ? h('b', { style: up ? 'color:var(--redt)' : '' }, itemLine(n)) : '')); }))),
        h('button.btn.k', { type: 'button', style: 'margin-top:24px', onclick: () => go('home') }, 'סיום')));
  }

  /* ---------- lifts ---------- */
  const spark = v => { if (v.length < 2) return ''; const a = Math.min(...v), b = Math.max(...v), y = x => 24 - (b > a ? (x - a) / (b - a) : .5) * 20, p = v.map((x, i) => (i / (v.length - 1) * 70 + 3).toFixed(1) + ' ' + y(x).toFixed(1)); return `<svg viewBox="0 0 80 28" width="80" height="28" aria-hidden="true" style="direction:ltr"><path d="M${p.join('L')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${p.at(-1).split(' ')[0]}" cy="${p.at(-1).split(' ')[1]}" r="4" fill="var(--redt)"/></svg>`; };
  function lifts() {
    const ids = Object.keys(st.est), w = Core.weekSets(list, now()), main = id => Object.entries(Core.ex(id).mus).find(([m, v]) => v === 1 && Core.MUS[m])?.[0] || 'hams', top = Math.max(12, ...Object.values(w));
    return h('main.pg', null, h('div.w', null, h('h1', null, 'תרגילים'), !ids.length && h('p.note', null, 'אחרי האימון הראשון יופיע כאן כל תרגיל, עם המשקל, החזרות וקצב ההתקדמות שלו.'),
      ids.length > 0 && h('section', null, h('h2', null, 'סטים קשים לשריר, 7 ימים אחרונים'), Object.entries(Core.MUS).map(([m, l]) => h('div.mbar', null, h('span', null, l), h('span', null, h('i', { style: 'width:' + (w[m] / top * 100).toFixed(1) + '%' })), h('span', null, fmt(w[m])))), h('p.mut.sm', { style: 'margin-top:6px' }, 'תרגיל שבו השריר רק עוזר נספר כחצי. 5 עד 10 סטים בשבוע הם הטווח היעיל.')),
      Object.entries(Core.MUS).map(([m, l]) => { const g = ids.filter(i => main(i) === m).sort((a, b) => st.est[b].t - st.est[a].t); return g.length > 0 && h('section', null, h('h2', null, l), h('ul.rows', null, g.map(id => h('li', null, h('button.row', { type: 'button', onclick: () => go('lift', id) }, h('span.g', null, h('b', null, Core.name(id)), h('div.mut.sm', null, setTxt(id, st.last[id]) + ' · ' + dstr(st.last[id].t))), h('span', { svg: spark(st.hist[id].slice(-12).map(x => x.m)) })))))); })));
  }
  function chart(pts, unit) {
    const box = h('div.chart'), tip = h('div.tip', { hidden: true }), ro = new ResizeObserver(() => draw()), X0 = 6, B = 24; let W = 0;
    const draw = () => {
      W = box.clientWidth; if (!W) return; const HH = 170, a = Math.min(...pts.map(p => p.y)), b = Math.max(...pts.map(p => p.y)), pad = Math.max((b - a) * .15, b * .01), lo = a - pad, hi = b + pad, t0 = pts[0].t, t1 = pts.at(-1).t, x = t => t1 > t0 ? X0 + (t - t0) / (t1 - t0) * (W - 46 - X0) : W / 2, y = v => 12 + (hi - v) / (hi - lo) * (HH - 12 - B), tk = [a, (a + b) / 2, b].filter((v, i, q) => b > a || i === 0);
      const s = `<svg width="${W}" height="${HH}" style="direction:ltr" role="img" aria-label="קו התקדמות, ${fmt(pts[0].y)} עד ${fmt(pts.at(-1).y)} ${unit.replace(/"/g, '')}">` + tk.map(v => `<path d="M0 ${y(v)}H${W - 40}" stroke="var(--line)"/><text x="${W - 34}" y="${y(v) + 4}" fill="var(--mut)" font-size="13">${Math.round(v * 10) / 10}</text>`).join('') + `<path d="M${pts.map(p => x(p.t).toFixed(1) + ' ' + y(p.y).toFixed(1)).join('L')}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` + `<circle cx="${x(t1)}" cy="${y(pts.at(-1).y)}" r="5" fill="var(--redt)" stroke="var(--bg)" stroke-width="2"/><text x="${X0}" y="${HH - 4}" fill="var(--mut)" font-size="13">${dstr(t0)}</text>` + (t1 > t0 ? `<text x="${W - 46}" y="${HH - 4}" fill="var(--mut)" font-size="13" text-anchor="end">${dstr(t1)}</text>` : '') + `<circle class="hv" r="5" fill="var(--ink)" stroke="var(--bg)" stroke-width="2" visibility="hidden"/></svg>`;
      box.replaceChildren(h('div', { svg: s }), tip); const hv = box.querySelector('.hv');
      const at = e => { const r = box.getBoundingClientRect(), px = e.clientX - r.left, p = pts.reduce((m, q) => Math.abs(x(q.t) - px) < Math.abs(x(m.t) - px) ? q : m); hv.setAttribute('cx', x(p.t)); hv.setAttribute('cy', y(p.y)); hv.setAttribute('visibility', 'visible'); tip.hidden = false; tip.textContent = dstr(p.t) + ' · ' + p.l; tip.style.left = Math.max(60, Math.min(W - 60, x(p.t))) + 'px'; }; box.onpointermove = at; box.onpointerdown = at; box.onpointerleave = () => { hv.setAttribute('visibility', 'hidden'); tip.hidden = true; };
    }; ro.observe(box); return box;
  }
  function lift(id) {
    const e = st.est[id], x = Core.ex(id), hs = st.hist[id] || []; if (!e) return lifts(); const body = x.k === 'body', free = body && !x.hold ? Math.floor(Core.repsAt(e.m, Core.sys(id, 0, bmNow())) + .3) : null, gain = hs.length > 3 ? Math.round((e.m / hs[0].m - 1) * 100) : null, pain = Core.painState(st, prof(), id, now());
    const rows = list.filter(s => s.end && s.kind !== 'ill').sort((a, b) => b.start - a.start).map(s => ({ s, i: s.items.find(i => i.id === id) })).filter(r => r.i && hard(r.i).length);
    return h('main.pg', null, h('div.w', null, h('button.back', { type: 'button', onclick: () => go('lifts') }, h('span', { svg: ICON.back }), 'תרגילים'), h('h1', null, Core.name(id)), h('div.stat', null, body && free != null ? h('div', null, h('span.num', null, Math.max(0, free)), h('small', null, 'חזרות צפויות במשקל גוף')) : h('div', null, h('span.num', null, Math.round(body ? e.m - x.bm * bmNow() : e.m)), h('small', null, 'ק"ג, מקסימום משוער לחזרה אחת')), gain !== null && h('div', null, h('span.num', null, Math.abs(gain) + '%'), h('small', null, gain >= 0 ? 'עלייה בכוח מאז ההתחלה' : 'ירידה בכוח מאז ההתחלה'))),
      pain && h('div.note.y', null, h('h3', null, pain === 'blocked' ? 'בהפסקה בגלל כאב' : 'חוזר בהדרגה אחרי כאב'), pain === 'blocked' && h('button.btn.k.s', { type: 'button', style: 'margin-top:8px', onclick: () => { setProf({ painOk: { ...prof().painOk, [id]: now() } }); render(); } }, 'הכאב עבר, להחזיר')),
      hs.length > 1 && h('section', null, h('h2', null, 'הערכת הכוח לאורך הזמן'), chart(hs.map(q => ({ t: q.t, y: q.m, l: setTxt(id, q) })), 'ק"ג'), h('p.mut.sm', null, body ? 'משקל כולל, גוף ותיק יחד. נוגעים בגרף כדי לראות אימון.' : 'נוגעים בגרף כדי לראות אימון.')),
      h('section', null, h('h2', null, 'כל התוצאות'), h('table', null, h('thead', null, h('tr', null, h('th', null, 'תאריך'), h('th', null, 'סטים'))), h('tbody', null, rows.slice(0, 60).map(({ s, i }) => h('tr', null, h('td', null, h('button', { type: 'button', onclick: () => go('day', s.id) }, dstr(s.start))), h('td', null, hard(i).map(q => setTxt(id, q) + (q.left === 0 && !q.as ? '' : q.left === 1 ? ' (+1)' : q.left >= 2 ? ' (+2)' : '')).join(' · '), s.kind === 'recovery' && h('span.mut', null, ' קל'))))))),
      h('section', null, h('h2', null, 'הגדרות התרגיל'), h('span.lab', null, body ? 'קפיצה במשקל בתיק' : 'קפיצה בין משקלים'), stepChips(id, () => { derive(); }), Core.base(id) === 'bench' && toggle('יש שומר או מעצורים', 'רק אז עושים עד כשל', prof().spotter, v => setProf({ spotter: v })), Core.base(id) === 'dip' && toggle('הרגליים מגיעות לרצפה או לקופסה', 'אם לא, עוצרים חזרה לפני כשל', prof().dipFloor, v => setProf({ dipFloor: v })), h('p.mut', { style: 'margin-top:12px' }, 'מה נחשב חזרה: ' + x.cue))));
  }

  /* ---------- history ---------- */
  const tagOf = s => { const q = st.scores.find(x => x.id === s.id); return s.kind === 'ill' ? 'חולה' : s.kind === 'recovery' ? 'התאוששות' : q?.s == null ? '' : q.s >= 1 ? 'מעל הצפוי' : q.s > -2 ? 'כצפוי' : 'מתחת לצפוי'; };
  function history() {
    const a = list.filter(s => s.end).sort((x, y) => y.start - x.start); return h('main.pg', null, h('div.w', null, h('h1', null, 'היסטוריה'), !a.length ? h('p.note', null, 'כל אימון שתסיים יישמר כאן, סט אחרי סט.') : h('ul.rows', { style: 'margin-top:18px' }, a.map(s => h('li', null, h('button.row', { type: 'button', onclick: () => go('day', s.id) }, h('span.g', null, h('b', null, s.kind === 'ill' ? 'יום מחלה' : MODE[s.mode][0] + (s.mode === 'gym' && s.variant ? (s.variant === 'A' ? " א'" : " ב'") : '')), h('div.mut.sm', null, 'יום ' + DAYS[new Date(s.start).getDay()] + ' ' + dstr(s.start) + (s.kind === 'ill' ? '' : ' · ' + Math.round((s.end - s.start) / 6e4) + ' דקות · ' + s.items.reduce((n, i) => n + hard(i).length, 0) + ' סטים'))), h('span.r.sm.mut', null, tagOf(s))))))));
  }
  function dayView(id) {
    const s = store.ses[id]; if (!s || s.del) return history(); const F = { badnight: 'לילה רע או אכלת מעט', tired: 'כואב או עייף מהאימון' };
    return h('main.pg', null, h('div.w', null, h('button.back', { type: 'button', onclick: () => go('hist') }, h('span', { svg: ICON.back }), 'היסטוריה'), h('h1', null, s.kind === 'ill' ? 'יום מחלה' : MODE[s.mode][0]), h('p.mut', { style: 'margin-top:6px' }, 'יום ' + DAYS[new Date(s.start).getDay()] + ' ' + dstr(s.start) + ', ' + hm(s.start) + (s.kind === 'ill' ? '' : ' · משקל גוף ' + kg(s.bm)) + (F[s.feel] ? ' · ' + F[s.feel] : '') + (tagOf(s) && s.kind !== 'ill' ? ' · ' + tagOf(s) : '')),
      s.items.filter(i => i.sets.length || i.pain).map(i => h('section', null, h('h2', null, Core.name(i.id) + (i.pain ? ' · כאב' : '')), h('table.fix', null, h('tbody', null, i.sets.map((x, k) => h('tr', null, h('td', null, x.t === 'w' ? 'חימום' : 'סט ' + (i.sets.slice(0, k + 1).filter(q => q.t === 'h').length)), h('td', null, setTxt(i.id, x)), h('td.mut', null, x.t === 'h' ? LEFT[Math.min(2, x.left)] : ''), h('td', { style: 'text-align:end' }, x.t === 'h' && h('button', { type: 'button', onclick: () => editSet(s, i, k, () => render()) }, 'תיקון')))))))),
      s.kind !== 'ill' && h('p.mut.sm', { style: 'margin-top:16px' }, 'תיקון של סט מחשב מחדש את כל מה שבא אחריו.'), h('button.btn.o', { type: 'button', style: 'margin-top:22px;color:var(--redt)', onclick: () => sheet(h('h2', null, 'למחוק את האימון?'), h('p', null, 'הוא יימחק לתמיד, וההמלצות יחושבו בלעדיו.'), h('button.btn', { type: 'button', onclick: () => { store.ses[id] = { id, start: s.start, del: true, items: [] }; save(id); derive(); go('hist'); } }, 'למחוק'), h('button.btn.p', { type: 'button', onclick: close }, 'ביטול')) }, 'מחיקה')));
  }

  /* ---------- settings ---------- */
  function trend() { const b = prof().bm.filter(x => now() - x.t < 35 * D); if (b.length < 3 || b.at(-1).t - b[0].t < 13 * D) return null; const mx = b.reduce((a, x) => a + x.t, 0) / b.length, my = b.reduce((a, x) => a + x.kg, 0) / b.length; return b.reduce((a, x) => a + (x.t - mx) * (x.kg - my), 0) / b.reduce((a, x) => a + (x.t - mx) ** 2, 0) * 7 * D; }
  function settings() {
    const b = prof().bm, r = trend(), ph = Core.phaseAt(prof(), now()), say = r === null ? 'אחרי שבועיים של שקילות יופיע כאן הקצב.' : (Math.abs(r) < .05 ? 'המשקל יציב. ' : (r > 0 ? 'עלייה' : 'ירידה') + ' של ' + Math.abs(r).toFixed(1) + ' ק"ג בשבוע. ') + (ph === 'cut' ? (r < -.7 ? 'מהר מדי. להוסיף כ-200 קלוריות ביום.' : r > -.35 ? 'לאט מדי לחיטוב. להוריד כ-150 קלוריות, או להוסיף 2,000 צעדים ביום.' : 'קצב טוב לחיטוב.') : (r > .35 ? 'מהר מדי לעלייה נקייה. להוריד כ-150 קלוריות ביום.' : r < .08 ? 'לאט לעלייה במסה. להוסיף כ-150 קלוריות ביום.' : 'קצב טוב לעלייה.'));
    const seg = (cur, o, f) => h('div.chips', { role: 'radiogroup' }, o.map(([v, l]) => h('button.chip', { type: 'button', role: 'radio', 'aria-checked': String(cur === v), onclick: () => { f(v); render(); } }, l)));
    return h('main.pg', null, h('div.w', null, h('h1', null, 'הגדרות'), h('p.mut', { style: 'margin-top:6px' }, syncEl()),
      h('section', null, h('h2', null, 'משקל גוף'), h('div.two', null, stepper('ק"ג', 'bm', () => prep.bm ?? bmNow(), v => { prep.bm = v; }, { step: .5, min: 35, max: 250 }), h('button.btn.p', { type: 'button', style: 'align-self:end', onclick: () => { addBm(prep.bm ?? bmNow()); prep.bm = null; toast('המשקל נשמר'); render(); } }, 'שמירה')), b.length > 1 && chart(b.map(x => ({ t: x.t, y: x.kg, l: kg(x.kg) })), 'ק"ג'), h('p.mut.sm', { style: 'margin-top:8px' }, say)),
      h('section', null, h('h2', null, 'תקופה'), seg(prof().phase, [['auto', 'אוטומטי'], ['gain', 'עלייה במסה'], ['cut', 'חיטוב']], v => setProf({ phase: v })), h('p.mut.sm', { style: 'margin-top:8px' }, prof().phase === 'auto' ? 'עלייה במסה עד 3.4.2027, ואז חיטוב עד 12.6.2027.' : 'קבוע עד שתשנה.')),
      h('section', null, h('h2', null, 'אורך אימון'), seg(prof().mins, [[45, '45 דקות'], [60, '60 דקות'], [75, '75 דקות']], v => setProf({ mins: v })), h('p.mut.sm', { style: 'margin-top:8px' }, 'אם האימון מתארך, האפליקציה תציע לקצר.')),
      h('section', null, h('h2', null, 'אימון'), toggle('בלי רגליים באימון מתח ומקבילים', null, prof().noLegs, v => setProf({ noLegs: v })), toggle('במקבילים הרגליים מגיעות לרצפה', 'אם לא, עוצרים חזרה לפני כשל', prof().dipFloor, v => setProf({ dipFloor: v })), toggle('יש שומר או מעצורים בלחיצת חזה', 'רק אז עושים אותה עד כשל', prof().spotter, v => setProf({ spotter: v })), h('div', { style: 'margin-top:14px' }, stepper('מקסימום בתיק (ק"ג)', 'bag', () => prof().bagMax, v => setProf({ bagMax: v }), { step: 2.5, min: 2.5, max: 60 })), h('p.mut.sm', { style: 'margin-top:6px' }, 'לא יותר ממה שהתיק בנוי לשאת. מעל 20 ק"ג עדיפה חגורת משקולות.'), Object.keys(prof().swap).length > 0 && h('button.btn.p.s', { type: 'button', style: 'margin-top:12px', onclick: () => { setProf({ swap: {} }); toast('חזרת לתרגילים הרגילים'); render(); } }, 'לבטל את כל ההחלפות הקבועות')),
      h('section', null, h('h2', null, 'טיימר'), PUSH && toggle('התראה בטלפון בסוף המנוחה', 'מגיעה גם כשהטלפון נעול או באפליקציה אחרת, והמוזיקה ממשיכה', !!pu.ep, v => { v ? pushOn() : pushOff(); }), toggle('צלצול', '10 שניות לפני הסוף, ובסוף', prof().sound, v => setProf({ sound: v })), toggle('לצלצל גם כשהטלפון נעול או על שקט', 'עוצר מוזיקה מאפליקציות אחרות בזמן המנוחה', prof().lock, v => setProf({ lock: v })), h('button.btn.p.s', { type: 'button', style: 'margin-top:12px', onclick: testTimer }, 'בדיקת הטיימר, 20 שניות'), h('p.mut.sm', { style: 'margin-top:8px' }, prof().lock ? 'כדאי לבדוק פעם אחת עם טלפון נעול.' : SOLO && navigator.wakeLock ? 'ככה הצלצול עובד רק כשהמסך דולק. הוא נשאר דולק לבד בזמן אימון, כל עוד לא נועלים.' : 'ככה הצלצול עובד רק כשהמסך דולק. כדאי לקבוע בטלפון נעילה אוטומטית אחרי 5 דקות.')),
      h('section', null, h('h2', null, 'איך האפליקציה מחליטה'), h('ul', { style: 'display:grid;gap:10px' }, ['קודם מוסיפים חזרות באותו משקל. כשמגיעים לקצה הטווח, עולים משקל.', 'חזרה אחת פחות זה רעש רגיל. משקל יורד רק אחרי שני אימונים רצופים מתחת למינימום, או נפילה של 3 חזרות.', 'מתח ומקבילים עם תיק ובלי תיק הם תרגיל אחד, לפי המשקל הכולל. לכן התקדמות באחד משנה את השני.', 'אימון התאוששות מגיע רק כשהתוצאות יורדות בממוצע ב-3.5% בשני אימונים, או כשאתה מסמן עייפות שוב ושוב.', 'אחרי 18 אימונים בלי התקדמות בשריר, נוסף סט או מוצעת החלפה.'].map(x => h('li', null, x))), !SOLO && h('p', { style: 'margin-top:12px' }, h('a', { href: 'https://claude.ai/artifact/162Qe3GNmotc5sZiAnR4uD', target: '_blank', rel: 'noopener', style: 'color:var(--redt)' }, 'הסקיצה המלאה והמחקרים'))),
      h('section', null, h('h2', null, 'הנתונים שלך'), h('p.mut.sm', { style: 'margin-bottom:10px' }, SOLO ? 'האימונים שמורים רק בטלפון הזה. מחיקת האפליקציה מהטלפון מוחקת גם אותם, אז כדאי לשמור גיבוי מדי פעם. ' + (backedUp() ? 'גיבוי אחרון: ' + dstr(backedUp()) + '.' : 'עוד לא נשמר גיבוי.') : 'האימונים שמורים בחשבון שלך ונראים רק לך.'), SOLO && h('div.two', { style: 'margin-bottom:12px' }, h('button.btn.k.s', { type: 'button', onclick: backup }, 'שמירת גיבוי'), h('button.btn.p.s', { type: 'button', onclick: restore }, 'שחזור מגיבוי')), h('button.btn.p.s', { type: 'button', onclick: exportCsv }, 'ייצוא לקובץ CSV'), !SOLO && h('div', { style: 'margin-top:12px' }, h('claude-share')))));
  }
  async function exportCsv() {
    const rows = [['תאריך', 'סוג', 'תרגיל', 'סט', 'משקל', 'חזרות', 'נשארו', 'משקל גוף']]; for (const s of list.filter(x => x.end && x.kind !== 'ill').sort((a, b) => a.start - b.start)) for (const i of s.items) hard(i).forEach((x, k) => { const d = new Date(s.start); rows.push([d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), MODE[s.mode][0] + (s.kind === 'recovery' ? ' (התאוששות)' : ''), Core.name(i.id), k + 1, x.as ? 'גומייה' : x.load, x.reps, x.left, s.bm]); });
    const dl = SOLO ? { save: ({ filename, data }) => giveFile(filename, data, 'text/csv') } : await window.claude?.use?.('downloads'); if (!dl) return toast('אי אפשר לשמור קובץ מכאן. אפשר לבקש מקלוד לייצא את הנתונים.');
    try { await dl.save({ filename: SOLO ? 'training.csv' : 'אימונים.csv', data: '\ufeff' + rows.map(r => r.map(c => /[",\n]/.test(c) ? '"' + String(c).replace(/"/g, '""') + '"' : c).join(',')).join('\n') }); toast('הקובץ נשמר'); } catch (e) { if (e?.code !== 'declined') toast('השמירה לא הצליחה. כדאי לנסות שוב.'); }
  }

  /* ---------- frame ---------- */
  const nav = () => h('nav', null, h('div.w', null, [['home', 'אימון', ICON.train], ['lifts', 'תרגילים', ICON.lifts], ['hist', 'היסטוריה', ICON.hist], ['set', 'הגדרות', ICON.set]].map(([v, l, i]) => h('button', { type: 'button', 'aria-current': (view === v || (v === 'lifts' && view === 'lift') || (v === 'hist' && view === 'day') || (v === 'home' && view === 'sum')) && 'page', onclick: () => go(v) }, h('span', { svg: i }), l))));
  function render() {
    if (!ready) { delete document.body.dataset.s; app.replaceChildren(h('div.load', null, h('div', null, h('b', null, 'אימון לכשל'), h('p.mut', null, 'טוען את האימונים שלך')))); return; }
    if (act() && !ses()) { store.act = null; keep(); }
    if (act() && !testing && now() - (ses().items.flatMap(i => i.sets).at(-1)?.at || ses().start) > 5 * H) { const s = ses(), last = Math.max(0, ...s.items.flatMap(i => i.sets).map(x => x.at || 0)); if (s.items.some(i => hard(i).length)) { s.end = last || s.start + H; save(s.id); toast('האימון הקודם נסגר ונשמר.'); } else store.ses[s.id] = { id: s.id, start: s.start, del: true, items: [] }, save(s.id); store.act = null; keep(); derive(); }
    if (act()?.ph !== 'rest') { if (now() < bg.end) bgStop(); pushCancel(); }
    if (act()) { app.replaceChildren(act().ph === 'rest' ? restView() : act().ph === 'warm' ? warmView() : setView()); tick(); return; }
    delete document.body.dataset.s; app.replaceChildren(view === 'sum' ? summary(arg) : view === 'lifts' ? lifts() : view === 'lift' ? lift(arg) : view === 'hist' ? history() : view === 'day' ? dayView(arg) : view === 'set' ? settings() : home(), nav());
  }
  if (store.ses.test) { delete store.ses.test; if (store.act?.id === 'test') store.act = null; }
  /* site only: hand a file over through the phone's share sheet, or as a download */
  async function giveFile(name, text, type) {
    const f = new File([text], name, { type });
    if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e?.name === 'AbortError') throw { code: 'declined' }; } }
    const a = h('a', { href: URL.createObjectURL(f), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  }
  function backedUp() { try { return +localStorage.getItem(LS + '.backup') || 0; } catch { return 0; } }
  async function backup() {
    const d = new Date(), n = 'training-backup-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.json';
    try { await giveFile(n, JSON.stringify({ app: LS, prof: store.prof, ses: Object.values(store.ses).filter(s => s.id !== 'test') }), 'application/json'); localStorage.setItem(LS + '.backup', String(now())); toast('הגיבוי נשמר'); render(); } catch (e) { if (e?.code !== 'declined') toast('הגיבוי לא נשמר. כדאי לנסות שוב.'); }
  }
  function restore() {
    const i = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' }); document.body.append(i);
    i.addEventListener('change', async () => {
      const f = i.files[0]; i.remove(); if (!f) return;
      try {
        const x = JSON.parse(await f.text()); if (x.app !== LS || !Array.isArray(x.ses)) throw 0; let n = 0;
        for (const y of x.ses) { const s = clean(y); if (s && (!store.ses[s.id] || s.u > store.ses[s.id].u)) { store.ses[s.id] = s; if (!s.del) n++; } }
        if (x.prof && (x.prof.u || 0) > store.prof.u) store.prof = { ...blank(), ...x.prof }; keep(); changed(); toast(n ? 'שוחזרו ' + plural(n, 'אימון אחד', 'אימונים') : 'הכול כבר נמצא כאן');
      } catch { toast('זה לא קובץ גיבוי של האפליקציה.'); }
    }); i.click();
  }
  if (PUSH && Notification.permission === 'granted') pushSub(true).then(() => { const a = act(); if (a?.ph === 'rest') pushRest(a.end, bgNext()); if (!a) render(); }).catch(() => { });
  if (SOLO) { navigator.storage?.persist?.().catch(() => { }); navigator.serviceWorker?.register('sw.js').catch(() => { }); }
  changed(); if (store.act) wake(true); connect().catch(() => { ready = true; setSync('failed'); changed(); });
  const sig = () => Core.advice(st, prof(), now()).code + new Date().getDate(); let shown = sig();
  setInterval(() => { if (!ready || store.act || view !== 'home' || ov || document.visibilityState !== 'visible' || document.activeElement?.tagName === 'INPUT') return; const x = sig(); if (x !== shown) { shown = x; render(); } }, 30000);
}
