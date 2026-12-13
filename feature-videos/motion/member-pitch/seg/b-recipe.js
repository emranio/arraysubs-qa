/* Segment b-recipe: see STORYBOARD.md §3 B1 + B2. Built by pitch.js with the kit K.
 * B1 (FREE, Recipe club) 5.80–9.20: a recipe page with a free teaser; the members block is covered
 *   and padlocked while the guest visitor hops in and recoils.
 * B2 (FREE, Recipe club) 9.20–12.60: the page shrinks aside; a speech bubble from the padlock tells
 *   the guest "Sign in", then the signed-in visitor "See plans".
 * Owns the baton moves at 5.20 ("locked", orange at 5.45) and 8.75 ("Right message", violet at 8.90).
 * Hand-over at 12.60: visitor at (-300, +190), scale 1, guest look + check badge; peach disc current;
 *   every object of this segment hidden (page 12.55, bubble 12.46). */
window.SEG = window.SEG || {};
window.SEG['b-recipe'] = (K) => {
  const { tl, gsap, C, L, PHONE, REEL, G, GO, P, VIS } = K;

  /* Local disc clip for ONE object group, in every cut. K.clipDisc clips the whole object layer,
   * which would also cut the visitor (it stands on the disc rim, partly outside it) and the bubble
   * corners. Reuses the kit's #discClipBox and the wrapper K.rimClip creates (square + reel). */
  const clipWrap = (inner) => {
    const host = inner.parentNode;
    if (host.__clipWrap) return host.__clipWrap;
    const w = K.S('g', {}, null);
    host.parentNode.insertBefore(w, host); w.appendChild(host); host.__clipWrap = w;
    return w;
  };
  const groupClip = (inner, t0, t1) => {
    const w = clipWrap(inner);
    tl.set(w, { attr: { 'clip-path': 'url(#discClipBox)' } }, t0);
    tl.set(w, { attr: { 'clip-path': 'none' } }, t1);
  };
  const bar = (x, y, w, fill = C.p3, h = 14) => `<rect x="${x}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`;

  // ================================================================ B1: teaser + lock, 5.80–9.20
  const h1 = K.head(['Free teaser,', 'rest [locked].']);
  const s1 = K.sub('Block, Elementor or shortcode');
  const st1 = K.status('Locked');
  const d1 = K.disc(C.tint);

  // PAGE 320x420 at (+40, -20); contents in page-local coords (centre 0,0)
  const pageG = GO(40, -20, K.PAGE(320, 420), K.zMid);
  const photo = G(0, 0, `<rect x="-120" y="-175" width="240" height="90" rx="14" fill="${C.o100}"/>
    <path d="M-38 -124 A38 38 0 0 0 38 -124 Z" fill="${C.orange}"/>
    <circle cx="-12" cy="-132" r="8" fill="${C.violet}"/><circle cx="13" cy="-135" r="8" fill="${C.violet}"/>`, pageG);
  pageG.appendChild(pageG.children[1]); // the folded corner lies over the photo block's corner
  const teaser = [[-55, 240], [-25, 240], [5, 170]].map(([y, w]) => G(0, 0, bar(-120, y, w), pageG));
  const memG = G(0, 0, `<rect x="-130" y="40" width="260" height="150" rx="18" fill="${C.tint}"/>
    ${bar(-100, 82, 200, C.violet)}${bar(-100, 112, 200, C.violet)}${bar(-100, 142, 130, C.violet)}`, pageG);
  const cover = G(0, 0, `<rect x="-130" y="40" width="260" height="150" rx="18" fill="${C.violet}"/>`, pageG);
  // padlock: white body, ink 6, ink 16 px shackle, centred on the cover (body centre page-local (0, 132))
  const LK = 0.48;
  const lockG = G(0, 132, K.PADLOCK(LK, { body: C.white, line: C.ink, shackle: C.ink, sw: 6, shSw: 16 / LK, hole: C.ink }), pageG);
  const shackle = lockG.querySelector('.sh');

  gsap.set(pageG, { y: 320, visibility: 'hidden' });
  gsap.set(photo, { scaleX: 0, svgOrigin: '-120 0' });
  teaser.forEach((b) => gsap.set(b, { scaleX: 0, svgOrigin: '-120 0' }));
  gsap.set(memG, { scaleX: 0, svgOrigin: '-130 0' });
  gsap.set(cover, { scaleY: 0, svgOrigin: '0 40' });
  gsap.set(lockG, { scale: 0 });
  gsap.set(shackle, { y: -26 * LK });

  // baton: "WooCommerce" -> "locked" while the ID words exit; orange cut mid-travel
  K.BATON(5.2, K.markRect(h1), 0.5);
  K.batonSwap(5.45, C.orange);

  K.DISC_SET(d1, 5.8);
  K.tickOn(0, 5.8);
  K.headIn(h1, 5.85);
  // page rises out of the disc: clipped to the disc in every cut (the storyboard's rimClip is square +
  // reel only, but unclipped on wide the sheet would start over the white below the disc and the dot grid)
  tl.set(pageG, { visibility: 'visible' }, 5.85);
  tl.fromTo(pageG, { y: 320 }, { y: 0, duration: 0.5, ease: 'back.out(1.4)' }, 5.85);
  groupClip(pageG, 5.85, 6.36);
  tl.fromTo([photo, ...teaser, memG], { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: 'power3.out', stagger: 0.04 }, 6.1);

  // the guest visitor's first appearance: hop in from dx -560 with a 50 px arc, squash on landing.
  // Wide: dx -860 lies inside the text column, right under "locked."; the visitor grows from its feet
  // and clears the column fast (expo.out) so its head never meets the baton or the headline.
  // Square: dx -860 maps to stage x ~41 (inside the frame), so the hop starts at -1020 (fully off-frame).
  const WIDE = !PHONE && !REEL;
  tl.set(VIS.g, { x: PHONE ? -1020 : -860, y: 190, scale: 1 }, 6.14);
  if (WIDE) tl.fromTo(VIS.body, { scale: 0 }, { scale: 1, duration: 0.2, ease: 'back.out(1.6)' }, 6.14);
  tl.to(VIS.g, { x: -300, duration: 0.4, ease: WIDE ? 'expo.out' : 'power2.out' }, 6.15);
  tl.to(VIS.g, { y: 140, duration: 0.2, ease: 'power2.out' }, 6.15);
  tl.to(VIS.g, { y: 190, duration: 0.2, ease: 'power2.in' }, 6.35);
  tl.to(VIS.body, { scaleY: 0.84, scaleX: 1.08, duration: 0.07, ease: 'power2.out' }, 6.55);
  tl.to(VIS.body, { scaleY: 1, scaleX: 1, duration: 0.28, ease: 'back.out(3)' }, 6.62);

  K.subIn(s1, 6.3);
  // the cover slides down over the members block, the padlock pops on, its shackle snaps shut
  tl.to(cover, { scaleY: 1, duration: 0.3, ease: 'power3.inOut' }, 6.55);
  tl.fromTo(lockG, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(1.6)' }, 6.75);
  tl.to(shackle, { y: 0, duration: 0.15, ease: 'back.out(3)' }, 6.95);
  K.SPARK(6.98, ...P(130, 40));
  // the visitor leans in, then recoils as the lock snaps
  tl.to(VIS.g, { x: -282, rotation: 7, duration: 0.09, ease: 'power2.out' }, 6.85);
  tl.to(VIS.g, { x: -310, rotation: -5, duration: 0.08, ease: 'power2.inOut' }, 6.94);
  tl.to(VIS.g, { x: -300, rotation: 0, duration: 0.08, ease: 'power2.out' }, 7.02);
  K.STATUS(st1, 7.05);
  // hold: one bob
  tl.to(VIS.g, { y: 184, duration: 0.3, ease: 'sine.inOut' }, 7.95);
  tl.to(VIS.g, { y: 190, duration: 0.3, ease: 'sine.inOut' }, 8.25);
  // exit: text only; the page, cover and padlock carry into B2
  K.BEAT_OUT(8.75, h1, s1, st1);

  // ================================================================ B2: right message, right visitor, 9.20–12.60
  const h2 = K.head(['[Right message],', 'right visitor.']);
  const s2 = K.sub('Each gets the right next step');
  const st2 = K.status('Tailored');
  const d2 = K.disc(C.o100);
  K.BATON(8.75, K.markRect(h2), 0.5);
  // swap at 8.90 (still mid-travel): at 9.00 the orange cap would already sit under the ink "t" of "rest"
  K.batonSwap(8.9, C.violet);

  // page group after its move: centre (+170, +40) at x0.72 -> padlock body centre (+170, +135)
  const PS = 0.72, PX = 170, PY = 40;
  const lockS = [PX, PY + 132 * PS];
  const tip = [lockS[0] - 42, lockS[1] - 43]; // tail tip: on the cover, at the padlock's left shoulder

  // message chips (HTML, chipL): sized first so the bubble always fits them (chipK grows them on square/reel)
  const chipCss = { fg: C.white, size: 40, h: 76, pad: 26 };
  const signChip = K.chip('', 0, 0, { ...chipCss, bg: C.violet, html: `${window.ICONS['log-in']}<span>Sign in</span>` });
  const plansChip = K.chip('', 0, 0, { ...chipCss, bg: C.orange, html: `${window.ICONS.ticket}<span>See plans</span>` });
  const chipW = Math.max(signChip.offsetWidth, plansChip.offsetWidth);
  const chipH = 76 * L.chipK;
  const BW = Math.max(380, Math.ceil(chipW + 84));
  const BH = Math.max(180, Math.ceil(24 + 42 + 16 + chipH + 22));
  // bubble 380x180 centred (-140, -196); a bigger bubble keeps the same bottom-right corner (50, -106),
  // ~16 px clear of the shrunken page's top-left corner (~55, -111). Further left, the wide pop overshoot
  // meets the headline comma; higher, the square exit overshoot meets the status pill.
  const bx = 50 - BW / 2, by = -106 - BH / 2;
  const a = BW / 2, b = BH / 2, r = 40;
  const tx = tip[0] - bx, ty = tip[1] - by;
  const bR = a - r - 6, bL = bR - 64;
  const bubblePath = `M${-a + r} ${-b} H${a - r} A${r} ${r} 0 0 1 ${a} ${-b + r} V${b - r} A${r} ${r} 0 0 1 ${a - r} ${b} H${bR} L${tx} ${ty} L${bL} ${b} H${-a + r} A${r} ${r} 0 0 1 ${-a} ${b - r} V${-b + r} A${r} ${r} 0 0 1 ${-a + r} ${-b} Z`;
  const barY1 = -b + 24 + 7, barY2 = barY1 + 28;
  const chipCy = b - 22 - chipH / 2;
  // pop group: origin at the tail tip; flip group: origin at the bubble centre (same axis as the chips)
  const popG = GO(tip[0], tip[1], '', K.zTop);
  const flipG = G(bx - tip[0], by - tip[1], `<path d="${bubblePath}" fill="${C.white}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>`, popG);
  const barsV1 = [[barY1, 220], [barY2, 150]].map(([y, w]) => G(0, 0, bar(-w / 2, y, w), flipG));
  const barsV2 = [[barY1, 250], [barY2, 180]].map(([y, w]) => G(0, 0, bar(-w / 2, y, w), flipG));
  [...barsV1, ...barsV2].forEach((g, i) => gsap.set(g, { scaleX: 0, svgOrigin: `${-[220, 150, 250, 180][i] / 2} 0` }));
  gsap.set(popG, { scale: 0 });
  const [chipX, chipY] = P(bx, by + chipCy);
  [signChip, plansChip].forEach((c) => { c.style.left = `${chipX}px`; c.style.top = `${chipY}px`; });

  K.IRIS(d2, 9.2, ...P(40, 115));
  K.tickOn(1, 9.2);
  tl.to(pageG, { x: PX - 40, y: PY + 20, scale: PS, duration: 0.4, ease: 'power3.inOut' }, 9.2);
  K.headIn(h2, 9.25);
  tl.fromTo(popG, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(1.7)' }, 9.4);
  tl.fromTo(barsV1, { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: 'power3.out', stagger: 0.06 }, 9.6);
  K.pop(signChip, 9.7, 0.3);
  K.subIn(s2, 9.7);
  // the visitor signs in: check badge + squash
  K.VIS_SIGNIN(9.95);
  tl.to(VIS.body, { scaleY: 0.88, scaleX: 1.06, duration: 0.08, ease: 'power2.out' }, 9.95);
  tl.to(VIS.body, { scaleY: 1, scaleX: 1, duration: 0.25, ease: 'back.out(3)' }, 10.03);
  // the bubble flips to the signed-in message
  K.FLIP(flipG, 10.15, (tm) => { tl.set(barsV1, { scaleX: 0 }, tm); tl.set(barsV2, { scaleX: 1 }, tm); });
  // chip flip on the same axis (local: K.FLIP2 sets {scale: 1, scaleX: 0}, and the scale shorthand wins,
  // so the incoming chip would appear at full width mid-flip)
  tl.to(signChip, { scaleX: 0, duration: 0.15, ease: 'power2.in' }, 10.15);
  tl.set(signChip, { visibility: 'hidden' }, 10.3);
  tl.set(plansChip, { scaleY: 1, scaleX: 0 }, 10.3);
  tl.to(plansChip, { scaleX: 1, duration: 0.15, ease: 'power2.out' }, 10.3);
  K.SPARK(10.45, ...P(bx + a - 14, by - b + 14));
  K.STATUS(st2, 10.45);
  // hold: one bob of the bubble (the chip rides with it)
  [popG, plansChip].forEach((e) => {
    tl.to(e, { y: -6, duration: 0.3, ease: 'sine.inOut' }, 11.2);
    tl.to(e, { y: 0, duration: 0.3, ease: 'sine.inOut' }, 11.5);
  });

  // exit: bubble scales into its tail, the page group drops out through the disc
  K.BEAT_OUT(12.15, h2, s2, st2);
  tl.to(popG, { scale: 0, duration: 0.3, ease: 'back.in(1.7)' }, 12.15);
  tl.to(plansChip, { x: tip[0] - bx, y: tip[1] - (by + chipCy), scale: 0, duration: 0.3, ease: 'back.in(1.7)' }, 12.15);
  tl.set([popG, signChip, plansChip], { visibility: 'hidden' }, 12.46);
  groupClip(pageG, 12.15, 12.55);
  tl.to(pageG, { y: PY + 20 + 460, duration: 0.35, ease: 'power3.in' }, 12.15);
  tl.set(pageG, { visibility: 'hidden' }, 12.55);
};
