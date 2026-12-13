/* Segment d-course-coffee: see STORYBOARD.md. Built by pitch.js with the kit K.
 *   B5 (FREE, Online course) drip lessons week by week   19.40–22.80 (baton in 18.95)
 *   B6 (FREE, Coffee club)   member price + free shipping 22.80–26.20 (baton in 22.35)
 * Hand-over: the member (violet) arrives at (-220, +150) x0.62 and leaves at (-340, -40) x0.9.
 * The baton to B7 "Bonus files" (25.75) belongs to segment e.
 *
 * Clipping: K.clipDisc clips the whole object layer, the visitor included. In B6 the member stands
 * outside the disc, so B6 clips only its own groups (truck, bag) with local clip paths instead. */
window.SEG = window.SEG || {};
window.SEG['d-course-coffee'] = (K) => {
  const { tl, gsap, C, PHONE, REEL, S, G, GO, VIS } = K;
  const CX = 1440, CY = 620;
  const ink8 = `stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"`;

  // ------------------------------------------------------------ local clips (truck + bag only)
  const defs = S('defs');
  const clipDef = (id, rect) => {
    const cp = S('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs);
    S('circle', { cx: CX, cy: CY, r: 340 }, cp);
    if (rect) S('rect', rect, cp);
    return `url(#${id})`;
  };
  const CLIP_DISC = clipDef('dccDisc');
  // the truck parks with its tail over the disc rim, so it enters unclipped from off-frame (a clip
  // edge there would sit on white canvas); on the way out it may show right of the disc centre
  const CLIP_OUT = clipDef('dccTruckOut', { x: CX, y: -4000, width: 8000, height: 12000 });
  // square: the truck's lane crosses the bottom-right dot grid (stage x 906+), so it drives in from just
  // left of the grid (stage x 898 = scene x 2057) instead of across it
  const CLIP_IN_SQ = clipDef('dccTruckInSq', { x: -4000, y: -4000, width: 6057, height: 12000 });
  const wrapG = () => { const w = S('g', {}, K.zMid); w.setAttribute('clip-path', 'none'); return w; };
  const clipWin = (wrap, url, t0, t1) => {
    tl.set(wrap, { attr: { 'clip-path': url } }, t0);
    tl.set(wrap, { attr: { 'clip-path': 'none' } }, t1);
  };

  // ------------------------------------------------------------ text (built first: batons need rects)
  const h5 = K.head(['New lessons', '[week by week].']);
  const s5 = K.sub("Timed from each member's signup");
  const st5 = K.status('Dripped');
  const h6 = K.head(['Member prices,', '[free shipping].']);
  const s6 = K.sub('One rule, no coupon code');
  const st6 = K.status('Discounted');
  const d5 = K.disc(C.o100);
  const d6 = K.disc(C.p2);

  // ================================================================ B5: drip lessons 19.40–22.80
  const TY = 150; // track dy
  const track = S('path', { d: `M${CX - 220} ${CY + TY} H${CX + 220}`, fill: 'none', stroke: C.ink, 'stroke-width': 12, 'stroke-linecap': 'round' }, K.zBack);
  const fill = S('path', { d: `M${CX - 220} ${CY + TY} H${CX}`, fill: 'none', stroke: C.violet, 'stroke-width': 20, 'stroke-linecap': 'round' }, K.zBack);
  gsap.set([track, fill], { drawSVG: '0%', visibility: 'hidden' }); // round caps leave a dot at 0%

  const tri = (c) => `<path class="tri" d="M-15 -24 L25 0 L-15 24 Z" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`;
  // cards sit at dy -35 (not -10) so the member's head (x0.62, top at dy +60) clears them by ~14 px at the top of its 12 px hops
  const CDY = -35;
  const card = (dx, bg, tc) => GO(dx, CDY, `<rect class="cb" x="-85" y="-65" width="170" height="130" rx="20" fill="${bg}" ${ink8}/>${tri(tc)}`, K.zMid);
  const cards = [card(-220, C.white, C.violet), card(0, C.p3, C.line), card(220, C.p3, C.line)];
  const c2 = cards[1], c2rect = c2.querySelector('.cb'), c2tri = c2.querySelector('.tri');
  // badges sit at (+62, -58) on their cards (not +70): at the raised row, +70 puts card 3's badge
  // within 3 px of the disc rim; +62 keeps the old ~10 px gap
  const lb2 = GO(62, CDY - 58, K.LOCKBADGE(30), K.zTop);
  const lb3 = GO(220 + 62, CDY - 58, K.LOCKBADGE(30), K.zTop);
  gsap.set([...cards, lb2, lb3], { scale: 0 });

  const nOpt = { size: 40, h: 76, pad: 26 };
  const nSign = K.chipO('Signup', -220, 240, { ...nOpt, ring: C.ink });
  const nDay7 = K.chipO('Day 7', 0, 240, { ...nOpt, bg: C.tint, fg: C.vs });
  const nDay14 = K.chipO('Day 14', 220, 240, { ...nOpt, ring: C.ink });
  if (PHONE) [nSign, nDay14].forEach((c) => { c.style.display = 'none'; }); // §9 square override
  const nodes = PHONE ? [nDay7] : [nSign, nDay7, nDay14];

  K.BATON(18.95, K.markRect(h5), 0.5);
  K.IRIS(d5, 19.40); K.tickOn(4, 19.40);
  K.headIn(h5, 19.45);
  tl.set(track, { visibility: 'visible' }, 19.50);
  tl.to(track, { drawSVG: '100%', duration: 0.40, ease: 'power2.out' }, 19.50);
  tl.fromTo(cards, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(1.8)', stagger: 0.08 }, 19.55);
  tl.fromTo([lb2, lb3], { scale: 0 }, { scale: 1, duration: 0.30, ease: 'back.out(2)', stagger: 0.06 }, 19.75);
  nodes.forEach((c, i) => K.pop(c, 19.70 + i * 0.08));
  K.subIn(s5, 19.90);
  // the fill runs to card 2 and the member walks with it (two 12 px hops)
  tl.set(fill, { visibility: 'visible' }, 19.95);
  tl.to(fill, { drawSVG: '100%', duration: 0.45, ease: 'power2.inOut' }, 19.95);
  tl.to(VIS.g, { x: 0, duration: 0.45, ease: 'power2.inOut' }, 19.95);
  [19.95, 20.175].forEach((t) => {
    tl.to(VIS.g, { y: TY - 12, duration: 0.1125, ease: 'power2.out' }, t);
    tl.to(VIS.g, { y: TY, duration: 0.1125, ease: 'power2.in' }, t + 0.1125);
  });
  // lesson 2 opens: its lock badge pops off and falls through the disc
  tl.to(lb2, { y: -70, rotation: 25, duration: 0.10, ease: 'power2.out' }, 20.40);
  K.clipDisc(20.50);
  tl.to(lb2, { y: 500, duration: 0.30, ease: 'power2.in' }, 20.50);
  tl.set(lb2, { visibility: 'hidden' }, 20.80);
  K.clipOff(20.85);
  K.FLIP(c2, 20.40, (tm) => {
    tl.set(c2rect, { attr: { fill: C.white } }, tm);
    tl.set(c2tri, { attr: { fill: C.violet, stroke: C.violet } }, tm);
  });
  tl.set(nDay7, { backgroundColor: C.violet, color: C.white }, 20.45);
  tl.to(nDay7, { scale: 1.1, duration: 0.12, ease: 'power2.out' }, 20.45);
  tl.to(nDay7, { scale: 1, duration: 0.20, ease: 'back.out(2)' }, 20.57);
  K.SPARK(20.50, CX + 85, CY + CDY - 65);
  K.STATUS(st5, 20.70);
  K.bob(c2, 21.45, 6, 0.6);

  K.BEAT_OUT(22.35, h5, s5, st5);
  tl.to(cards, { scale: 0, duration: 0.30, ease: 'power3.in', stagger: 0.03 }, 22.35);
  tl.to(lb3, { scale: 0, duration: 0.25, ease: 'back.in(1.7)' }, 22.35);
  nodes.forEach((c, i) => K.unpop(c, 22.35 + i * 0.03, 0.30, 'power3.in'));
  tl.to([fill, track], { drawSVG: '100% 100%', duration: 0.30, ease: 'power2.in' }, 22.35);
  tl.set([fill, track], { visibility: 'hidden' }, 22.68);
  // the hop starts 0.10 after the cards so it passes card 1's spot only once that card has shrunk away
  tl.to(VIS.g, { motionPath: { path: [{ x: 0, y: TY }, { x: -175, y: 70 }, { x: -330, y: 200 }], curviness: 1.1 }, scale: 0.8, duration: 0.45, ease: 'power2.inOut' }, 22.45);
  K.BATON(22.35, K.markRect(h6), 0.5);

  // ================================================================ B6: member price + free shipping 22.80–26.20
  // coffee bag (-150, -20): violet 200x270, crimped white top strip with a zigzag edge, orange bean label
  const zz = Array.from({ length: 10 }, (_, i) => `L${-90 + i * 20} -138 L${-80 + i * 20} -126`).join(' ');
  const bagWrap = wrapG();
  const bag = G(CX - 150, CY - 20, `<path d="M-100 -101 H100 V111 A24 24 0 0 1 76 135 H-76 A24 24 0 0 1 -100 111 Z" fill="${C.violet}" ${ink8}/>
    <path d="M-100 -101 V-126 ${zz} V-101 Z" fill="${C.white}" ${ink8}/>
    <circle cy="22" r="50" fill="${C.orange}" stroke="${C.ink}" stroke-width="6"/>
    <g transform="translate(0 22) rotate(28)"><ellipse rx="20" ry="28" fill="${C.white}"/><path d="M0 -19 C -10 -7 10 7 0 19" fill="none" stroke="${C.orange}" stroke-width="5" stroke-linecap="round"/></g>`, bagWrap);
  // tag hangs from the bag's top-right corner on a 4 px string (pivot = the corner)
  const tag = G(100, -126, `<rect x="14" y="-72" width="220" height="100" rx="20" fill="${C.orange}" stroke="${C.ink}" stroke-width="6"/>
    <line x1="0" y1="0" x2="32" y2="-22" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="32" cy="-22" r="7" fill="${C.white}"/>
    <text x="134" y="-5" text-anchor="middle" font-family="FS" font-weight="700" font-size="48" fill="${C.white}">15% off</text>`, bag);
  gsap.set(bag, { y: 360, visibility: 'hidden' });
  gsap.set(tag, { scale: 0 });

  // delivery truck (+150, +200), facing left: white cargo box with a violet stripe, peach cab, tint window
  const wheel = (x) => `<g transform="translate(${x} 55)"><g class="wr"><circle r="30" fill="${C.ink}"/><circle r="12" fill="${C.white}"/><circle cy="-21" r="4.5" fill="${C.white}"/></g></g>`;
  const truckWrap = wrapG();
  const truck = G(CX + 150, CY + 200, `<rect x="-45" y="-75" width="200" height="130" rx="14" fill="${C.white}"/>
    <rect x="-45" y="-14" width="200" height="28" fill="${C.violet}"/>
    <rect x="-45" y="-75" width="200" height="130" rx="14" fill="none" stroke="${C.ink}" stroke-width="8"/>
    <path d="M-45 -45 H-127 A28 28 0 0 0 -155 -17 V45 A10 10 0 0 0 -145 55 H-45 Z" fill="${C.o100}" ${ink8}/>
    <rect x="-133" y="-31" width="58" height="36" rx="8" fill="${C.tint}" stroke="${C.ink}" stroke-width="6"/>
    ${wheel(-100)}${wheel(95)}`, truckWrap);
  const wheels = [...truck.querySelectorAll('.wr')];
  gsap.set(wheels, { svgOrigin: '0 0' });
  // starts fully off-frame: dx +760 is past the wide frame (and the reel's x 1920 object clip);
  // the square frame reaches further right, so it starts at +960 there
  gsap.set(truck, { x: PHONE ? 960 : 760, visibility: 'hidden' });

  // square: dx +220 keeps the chip (x1.45) clear of the status pill above-left of it
  const memC = K.chipO('Member Price', PHONE ? 220 : 60, -300, { bg: C.violet, fg: C.white });
  // square: dy +40 keeps the x1.45 chip clear of the truck roof (+121 with its stroke) through the idle bob
  const RY = PHONE ? 40 : 60;
  const flatC = K.chipO('Flat rate', 170, RY, { ring: C.ink });
  const freeC = K.chipO('Free for members', 170, RY, { bg: C.violet, fg: C.white });
  gsap.set(freeC, { visibility: 'hidden' });
  // rate chip: dx +170 (square §9: +60), pushed right just enough to clear the bag's right edge
  // (-46 with its stroke) once chipK has grown the chip
  const fw = freeC.offsetWidth, fh = freeC.offsetHeight;
  const RX = Math.round(Math.max(PHONE ? 60 : 170, -46 + 12 + fw / 2));
  [flatC, freeC].forEach((c) => { c.style.left = `${CX + RX}px`; });

  K.IRIS(d6, 22.80); K.tickOn(5, 22.80);
  K.headIn(h6, 22.85);
  tl.set(bag, { visibility: 'visible' }, 22.85);
  tl.to(bag, { y: 0, duration: 0.45, ease: 'back.out(1.4)' }, 22.85);
  // every cut: the bag rises out of the disc, not the canvas below it. It is inside the rim by 23.00,
  // and the clip ends there so it never cuts the tag that swings out at 23.05
  clipWin(bagWrap, CLIP_DISC, 22.85, 23.00);
  tl.to(tag, { scale: 1, duration: 0.15, ease: 'power2.out' }, 23.05);
  tl.fromTo(tag, { rotation: 0 }, { rotation: -40, duration: 0.60, ease: 'wig3' }, 23.05);
  // square: the chip (dx +220) sits right above the tag, whose third swing (-15° at 23.55) reaches under
  // it, so it pops once the swing has settled (the ±3° hold sway keeps clear of it)
  K.pop(memC, PHONE ? 23.65 : 23.20, 0.30);
  K.subIn(s6, 23.30);
  tl.set(truck, { visibility: 'visible' }, 23.45);
  tl.to(truck, { x: 0, duration: 0.50, ease: 'expo.out' }, 23.45);
  if (PHONE) clipWin(truckWrap, CLIP_IN_SQ, 23.45, 23.56);
  // reel: the object layer is cut at the wide frame's right edge (stage x 972); open it to the reel's own
  // edge while the truck drives in from off-frame, so the truck is never sliced by that line
  if (REEL) {
    tl.set(K.objL, { clipPath: 'polygon(-4000px 230px, 6000px 230px, 6000px 1200px, -4000px 1200px)' }, 23.45);
    K.clipOff(23.95);
  }
  tl.to(wheels, { rotation: -360, duration: 0.50, ease: 'expo.out' }, 23.45);
  K.pop(flatC, 23.70, 0.30);
  K.FLIP2(flatC, freeC, 24.00);
  // the member hops once as the rate flips
  tl.to(VIS.g, { y: 176, duration: 0.12, ease: 'power2.out' }, 24.00);
  tl.to(VIS.g, { y: 200, duration: 0.13, ease: 'power2.in' }, 24.12);
  tl.to(VIS.body, { scaleY: 0.88, scaleX: 1.08, duration: 0.06, ease: 'power2.out' }, 24.25);
  tl.to(VIS.body, { scaleY: 1, scaleX: 1, duration: 0.25, ease: 'back.out(3)' }, 24.31);
  K.SPARK(24.30, CX + RX + fw / 2 - 24, CY + RY - fh / 2 + 6); // inside the reel's x 1920 object clip
  K.STATUS(st6, 24.30);
  // hold: the truck idles, the tag sways
  K.bob(truck, 24.70, 3, 0.5); K.bob(truck, 25.20, 3, 0.5);
  tl.to(tag, { rotation: 3, duration: 0.30, ease: 'sine.inOut' }, 24.70);
  tl.to(tag, { rotation: -3, duration: 0.50, ease: 'sine.inOut' }, 25.00);
  tl.to(tag, { rotation: 0, duration: 0.25, ease: 'sine.inOut' }, 25.50);

  // exit: the truck drives off left, the member hops up out of its way (a cubic hop that keeps x within -330…-340: clear of the bag and of the exiting headline), the bag drops
  K.BEAT_OUT(25.75, h6, s6, st6);
  clipWin(truckWrap, CLIP_OUT, 25.70, 26.20);
  clipWin(bagWrap, CLIP_DISC, 25.70, 26.20);
  tl.to(truck, { x: -1000, duration: 0.40, ease: 'power3.in' }, 25.75);
  tl.to(wheels, { rotation: -720, duration: 0.40, ease: 'power3.in' }, 25.75);
  tl.to(bag, { y: 560, duration: 0.40, ease: 'power3.in' }, 25.75);
  tl.to(tag, { scale: 0, duration: 0.25, ease: 'back.in(1.7)' }, 25.75);
  K.unpop(memC, 25.75);
  K.unpop(freeC, 25.78);
  tl.set([bag, truck], { visibility: 'hidden' }, 26.20);
  tl.to(VIS.body, { scaleY: 0.9, scaleX: 1.06, duration: 0.08, ease: 'power2.out' }, 25.67);
  tl.to(VIS.body, { scaleY: 1, scaleX: 1, duration: 0.25, ease: 'back.out(3)' }, 25.75);
  tl.to(VIS.g, { motionPath: { path: [{ x: -330, y: 200 }, { x: -330, y: -60 }, { x: -340, y: -150 }, { x: -340, y: -40 }], type: 'cubic' }, scale: 0.9, duration: 0.40, ease: 'power2.inOut' }, 25.75);
};
