/* Segment f-url-wine: see STORYBOARD.md. Built by pitch.js with the kit K.
 * B8 (31.30–34.70) FREE, Membership site: one URL rule covers /members/, exclusions keep two pages open.
 * B9 (34.70–38.10) FREE, Wine club: everyone sees the reserve wines, only members can buy them.
 * Hand-over: baton on "members" (B9) until segment g moves it at 37.65; tint disc stays as the current
 * disc; objL is clipped to the disc from 38.10 for B10's push-in (segment g calls clipOff at 38.70);
 * every object of this segment is hidden from 38.10. */
window.SEG = window.SEG || {};
window.SEG['f-url-wine'] = (K) => {
  const { tl, gsap, C, L, PHONE, REEL, GO, chipL, zBack, zMid, zTop } = K;
  const ICON = window.ICONS;

  // ================================================================ B8 — URL rule, 31.30–34.70 (second drop)
  const h8 = K.head(['One rule locks', '[/members/].']);
  const s8 = K.sub('Signup and preview pages stay open');
  const st8 = K.status('Covered');
  const d8 = K.disc(C.o100);
  K.BATON(30.9, K.markRect(h8), 0.45);

  // per-cut layout (scene offsets). The square cut scales chips x1.45, so its tree is tighter; its
  // "Exclusions" chip sits at dy +264 (not +250) so it keeps ~8 px clear of the "/preview/" chip above.
  const LAY8 = PHONE
    ? { ruleY: -290, rows: [-172, -66, 40, 146], leaf: { size: 36, h: 66, pad: 24 }, exX: 200, exY: 264, br: 34 }
    : { ruleY: -270, rows: [-150, -40, 70, 180], leaf: { size: 44, h: 80, pad: 30 }, exX: 200, exY: 280, br: REEL ? 30 : 28 };
  const RULE_X = -60, TRUNK_X = -250, LEAF_X = -200;

  const rule = K.chipO(PHONE ? '/members/' : 'Starts with /members/', RULE_X, LAY8.ruleY, { bg: C.ink, fg: C.white });
  const ruleW = rule.offsetWidth, ruleH = rule.offsetHeight;
  const LEAVES = ['/videos/', '/guides/', '/signup/', '/preview/'];
  const leafA = LEAVES.map((lb, i) => K.chipO(lb, LEAF_X, LAY8.rows[i], { ring: C.ink, ...LAY8.leaf }));
  // the excluded rows flip to an open chip (tint, violet text, lock-open)
  const leafB = LEAVES.map((lb, i) => (i < 2 ? null : K.chipO('', LEAF_X, LAY8.rows[i], {
    bg: C.tint, fg: C.vs, ring: C.tint, html: `${ICON['lock-open']}<span>${lb}</span>`, ...LAY8.leaf,
  })));
  [...leafA, ...leafB].forEach((c) => { if (c) gsap.set(c, { xPercent: 0, transformOrigin: '50% 50%' }); });
  // lock badges sit in one column clear of the widest leaf chip
  const leafRight = Math.max(...leafA.map((c) => LEAF_X + c.offsetWidth));
  const BADGE_X = Math.max(120, Math.ceil(leafRight + 22 + LAY8.br));
  const badges = LAY8.rows.map((y) => {
    const b = GO(BADGE_X, y, K.LOCKBADGE(LAY8.br, { fill: C.violet, ring: C.ink, color: C.white }), zTop);
    gsap.set(b, { scale: 0 });
    return b;
  });
  const excl = K.chipO('Exclusions', LAY8.exX, LAY8.exY, { bg: C.orange, fg: C.white });

  // trunk (comes out from under the rule chip) and 40 px branches
  const trunkTop = LAY8.ruleY + ruleH / 2 - 8, trunkBot = LAY8.rows[3];
  const tree = GO(0, 0, '', zBack);
  const trunk = K.S('rect', { x: TRUNK_X - 5, y: trunkTop, width: 10, height: trunkBot - trunkTop + 5, rx: 5, fill: C.ink }, tree);
  const branches = LAY8.rows.map((y) => K.S('rect', { x: TRUNK_X - 5, y: y - 5, width: LEAF_X - 10 - TRUNK_X + 5, height: 10, rx: 5, fill: C.ink }, tree));
  gsap.set(trunk, { scaleY: 0, transformOrigin: '50% 0%' });
  gsap.set(branches, { scaleX: 0, transformOrigin: '0% 50%' });

  K.IRIS(d8, 31.3);
  K.RING_SPARK(31.3);
  K.tickOn(7, 31.3);
  K.headIn(h8, 31.35);
  K.pop(rule, 31.4, 0.3);
  tl.fromTo(trunk, { scaleY: 0 }, { scaleY: 1, duration: 0.28, ease: 'power2.out' }, 31.55);
  branches.forEach((b, i) => {
    const f = (LAY8.rows[i] - trunkTop) / (trunkBot - trunkTop);
    tl.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 0.1, ease: 'power2.out' }, 31.55 + 0.25 * f);
  });
  leafA.forEach((c, i) => tl.fromTo(c, { x: -60, scale: 0.6 }, { x: 0, scale: 1, duration: 0.2, ease: 'back.out(1.6)' }, 31.65 + i * 0.07));
  K.subIn(s8, 31.8);
  badges.forEach((b, i) => tl.fromTo(b, { scale: 0 }, { scale: 1, duration: 0.22, ease: 'back.out(2)' }, 32.05 + i * 0.05));
  // square: a shorter run, so the chip never starts on top of the dot grid
  tl.fromTo(excl, { x: PHONE ? 250 : 400, scale: 0.5 }, { x: 0, scale: 1, duration: 0.3, ease: 'expo.out' }, 32.3);
  // /signup/ and /preview/: badges pop off and fall out through the disc rim, chips flip open
  K.clipDisc(32.45);
  [2, 3].forEach((r, j) => {
    const t = 32.5 + j * 0.05;
    tl.to(badges[r], { y: -40, rotation: 25, duration: 0.1, ease: 'power2.out' }, t);
    tl.to(badges[r], { y: 500, rotation: 70, duration: 0.3, ease: 'power2.in' }, t + 0.1);
    tl.set(badges[r], { visibility: 'hidden' }, t + 0.4);
    K.FLIP2(leafA[r], leafB[r], t + 0.05);
  });
  K.clipOff(32.95);
  K.SPARK(32.75, ...K.P(RULE_X + ruleW / 2 - 70, LAY8.ruleY - ruleH / 2 + 6));
  K.STATUS(st8, 32.75);
  K.bob(rule, 33.4, 6, 0.8);

  K.BEAT_OUT(34.25, h8, s8, st8);
  const chips8 = [rule, ...leafA, leafB[2], leafB[3], excl];
  tl.to(chips8, { scale: 0, duration: 0.3, ease: 'back.in(1.7)', stagger: 0.02 }, 34.25);
  tl.to([badges[0], badges[1]], { scale: 0, duration: 0.25, ease: 'back.in(1.7)', stagger: 0.03 }, 34.25);
  tl.to(branches, { scaleX: 0, duration: 0.15, ease: 'power2.in' }, 34.25);
  tl.to(trunk, { scaleY: 0, duration: 0.3, ease: 'power2.in' }, 34.3);
  tl.set([...chips8, ...badges, tree], { visibility: 'hidden' }, 34.75);

  // ================================================================ B9 — reserve wines, 34.70–38.10
  const h9 = K.head(['Reserve wines,', '[members] only.']);
  const s9 = K.sub('Everyone sees it. Members buy it.');
  const st9 = K.status('Reserved');
  const d9 = K.disc(C.tint);
  K.BATON(34.25, K.markRect(h9), 0.5);

  // crate group shifts left (square §9 asks dx -40; measured chips need a little more room for the
  // tilted stamp, which must clear the crate's top-right corner in every cut)
  const CX = PHONE ? -80 : REEL ? -40 : -50;
  const STAMP_AT = PHONE ? [300, 20] : [250, 30];
  const W3_AT = [220, -60], W3_TOP = [130, -250];
  // the cart rolls in from off-frame: the square frame reaches dx +931, so it starts further out there
  const CART_IN = PHONE ? 820 : 500;

  /* Local clips (absolute scene coords). K.clipDisc clips the whole layer and trims what rests past the
   * rim, so each group gets the disc plus the area it rests in: nothing at rest is ever trimmed, and
   * switching a clip off changes nothing on screen. */
  const defs = K.S('defs');
  const clipDef = (id, rect, r = 340) => {
    const cp = K.S('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs);
    K.S('circle', { cx: 1440, cy: 620, r }, cp);
    K.S('rect', rect, cp);
    return `url(#${id})`;
  };
  const NO_RECT = { x: 0, y: 0, width: 0, height: 0 };
  const CLIP_FALL = clipDef('fuwFall', { x: -4000, y: 470, width: 12000, height: 8000 }); // bottles: above their resting caps only in the disc
  // W1 rests past the upper-left rim, where the arc meets y 470 and would notch it: the disc alone until it lands
  const CLIP_W1 = clipDef('fuwW1', NO_RECT);
  // push-out: left of the centre only inside a circle that opens at OUT_R (wide enough for the crate's
  // lower-left corner, which rests past the left rim) and closes onto the rim as the push starts
  const OUT_R = Math.ceil(Math.hypot(CX - 286, 171) + 20);
  // crate: rises inside the disc alone (no flat cut across its left overhang); once it is up, the circle
  // opens to OUT_R so the overhang grows out along an arc
  const CLIP_RISE = clipDef('fuwRise', NO_RECT);
  const riseDisc = defs.querySelector('#fuwRise circle');
  // square: the cart rolls in across the dot grid's box; hide it there only (nothing at rest reaches it)
  const CLIP_CART = PHONE ? (() => {
    const cp = K.S('clipPath', { id: 'fuwCart', clipPathUnits: 'userSpaceOnUse' }, defs);
    const gx = 1440 + (L.dots.left - 8 - L.scene.x) / K.s, gy = 620 + (L.dots.top - 8 - L.scene.y) / K.s;
    K.S('rect', { x: -4000, y: -4000, width: gx + 4000, height: 12000 }, cp);
    K.S('rect', { x: -4000, y: -4000, width: 12000, height: gy + 4000 }, cp);
    return 'url(#fuwCart)';
  })() : null;
  const CLIP_OUT = clipDef('fuwOut', { x: 1440, y: -4000, width: 8000, height: 12000 }, OUT_R);
  const outDisc = defs.querySelector('#fuwOut circle');
  const chipOut = (r) => `path('M1440 ${620 - r} A${r} ${r} 0 0 0 1440 ${620 + r} V6000 H6000 V-6000 H1440 Z')`; // the same shape for chipL
  const wrapG = (inner) => {
    const host = inner.parentNode, w = K.S('g', { 'clip-path': 'none' }, null);
    host.parentNode.insertBefore(w, host); w.appendChild(host);
    return w;
  };
  const clipWin = (el, url, t0, t1) => {
    tl.set(el, { attr: { 'clip-path': url } }, t0);
    tl.set(el, { attr: { 'clip-path': 'none' } }, t1);
  };

  // bottle x0.8 (96x264), centred on 0,0; the inner .sq group squashes from the bottom
  const bottle = (fill, cap, bar) => `<g class="sq">
    <path d="M-17 -124 H17 V-86 C17 -62 48 -58 48 -26 V118 A14 14 0 0 1 34 132 H-34 A14 14 0 0 1 -48 118 V-26 C-48 -58 -17 -62 -17 -86 Z" fill="${fill}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="-22" y="-132" width="44" height="32" rx="8" fill="${cap}" stroke="${C.ink}" stroke-width="8"/>
    <rect x="-34" y="-12" width="68" height="50" rx="8" fill="${C.white}" stroke="${C.ink}" stroke-width="6"/>
    <rect x="-20" y="7" width="40" height="12" rx="6" fill="${bar}"/></g>`;
  const btlBox = K.S('g', { 'clip-path': 'none' }, zMid); // no transform: clipped directly
  const bottles = [
    K.G(1440 + CX - 220, 610, bottle(C.violet, C.ink, C.violet), btlBox),
    K.G(1440 + CX - 110, 610, bottle(C.ink, C.violet, C.ink), btlBox),
    K.G(1440 + CX, 610, bottle(C.orange, C.ink, C.orange), btlBox),
  ];
  const sq = bottles.map((b) => b.querySelector('.sq'));
  gsap.set(sq, { svgOrigin: '0 132' });
  gsap.set(bottles, { visibility: 'hidden' });
  const W3 = bottles[2];
  const w1Wrap = wrapG(bottles[0]); // inside btlBox: its clip intersects CLIP_FALL

  const crate = GO(CX - 110, 110, `<rect x="-190" y="-75" width="380" height="150" rx="14" fill="${C.o100}" stroke="${C.ink}" stroke-width="8"/>
    <path d="M-182 -25 H182 M-182 25 H182" fill="none" stroke="${C.ink}" stroke-width="6"/>`, zTop);
  gsap.set(crate, { visibility: 'hidden' });
  const crateWrap = wrapG(crate);

  const wheel = (x) => `<g transform="translate(${x} 108)"><g class="wh"><circle r="20" fill="${C.ink}"/><circle cy="-9" r="5" fill="${C.white}"/></g></g>`;
  const cart = GO(230, 150, `<path d="M100 -60 L126 -102 H162" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M80 60 L94 86 H-76" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-100 -60 H100 L80 60 H-80 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M-93 -20 H93 M-87 20 H87 M-34 -60 L-28 60 M34 -60 L28 60" fill="none" stroke="${C.ink}" stroke-width="6"/>
    ${wheel(-54)}${wheel(66)}`, zMid);
  const wheels = [...cart.querySelectorAll('.wh')];
  gsap.set(wheels, { svgOrigin: '0 0' });
  gsap.set(cart, { visibility: 'hidden' });
  const cartWrap = wrapG(cart);

  const reserve = K.chipO('Reserve', CX - 110, PHONE ? 118 : 140, { bg: C.orange, fg: C.white });
  // wide: label at 40 so the tilted stamp clears the crate and still ends inside the safe box (dx +430)
  const WIDE = !PHONE && !REEL;
  const stamp = K.chipO('', STAMP_AT[0], STAMP_AT[1], { bg: C.ink, fg: C.white, html: `${ICON.lock}<span>Members Only</span>`, ...(WIDE ? { size: 40 } : {}) });
  // tilted -6°: its left cap must sit 18 px clear of the crate's right edge (crate right = CX + 80 + 4 outline)
  const stW = stamp.offsetWidth, stH = stamp.offsetHeight, stHalf = (stW / 2 - stH / 2) * Math.cos(Math.PI / 30);
  let stampX = Math.max(STAMP_AT[0], Math.ceil(CX + 84 + 14 + stH / 2 + stHalf));
  if (WIDE) stampX = Math.min(stampX, Math.floor(430 - 1.05 * (stHalf + stH / 2))); // right cap inside the safe box, also at its 1.05 pulse
  gsap.set(stamp, { left: 1440 + stampX, rotation: -6 });

  K.IRIS(d9, 34.7);
  K.tickOn(8, 34.7);
  K.headIn(h9, 34.75);
  // the crate rises through the disc's lower rim, the bottles drop through its upper rim (every cut)
  clipWin(crateWrap, CLIP_RISE, 34.74, 35.21);
  tl.fromTo(riseDisc, { attr: { r: 340 } }, { attr: { r: OUT_R }, duration: 0.12, ease: 'power2.out' }, 34.93);
  clipWin(btlBox, CLIP_FALL, 34.74, 35.31);
  clipWin(w1Wrap, CLIP_W1, 34.74, 35.1);
  tl.set(crate, { visibility: 'visible' }, 34.75);
  tl.fromTo(crate, { y: 420 }, { y: 0, duration: 0.45, ease: 'back.out(1.4)' }, 34.75);
  bottles.forEach((b, i) => {
    const t = 34.8 + i * 0.1;
    tl.set(b, { visibility: 'visible' }, t);
    tl.fromTo(b, { y: -420 }, { y: 0, duration: 0.3, ease: 'power2.in' }, t);
    tl.fromTo(sq[i], { scaleY: 0.84, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: 0.22, ease: 'back.out(3)' }, t + 0.3);
  });
  tl.set(cart, { visibility: 'visible' }, 35.1);
  tl.fromTo(cart, { x: CART_IN }, { x: 0, duration: 0.35, ease: 'expo.out' }, 35.1);
  if (CLIP_CART) clipWin(cartWrap, CLIP_CART, 35.1, 35.22);
  // reel: the object layer is cut at the wide frame's right edge (stage x 972); open it to the reel's own
  // edge while the cart rolls in from off-frame, so the cart is never sliced by that line
  if (REEL) {
    tl.set(K.objL, { clipPath: 'polygon(-4000px 230px, 6000px 230px, 6000px 1200px, -4000px 1200px)' }, 35.1);
    K.clipOff(35.45);
  }
  tl.fromTo(wheels, { rotation: 0 }, { rotation: -360, duration: 0.35, ease: 'expo.out' }, 35.1);
  K.subIn(s9, 35.2);
  K.pop(reserve, 35.3);
  // W3 hops to the cart, the cart is stamped "Members Only", the bottle bounces back to its slot
  const w3x = W3_AT[0] - CX, w3y = W3_AT[1] + 10, topX = W3_TOP[0] - CX, topY = W3_TOP[1] + 10;
  tl.to(W3, { motionPath: { path: [{ x: 0, y: 0 }, { x: topX, y: topY }, { x: w3x, y: w3y }], curviness: 1.2 }, rotation: 15, duration: 0.4, ease: 'power2.inOut' }, 35.45);
  // hit from 1.25 (not 1.6): the wide and reel stamps stay inside the frame on their first frame
  K.STAMP(35.85, stamp, 0.25, 1.25);
  tl.fromTo(cart, { x: 0 }, { x: 16, duration: 0.4, ease: 'wig5' }, 35.85);
  tl.to(W3, { motionPath: { path: [{ x: w3x, y: w3y }, { x: topX, y: topY }, { x: 0, y: 0 }], curviness: 1.2 }, rotation: 0, duration: 0.35, ease: 'power2.inOut' }, 35.9);
  tl.fromTo(sq[2], { scaleY: 0.86, scaleX: 1.06 }, { scaleY: 1, scaleX: 1, duration: 0.2, ease: 'back.out(3)' }, 36.25);
  K.STATUS(st9, 35.95);
  // square: the wider stamp reaches past (+360, -20), so the spark sits above its right half;
  // wide: the spark keeps its place over the stamp's right cap (+360 with the stamp at +250)
  K.SPARK(36.0, ...(PHONE ? K.P(stampX + 140, -95) : REEL ? K.P(360, -20) : K.P(Math.round(stampX + stHalf - 50), -20)));
  K.pulse(stamp, [36.9], 1.05);

  // push left out through the disc's left rim: the window (37.60) is a circle plus the half-plane right of
  // the centre, so nothing at rest is trimmed; the circle closes onto the rim with the push's own ease and
  // reaches it after ~16 px, before any object resting inside the disc gets there. Chips get the same shape.
  [crateWrap, btlBox, cartWrap].forEach((w) => clipWin(w, CLIP_OUT, 37.6, 38.1));
  tl.set(chipL, { clipPath: chipOut(OUT_R) }, 37.6);
  tl.fromTo(outDisc, { attr: { r: OUT_R } }, { attr: { r: 340 }, duration: 0.125, ease: 'power3.in' }, 37.65);
  tl.fromTo(chipL, { clipPath: chipOut(OUT_R) }, { clipPath: chipOut(340), duration: 0.125, ease: 'power3.in' }, 37.65);
  K.BEAT_OUT(37.65, h9, s9, st9);
  const objs9 = [crate, ...bottles, cart, reserve, stamp];
  tl.to(objs9, { x: '-=760', duration: 0.45, ease: 'power3.in' }, 37.65);
  tl.set(objs9, { visibility: 'hidden' }, 38.1);
  tl.set(chipL, { clipPath: 'none' }, 38.1);
  K.clipDisc(38.1); // B10's shelf pushes in through the disc (segment g calls clipOff at 38.70)
};
