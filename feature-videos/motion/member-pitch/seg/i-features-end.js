/* Segment i-features-end: see STORYBOARD.md §3 "P2" and "E". Built by pitch.js with the kit K.
 *   P2 (51.25–55.10) PRO, Software team, gate by plan feature, on the tint disc: ticket A (white, "2" Team
 *      Seats) and ticket B (orange, "3") feed violet value dots into a white counter that hard-swaps
 *      0 → 5; the toolbox's orange padlock falls, the lid opens and three tools pop out; "5+" tag.
 *      Owns BATON → "plans include" at 51.25 and BATON → end-card "members only" at 54.55 (0.60).
 *      Layout deviation: the counter sits between the tickets at dy -160, over their inner ends (board:
 *      tickets (±165, -175), counter (0, 0)), so the lid's -28° swing and the tools have a clear opening
 *      above the toolbox; a lid hinged at (-156, +125) and opened -28° would cut through a counter at (0, 0).
 *      Square cut only (scene ×0.58): "Team Seats" 36, counter r 76 with a 104 digit, "5+" 44 on a wider tag.
 *   E  (55.10–60.20, holds, no loop) end card on the white canvas, built in stage coords (textL / fxL):
 *      "ArraySubs" wordmark, "Make it [members only]." on the baton, Ø150 starburst behind the baton's
 *      right end, open padlock (×0.5) that drops onto the baton's shoulder and snaps shut at 55.80,
 *      squiggle bottom-left, three static pills (two rows wide, three rows square / reel).
 * Hand-over at 60.20: baton violet on the end-card "members only"; tint disc scaled to 0 (54.70–55.10);
 *   no flood; every P2 object hidden from 55.05; the end card holds. */
