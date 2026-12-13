/* ArraySubs Member Access + content gate pitch (60.2 s, voiceless). Text, flat shapes, colours and
 * flat objects only. Design source: STORYBOARD.md (times, copy, objects, facts).
 *
 * This file is the KIT and the PERSISTENT LAYER. The beats live in seg/*.js; each segment file
 * registers `window.SEG[id] = (K) => { ... }` and adds tweens to the one paused timeline `K.tl`.
 * Segments are built in ORDER (timeline order), so state that carries across beats (the baton,
 * the current disc, the visitor, the floods) is always handed on in time order.
 *
 * Cuts: wide 1920x1200 (default), `?layout=phone` = 1080x1080 square, `?layout=reel` = 1080x1920.
 * Scene layers (discL, objL, chipL) always use WIDE coordinates (disc centre 1440,620, r 340);
 * the square/reel cuts transform them (L.scene). Text, fx, floods and ticks use stage coordinates.
 *
 * ----------------------------------------------------------------------------------------------
 * KIT (K) — what segments get
 *   tl, gsap, C (colours), L (layout), PHONE, REEL, $(id)
 *   Layers: stage, floodL, discL, objL, chipL, fxL, textL, baton; z-groups in objL (back→front):
 *     zBack, zMid, zVis (the visitor), zTop
 *   DOM:     div(cls, parent, css), S(tag, attrs, parent=objL), G(x, y, html, parent=objL) -> inner <g>
 *            (outer translate is static; animate x/y/scale/rotation of the returned inner group
 *            around its local 0,0), GO(dx, dy, html, parent=zMid) = G at scene offset from disc centre,
 *            icon(name, x, y, size, color, sw) -> svg string, rectOf(el)
 *   Scene:   P(dx, dy) -> [1440+dx, 620+dy] (absolute scene coords), toStage(x, y) -> stage coords of
 *            an absolute scene point, DISC_R (disc radius in stage px), s (scene scale; 1 on wide)
 *   Text:    text({...}), head(lines, o), sub(str, o), IN(words, t, d, stagger, ease), headIn(h, t),
 *            lineIn(h, i, t, d), unmark(el, t, d), exitText(h, t), subIn(s, t), subOut(s, t)
 *            Headline lines use `[word]` for the baton word (white on the baton).
 *   Baton:   px(rect), brect(r, size), markRect(h, i), BATON(t, rect, d), batonColor(t, color, d),
 *            batonSwap(t, color) (hard cut; use while the baton travels)
 *   Status:  status(word) (tones in TONES below), STATUS(st, t) (done t+0.35), STATUS_OUT(st, t)
 *            BEAT_OUT(t, h, s, st) = exitText + subOut + STATUS_OUT
 *   Chips:   chip(label, x, y, {bg, fg, ring, ringW, size, h, pad, html, parent}) (scene chip in chipL,
 *            centred on x,y in absolute scene coords, scaled by L.chipK), chipO(label, dx, dy, o)
 *            (same at a scene offset), pop(el, t, d, ease), unpop(el, t, d, ease)
 *   Discs:   disc(color) -> circle (scale 0), IRIS(d, t, ox=1440, oy=620) (origin in absolute scene
 *            coords; hides the previous disc at t+0.6), DISC_SET(d, t) (show now, hide previous),
 *            DISC_OUT(t, d=0.4) (current disc scales to 0), curDisc() getter
 *   Floods:  floodInk, floodViolet (circles in floodL, stage coords, under the corner motifs)
 *            FLOOD_UP(fl, t, {x, y, r0=0, d=0.55, ease='expo.out'}) -> covers the frame
 *            FLOOD_DOWN(fl, t, {d=0.5, ease='expo.inOut'}) -> shrinks onto the disc (1440,620,r340 mapped)
 *            coverR(x, y)
 *   Accents: SPARK(t, x, y) (absolute scene coords), RING_SPARK(t), STAMP(t, el, d=0.28, from=1.6),
 *            FLIP(el, t, swap(tMid)) flat scaleX flip 0.30 (swap runs at t+0.15),
 *            FLIP2(a, b, t) (a flips out, b flips in), pulse(el, times, s=1.06), bob(el, t, amp, d)
 *   Shapes:  burstPts(n, R, r), zig(w), arcPath(cx, cy, r, a0, a1), polar(r, a), arrowHead(x, y, ang,
 *            size, color), check(sw, color, s), ticketPath(w, h, ny, n, r)
 *            PAGE(w, h, {fill, corner}) svg string, PADLOCK(k, {body, line, shackle, sw, shSw}) svg
 *            string with <g class="sh"> shackle (raise y -26*k to open), LOCKBADGE(r, {fill, ring,
 *            color}) svg string
 *   Clips:   rimClip(el, t0, t1) (square + reel: clip el to the disc while it drops through the white
 *            gap; el must be a group inside objL), clipDisc(t), clipOff(t)
 *   Visitor: VIS = { g, flip, body, head, torso, check, star } created at the disc centre, scale 0.
 *            Animate VIS.g x/y (scene offsets from the disc centre; origin = feet centre), scale,
 *            rotation; squash VIS.body (scaleY/scaleX, origin = feet). VIS.flip is reserved for VIS_FLIP.
 *            VIS_FLIP(t) guest -> member (flat flip; fills turn violet, star badge replaces check),
 *            VIS_LINE(t, color) outline colour (white on ink discs), VIS_SIGNIN(t) check badge pops.
 *   Ticks:   tickOn(i, t), tickDone(i, t)  (13 ticks: 0–6 Act 1, 7–10 Act 2, 11–12 Pro)
 * Owned by this file (do not re-animate in segments): violet ring + its flood colours, orange
 * heartbeat, dot waves, tick flood colours (switched as the violet flood edge passes) + done/flourish at 29.20 / 54.70 / 55.10,
 * the tier chip (FREE/PRO), and the use-case chip (all USE_* events from the storyboard).
 * ---------------------------------------------------------------------------------------------- */
