/* Engine: pure functions, no page access. Every estimate is rebuilt by replaying the saved sessions. */
const Core = (() => {
  const H = 36e5, D = 24 * H;
  const clip = (x, a, b) => Math.max(a, Math.min(b, x)), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const r1 = x => Math.round(x * 100) / 100;

  /* k: bar | db (per hand) | stack | sled | body.  lo-hi: performed reps.  fl: lowest accepted.  stop: reps left on purpose.
     f: first load as a share of body mass (light on purpose).  bm/ad: share of body mass and of the bag that is lifted. */
  const EX = {
    legpress: { n: 'לחיצת רגליים', k: 'sled', c: 1, lo: 6, hi: 12, fl: 5, stop: 0, step: 10, min: 10, f: 1, fam: 'knee', mus: { quads: 1, glutes: .5 }, cue: 'ברכיים עד 90 מעלות, גב תחתון צמוד. לוודא שמעצורי הבטיחות סגורים.' },
    squat: { n: 'סקוואט', k: 'bar', c: 1, lo: 6, hi: 10, fl: 5, stop: 1, step: 2.5, min: 20, f: .5, fam: 'knee', mus: { quads: 1, glutes: .5 }, cue: 'הירך יורדת לפחות עד מקביל לרצפה.' },
    bench: { n: 'לחיצת חזה במוט', k: 'bar', c: 1, lo: 6, hi: 10, fl: 5, stop: 1, step: 2.5, min: 20, f: .45, fam: 'push', mus: { chest: 1, tri: .5, delts: .5 }, cue: 'המוט נוגע בחזה ועולה עד יישור.' },
    dbbench: { n: 'לחיצת חזה עם משקולות יד', k: 'db', c: 1, lo: 6, hi: 12, fl: 5, stop: 1, step: 2.5, min: 2.5, f: .17, fam: 'push', mus: { chest: 1, tri: .5, delts: .5 }, cue: 'יורדים עד גובה החזה ועולים עד יישור.' },
    chestpress: { n: 'לחיצת חזה במכונה', k: 'stack', c: 1, lo: 6, hi: 12, fl: 5, stop: 0, step: 5, min: 5, f: .4, fam: 'push', mus: { chest: 1, tri: .5, delts: .5 }, cue: 'מתיחה מלאה בחזה, ועד יישור.' },
    row: { n: 'חתירה בכבל', k: 'stack', c: 1, lo: 6, hi: 12, fl: 5, stop: 0, step: 5, min: 5, f: .45, fam: 'row', mus: { back: 1, bi: .5 }, cue: 'ידיים ישרות בהתחלה, הידית נוגעת בבטן.' },
    mrow: { n: 'חתירה במכונה', k: 'stack', c: 1, lo: 6, hi: 12, fl: 5, stop: 0, step: 5, min: 5, f: .4, fam: 'row', mus: { back: 1, bi: .5 }, cue: 'החזה נשאר צמוד לכרית.' },
    dbrow: { n: 'חתירה עם משקולת יד', k: 'db', c: 1, lo: 6, hi: 12, fl: 5, stop: 0, step: 2.5, min: 2.5, f: .2, fam: 'row', mus: { back: 1, bi: .5 }, cue: 'יד ישרה למטה, המשקולת עד המותן. רושמים את הצד החלש.' },
    legcurl: { n: 'כפיפת ברכיים במכונה', k: 'stack', c: 0, lo: 8, hi: 15, fl: 8, stop: 0, step: 5, min: 5, f: .3, fam: 'legcurl', mus: { hams: 1 }, cue: 'עד סוף הטווח, וחזרה איטית עד יישור.' },
    lateral: { n: 'הרחקת כתפיים', k: 'db', c: 0, lo: 10, hi: 20, fl: 8, stop: 0, step: 1, min: 1, f: .06, fam: 'lateral', mus: { delts: 1 }, cue: 'עד גובה הכתף, בלי תנופה.' },
    cablelat: { n: 'הרחקת כתפיים בכבל', k: 'stack', c: 0, lo: 10, hi: 20, fl: 8, stop: 0, step: 2.5, min: 2.5, f: .04, fam: 'lateral', mus: { delts: 1 }, cue: 'עד גובה הכתף, בלי תנופה. רושמים את הצד החלש.' },
    pushdown: { n: 'פשיטת מרפקים בכבל', k: 'stack', c: 0, lo: 8, hi: 15, fl: 8, stop: 0, step: 2.5, min: 2.5, f: .2, fam: 'tri', mus: { tri: 1 }, cue: 'יישור מלא, מרפקים צמודים לגוף.' },
    ohext: { n: 'פשיטת מרפקים מעל הראש', k: 'stack', c: 0, lo: 8, hi: 15, fl: 8, stop: 0, step: 2.5, min: 2.5, f: .12, fam: 'tri', mus: { tri: 1 }, cue: 'מתיחה מלאה מאחורי הראש, ועד יישור.' },
    pulldown: { n: 'פולי עליון', k: 'stack', c: 1, lo: 6, hi: 12, fl: 5, stop: 0, step: 5, min: 5, f: .5, fam: 'pull', mus: { back: 1, bi: .5 }, cue: 'ידיים ישרות למעלה, המוט יורד עד החזה העליון.' },
    rdl: { n: 'דדליפט רומני', k: 'bar', c: 1, lo: 6, hi: 12, fl: 5, stop: 1, step: 5, min: 20, f: .5, fam: 'hinge', mus: { hams: 1, glutes: .5 }, cue: 'גב ישר, המוט צמוד לרגל ויורד עד אמצע השוק.' },
    dbrdl: { n: 'דדליפט רומני עם משקולות יד', k: 'db', c: 1, lo: 6, hi: 12, fl: 5, stop: 1, step: 2.5, min: 2.5, f: .2, fam: 'hinge', mus: { hams: 1, glutes: .5 }, cue: 'גב ישר, המשקולות יורדות עד אמצע השוק.' },
    incline: { n: 'לחיצת חזה בשיפוע', k: 'db', c: 1, lo: 6, hi: 12, fl: 5, stop: 1, step: 2.5, min: 2.5, f: .15, fam: 'push', mus: { chest: 1, tri: .5, delts: .5 }, cue: 'ספסל בשיפוע של כ-30 מעלות. עד גובה החזה, ועד יישור.' },
    inclinem: { n: 'לחיצת חזה בשיפוע במכונה', k: 'stack', c: 1, lo: 6, hi: 12, fl: 5, stop: 0, step: 5, min: 5, f: .35, fam: 'push', mus: { chest: 1, tri: .5, delts: .5 }, cue: 'מתיחה מלאה בחזה, ועד יישור.' },
    legext: { n: 'פשיטת ברכיים', k: 'stack', c: 0, lo: 8, hi: 15, fl: 8, stop: 0, step: 5, min: 5, f: .35, fam: 'legext', mus: { quads: 1 }, cue: 'יישור מלא, והורדה איטית.' },
    shoulder: { n: 'לחיצת כתפיים', k: 'db', c: 1, lo: 6, hi: 12, fl: 5, stop: 1, step: 2.5, min: 2.5, f: .1, fam: 'opress', mus: { delts: 1, tri: .5 }, cue: 'מגובה האוזניים ועד יישור.' },
    shoulderm: { n: 'לחיצת כתפיים במכונה', k: 'stack', c: 1, lo: 6, hi: 12, fl: 5, stop: 0, step: 5, min: 5, f: .25, fam: 'opress', mus: { delts: 1, tri: .5 }, cue: 'מגובה האוזניים ועד יישור.' },
    curl: { n: 'כפיפת מרפקים', k: 'db', c: 0, lo: 8, hi: 15, fl: 8, stop: 0, step: 1, min: 1, f: .08, fam: 'bi', mus: { bi: 1 }, cue: 'יישור מלא למטה, בלי תנופה.' },
    cablecurl: { n: 'כפיפת מרפקים בכבל', k: 'stack', c: 0, lo: 8, hi: 15, fl: 8, stop: 0, step: 2.5, min: 2.5, f: .15, fam: 'bi', mus: { bi: 1 }, cue: 'יישור מלא למטה, מרפקים במקום.' },
    pullup: { n: 'מתח', k: 'body', c: 1, lo: 5, hi: 10, fl: 5, stop: 0, step: 2.5, min: 0, bm: 1, ad: 1, from: 8, fam: 'pull', mus: { back: 1, bi: .5 }, cue: 'מתלייה מלאה ועד סנטר מעל המתח.' },
    chinup: { n: 'מתח באחיזה הפוכה', k: 'body', c: 1, lo: 5, hi: 10, fl: 5, stop: 0, step: 2.5, min: 0, bm: 1, ad: 1, from: 8, fam: 'pull', mus: { back: 1, bi: .5 }, cue: 'מתלייה מלאה ועד סנטר מעל המתח.' },
    dip: { n: 'מקבילים', k: 'body', c: 1, lo: 5, hi: 10, fl: 5, stop: 0, lstop: 1, step: 2.5, min: 0, bm: 1, ad: 1, from: 8, fam: 'push', mus: { chest: 1, tri: .5, delts: .5 }, cue: 'יורדים עד מרפק ב-90 מעלות, ועולים עד יישור.' },
    pushup: { n: 'שכיבות סמיכה', k: 'body', c: 1, lo: 8, hi: 20, fl: 8, stop: 0, step: 2.5, min: 0, bm: .64, ad: .85, from: 20, fam: 'push', mus: { chest: 1, tri: .5, delts: .5 }, cue: 'החזה כמעט נוגע ברצפה, הגוף ישר.' },
    pushupfeet: { n: 'שכיבות סמיכה, רגליים על ספסל', k: 'body', c: 1, lo: 8, hi: 20, fl: 8, stop: 0, step: 2.5, min: 0, bm: .74, ad: .85, from: 20, fam: 'push', mus: { chest: 1, tri: .5, delts: .5 }, cue: 'רגליים בגובה של כ-60 ס"מ, החזה כמעט נוגע ברצפה.' },
    bulgarian: { n: 'סקוואט בולגרי', k: 'body', c: 1, uni: 1, lo: 8, hi: 15, fl: 8, stop: 0, lstop: 1, step: 2.5, min: 0, bm: 1, ad: 1, from: 15, fam: 'knee', mus: { quads: 1, glutes: .5 }, cue: 'רגל אחורית על ספסל. רושמים את הרגל החלשה.' },
    hip: { n: 'גשר ירך על רגל אחת', k: 'body', c: 1, uni: 1, lo: 8, hi: 15, fl: 8, stop: 0, step: 2.5, min: 0, bm: .65, ad: 1, from: 20, fam: 'hinge', mus: { glutes: 1, hams: .5 }, cue: 'כתפיים על ספסל, הירך עולה עד יישור. רושמים את הרגל החלשה.' },
    slrdl: { n: 'דדליפט על רגל אחת', k: 'body', c: 1, uni: 1, lo: 8, hi: 15, fl: 8, stop: 1, step: 2.5, min: 0, bm: .4, ad: 1, from: 0, hold: 1, fam: 'hinge', mus: { hams: 1, glutes: .5 }, cue: 'גב ישר, המשקל בידיים. רושמים את הרגל החלשה.' }
  };
  const SLOTS = {
    A: [['A1', 'legpress', ['squat']], ['A2', 'bench', ['dbbench', 'chestpress']], ['A3', 'row', ['mrow', 'dbrow']], ['A4', 'legcurl', ['slrdl']], ['A5', 'lateral', ['cablelat']], ['A6', 'pushdown', ['ohext']]],
    B: [['B1', 'pulldown', ['pullup', 'chinup']], ['B2', 'rdl', ['dbrdl', 'slrdl']], ['B3', 'incline', ['inclinem', 'chestpress']], ['B4', 'legext', ['bulgarian']], ['B5', 'shoulder', ['shoulderm']], ['B6', 'curl', ['cablecurl']]],
    P: [['P1', 'pullup', ['chinup']], ['P2', 'dip', ['pushupfeet']], ['P3', 'pushup', ['pushupfeet']], ['P4', 'bulgarian', ['hip']]],
    Q: [['P1', 'pullup', ['chinup']], ['P2', 'dip', ['pushupfeet']], ['P3', 'pushup', ['pushupfeet']], ['Q4', 'hip', ['bulgarian']]],
    R: [['P1', 'pullup', ['chinup']], ['P2', 'dip', ['pushupfeet']], ['P3', 'pushup', ['pushupfeet']], ['R4', 'slrdl', ['bulgarian']]]
  };
  const MUS = { chest: 'חזה', back: 'גב', quads: 'ירך קדמית', hams: 'ירך אחורית', delts: 'כתפיים', tri: 'יד אחורית', bi: 'יד קדמית' };
  /* first guess of a new lift from one he already does: [from, share, safety] */
  const RATIO = { pulldown: [['pullup', .8, .9]], bench: [['dip', .78, .8], ['pushup', .8, .8]], incline: [['bench', .36, .8]], dbbench: [['bench', .42, .8]], shoulder: [['bench', .28, .8]] };

  const base = id => id.split('~')[0];
  const ex = id => EX[base(id)];
  const name = id => ex(id).n + (id.includes('~') ? ' (מכשיר ' + id.split('~')[1] + ')' : '');
  const E = (load, R) => load * (1 + Math.min(R, 30) / 30);
  const repsAt = (est, load) => 30 * (est / load - 1);
  const loadFor = (est, R) => est / (1 + R / 30);
  const sys = (id, load, bm) => { const x = ex(id); return x.k === 'body' ? x.bm * bm + x.ad * load : load; };
  const unsys = (id, s, bm) => { const x = ex(id); return x.k === 'body' ? (s - x.bm * bm) / x.ad : s; };
  const left2 = l => Math.min(l, 2);
  const cfg = (prof, id) => ({ step: ex(id).step, min: ex(id).min, ...(prof.cfg?.[id] || {}) });
  const phaseAt = (prof, t) => {
    const p = prof.phase || 'auto'; if (p !== 'auto') return p;
    return t >= Date.parse(prof.cutFrom || '2027-04-04T00:00:00') && t < Date.parse(prof.cutTo || '2027-06-13T00:00:00') ? 'cut' : 'gain';
  };
  const bmAt = prof => prof.bm?.length ? prof.bm[prof.bm.length - 1].kg : 89;

  const fresh = () => ({ est: {}, td: {}, hist: {}, last: {}, lastLoaded: {}, lastFree: {}, low: {}, q: {}, pain: {}, count: 0, lastTrigger: -99, strictUntil: 0, tAny: null, tNormal: null, before: null, prev: null, last4: [], recheck: false, relearn: {}, next: null, easyUntil: 0, gymN: 0, puN: 0, ill: false, chk: { count: 0, snap: {} }, bonus: {}, tips: [], scores: [], cutRef: null, times: [] });

  /* hard sets that count: not assisted. The first one leads; the second only if it beat it by a rep at the same load */
  const lead = it => {
    const s = it.sets.filter(x => x.t === 'h' && !x.as); if (!s.length) return null;
    const a = s[0], b = s[1], cap = r => it.first && it.cap && r.reps >= it.cap ? { ...r, left: 2 } : r;
    if (it.first && it.cap && a.reps >= it.cap) return b && b.load > a.load ? { ...cap(b), second: true } : cap(a);
    return b && b.load === a.load && b.reps + left2(b.left) >= a.reps + left2(a.left) + 1 ? { ...b, second: true } : a;
  };

  /* a lift not done for 10+ days starts half of what its family gained (or lost) since */
  function transfer(st, id, t) {
    const l = st.est[id]; if (!l || t - l.t < 10 * D) return null;
    const g = [];
    for (const k in st.est) {
      if (k === id || ex(k).fam !== ex(id).fam || st.est[k].t <= l.t) continue;
      const then = (st.hist[k] || []).filter(h => h.t <= l.t).pop(); if (then) g.push(st.est[k].m / then.m - 1);
    }
    return g.length ? { m: l.m * (1 + .5 * clip(mean(g), -.1, .1)), g: mean(g) } : null;
  }

  function score(st, res, ref, t, bad) {
    const d = [];
    for (const r of res) {
      const l = ref[r.id]; if (!l || l.n < 3 || t - st.est[r.id].t >= 21 * D) continue;
      const x = E(r.sys, r.reps + left2(r.left)); if (r.left >= 2 && x < l.m) continue;
      d.push(clip(100 * Math.log(x / l.m), -10, 10));
    }
    return d.length >= 3 ? mean(d) + (bad ? 2 : 0) : null;
  }

  function trigger(st, res, { t, mode, cut, feel, back }) {
    const tired = feel === 'tired', bad = feel === 'badnight';
    const layoff = st.tAny !== null && t - st.tAny >= 10 * D, short = st.tNormal !== null && t - st.tNormal < 40 * H;
    if (layoff) { for (const k in st.est) st.relearn[k] = true; st.before = null; st.prev = null; st.last4 = []; st.recheck = false; }
    const now = structuredClone(st.est), ref = st.before ?? now, blind = layoff || short || back;
    const sNow = blind ? null : score(st, res, now, t, bad), sPair = blind ? null : score(st, res, ref, t, bad);
    let out = 'normal';
    if (sNow !== null) {
      if (st.recheck) { if (sNow <= -3) out = 'easy'; st.recheck = false; }
      if (out === 'normal' && st.prev) {
        const limit = (cut || (mode === 'pu' && st.prev.mode === 'pu') ? 4.5 : 3.5) - (tired || st.prev.tired ? 1 : 0);
        if ((st.prev.s + sPair) / 2 <= -limit) out = 'recovery';
      }
      st.last4 = [...st.last4, { tired, s: sNow }].slice(-4);
      if (out === 'normal' && st.last4.length === 4 && st.last4.filter(x => x.tired).length >= 3 && mean(st.last4.map(x => x.s)) <= 0) out = 'recovery';
    }
    st.count++; st.tAny = t; st.tNormal = t; st.lastScore = sNow;
    if (out === 'recovery') {
      if (st.count - st.lastTrigger <= 18) st.strictUntil = st.count + 12;
      st.lastTrigger = st.count; const keep = structuredClone(st.before ?? now);
      for (const k in keep) keep[k].t = st.est[k].t;
      for (const r of res) if (keep[r.id]) keep[r.id].t = t; else keep[r.id] = { m: E(r.sys, r.reps + left2(r.left)), n: 1, t };
      for (const k in st.est) if (!keep[k]) keep[k] = st.est[k];
      st.est = keep; st.pairT = st.prev?.t ?? t; st.before = null; st.prev = null; st.last4 = []; st.recheck = true; return out;
    }
    for (const r of res) {
      const x = E(r.sys, r.reps + left2(r.left)), l = st.est[r.id]; if (!l) { st.est[r.id] = { m: x, n: 1, t }; continue; }
      const stale = t - l.t >= 21 * D, b = r.start ?? l.m; l.n++; l.t = t;
      if ((r.left >= 2 || short) && x <= b) { l.m = b; continue; }
      const a = st.relearn[r.id] || stale ? .7 : Math.max(.3, 1 / l.n); l.m = b + a * (x - b); delete st.relearn[r.id];
      if (stale && st.before) st.before[r.id] = { ...l };
    }
    if (out === 'easy') { st.before = null; st.prev = null; st.last4 = []; for (const k in st.est) st.relearn[k] = true; return out; }
    if (sNow !== null) { st.before = now; st.prev = { s: sNow, tired, mode, t }; }
    return out;
  }

  /* one finished session changes the state */
  function apply(st, s, prof) {
    const t = s.start;
    if (s.kind === 'ill') { st.ill = true; st.scores.push({ id: s.id, t, kind: 'ill' }); return st; }
    for (const it of s.items) if (it.pain) { const p = st.pain[it.id]; st.pain[it.id] = { t, n: p && t - p.t < 90 * D ? p.n + 1 : 1 }; }
    if (s.kind === 'recovery') { st.tAny = t; if (st.next === 'recovery') st.next = null; st.scores.push({ id: s.id, t, kind: 'recovery' }); return st; }
    const done = s.items.map(it => ({ it, l: lead(it) })).filter(x => x.l); if (!done.length) return st;
    const cut = s.phase === 'cut', mode = s.mode === 'gym' ? 'gym' : 'pu', off = st.tAny === null ? 0 : (t - st.tAny) / D, back = st.ill;
    if (off > 56) { st.count = 0; st.strictUntil = 0; st.lastTrigger = -99; st.bonus = {}; st.chk = { count: 0, snap: {} }; }
    const short = st.tNormal !== null && t - st.tNormal < 40 * H;
    const res = done.map(({ it, l }) => ({ id: it.id, sys: sys(it.id, l.load, s.bm), reps: l.reps, left: l.left, start: transfer(st, it.id, t)?.m }));
    for (const { it } of done) st.td[it.id] = st.est[it.id] && t - st.est[it.id].t < 21 * D && off < 21 ? (st.td[it.id] || 0) + 1 : 1;
    const out = trigger(st, res, { t, mode, cut, feel: s.feel, back });
    st.next = out === 'recovery' ? 'recovery' : null; if (out === 'easy') st.easyUntil = t + 7 * D;
    st.ill = false; if (s.mode === 'gym') st.gymN++; else st.puN++;
    for (const { it, l } of done) {
      const R = l.reps + left2(l.left), P = R - it.pres, x = ex(it.id), sy = sys(it.id, l.load, s.bm);
      const rec = { t, sid: s.id, load: l.load, sys: sy, reps: l.reps, left: l.left, pres: it.pres, R, P, short, bm: s.bm, m: st.est[it.id].m, mode: s.mode };
      (st.hist[it.id] ??= []).push(rec); st.last[it.id] = rec; if (x.k !== 'body' || l.load > 0) st.lastLoaded[it.id] = rec; else st.lastFree[it.id] = rec;
      const floor = x.fl; if (!short) st.low[it.id] = P < floor && l.left < 2 ? (st.low[it.id] || 0) + 1 : 0;
      const h = it.sets.filter(y => y.t === 'h' && !y.as);
      if (h.length > 1 && h[0].load === h[1].load && h[0].left < 2 && h[1].left < 2 && h[0].reps >= 4) { const f = (h[1].reps / h[0].reps) / (h[0].left ? .88 : .82); st.q[it.id] = clip((st.q[it.id] ?? 1) + .3 * (f - (st.q[it.id] ?? 1)), .7, 1.2); }
      if (st.pain[it.id] && !it.pain && t - st.pain[it.id].t >= 7 * D) st.pain[it.id].back = true;
    }
    if (out === 'recovery') { st.low = {}; for (const o of [st.last, st.lastLoaded, st.lastFree]) for (const k in o) if (o[k].t >= st.pairT) o[k] = { ...o[k], fat: true }; }
    st.times.push(t); st.scores.push({ id: s.id, t, kind: 'normal', s: st.lastScore, out });
    if (cut && !st.cutRef) st.cutRef = { t, est: Object.fromEntries(Object.entries(st.est).map(([k, v]) => [k, v.m])) }; if (!cut) st.cutRef = null;
    if (st.count - st.chk.count >= 18) {
      st.tips = [];
      if (!cut && st.count - st.lastTrigger > 9) for (const m in MUS) {
        const ids = Object.keys(st.chk.snap).filter(k => st.est[k] && ex(k).mus[m] === 1 && st.est[k].n - st.chk.snap[k].n >= 4).sort((a, b) => (slotOf(a) || 'Z') < (slotOf(b) || 'Z') ? -1 : 1); if (!ids.length) continue;
        const gain = mean(ids.map(k => st.est[k].m / st.chk.snap[k].m - 1));
        if (gain < .01) { const k = ids[0]; if (ex(k).k !== 'body' && plannedSets(st, k, 'gym', false) < 3) st.bonus[k] = 1; else st.tips.push({ m, id: k }); }
      }
      st.chk = { count: st.count, snap: structuredClone(st.est) };
    }
    return st;
  }

  const FIRST3 = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3'];
  const slotOf = id => { for (const v of ['A', 'B']) for (const s of SLOTS[v]) if (s[1] === base(id) || s[2].includes(base(id))) return s[0]; return ''; };
  function plannedSets(st, id, mode, cut, slot = slotOf(id)) {
    if (mode !== 'gym') return slot === 'P1' || slot === 'P2' ? 3 : 2;
    if (cut) return 2;
    const third = st.count >= 18 && st.count - st.lastTrigger > 9 && FIRST3.includes(slot);
    return Math.min(3, 2 + (third ? 1 : 0) + (st.bonus[id] ? 1 : 0));
  }

  const replay = (sessions, prof) => sessions.filter(s => !s.del && (s.end || s.kind === 'ill')).sort((a, b) => a.start - b.start).reduce((st, s) => apply(st, s, prof), fresh());

  /* step grid measured from the load he really used, so odd stacks (7 kg) stay on their own plates */
  const down = (from, x, step) => r1(from + step * Math.floor((x - from) / step + 1e-6));
  const near = (from, x, step) => r1(from + step * Math.round((x - from) / step));

  function painState(st, prof, id, t) {
    const p = st.pain[id]; if (!p || (prof.painOk?.[id] || 0) > p.t || p.back) return null;
    if (p.n >= 2) return 'blocked'; return t - p.t < 7 * D ? 'blocked' : 'return';
  }

  /* what to do today for one lift */
  function prescribe(st, prof, id, o) {
    const x = ex(id), c = cfg(prof, id), bm = o.bm, est = st.est[id], body = x.k === 'body', wt = o.mode === 'wt' || x.hold;
    const pain = painState(st, prof, id, o.t), first = !est;
    const free = body ? repsAt(est?.m ?? 0, sys(id, 0, bm)) : 0;
    const loaded = !body || (wt && (x.hold || (est && free >= x.from)));
    let stop = body && loaded && x.lstop !== undefined ? x.lstop : x.stop;
    if (base(id) === 'bench' && prof.spotter) stop = 0; if (base(id) === 'dip' && !loaded && !prof.dipFloor) stop = 1;
    let pres = stop; if (o.count < 3 || o.short || o.back || first) pres = Math.max(pres, 1); if (o.strict && x.c) pres = Math.max(pres, 1); if (pain === 'return') pres = 2;
    const idle = est ? (o.t - est.t) / D : 0, td = est && idle < 21 && o.off < 21 ? (st.td[id] || 0) + 1 : 1;
    let sets = Math.min(plannedSets(st, id, o.mode, o.cut, o.slot), o.count < 3 ? (prof.fast ? 2 : 1) : o.count < 6 ? 2 : 9, prof.fast && first && o.count < 3 ? 2 : td); if (o.strict) sets = Math.min(sets, 2); if (o.back || pain === 'return') sets = 1;
    const lo = body && !loaded ? (x.uni ? 10 : x.lo) : x.lo, hi = body && !loaded ? (x.uni ? 25 : 30) : x.hi, mid = (x.lo + x.hi) / 2;
    const it = { id, slot: o.slot, pres, sets, lo, hi, fl: x.fl, open: body && !loaded, first, stop, step: c.step };
    const tr = transfer(st, id, o.t), m = tr?.m ?? est?.m;
    const cap = x.c && !['pushup', 'pushupfeet', 'bulgarian', 'hip', 'slrdl'].includes(base(id)) ? 15 : 20;

    if (first) {
      it.cap = cap; it.target = null;
      if (body && !x.hold) { it.load = 0; it.why = 'פעם ראשונה כאן. עוצרים חזרה אחת לפני כשל, או ב-' + cap + ' חזרות.'; }
      else {
        it.ask = true; const r = (RATIO[base(id)] || []).find(q => st.est[q[0]]);
        const guess = r ? loadFor(st.est[r[0]].m * r[1] * r[2], 13) : x.hold ? 10 : x.f * bm;
        it.load = Math.max(c.min, r1(Math.floor(guess / c.step + 1e-6) * c.step)); it.guess = r ? 'לפי ' + ex(r[0]).n : 'ניחוש זהיר לפי משקל הגוף';
        it.why = 'פעם ראשונה כאן. בוחרים משקל שבטוח תרים 12 פעמים, עוצרים חזרה אחת לפני כשל או ב-' + cap + ' חזרות, והאפליקציה מוצאת משם את המשקל הנכון.';
      }
      return finish(it);
    }
    let shift = tr ? repsAt(tr.m, sys(id, st.last[id].load, bm)) - repsAt(est.m, sys(id, st.last[id].load, bm)) : 0;
    const trTxt = tr && Math.abs(tr.g) >= .01 ? (tr.g > 0 ? ' תרגילים קרובים השתפרו ב-' : ' תרגילים קרובים ירדו ב-') + Math.round(Math.abs(tr.g) * 100) + '% מאז, וזה נכלל בחישוב.' : '';

    if (body && !loaded) {
      it.load = 0; const L = st.last[id], sy = sys(id, 0, bm);
      const F = st.lastFree[id], own = L.load === 0 && !L.fat, R = F && !F.fat ? repsAt(E(F.sys, F.R), sy) + (own ? shift : repsAt(m, sy) - repsAt(F.m, sy)) : repsAt(m, sy); it.target = Math.max(1, Math.floor(R + .3) - pres);
      it.why = pain === 'return' ? 'חוזרים אחרי כאב: סט אחד, ועוצרים רחוק מכשל.' : L.fat ? 'האימונים האחרונים היו בעייפות, אז היעד לפי הכוח שהיה לך לפניהם: ' + it.target + '.' : own ? 'היום לפחות כמו בפעם שעברה.' : 'פעם שעברה עשית עם ' + L.load + ' ק"ג בתיק. בלי תיק זה שווה לכ-' + it.target + ' חזרות.';
      if (wt && x.from) it.why += ' מוסיפים משקל לתיק רק מ-' + x.from + ' חזרות.';
      it.why += trTxt; if (o.kind === 'recovery') return recover(it, Math.max(2, Math.floor((it.target + pres) / 2)));
      return finish(it);
    }

    const bag = body && !x.hold, L = st.lastLoaded[id], newBag = !L;
    let w, why, P, big = false;
    if (newBag) {
      const s0 = loadFor(m, (x.lo === 5 ? 7 : 12) + pres); w = clip(Math.floor(unsys(id, s0, bm) / c.step) * c.step, c.step, 5); why = 'פעם ראשונה עם משקל בתיק. מתחילים בקטן.'; big = true;
    } else {
      w = L.load; const stale = (body && st.last[id].sid !== L.sid) || L.fat; P = L.fat ? Math.floor(repsAt(m, sys(id, w, bm)) + .3) - stop : stale ? Math.floor(L.P + repsAt(m, sys(id, w, bm)) - repsAt(L.m, sys(id, w, bm)) + .3) : L.P + shift;
      const s = (kg) => sys(id, kg, bm), up1 = r1(w + c.step), n = est.n, target = unsys(id, loadFor(m, mid + stop), bm);
      const roof = bag ? w + 5 : w + Math.max(c.step, (n <= 3 ? .25 : .1) * w), low = (st.low[id] || 0) >= 2 || (P <= x.fl - 3 && L.left < 2 && !L.short);
      const jump = Math.min(down(w, target, c.step), down(w, roof, c.step));
      const full = bag && w >= (prof.bagMax ?? 20);
      if (full && P >= x.hi) { w = prof.bagMax ?? 20; why = 'הגעת לגבול של התיק. מכאן עדיפה חגורת משקולות.'; }
      else if (P >= x.hi + 3 && jump > w) { w = Math.max(jump, up1); big = true; why = (stale ? 'לפי האימונים האחרונים ' + L.load + ' ק"ג כבר קל לך' : 'הרבה מעל הטווח') + ', אז קופצים ל-' + w + ' ק"ג.'; }
      else if (P >= x.hi && (repsAt(m, s(up1)) - stop >= x.fl || P >= (x.c ? 20 : 25))) { w = up1; big = true; why = (stale ? 'לפי האימונים האחרונים הגעת לקצה הטווח' : 'הגעת לקצה הטווח') + ', אז עולים ל-' + w + ' ק"ג.'; }
      else if (P >= x.hi) why = 'הקפיצה ל-' + up1 + ' ק"ג עדיין גדולה מדי. נשארים ומוסיפים חזרות.';
      else if (low && !o.short) { const nw = Math.max(bag ? 0 : c.min, Math.min(down(w, target, c.step), r1(w - c.step))); if (nw < w) { why = 'יצא מתחת למינימום של ' + x.fl + '. יורדים ל-' + nw + ' כדי לחזור לטווח.'; w = nw; big = true; } }
      why ??= L.fat ? 'האימונים האחרונים היו בעייפות. חוזרים לאותו משקל.' : stale ? 'לפי האימונים בלי תיק, ' + w + ' ק"ג מתאימים לכ-' + Math.max(1, P + stop - pres) + ' חזרות.' : P < x.fl ? 'פעם אחת מתחת למינימום זה רעש רגיל. אותו משקל שוב.' : 'נשארים באותו משקל. היום לפחות כמו בפעם שעברה.';
      if (bag && w > (prof.bagMax ?? 20)) { w = prof.bagMax ?? 20; why = 'הגעת לגבול של התיק. מכאן עדיפה חגורת משקולות.'; }
      const famSince = Object.keys(st.est).some(k => k !== id && ex(k).fam === x.fam && st.est[k].t > est.t);
      const pct = o.off > 56 ? .2 : o.off >= 21 ? .1 : o.off >= 10 ? .05 : idle >= 21 && !famSince ? .1 : 0;
      if (pct) { const s1 = s(w) * (1 - pct); w = Math.max(bag ? 0 : c.min, near(w, unsys(id, s1, bm), c.step)); big = true; why = (o.off >= 10 ? 'חוזרים אחרי ' + Math.round(o.off) + ' ימים' : 'לא עשית את זה ' + Math.round(idle) + ' ימים') + ', אז מתחילים ב-' + Math.round(pct * 100) + '% פחות.'; }
      if (pain === 'return') { w = Math.max(bag ? 0 : c.min, near(w, unsys(id, s(w) * .8, bm), c.step)); big = true; why = 'חוזרים אחרי כאב: 20% פחות, סט אחד, ועוצרים רחוק מכשל.'; }
    }
    it.load = w; const same = L && w === L.load && !big && !L.fat;
    const R = same ? (st.last[id].sid === L.sid ? repsAt(E(L.sys, L.R), sys(id, w, bm)) + shift : P + stop) : repsAt(m, sys(id, w, bm));
    it.target = clip(Math.floor(R + .3) - pres, 1, 30); it.why = why + trTxt; if (o.short) it.why += ' עברו פחות מ-40 שעות, אז עוצרים חזרה לפני כשל.';
    if (o.kind === 'recovery') { it.load = L ? L.load : w; return recover(it, Math.max(2, Math.floor((L ? L.R : R) / 2))); }
    return finish(it);

    function recover(q, reps) { q.sets = 1; q.target = reps; q.pres = 4; q.easy = true; q.why = 'אימון התאוששות: אותו משקל, חצי מהחזרות. לא מתאמצים.'; return finish(q); }
    function finish(q) {
      q.name = name(id); q.c = !!x.c; q.uni = !!x.uni; q.k = x.k; q.body = body; q.cue = x.cue; q.hold = !!x.hold;
      if (body && !x.hold) { const mx = est ? repsAt(est.m, sys(id, 0, bm)) : 6; q.warm = { load: 0, reps: clip(Math.round(.4 * mx), 2, 5) }; if (['pushup', 'pushupfeet'].includes(base(id))) q.warm.reps = 5; if (x.uni) q.warm.reps = 5; }
      else q.warm = { load: Math.max(x.k === 'bar' ? 20 : x.hold ? 0 : c.min, r1(Math.round(q.load * .75 / c.step) * c.step)), reps: 4 };
      return q;
    }
  }

  function context(st, prof, t) {
    const hN = st.tNormal === null ? Infinity : (t - st.tNormal) / H, off = st.tAny === null ? 0 : (t - st.tAny) / D;
    const week = st.times.filter(x => t - x < 7 * D).length;
    return { t, hN, off, week, bm: bmAt(prof), cut: phaseAt(prof, t) === 'cut', count: off > 56 ? 0 : st.count, short: hN < 40, back: off >= 10 || st.ill, strict: off <= 56 && st.count < st.strictUntil };
  }
  /* what the home screen should say before he picks anything */
  function advice(st, prof, t) {
    const c = context(st, prof, t);
    if (t < st.easyUntil) return { kind: 'recovery', code: 'easy', until: st.easyUntil };
    if (st.next === 'recovery' && c.off < 10) return { kind: 'recovery', code: 'trigger' };
    if (c.hN < 20) return { kind: 'recovery', code: 'early', at: st.tNormal + 20 * H, full: st.tNormal + 40 * H };
    if (c.week >= 4) return { kind: 'recovery', code: 'week' };
    if (c.hN < 40) return { kind: 'normal', code: 'short', full: st.tNormal + 40 * H };
    if (c.off >= 10) return { kind: 'normal', code: 'back', days: Math.round(c.off) };
    if (st.ill) return { kind: 'normal', code: 'afterill' };
    return { kind: 'normal', code: 'ok' };
  }

  const variant = (st, mode) => mode === 'gym' ? (st.gymN % 2 ? 'B' : 'A') : st.puN % 2 ? (mode === 'wt' ? 'R' : 'Q') : 'P';
  function plan(st, prof, o) {
    const p = draft(st, prof, o, variant(st, o.mode)); if (o.kind !== 'recovery' || p.items.length > 2) return p;
    const q = draft(st, prof, o, o.mode === 'gym' ? (p.variant === 'A' ? 'B' : 'A') : 'P'); return q.items.length > p.items.length ? q : p; // easy day early on: only lifts he already knows
  }
  function draft(st, prof, { mode, t, kind = 'normal' }, v) {
    const c = context(st, prof, t), items = [];
    for (const [slot, def, alts] of SLOTS[v]) {
      if (slot[1] === '4' && mode !== 'gym' && prof.noLegs) continue;
      let id = prof.swap?.[slot] || def;
      if (painState(st, prof, id, t) === 'blocked') { const taken = items.map(i => i.id); id = [def, ...alts].find(k => k !== id && painState(st, prof, k, t) !== 'blocked' && !taken.includes(k)); if (!id) continue; }
      if (kind === 'recovery' && !st.est[id]) continue;
      items.push(prescribe(st, prof, id, { ...c, slot, mode, kind }));
    }
    return { mode, variant: v, kind, items, ctx: { short: c.short, back: c.back, cut: c.cut, strict: c.strict, count: c.count, off: c.off } };
  }
  const alternatives = (slot, id) => { for (const v in SLOTS) for (const s of SLOTS[v]) if (s[0] === slot) return [s[1], ...s[2]].filter(k => k !== id); return []; };

  /* the next hard set, given what he did in this exercise so far */
  function nextSet(st, prof, it, bm) {
    const done = it.sets.filter(s => s.t === 'h'), n = done.length, x = ex(it.id), c = cfg(prof, it.id);
    if (!n) return { load: it.load, target: it.target, note: '' };
    const p = done[n - 1], q = (p.left ? .88 : .82) * (st.q[it.id] ?? 1), R = p.reps + left2(p.left), P = R - it.pres, body = x.k === 'body', mid = (x.lo + x.hi) / 2;
    const exp = { load: p.load, target: Math.max(1, Math.round(p.reps * q)), note: '' };
    if (p.as) return { ...exp, target: null, as: true, note: 'עם גומייה, 6–10 חזרות.' };
    if (n > 1) return exp;
    const Ed = E(sys(it.id, p.load, bm), it.first && it.cap && p.reps >= it.cap ? p.reps + 2 : R), want = unsys(it.id, loadFor(Ed * (it.first ? 1 : .95), mid + it.pres), bm), nx = st.est[it.id]?.n ?? 0;
    const go = (w, note) => ({ load: w, target: clip(Math.floor(repsAt(Ed * .95, sys(it.id, w, bm))) - it.pres, 1, 30), note });
    if (body && ['pullup', 'chinup', 'dip'].includes(base(it.id)) && p.load <= 0 && p.reps < 5 && p.left < 2) return { load: 0, target: null, as: true, note: 'פחות מ-5 חזרות. את הסטים הבאים עושים עם גומייה, 6–10 חזרות.' };
    if (it.open) return exp;
    if (it.first && it.cap && p.reps >= it.cap) { const w = Math.min(down(p.load, want, c.step), down(p.load, p.load * 1.25 + (x.hold ? 5 : 0), c.step)); return w > p.load ? go(w, 'היה קל. עולים ל-' + w + ' ק"ג לסט נוסף.') : exp; }
    if (P < x.fl && p.left < 2) { const lowest = body ? 0 : c.min, w = Math.max(lowest, Math.min(down(p.load, want, c.step), r1(p.load - c.step))); return w < p.load ? go(w, 'יצא מתחת למינימום. יורדים ל-' + w + '.') : exp; }
    if (P >= x.hi + 3) { const roof = body && !x.hold ? Math.min(it.load + 5, prof.bagMax ?? 20) : p.load + Math.max(c.step, (nx <= 3 ? .25 : .1) * p.load), w = Math.min(down(p.load, want, c.step), down(p.load, roof, c.step)); return w > p.load ? go(w, 'היה קל מדי. עולים ל-' + w + '.') : exp; }
    return exp;
  }
  /* sets to do in this exercise: a first-timer who hit the cap gets one more to find the load */
  const setsWanted = it => { const h = it.sets.filter(s => s.t === 'h'); return it.first && it.cap && !it.open && h[0] && h[0].reps >= it.cap && !it.easy ? Math.max(it.sets_, 2) : it.sets_; };

  const REST = (it, type) => type === 'w' ? (it.c ? 90 : 60) : type === 'next' ? 90 : it.easy ? 90 : it.uni ? 120 : it.c ? 180 : 90;
  const minutes = items => Math.round((300 + items.reduce((a, i) => { const n = i.sets_ ?? i.sets, work = i.uni ? 110 : 40; return a + 30 + REST(i, 'w') + n * work + (n - 1) * REST(i, 'h') + 90; }, 0) - 90) / 60);

  /* hard sets per muscle in the last 7 days, helpers count as half */
  function weekSets(sessions, t) {
    const w = Object.fromEntries(Object.keys(MUS).map(m => [m, 0]));
    for (const s of sessions) if (!s.del && s.kind === 'normal' && t - s.start < 7 * D && s.start <= t) for (const it of s.items) { const n = it.sets.filter(x => x.t === 'h').length; for (const m in ex(it.id).mus) if (m in w) w[m] += n * ex(it.id).mus[m]; }
    return w;
  }
  function suggest(st, prof, sessions, t) {
    if (!st.count) return { mode: 'gym', why: 'חדר כושר נותן את הבסיס לכל השרירים.' };
    const w = weekSets(sessions, t), low = ['quads', 'hams'].filter(m => w[m] < 3), bm = bmAt(prof), can = k => st.est[k] && repsAt(st.est[k].m, sys(k, 0, bm)) >= 8;
    const mode = sessions.filter(s => !s.del && s.end && s.kind === 'normal').sort((a, b) => b.start - a.start)[0]?.mode || 'gym';
    if (advice(st, prof, t).kind === 'recovery') return { mode, why: '' };
    if (mode !== 'gym' && low.length && st.times.filter(x => t - x < 7 * D).length > 1) return { mode: 'gym', why: MUS[low[0]] + ' קיבלה השבוע רק ' + (w[low[0]] === 1 ? 'סט אחד' : (w[low[0]] || 0) + ' סטים') + '.' };
    if (mode === 'bw' && can('pullup') && can('dip')) return { mode: 'wt', why: 'אתה מעל 8 חזרות במתח ובמקבילים, אפשר להוסיף משקל.' };
    return { mode, why: '' };
  }
  /* cut: average strength against the day it began */
  function cutDrop(st) { if (!st.cutRef) return null; const d = Object.keys(st.cutRef.est).filter(k => st.est[k] && st.est[k].t > st.cutRef.t).map(k => st.est[k].m / st.cutRef.est[k] - 1); return d.length >= 3 ? mean(d) : null; }
  const plates = (load, bar = 20) => { let s = (load - bar) / 2; const out = []; for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (s >= p - 1e-6) { out.push(p); s = r1(s - p); } return { out, rest: s }; };

  return { EX, SLOTS, MUS, H, D, ex, base, name, E, repsAt, loadFor, sys, cfg, phaseAt, bmAt, fresh, apply, replay, plan, prescribe, context, advice, nextSet, setsWanted, REST, minutes, weekSets, suggest, cutDrop, plates, alternatives, painState, lead, transfer, trigger, plannedSets, left2, r1 };
})();
if (typeof module !== 'undefined') module.exports = Core;