window.SEG = window.SEG || {};
window.SEG['i-features-end'] = (K) => {
  const { tl, gsap, C, L, PHONE, REEL, G, GO, S, P } = K;

  /* Disc clip for ONE object group, in every cut (K.clipDisc clips the whole object layer, which would
   * also trim the tickets' outer corners; K.rimClip is a no-op on the wide cut). Reuses the kit's
   * #discClipBox and the wrapper K.rimClip would create, so the circle stays in absolute scene coords. */
  const clipWrap = (inner) => {
    const host = inner.parentNode;
    if (host.__clipWrap) return host.__clipWrap;
    const w = S('g', {}, null);
    host.parentNode.insertBefore(w, host); w.appendChild(host); host.__clipWrap = w;
    return w;
  };
  const groupClip = (inner, t0, t1) => {
    const w = clipWrap(inner);
    tl.set(w, { attr: { 'clip-path': 'url(#discClipBox)' } }, t0);
    tl.set(w, { attr: { 'clip-path': 'none' } }, t1);
  };
  /** Three orange strokes in fxL (stage coords); K.SPARK lives in the scaled, clipped scene layer. */
  const sparkFx = (t, x, y, k = 1) => {
    const g = G(x, y, '', K.fxL);
    const lines = [-20, -55, -90].map((a) => {
      const r = (a * Math.PI) / 180;
      return S('line', { x1: Math.cos(r) * 34 * k, y1: Math.sin(r) * 34 * k, x2: Math.cos(r) * 78 * k, y2: Math.sin(r) * 78 * k, stroke: C.orange, 'stroke-width': 10 * k, 'stroke-linecap': 'round' }, g);
    });
    gsap.set(g, { scale: 0 });
    tl.fromTo(g, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'expo.out' }, t);
    tl.fromTo(lines, { drawSVG: '0% 100%' }, { drawSVG: '100% 100%', duration: 0.2, ease: 'power2.in' }, t + 0.45);
    tl.set(g, { visibility: 'hidden' }, t + 0.66);
  };

  // ============================================================== P2: PRO, Software team 51.25–55.10
  const h = K.head(['Unlock by what', '[plans include].']);
  const sb = K.sub('Team Seats add up across plans');
  const st = K.status('Qualified');
  const dT = K.disc(C.tint);

  // --- objects (scene offsets from the disc centre)
  const TX = 170, TY = -160, CY = -160; // tickets either side of the counter; the counter overlaps their inner ends
  const TW = 230, TH = 130;
  // the square cut (scene ×0.58) gets bigger labels and a smaller counter, so "Team Seats" clears the ring
  const seat = PHONE ? 36 : REEL ? 28 : 26; // "Team Seats" grows a little where the scene is scaled down
  const CR = PHONE ? 76 : 85, ck = CR / 85; // counter ring radius (r 76 still covers the tickets' inner notches)
  const ticket = (fill, ink, n, dir) => {
    const ox = (PHONE ? 10 : 14) * dir; // content sits away from the counter that covers the inner end
    return `<path d="${K.ticketPath(TW, TH, 0, 20, 22)}" fill="${fill}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>
      <text x="${ox}" y="10" text-anchor="middle" font-family="FD" font-weight="700" font-size="72" letter-spacing="-2" fill="${ink}">${n}</text>
      <text x="${ox}" y="48" text-anchor="middle" font-family="FS" font-weight="700" font-size="${seat}"${PHONE ? ' letter-spacing="-1"' : ''} fill="${ink}">Team Seats</text>`;
  };
  const tA = GO(-TX, TY, ticket(C.white, C.violet, 2, -1), K.zMid);
  const tB = GO(TX, TY, ticket(C.orange, C.white, 3, 1), K.zMid);
  gsap.set(tA, { rotation: -6, visibility: 'hidden' });
  gsap.set(tB, { rotation: 6, visibility: 'hidden' });

  // counter: white Ø170 ring, ink 8, one ink digit at a time (hard swaps, no count-up)
  const counter = GO(0, CY, `<circle r="${CR}" fill="${C.white}" stroke="${C.ink}" stroke-width="8"/>`, K.zMid);
  const digits = [0, 1, 2, 3, 4, 5].map((n) => {
    const d = S('text', { x: 0, y: 43 * ck, 'text-anchor': 'middle', 'font-family': 'FD', 'font-weight': 700, 'font-size': PHONE ? 104 : 120, 'letter-spacing': -4, fill: C.ink }, counter);
    d.textContent = String(n);
    if (n) gsap.set(d, { visibility: 'hidden' });
    return d;
  });
  gsap.set(counter, { scale: 0 });

  // toolbox (body centre at dy +205): lid behind the tools, tools behind the body front
  const BOX_Y = 205;
  const boxG = GO(0, BOX_Y, '', K.zMid);
  // lid 320x44 (#6A38CF) hinged at its back-left corner on the body's top-left; ink 14 px handle on top
  const lid = G(-156, -80, `<path d="M106 -46 V-68 Q106 -72 110 -72 H202 Q206 -72 206 -68 V-46" fill="none" stroke="${C.ink}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="-4" y="-44" width="320" height="44" rx="12" fill="${C.vs}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>`, boxG);
  // three flat tools, each grows from its base on the body's top edge (the lower part hides behind the body)
  const tool = (x, rot, html) => { const g = G(x, -80, html, boxG); gsap.set(g, { rotation: rot, scale: 0 }); return g; };
  const tools = [
    tool(-84, -14, `<rect x="-18" y="-124" width="36" height="180" rx="18" fill="${C.orange}" stroke="${C.ink}" stroke-width="8"/><circle cy="-96" r="9" fill="${C.white}"/>`),
    tool(-6, -2, `<rect x="-15" y="-152" width="30" height="210" rx="15" fill="${C.white}" stroke="${C.ink}" stroke-width="8"/><rect x="-15" y="-60" width="30" height="34" fill="${C.ink}"/>`),
    tool(70, 13, `<rect x="-21" y="-112" width="42" height="170" rx="10" fill="${C.tint}" stroke="${C.ink}" stroke-width="8"/>
      ${[-92, -72, -52, -32].map((y, i) => `<line x1="-21" y1="${y}" x2="${i % 2 ? -4 : 4}" y2="${y}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`).join('')}`),
  ];
  S('rect', { x: -150, y: -80, width: 300, height: 160, rx: 18, fill: C.violet, stroke: C.ink, 'stroke-width': 8 }, boxG);
  // "5+" tag on the body's right edge (board (+150, +180)), on a 4 px ink string from the top-right corner
  // (square: 44 px type on a wider body, so the beat's key number reads at ×0.58)
  const TGR = PHONE ? 54 : 40; // right end of the tag body's straight top edge
  const tag = G(150, -25, `<path d="M-20 -55 L-32 -10" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
    <path d="M-30 -24 H${TGR} Q${TGR + 8} -24 ${TGR + 8} -16 V16 Q${TGR + 8} 24 ${TGR} 24 H-30 L-50 0 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="-32" cy="0" r="6" fill="${C.white}"/>
    <text x="${PHONE ? 16 : 10}" y="${PHONE ? 16 : 11}" text-anchor="middle" font-family="FS" font-weight="700" font-size="${PHONE ? 44 : 30}" fill="${C.white}">5+</text>`, boxG);
  gsap.set(tag, { rotation: 8 });

  // orange padlock (80x67) on the latch: body on the seam, ink shackle over the lid front
  const PK = 0.4;
  const lockG = GO(0, 168, K.PADLOCK(PK, { body: C.orange, line: C.ink, shackle: C.ink, sw: 6 }), K.zMid);
  const lockSh = lockG.querySelector('.sh');
  gsap.set([boxG, lockG], { visibility: 'hidden' });

  // value dots (Ø36 violet): two from ticket A, three from ticket B; each is swallowed by the counter
  // A dot leaves its ticket's top edge (above the digit) and is swallowed by the counter's ring on the
  // same side, so neither digit is ever covered.
  const onTicket = (dir, lx, ly) => { // ticket-local point -> scene offset (ticket rotated 6° * dir)
    const a = (6 * dir * Math.PI) / 180;
    return [dir * TX + lx * Math.cos(a) - ly * Math.sin(a), TY + lx * Math.sin(a) + ly * Math.cos(a)];
  };
  const dotFly = (dir, t) => {
    const [sx, sy] = onTicket(dir, 14 * dir, -64);
    const [ex, ey] = [46 * ck * dir - sx, CY - 68 * ck - sy]; // the ring's upper arc, on the ticket's side
    const g = GO(sx, sy, `<circle r="18" fill="${C.violet}" stroke="${C.ink}" stroke-width="5"/>`, K.zTop);
    gsap.set(g, { visibility: 'hidden', scale: 0 });
    tl.set(g, { visibility: 'visible' }, t);
    tl.fromTo(g, { scale: 0 }, { scale: 1, duration: 0.1, ease: 'back.out(2)' }, t);
    tl.fromTo(g, { x: 0, y: 0 }, { motionPath: { path: [{ x: 0, y: 0 }, { x: ex * 0.5, y: Math.min(0, ey) - 86 }, { x: ex, y: ey }], curviness: 1.2 }, duration: 0.3, ease: 'power2.inOut' }, t);
    tl.to(g, { scale: 0.25, duration: 0.1, ease: 'power2.in' }, t + 0.2);
    tl.set(g, { visibility: 'hidden' }, t + 0.3);
  };

  // --- timeline
  K.BATON(51.25, K.markRect(h), 0.5);
  // ink → light is the one iris whose outgoing rim shows: once the tint iris is ~82% grown (51.85) the P1 ink
  // disc (still under it until K.IRIS hides it at 52.30) hard-sets to tint, so its rim never thins into an ink
  // outline around the new disc.
  const IRIS_HIT = 51.85;
  const pDisc = K.curDisc();
  if (pDisc && pDisc.getAttribute('fill') === C.ink) tl.set(pDisc, { attr: { fill: C.tint } }, IRIS_HIT);
  K.IRIS(dT, 51.7);
  K.tickOn(12, 51.7);
  K.headIn(h, 51.75);

  // tickets slide in from x ∓420 through the disc rim. Their clip is a circle of their own that tracks the
  // tint iris (so no ticket shows on the old ink disc's rim while the iris grows) until the ink rim turns tint
  // at IRIS_HIT, then jumps to the disc rim (r 341), then opens past the outer corners, which rest just
  // outside r 340 at the ±6° tilt, so they grow out instead of popping in.
  const tClipC = S('circle', { cx: 1440, cy: 620, r: 0 }, S('clipPath', { id: 'segITicketClip', clipPathUnits: 'userSpaceOnUse' }, S('defs')));
  const xo = (p) => 1 - Math.pow(2, -10 * p); // GSAP expo.out, = K.IRIS(dT, 51.7) over 0.60
  const pHit = (IRIS_HIT - 51.7) / 0.6, kHit = xo(pHit);
  tl.fromTo(tClipC, { attr: { r: 0 } }, { attr: { r: 341 * kHit }, duration: IRIS_HIT - 51.7, ease: (p) => xo(p * pHit) / kHit }, 51.7);
  tl.set(tClipC, { attr: { r: 341 } }, IRIS_HIT);
  tl.fromTo(tClipC, { attr: { r: 341 } }, { attr: { r: 362 }, duration: 0.1, ease: 'none' }, 52.3);
  [[tA, -1, 51.75], [tB, 1, 51.83]].forEach(([tk, dir, t]) => {
    tl.set(tk, { visibility: 'visible' }, t);
    tl.fromTo(tk, { x: 420 * dir }, { x: 0, duration: 0.45, ease: 'expo.out' }, t);
    const w = clipWrap(tk);
    tl.set(w, { attr: { 'clip-path': 'url(#segITicketClip)' } }, t);
    tl.set(w, { attr: { 'clip-path': 'none' } }, 52.4);
  });
  // counter pops showing "0"
  tl.fromTo(counter, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(1.8)' }, 51.95);
  // toolbox + padlock rise (clip window 52.14–52.56)
  tl.set([boxG, lockG], { visibility: 'visible' }, 52.14);
  tl.fromTo([boxG, lockG], { y: 420 }, { y: 0, duration: 0.4, ease: 'back.out(1.4)' }, 52.15);
  groupClip(boxG, 52.14, 52.56);
  groupClip(lockG, 52.14, 52.56);
  K.subIn(sb, 52.2);

  // seats add up: 2 dots from A, 3 from B; hard digit swaps as each lands
  [[-1, 52.2], [-1, 52.28], [1, 52.5], [1, 52.58], [1, 52.66]].forEach(([dir, t]) => dotFly(dir, t));
  [52.5, 52.58, 52.8, 52.88, 52.96].forEach((t, i) => {
    tl.set(digits[i], { visibility: 'hidden' }, t);
    tl.set(digits[i + 1], { visibility: 'visible' }, t);
  });
  // punch on 5; the "5+" tag pulses
  tl.set(counter, { scale: 1.2 }, 52.96);
  tl.to(counter, { scale: 1, duration: 0.2, ease: 'power2.out' }, 52.96);
  K.pulse(tag, [52.96], 1.14);

  // qualified: shackle pops, padlock falls through the rim (clip 53.05–53.40), lid opens -28°, tools pop out
  tl.to(lockSh, { y: -18, duration: 0.08, ease: 'back.out(2)' }, 53.0);
  tl.to(lockG, { y: 520, rotation: 16, duration: 0.35, ease: 'power2.in' }, 53.05);
  groupClip(lockG, 53.05, 53.4);
  tl.set(lockG, { visibility: 'hidden' }, 53.4);
  tl.to(lid, { rotation: -28, duration: 0.3, ease: 'back.out(1.6)' }, 53.0);
  tools.forEach((g, i) => tl.fromTo(g, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(1.8)' }, 53.05 + i * 0.05));
  K.SPARK(53.1, ...P(160, 10));
  K.STATUS(st, 53.1);

  // hold: one bob of the counter
  K.bob(counter, 53.85, 6, 0.6);

  // exit: text out, objects scale to 0, disc scales out (the baton leaves for the end card at 54.55, below)
  K.BEAT_OUT(54.65, h, sb, st);
  // the toolbox (lowest, furthest from the shrinking disc's centre) goes first
  tl.to([boxG, tA, tB, counter], { scale: 0, duration: 0.26, ease: 'back.in(1.7)', stagger: 0.025 }, 54.65);
  tl.set([tA, tB, counter, boxG], { visibility: 'hidden' }, 55.05);
  K.DISC_OUT(54.7, 0.4);

  // ============================================================== E: end card 54.55–60.20 (stage coords)
  const E = REEL
    ? { word: 60, wordBase: 720, size: 86, base: 870, pill: 40, pillH: 76, pad: 30, rows: [[0], [1], [2]], rowY: [990, 1082, 1174] }
    : PHONE
      ? { word: 56, wordBase: 330, size: 80, base: 470, pill: 40, pillH: 76, pad: 30, rows: [[0], [1], [2]], rowY: [580, 672, 764] }
      : { word: 72, wordBase: 410, size: 112, base: 590, pill: 46, pillH: 88, pad: 36, rows: [[0, 1], [2]], rowY: [712, 824] }; // 24 px row gap = pill gap

  // wordmark: plain ink type, characters rise one by one
  const word = K.text({ lines: ['ArraySubs'], size: E.word, base: E.wordBase, align: 'center', maxW: 0 });
  const chars = [];
  word.words.forEach((w) => {
    const txt = w.textContent; w.textContent = '';
    [...txt].forEach((ch) => { const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = ch; w.appendChild(sp); chars.push(sp); });
  });
  gsap.set(word.words, { yPercent: 0 });
  gsap.set(chars, { yPercent: 140 });

  // tagline: "members only" rises white into the waiting baton; "Make it" and "." are ink
  const tagl = K.text({ lines: ['Make it [members only].'], size: E.size, base: E.base, align: 'center', maxW: L.dv.max });
  const endB = K.markRect(tagl);
  const ek = tagl.size / 112;

  // Ø150 starburst behind the baton's right end (scaled with the tagline)
  const bR = 75 * ek;
  const burst = G(endB.left + endB.width - 40 * ek, endB.top - 22 * ek, `<polygon points="${K.burstPts(12, bR, bR * 0.72)}" fill="${C.orange}"/>`, K.fxL);
  gsap.set(burst, { scale: 0 });

  // open padlock (×0.5, as on the poster) on the baton's shoulder, tilted 10°
  const pk = tagl.size / 168;
  const padX = endB.left + endB.width - 70 * pk, padY = endB.top - 34 * pk;
  const eLock = G(padX, padY, K.PADLOCK(pk), K.fxL);
  const eSh = eLock.querySelector('.sh');
  gsap.set(eSh, { y: -26 * pk });
  gsap.set(eLock, { scale: 0.5, rotation: 10, visibility: 'hidden' });

  // ink squiggle, bottom left
  const sq = { x: L.squig.x + L.squigEnd.dx, y: L.squig.y + L.squigEnd.dy, w: L.squig.w };
  const sqG = G(sq.x, sq.y, `<path d="${K.zig(sq.w)}" fill="none" stroke="${C.ink}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`, K.fxL);
  const sqP = sqG.querySelector('path');
  gsap.set(sqP, { drawSVG: '0%' });
  gsap.set(sqG, { visibility: 'hidden' });

  // three static pills (type on shapes, not buttons; none violet-filled)
  const pills = [
    ['No second membership plugin', C.tint, C.vs, null],
    ['5 ways to gate content', C.o100, C.otext, null],
    ['9 of 10 rule tabs free', C.white, C.vs, C.violet],
  ].map(([label, bg, fg, ring]) => K.chip(label, 0, 0, { parent: K.textL, bg, fg, ring, ringW: 4, size: E.pill, h: E.pillH, pad: E.pad }));
  const widths = pills.map((p) => p.offsetWidth);
  E.rows.forEach((row, r) => {
    const total = row.reduce((a, i) => a + widths[i], 0) + 24 * (row.length - 1);
    let xx = L.cx - total / 2;
    row.forEach((i) => { pills[i].style.left = `${xx + widths[i] / 2}px`; pills[i].style.top = `${E.rowY[r]}px`; xx += widths[i] + 24; });
  });
  gsap.set(pills, { visibility: 'hidden' });

  // --- timeline
  // BATON → end-card "members only" (power3.inOut 0.60 from 54.55). The vertical part waits until the P2 sub
  // has nearly left, so on the square and reel cuts the marker never sweeps across the exiting sub.
  tl.to(K.baton, { left: endB.left, width: endB.width, duration: 0.6, ease: 'power3.inOut' }, 54.55);
  tl.to(K.baton, { top: endB.top, height: endB.height, duration: 0.3, ease: 'power3.inOut' }, 54.85);
  K.IN(chars, 55.12, 0.5, 0.02);
  K.IN(tagl.words, 55.18, 0.45, 0.04);
  tl.set(sqG, { visibility: 'visible' }, 55.2);
  tl.fromTo(sqP, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.45, ease: 'power2.out' }, 55.2);
  tl.fromTo(burst, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(1.8)' }, 55.25);
  // padlock drops onto the shoulder with the shackle open, then snaps shut
  tl.set(eLock, { visibility: 'visible' }, 55.4);
  tl.fromTo(eLock, { y: -150 * pk }, { y: 0, duration: 0.35, ease: 'back.out(1.6)' }, 55.4);
  tl.to(eSh, { y: 0, duration: 0.15, ease: 'back.out(3)' }, 55.8);
  tl.to(eLock, { rotation: 0, duration: 0.15, ease: 'back.out(2)' }, 55.8);
  sparkFx(55.8, padX + 60 * pk, padY - 64 * pk, 0.8 * pk);
  // pills pop, then hold
  pills.forEach((p, i) => {
    const t = 55.85 + i * 0.1;
    tl.set(p, { visibility: 'visible' }, t);
    tl.fromTo(p, { scale: 0.6, y: 20 }, { scale: 1, y: 0, duration: 0.4, ease: 'back.out(1.6)' }, t);
  });
  [57.65, 59.35].forEach((t) => {
    tl.to(pills[0], { scale: 1.05, duration: 0.2, ease: 'sine.inOut' }, t);
    tl.to(pills[0], { scale: 1, duration: 0.2, ease: 'sine.inOut' }, t + 0.2);
  });
  tl.to(burst, { rotation: 20, duration: 60.2 - 56.45, ease: 'none' }, 56.45);
};