(async function () {
  await document.fonts.load("700 100px 'FD'");
  await document.fonts.load("700 100px 'FS'");
  await document.fonts.load("600 100px 'FS'");
  await document.fonts.ready;
  gsap.registerPlugin(CustomEase, CustomWiggle, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin);
  // Origin changes must never nudge x/y (irises grow from different points of the same disc).
  if (window.CSSPlugin) window.CSSPlugin.defaultSmoothOrigin = false;

  const C = {
    violet: '#7E43F6', vs: '#6A38CF', tint: '#EFE8FE', orange: '#FF4D00', o100: '#FFE3D5', otext: '#A13504',
    ink: '#14100B', ink3: '#262626', p2: '#F2F2F2', p3: '#E7E7E7', line: '#DCDCDC', dot: '#C7AEFB',
    band: '#39225D', pend: '#AB85F9', white: '#FFFFFF',
  };
  const DUR = 60.2;

  // ---------------------------------------------------------------- layout (wide / square / reel)
  const PHONE = /[?&]layout=phone\b/.test(location.search);
  const REEL = /[?&]layout=reel\b/.test(location.search);
  const L = REEL ? {
    W: 1080, H: 1920, tx: 80, tierTop: 300,
    head: { size: 124, base: 520, max: 920, floor: 100 }, sub: { size: 56, base: 740, max: 920 }, statusTop: 790,
    ticks: { left: 80, top: 1690, dot: 12, gap: 12, on: 44, split: 18 }, chipK: 1.1, dots: { left: 880, top: 1690 }, orange: { cx: 1050, cy: 24, r: 230 }, ring: { r: 150, sw: 34 },
    // the reel shows more than the wide frame below and to the right, so objects parked off the wide frame are clipped at its edges
    scene: { s: 0.9, x: 540, y: 1290 }, objClip: 'polygon(-4000px 230px, 1920px 230px, 1920px 1200px, -4000px 1200px)', flood: 5.0,
    cx: 540, hook: { size: 118, builtBase: 880, kcBase: 950, shift: 50 }, squig: { x: 110, y: 1160, w: 200 }, squigEnd: { dx: -10, dy: 260 },
    dv: { size: 90, base: 900, pitch: 104, max: 980 }, dvSquig: { x: 390, y: 1080, w: 300 },
  } : PHONE ? {
    W: 1080, H: 1080, tx: 72, tierTop: 140,
    head: { size: 112, base: 332, max: 936, floor: 96 }, sub: { size: 54, base: 512, max: 936 }, statusTop: 548,
    ticks: { left: 72, top: 1036, dot: 10, gap: 10, on: 36, split: 14 }, chipK: 1.45, dots: { left: 906, top: 970 }, orange: { cx: 1048, cy: 14, r: 170 }, ring: { r: 112, sw: 28 },
    scene: { s: 0.58, x: 540, y: 862 }, objClip: 'polygon(-4000px 240px, 6000px 240px, 6000px 5000px, -4000px 5000px)', flood: 5.6,
    cx: 540, hook: { size: 118, builtBase: 492, kcBase: 562, shift: 50 }, squig: { x: 96, y: 770, w: 180 }, squigEnd: { dx: -10, dy: 150 },
    dv: { size: 84, base: 492, pitch: 96, max: 980 }, dvSquig: { x: 390, y: 662, w: 300 },
  } : {
    W: 1920, H: 1200, tx: 192, tierTop: 268,
    head: { size: 120, base: 508, max: 872, floor: 110 }, sub: { size: 52, base: 730, max: 872 }, statusTop: 816,
    ticks: { left: 192, top: 1104, dot: 14, gap: 16, on: 56, split: 24 }, chipK: 1, dots: { left: 1650, top: 1036 }, orange: { cx: 1880, cy: 30, r: 260 }, ring: { r: 190, sw: 40 },
    scene: null, objClip: 'none', flood: 4.7,
    cx: 960, hook: { size: 168, builtBase: 615, kcBase: 700, shift: 70 }, squig: { x: 230, y: 900, w: 220 }, squigEnd: { dx: -30, dy: 120 },
    dv: { size: 120, base: 540, pitch: 120, max: 1520 }, dvSquig: { x: 760, y: 730, w: 400 },
  };

  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const stage = $('stage'), textL = $('textL'), chipL = $('chipL'), objL = $('objL'), discL = $('discL'), fxL = $('fxL'), baton = $('baton'), floodL = $('floodL');
  stage.style.width = `${L.W}px`; stage.style.height = `${L.H}px`;
  [textL, fxL, floodL, $('ringL'), $('orangeL')].forEach((e) => { e.style.width = `${L.W}px`; e.style.height = `${L.H}px`; if (e.tagName === 'svg') e.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`); });
  const s = L.scene ? L.scene.s : 1;
  if (L.scene) {
    const { x, y } = L.scene;
    [discL, objL, chipL].forEach((e) => { e.style.transform = `translate(${x - 1440 * s}px, ${y - 620 * s}px) scale(${s})`; });
  }
  objL.style.clipPath = L.objClip;
  const tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } });

  CustomWiggle.create('wig3', { wiggles: 3, type: 'easeOut' });
  CustomWiggle.create('wig4', { wiggles: 4, type: 'easeOut' });
  CustomWiggle.create('wig5', { wiggles: 5, type: 'easeOut' });

  // ---------------------------------------------------------------- DOM helpers
  const div = (cls, parent, css = '') => { const e = document.createElement('div'); if (cls) e.className = cls; if (css) e.style.cssText = css; parent.appendChild(e); return e; };
  const S = (tag, a = {}, p = objL) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  /** Object group: outer translate (static) + inner group animated around its local origin. */
  const G = (cx, cy, html = '', p = objL) => {
    const o = S('g', { transform: `translate(${cx} ${cy})` }, p);
    const g = S('g', {}, o);
    if (html) g.innerHTML = html;
    gsap.set(g, { svgOrigin: '0 0' });
    return g;
  };
  const iconInner = (n) => { if (!window.ICONS[n]) throw new Error(`missing icon ${n}`); return window.ICONS[n].replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); };
  const icon = (n, x, y, size, color, sw = 2) =>
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${iconInner(n)}</svg>`;
  const rectOf = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
  const clipDisc = (t) => tl.set(objL, { clipPath: 'circle(340px at 1440px 620px)' }, t);
  const clipOff = (t) => tl.set(objL, { clipPath: L.objClip }, t);
  const P = (dx, dy) => [1440 + dx, 620 + dy];
  const toStage = (x, y) => (L.scene ? [L.scene.x + (x - 1440) * s, L.scene.y + (y - 620) * s] : [x, y]);
  const DISC_R = 340 * s;

  // z-ordered object groups (back to front)
  const zBack = S('g'), zMid = S('g'), zVis = S('g'), zTop = S('g');
  const GO = (dx, dy, html = '', p = zMid) => G(1440 + dx, 620 + dy, html, p);
  // square + reel: clip a group to the disc while it falls in through the white gap above the scene
  const discClip = S('clipPath', { id: 'discClipBox', clipPathUnits: 'userSpaceOnUse' }, S('defs'));
  S('circle', { cx: 1440, cy: 620, r: 340 }, discClip);
  const rimClip = (el, t0, t1) => {
    if (!PHONE && !REEL) return;
    // the clip circle is in absolute scene coords, so apply it to an outer group without a transform
    let host = el;
    while (host && host.parentNode !== zBack && host.parentNode !== zMid && host.parentNode !== zVis && host.parentNode !== zTop && host.parentNode !== objL) host = host.parentNode;
    if (!host) host = el;
    const wrap = host.__clipWrap || (() => { const w = S('g', {}, null); host.parentNode.insertBefore(w, host); w.appendChild(host); host.__clipWrap = w; return w; })();
    tl.set(wrap, { attr: { 'clip-path': 'url(#discClipBox)' } }, t0);
    tl.set(wrap, { attr: { 'clip-path': 'none' } }, t1);
  };

  // Baseline ratio (baseline offset from a 0.92 line box top, per px of font size).
  const baseRatio = (family, weight) => {
    const d = div('', document.body, `position:absolute;left:0;top:0;font:${weight} 100px/0.92 ${family};white-space:nowrap`);
    d.innerHTML = 'H<span style="display:inline-block;width:1px;height:0;vertical-align:baseline"></span>';
    const r = d.getBoundingClientRect(), b = d.lastChild.getBoundingClientRect();
    d.remove();
    return (b.bottom - r.top) / 100;
  };
  const RAT = { FD: baseRatio("'FD'", 700), FS: baseRatio("'FS'", 700) };
  const PAD_T = 0.1; // .line padding-top (em)

  // ---------------------------------------------------------------- text system
  /** Lines with word spans inside overflow masks. `[a b]` = marked span (sits on the baton). */
  function text({ lines, size, base, pitch, x = L.tx, align = 'left', cx = L.cx, family = 'FD', weight = 700, color = C.ink,
    mark = C.white, maxW = L.head.max, floor = null, tracking = null, parent = textL, hidden = true }) {
    const out = { lines: [], marks: [], words: [], size };
    const build = (sz) => {
      out.lines.forEach((l) => l.el.remove());
      out.lines = []; out.marks = []; out.words = [];
      const p = pitch ?? sz * 0.92;
      lines.forEach((src, i) => {
        const ln = div(`line ${align === 'center' ? 'center ' : ''}${family === 'FD' ? 'disp' : 'sans'}`, parent);
        ln.style.fontSize = `${sz}px`;
        ln.style.color = color;
        ln.style.fontWeight = weight;
        if (tracking) ln.style.letterSpacing = tracking;
        if (align === 'center') { ln.style.left = `${cx - 960}px`; } else ln.style.left = `${x}px`;
        ln.style.top = `${base + i * p - RAT[family] * sz - PAD_T * sz}px`;
        const lw = document.createElement('span'); lw.className = 'lw'; ln.appendChild(lw);
        const words = [];
        const re = /\[([^\]]+)\]|([^\s[]+)|(\s+)/g;
        let m;
        while ((m = re.exec(src))) {
          if (m[3]) { lw.appendChild(document.createTextNode(' ')); continue; }
          const w = document.createElement('span'); w.className = 'w';
          w.textContent = m[1] ?? m[2];
          if (m[1]) { w.style.color = mark; w.dataset.mark = '1'; w.style.margin = '0 0.22em'; }
          lw.appendChild(w); words.push(w);
        }
        out.lines.push({ el: ln, lw, words });
        out.words.push(...words);
      });
    };
    build(size);
    if (maxW) {
      const widest = Math.max(...out.lines.map((l) => l.lw.getBoundingClientRect().width));
      if (widest > maxW) {
        const sz = Math.max(floor ?? size * 0.88, Math.floor(size * maxW / widest));
        out.size = sz; build(sz);
        const w2 = Math.max(...out.lines.map((l) => l.lw.getBoundingClientRect().width));
        if (w2 > maxW + 1) console.warn(`text too wide (${Math.round(w2)} > ${maxW}): ${lines.join(' / ')}`);
      }
    }
    out.words.forEach((w) => { if (w.dataset.mark) out.marks.push({ el: w, r: rectOf(w) }); });
    if (hidden) gsap.set(out.words, { yPercent: 140 });
    return out;
  }
  const head = (lines, o = {}) => text({ lines, size: L.head.size, base: L.head.base, floor: L.head.floor, ...o });
  const sub = (str, o = {}) => text({ lines: [str], size: L.sub.size, base: L.sub.base, family: 'FS', weight: 600, color: C.ink3, tracking: '-0.01em', maxW: L.sub.max, ...o });

  const IN = (words, t, d = 0.55, st = 0.045, ease = 'expo.out') => tl.fromTo(words, { yPercent: 140 }, { yPercent: 0, duration: d, ease, stagger: st }, t);
  const headIn = (h, t) => h.lines.forEach((l, i) => IN(l.words, t + i * 0.1));
  const lineIn = (h, i, t, d = 0.5) => IN(h.lines[i].words, t, d);
  /** A word the baton leaves closes its marker gap, so the punctuation sits back against it. */
  const unmark = (el, t, d = 0.45) => tl.to(el, { marginLeft: '0em', marginRight: '0em', duration: d, ease: 'power3.inOut' }, t);
  /** Beat exit: the word on the baton (and its punctuation) sinks into the pill; every other word rises out. */
  function exitText(h, t) {
    const live = h.marks.length ? h.marks[h.marks.length - 1].el : null; // the word the baton sits on
    const first = [];
    if (live) h.lines.forEach((l) => l.words.forEach((w, i) => {
      if (w !== live) return;
      first.push(w);
      const nx = l.words[i + 1];
      if (nx && /^[.,?!]$/.test(nx.textContent)) first.push(nx);
    }));
    // close the marker gaps only once every word has left, so trailing words never slide into the baton
    h.marks.forEach((m) => tl.set(m.el, { marginLeft: '0em', marginRight: '0em' }, t + 0.5));
    const rest = h.words.filter((w) => !first.includes(w));
    if (first.length) tl.to(first, { yPercent: 140, duration: 0.3, ease: 'power3.out' }, t);
    if (rest.length) tl.to(rest, { yPercent: -140, duration: 0.35, ease: 'power3.in', stagger: 0.025 }, t);
  }
  const subIn = (sb, t) => tl.fromTo(sb.words, { yPercent: 140 }, { yPercent: 0, duration: 0.45, ease: 'power3.out' }, t);
  const subOut = (sb, t) => tl.to(sb.words, { yPercent: -140, duration: 0.3, ease: 'power3.in' }, t);

  // ---------------------------------------------------------------- baton (the one marker)
  const px = (r) => ({ left: r.left, top: r.top, width: r.width, height: r.height });
  const brect = (r, sz) => ({ left: r.left - 0.22 * sz, top: r.top + 0.04 * sz, width: r.width + 0.44 * sz, height: r.height - 0.04 * sz + 0.21 * sz });
  const markRect = (h, i = 0) => brect(h.marks[i].r, h.size);
  const BATON = (t, rect, d = 0.5) => tl.to(baton, { ...px(rect), duration: d, ease: 'power3.inOut' }, t);
  const batonColor = (t, color, d = 0.25) => tl.to(baton, { backgroundColor: color, duration: d, ease: 'none' }, t);
  /** Violet <-> orange swaps are hard cuts while the pill travels between words (no muddy RGB blend). */
  const batonSwap = (t, color) => tl.set(baton, { backgroundColor: color }, t);

  // ---------------------------------------------------------------- status rows (event words)
  const TONES = {
    Locked: [C.ink, C.white, 'lock'], Tailored: [C.tint, C.vs, 'message-square-text'], Redirected: [C.o100, C.otext, 'signpost'],
    Unlocked: [C.violet, C.white, 'lock-open'], Dripped: [C.white, C.vs, 'calendar-clock', true], Discounted: [C.o100, C.otext, 'badge-percent'],
    Delivered: [C.tint, C.vs, 'file-down'], Covered: [C.white, C.vs, 'folder-lock', true], Reserved: [C.violet, C.white, 'shopping-cart'],
    Hidden: [C.ink, C.white, 'eye-off'], Assigned: [C.o100, C.otext, 'user-check'], Limited: [C.ink, C.white, 'monitor-smartphone'],
    Qualified: [C.violet, C.white, 'badge-check'],
  };
  function status(word) {
    const [bg, fg, ic, ring] = TONES[word];
    const st = div('status', textL, `left:${L.tx}px;top:${L.statusTop}px`);
    const border = ring ? `border:4px solid ${C.violet};` : '';
    const dsc = div('disc', st, `background:${bg};color:${fg};${border}`); dsc.innerHTML = window.ICONS[ic];
    const pill = div('pill', st, `background:${bg};${border}`);
    const w = div('word', st, `color:${fg}`); w.textContent = word;
    pill.style.width = `${w.getBoundingClientRect().width}px`;
    gsap.set(dsc, { scale: 0 }); gsap.set(pill, { scaleX: 0 }); gsap.set(w, { clipPath: 'inset(0% 100% 0% 0%)' });
    return { disc: dsc, pill, w };
  }
  const STATUS = (st, t) => {
    tl.fromTo(st.disc, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, t);
    tl.fromTo(st.pill, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power3.out' }, t + 0.08);
    tl.fromTo(st.w, { clipPath: 'inset(0% 100% 0% 0%)', x: -24 }, { clipPath: 'inset(0% 0% 0% 0%)', x: 0, duration: 0.25, ease: 'power2.out' }, t + 0.15);
  };
  const STATUS_OUT = (st, t) => {
    tl.to(st.w, { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.2, ease: 'power2.in' }, t);
    tl.to(st.pill, { scaleX: 0, duration: 0.3, ease: 'back.in(1.7)' }, t);
    tl.to(st.disc, { scale: 0, duration: 0.25, ease: 'back.in(1.7)' }, t + 0.05);
  };
  const BEAT_OUT = (t, h, sb, st) => { if (h) exitText(h, t); if (sb) subOut(sb, t); if (st) STATUS_OUT(st, t); };

  // ---------------------------------------------------------------- chips (HTML, centred)
  function chip(label, x, y, { bg = C.white, fg = C.ink, ring = null, ringW = 3, size = 44, h = 80, pad = 30, html = null, parent = chipL } = {}) {
    // scene chips are scaled down with the scene on square/reel, so they get bigger type there
    const k = parent === chipL ? L.chipK : 1;
    const e = div('chip', parent, `left:${x}px;top:${y}px;background:${bg};color:${fg};height:${h * k}px;padding:0 ${pad * k}px;font-size:${size * k}px;gap:${14 * k}px;${ring ? `border:${ringW * k}px solid ${ring};` : ''}`);
    if (html) e.innerHTML = html; else e.textContent = label;
    e.querySelectorAll('svg').forEach((v) => { v.style.width = v.style.height = `${Math.round(size * 0.9 * k)}px`; });
    gsap.set(e, { xPercent: -50, yPercent: -50, scale: 0 });
    return e;
  }
  const chipO = (label, dx, dy, o) => chip(label, 1440 + dx, 620 + dy, o);
  const pop = (e, t, d = 0.35, ease = 'back.out(1.6)') => tl.fromTo(e, { scale: 0 }, { scale: 1, duration: d, ease }, t);
  const unpop = (e, t, d = 0.3, ease = 'back.in(1.7)') => tl.to(e, { scale: 0, duration: d, ease }, t);

  // ---------------------------------------------------------------- discs
  let curDisc = null;
  const disc = (color) => { const c = S('circle', { cx: 1440, cy: 620, r: 340, fill: color }, discL); gsap.set(c, { scale: 0, svgOrigin: '1440 620' }); return c; };
  function IRIS(d, t, ox = 1440, oy = 620) {
    // grows to r 341 so the old disc's anti-aliased rim never shows, then settles to r 340 as the old disc hides
    tl.fromTo(d, { scale: 0, x: 0, y: 0 }, { scale: 1.003, x: 0, y: 0, duration: 0.6, ease: 'expo.out', svgOrigin: `${ox} ${oy}`, smoothOrigin: false }, t);
    tl.set(d, { scale: 1, svgOrigin: '1440 620' }, t + 0.6);
    if (curDisc) tl.set(curDisc, { visibility: 'hidden' }, t + 0.6);
    curDisc = d;
  }
  function DISC_SET(d, t) {
    tl.set(d, { scale: 1, svgOrigin: '1440 620', visibility: 'visible' }, t);
    if (curDisc && curDisc !== d) tl.set(curDisc, { visibility: 'hidden' }, t);
    curDisc = d;
  }
  function DISC_OUT(t, d = 0.4, ease = 'power3.in') {
    if (!curDisc) return;
    tl.to(curDisc, { scale: 0, duration: d, ease, svgOrigin: '1440 620', smoothOrigin: false }, t);
    curDisc = null;
  }

  // ---------------------------------------------------------------- floods (stage coords, under the motifs)
  const coverR = (x, y) => Math.hypot(Math.max(x, L.W - x), Math.max(y, L.H - y)) + 24;
  const floodInk = S('circle', { cx: 0, cy: 0, r: 0, fill: C.ink }, floodL);
  const floodViolet = S('circle', { cx: 0, cy: 0, r: 0, fill: C.violet }, floodL);
  function FLOOD_UP(fl, t, { x, y, r0 = 0, d = 0.55, ease = 'expo.out' }) {
    tl.set(fl, { attr: { cx: x, cy: y, r: r0 }, visibility: 'visible' }, t);
    tl.to(fl, { attr: { r: coverR(x, y) }, duration: d, ease }, t);
  }
  function FLOOD_DOWN(fl, t, { d = 0.5, ease = 'expo.inOut', hideAt = null } = {}) {
    const [x, y] = toStage(1440, 620);
    tl.to(fl, { attr: { cx: x, cy: y, r: DISC_R }, duration: d, ease }, t);
    if (hideAt != null) tl.set(fl, { visibility: 'hidden' }, hideAt);
  }

  // ---------------------------------------------------------------- accents
  function SPARK(t, x, y) {
    const g = G(x, y, '', zTop);
    const lines = [-20, -55, -90].map((a) => {
      const r = (a * Math.PI) / 180;
      return S('line', { x1: Math.cos(r) * 34, y1: Math.sin(r) * 34, x2: Math.cos(r) * 78, y2: Math.sin(r) * 78, stroke: C.orange, 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
    });
    gsap.set(g, { scale: 0 });
    tl.fromTo(g, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'expo.out' }, t);
    tl.fromTo(lines, { drawSVG: '0% 100%' }, { drawSVG: '100% 100%', duration: 0.2, ease: 'power2.in' }, t + 0.45);
    tl.set(g, { visibility: 'hidden' }, t + 0.66);
  }
  /** 12 orange strokes around the disc, drawn in the disc layer (behind objects and chips; never clipped). */
  function RING_SPARK(t) {
    const g = S('g', {}, discL);
    // square: shorter strokes and none straight down, so nothing runs off the frame or into the ticks
    const [ra, rb] = PHONE ? [352, 388] : [372, 432];
    const strokes = Array.from({ length: 12 }, (_, i) => i).filter((i) => !(PHONE && (i === 5 || i === 6))).map((i) => {
      const a = i * 30 - 75, [x1, y1] = polar(ra, a), [x2, y2] = polar(rb, a);
      return S('line', { x1: 1440 + x1, y1: 620 + y1, x2: 1440 + x2, y2: 620 + y2, stroke: C.orange, 'stroke-width': L.scene ? 14 / Math.max(s, 0.7) : 14, 'stroke-linecap': 'round' }, g);
    });
    gsap.set(g, { scale: 0, svgOrigin: '1440 620', visibility: 'hidden' });
    tl.set(g, { visibility: 'visible' }, t);
    tl.fromTo(g, { scale: 0.3 }, { scale: 1, duration: 0.55, ease: 'expo.out', svgOrigin: '1440 620', smoothOrigin: false }, t); // radiates out with the iris
    tl.fromTo(strokes, { drawSVG: '0% 100%' }, { drawSVG: '100% 100%', duration: 0.2, ease: 'power2.in' }, t + 0.4);
    tl.set(g, { visibility: 'hidden' }, t + 0.62);
  }
  const STAMP = (t, el, d = 0.28, from = 1.6) => tl.fromTo(el, { scale: from }, { scale: 1, duration: d, ease: 'back.out(2.2)' }, t);
  /** Flat card flip: scaleX 1 -> 0, swap(tMid), 0 -> 1. */
  function FLIP(el, t, swap) {
    tl.to(el, { scaleX: 0, duration: 0.15, ease: 'power2.in' }, t);
    if (swap) swap(t + 0.15);
    tl.to(el, { scaleX: 1, duration: 0.15, ease: 'power2.out' }, t + 0.15);
  }
  function FLIP2(a, b, t) {
    tl.to(a, { scaleX: 0, duration: 0.15, ease: 'power2.in' }, t);
    tl.set(a, { visibility: 'hidden' }, t + 0.15);
    tl.set(b, { visibility: 'visible', scaleY: 1, scaleX: 0 }, t + 0.15);
    tl.to(b, { scaleX: 1, duration: 0.15, ease: 'power2.out' }, t + 0.15);
  }
  const pulse = (el, times, k = 1.06) => times.forEach((t) => {
    tl.to(el, { scale: k, duration: 0.14, ease: 'power2.out' }, t);
    tl.to(el, { scale: 1, duration: 0.3, ease: 'power2.inOut' }, t + 0.14);
  });
  const bob = (el, t, amp = 6, d = 0.6) => { tl.to(el, { y: `-=${amp}`, duration: d / 2, ease: 'sine.inOut' }, t); tl.to(el, { y: `+=${amp}`, duration: d / 2, ease: 'sine.inOut' }, t + d / 2); };

  // ---------------------------------------------------------------- shapes
  const burstPts = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2, rr = i % 2 ? r : R;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');
  const zig = (w = 200) => `M0 0 q${w / 12} -30 ${w / 6} 0 t${w / 6} 0 t${w / 6} 0 t${w / 6} 0 t${w / 6} 0 t${w / 6} 0`;
  const arcPath = (cx, cy, r, a0, a1) => { // degrees, clockwise in screen space
    const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const polar = (r, a) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)];
  const arrowHead = (x, y, angDeg, size, color) => {
    const r = (angDeg * Math.PI) / 180, sz = size;
    const pts = [[sz, 0], [-sz * 0.6, -sz * 0.75], [-sz * 0.6, sz * 0.75]].map(([px2, py]) => `${(x + px2 * Math.cos(r) - py * Math.sin(r)).toFixed(1)},${(y + px2 * Math.sin(r) + py * Math.cos(r)).toFixed(1)}`);
    return `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>`;
  };
  const check = (sw, color, k = 1) => `<path d="M${-28 * k} ${2 * k} L${-8 * k} ${22 * k} L${30 * k} ${-20 * k}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ticketPath = (w, h, ny, n = 20, r = 22) => `M${-w / 2 + r} ${-h / 2} H${w / 2 - r} A${r} ${r} 0 0 1 ${w / 2} ${-h / 2 + r} V${ny - n} A${n} ${n} 0 0 0 ${w / 2} ${ny + n} V${h / 2 - r} A${r} ${r} 0 0 1 ${w / 2 - r} ${h / 2} H${-w / 2 + r} A${r} ${r} 0 0 1 ${-w / 2} ${h / 2 - r} V${ny + n} A${n} ${n} 0 0 0 ${-w / 2} ${ny - n} V${-h / 2 + r} A${r} ${r} 0 0 1 ${-w / 2 + r} ${-h / 2} Z`;
  /** White sheet centred on 0,0 with a folded top-right corner. */
  const PAGE = (w, h, { fill = C.white, corner = 60, line = C.ink, sw = 8, fold = C.p3 } = {}) => {
    const x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2, r = 22;
    return `<path d="M${x0 + r} ${y0} H${x1 - corner} L${x1} ${y0 + corner} V${y1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} H${x0 + r} A${r} ${r} 0 0 1 ${x0} ${y1 - r} V${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} Z" fill="${fill}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M${x1 - corner} ${y0} V${y0 + corner - 10} A10 10 0 0 0 ${x1 - corner + 10} ${y0 + corner} H${x1} Z" fill="${fold}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  };
  /** Padlock centred on its body (body 200x168 at k=1); the shackle is <g class="sh"> (raise y by -26*k to open). */
  const PADLOCK = (k = 1, { body = C.violet, line = C.ink, shackle = C.ink, sw = 8, shSw = 28, hole = C.white } = {}) => `
    <g class="sh"><path d="M${-58 * k} ${-84 * k} V${-128 * k} A${58 * k} ${58 * k} 0 0 1 ${58 * k} ${-128 * k} V${-84 * k}" fill="none" stroke="${shackle}" stroke-width="${shSw * k}" stroke-linecap="round"/></g>
    <rect x="${-100 * k}" y="${-84 * k}" width="${200 * k}" height="${168 * k}" rx="${30 * k}" fill="${body}" stroke="${line}" stroke-width="${sw}"/>
    <circle cy="${-8 * k}" r="${18 * k}" fill="${hole}"/><rect x="${-9 * k}" y="${-2 * k}" width="${18 * k}" height="${40 * k}" rx="${9 * k}" fill="${hole}"/>`;
  const LOCKBADGE = (r = 30, { fill = C.white, ring = C.ink, color = C.ink, sw = 5 } = {}) =>
    `<circle r="${r}" fill="${fill}" stroke="${ring}" stroke-width="${sw}"/>${icon('lock', -r * 0.55, -r * 0.6, r * 1.1, color, 2.6)}`;

  // ================================================================ PERSISTENT LAYER
  // Violet ring, top-left (two 120° arcs, one full turn over the piece); white on the violet flood
  const ringG = S('g', {}, $('ringL'));
  ringG.innerHTML = `<path d="${arcPath(0, 0, L.ring.r, 0, 120)}" fill="none" stroke="${C.violet}" stroke-width="${L.ring.sw}" stroke-linecap="round"/>
    <path d="${arcPath(0, 0, L.ring.r, 180, 300)}" fill="none" stroke="${C.violet}" stroke-width="${L.ring.sw}" stroke-linecap="round"/>`;
  gsap.set(ringG, { svgOrigin: '0 0' });
  tl.fromTo(ringG, { rotation: 0 }, { rotation: 360, duration: DUR, ease: 'none' }, 0);
  const ringPaths = [...ringG.querySelectorAll('path')];
  // The violet flood grows from the disc (44.40, expo.inOut 0.5, segment g) and shrinks back onto
  // the P1 disc (47.85, expo.inOut 0.5, segment h). Corner motifs and ticks switch colour on the
  // frame the flood edge passes them, so they never sit violet-on-violet or white-on-white.
  const [FCX, FCY] = toStage(1440, 620);
  const FR0 = 340 * s, FR1 = Math.hypot(Math.max(FCX, L.W - FCX), Math.max(FCY, L.H - FCY)) + 24;
  const expoIO = gsap.parseEase('expo.inOut');
  const einv = (v) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (expoIO(m) < v) a = m; else b = m; } return (a + b) / 2; };
  const snap = (t) => Math.ceil(t * 30 - 1e-6) / 30 - 0.001; // fires on the first rendered frame at or after the crossing
  const floodUpAt = (dist) => snap(44.4 + 0.5 * einv(Math.min(1, Math.max(0, (dist - FR0) / (FR1 - FR0)))));
  const floodDownAt = (dist) => snap(47.85 + 0.5 * einv(Math.min(1, Math.max(0, (FR1 - dist) / (FR1 - FR0)))));
  // the ring is white exactly where the violet flood covers it: a white copy clipped to the flood circle
  floodViolet.id = 'floodVioletC';
  const ringClip = S('clipPath', { id: 'ringFloodClip', clipPathUnits: 'userSpaceOnUse' }, S('defs', {}, $('ringL')));
  S('use', { href: '#floodVioletC' }, ringClip);
  const ringWHost = S('g', { 'clip-path': 'url(#ringFloodClip)' }, $('ringL'));
  const ringW = S('g', {}, ringWHost);
  ringW.innerHTML = ringG.innerHTML.replaceAll(C.violet, C.white);
  gsap.set(ringW, { svgOrigin: '0 0' });
  tl.fromTo(ringW, { rotation: 0 }, { rotation: 360, duration: DUR, ease: 'none' }, 0);

  // Orange circle, top-right, heartbeat on headline landings
  const orangeC = S('circle', { cx: L.orange.cx, cy: L.orange.cy, r: L.orange.r, fill: C.orange }, $('orangeL'));
  gsap.set(orangeC, { svgOrigin: `${L.orange.cx} ${L.orange.cy}` });
  const BEATS_T = [0.68, 2.40, 3.10, 6.55, 9.95, 13.35, 16.75, 20.15, 23.55, 26.95, 30.20, 31.30, 32.05, 35.45, 38.85, 42.25, 45.55, 48.30, 49.05, 52.45, 55.10, 55.75, 57.65, 59.35];
  BEATS_T.forEach((t) => {
    tl.to(orangeC, { scale: 1.035, duration: 0.2, ease: 'power2.out' }, t);
    tl.to(orangeC, { scale: 1, duration: 0.35, ease: 'power2.inOut' }, t + 0.2);
  });

  // Dot grid, bottom-right, wave on the same landings
  const dotsEl = $('dots'), dotCols = [];
  dotsEl.style.left = `${L.dots.left}px`; dotsEl.style.top = `${L.dots.top}px`;
  for (let c = 0; c < 5; c++) {
    dotCols.push([]);
    for (let r = 0; r < 3; r++) dotCols[c].push(div('', dotsEl, `position:absolute;left:${c * 34}px;top:${r * 34}px;width:12px;height:12px;border-radius:50%;background:${C.dot}`));
  }
  BEATS_T.filter((t) => t < 57).forEach((t) => {
    dotCols.forEach((col, c) => {
      tl.to(col, { scale: 1.6, duration: 0.2, ease: 'sine.inOut' }, t + c * 0.03);
      tl.to(col, { scale: 1, duration: 0.2, ease: 'sine.inOut' }, t + c * 0.03 + 0.2);
    });
  });

  // Progress ticks: 7 visitor beats | 4 owner beats | 2 Pro beats
  const ticksEl = $('ticks');
  ticksEl.style.left = `${L.ticks.left}px`; ticksEl.style.top = `${L.ticks.top}px`;
  const TK = L.ticks;
  ticksEl.style.height = `${TK.dot}px`; ticksEl.style.gap = `${TK.gap}px`;
  const ticks = Array.from({ length: 13 }, (_, i) => {
    const e = document.createElement('i');
    const ml = i === 7 ? TK.split / 2 : i === 11 ? TK.split : 0;
    e.style.cssText = `width:${TK.dot}px;height:${TK.dot}px;border-radius:${TK.dot / 2}px;${ml ? `margin-left:${ml}px;` : ''}`;
    ticksEl.appendChild(e); return e;
  });
  const tickOn = (i, t) => {
    tl.to(ticks[i], { width: TK.on, backgroundColor: C.violet, duration: 0.4, ease: 'power3.inOut' }, t);
    if (i > 0) tl.to(ticks[i - 1], { width: TK.dot, duration: 0.4, ease: 'power3.inOut' }, t);
  };
  const tickDone = (i, t) => tl.to(ticks[i], { width: TK.dot, backgroundColor: C.violet, duration: 0.4, ease: 'power3.inOut' }, t);
  tickDone(6, 29.2);
  // violet flood (about 44.6–48.2): done + active ticks white, pending ticks light violet; each tick
  // switches on the frame the flood edge passes it
  const stR = stage.getBoundingClientRect();
  ticks.forEach((tk, i) => {
    const r = tk.getBoundingClientRect();
    const cx = r.left - stR.left + (i === 10 ? TK.on / 2 : TK.dot / 2 + (i > 10 ? TK.on - TK.dot : 0));
    const d = Math.hypot(cx - FCX, r.top - stR.top + TK.dot / 2 - FCY);
    tl.set(tk, { backgroundColor: i < 11 ? C.white : C.pend }, floodUpAt(d));
    tl.set(tk, { backgroundColor: i < 11 ? C.violet : C.line }, floodDownAt(d));
  });
  tickDone(12, 54.7);
  ticks.forEach((tk, i) => {
    tl.to(tk, { scale: 1.5, duration: 0.15, ease: 'power2.out' }, 55.1 + i * 0.03);
    tl.to(tk, { scale: 1, duration: 0.25, ease: 'back.out(2)' }, 55.25 + i * 0.03);
  });

  // Tier chip: FREE 5.85–29.20 and 31.35–46.60, PRO after (white on the violet flood, violet after 48.05)
  const tierCss = `left:${L.tx}px;top:${L.tierTop}px;`;
  const tierFree = div('tier', textL, `${tierCss}background:${C.white};border:4px solid ${C.ink};color:${C.ink}`); tierFree.textContent = 'FREE';
  const tierPro = div('tier', textL, `${tierCss}background:${C.white};color:${C.violet}`); tierPro.textContent = 'PRO';
  gsap.set([tierFree, tierPro], { scale: 0, transformOrigin: '0% 50%' });
  const wFree = tierFree.offsetWidth, wPro = tierPro.offsetWidth;
  pop(tierFree, 5.85); unpop(tierFree, 29.2); pop(tierFree, 31.35);
  tl.set([tierFree, tierPro], { transformOrigin: '50% 50%' }, 46.59);
  tl.to(tierFree, { scaleX: 0, duration: 0.15, ease: 'power2.in' }, 46.6);
  tl.set(tierFree, { visibility: 'hidden' }, 46.75);
  tl.set(tierPro, { scaleY: 1, scaleX: 0 }, 46.75);
  tl.to(tierPro, { scaleX: 1, duration: 0.15, ease: 'power2.out' }, 46.75);
  const tProSw = floodDownAt(Math.hypot(L.tx + wPro / 2 - FCX, L.tierTop + 38 - FCY));
  tl.to(tierPro, { scaleX: 0, duration: 0.12, ease: 'power2.in' }, tProSw - 0.12);
  tl.set(tierPro, { backgroundColor: C.violet, color: C.white }, tProSw);
  tl.to(tierPro, { scaleX: 1, duration: 0.13, ease: 'power2.out' }, tProSw);
  tl.set(tierPro, { transformOrigin: '0% 50%' }, 54.69);
  unpop(tierPro, 54.7);

  // Use-case chip (sentence case, tint/violet), 16 px right of the tier chip
  const useChips = {};
  const useChip = (label, ic) => {
    if (useChips[label]) return useChips[label];
    const e = div('chip', textL, `top:${L.tierTop}px;height:76px;padding:0 26px;font-size:40px;gap:12px;background:${C.tint};color:${C.vs}`);
    e.innerHTML = `${window.ICONS[ic]}<span>${label}</span>`;
    e.querySelectorAll('svg').forEach((v) => { v.style.width = v.style.height = '36px'; });
    gsap.set(e, { scale: 0, transformOrigin: '50% 50%' });
    useChips[label] = e; return e;
  };
  let curUse = null;
  const useX = (t) => L.tx + (t < 46.6 ? wFree : wPro) + 16;
  const USE_IN = (t, label, ic) => { const e = useChip(label, ic); tl.set(e, { left: useX(t), visibility: 'visible', scaleX: 1, transformOrigin: '0% 50%' }, t); pop(e, t); curUse = e; };
  const USE_FLIP = (t, label, ic) => { const e = useChip(label, ic); tl.set([curUse, e], { transformOrigin: '50% 50%' }, t - 0.001); tl.set(e, { left: useX(t) }, t); FLIP2(curUse, e, t); curUse = e; };
  const USE_PULSE = (t) => pulse(curUse, [t]);
  const USE_OUT = (t) => { tl.set(curUse, { transformOrigin: '0% 50%' }, t - 0.001); unpop(curUse, t, 0.25); curUse = null; };
  USE_IN(5.95, 'Recipe club', 'chef-hat'); USE_PULSE(9.25);
  USE_FLIP(12.65, 'Yoga studio', 'flower-2'); USE_PULSE(16.05);
  USE_FLIP(19.45, 'Online course', 'graduation-cap');
  USE_FLIP(22.85, 'Coffee club', 'coffee');
  USE_FLIP(26.25, 'Template library', 'layout-template');
  USE_OUT(29.2);
  USE_IN(31.42, 'Membership site', 'key-round');
  USE_FLIP(34.75, 'Wine club', 'wine');
  USE_FLIP(38.15, 'B2B wholesale', 'warehouse');
  USE_FLIP(41.55, 'Community forum', 'messages-square');
  USE_OUT(44.25);
  USE_IN(48.4, 'Online fitness', 'dumbbell');
  USE_FLIP(51.75, 'Software team', 'code');
  USE_OUT(54.7);

  // ================================================================ VISITOR (hero of Act 1)
  // Origin = feet centre. Head r40 (y -135…-55), shoulder dome 150x70 ending at y 0.
  const visO = S('g', { transform: 'translate(1440 620)' }, zVis);
  const visG = S('g', {}, visO); // segments animate x/y (scene offsets), scale, rotation
  const visF = S('g', {}, visG); // flat flip only
  visF.innerHTML = `<g class="vb"><path class="vbody" d="M-75 0 C-75 -46 -42 -70 0 -70 C42 -70 75 -46 75 0 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>
    <circle class="vhead" cy="-102" r="40" fill="${C.white}" stroke="${C.ink}" stroke-width="8"/></g>
    <g class="vcheck"><circle r="24" fill="${C.ink}"/><path d="M-11 1 L-3 9 L12 -8" fill="none" stroke="${C.white}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g class="vstar"><circle r="26" fill="${C.orange}" stroke="${C.ink}" stroke-width="5"/>${icon('star', -14, -14, 28, C.white, 2.6)}</g>`;
  const VIS = { g: visG, flip: visF, body: visF.querySelector('.vb'), head: visF.querySelector('.vhead'), torso: visF.querySelector('.vbody'), check: visF.querySelector('.vcheck'), star: visF.querySelector('.vstar') };
  gsap.set(visG, { svgOrigin: '0 0', scale: 0 });
  gsap.set([visF, VIS.body], { svgOrigin: '0 0' });
  gsap.set(VIS.check, { x: 50, y: -60, scale: 0, svgOrigin: '0 0' });
  gsap.set(VIS.star, { x: 40, y: -40, scale: 0, svgOrigin: '0 0' });
  const VIS_SIGNIN = (t) => tl.fromTo(VIS.check, { scale: 0 }, { scale: 1, duration: 0.25, ease: 'back.out(2.4)' }, t);
  function VIS_FLIP(t) {
    tl.to(visF, { scaleX: 0, duration: 0.15, ease: 'power2.in' }, t);
    tl.set([VIS.head, VIS.torso], { attr: { fill: C.violet } }, t + 0.15);
    tl.set(VIS.check, { scale: 0 }, t + 0.15);
    tl.set(VIS.star, { scale: 1 }, t + 0.15);
    tl.to(visF, { scaleX: 1, duration: 0.15, ease: 'power2.out' }, t + 0.15);
  }
  const VIS_LINE = (t, color) => tl.set([VIS.head, VIS.torso], { attr: { stroke: color } }, t);

  // ================================================================ SEGMENTS
  const K = {
    tl, gsap, C, L, PHONE, REEL, DUR, $, stage, floodL, discL, objL, chipL, fxL, textL, baton, zBack, zMid, zVis, zTop,
    div, S, G, GO, icon, iconInner, rectOf, P, toStage, DISC_R, s,
    text, head, sub, IN, headIn, lineIn, unmark, exitText, subIn, subOut,
    px, brect, markRect, BATON, batonColor, batonSwap,
    TONES, status, STATUS, STATUS_OUT, BEAT_OUT,
    chip, chipO, pop, unpop,
    disc, IRIS, DISC_SET, DISC_OUT, curDisc: () => curDisc,
    floodInk, floodViolet, FLOOD_UP, FLOOD_DOWN, coverR,
    SPARK, RING_SPARK, STAMP, FLIP, FLIP2, pulse, bob,
    burstPts, zig, arcPath, polar, arrowHead, check, ticketPath, PAGE, PADLOCK, LOCKBADGE,
    rimClip, clipDisc, clipOff,
    VIS, VIS_FLIP, VIS_LINE, VIS_SIGNIN,
    ticks, tickOn, tickDone, tierFree, tierPro,
    shared: {},
  };
  const ORDER = ['a-hook-id', 'b-recipe', 'c-yoga', 'd-course-coffee', 'e-files-break', 'f-url-wine', 'g-trade-roles', 'h-divider-login', 'i-features-end'];
  for (const id of ORDER) {
    const fn = window.SEG && window.SEG[id];
    if (!fn) { console.warn(`[seg ${id}] missing`); continue; }
    try { fn(K); } catch (e) { console.error(`[seg ${id}] ${e && e.stack ? e.stack : e}`); }
  }

  // ---------------------------------------------------------------- expose
  tl.set({}, {}, DUR);
  tl.seek(0, false);
  window.__duration = DUR;
  window.__seek = (t) => { tl.seek(Math.max(0, Math.min(DUR - 1e-6, t)), false); };
  window.__tl = tl;
})();
