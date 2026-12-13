/* Segment g-trade-roles: B10 (trade catalog out of sight, 38.10–41.50) and B11 (plan starts, role
 * follows, 41.50–44.90), animated 37.65–44.90. Design source: STORYBOARD.md §3 B10 / B11.
 * Built by pitch.js with the kit K. Hand-over at 44.90: baton on "role" (violet; segment h moves it
 * at 44.25), violet floodL circle covers the frame, the B11 disc is hidden. */
window.SEG = window.SEG || {};
window.SEG['g-trade-roles'] = (K) => {
  const { tl, gsap, C, L, PHONE, REEL } = K;
  const n = (v) => Number(v).toFixed(1);
  const SQR = PHONE || REEL;

  /* Disc clip for ONE object group, in every cut (K.rimClip is a no-op on the wide cut). Reuses the
   * kit's #discClipBox and the wrapper K.rimClip would create, as b-recipe / i-features-end do. */
  const groupClip = (inner, t0, t1) => {
    const host = inner.parentNode;
    const w = host.__clipWrap || (() => { const g = K.S('g', {}, null); host.parentNode.insertBefore(g, host); g.appendChild(host); host.__clipWrap = g; return g; })();
    tl.set(w, { attr: { 'clip-path': 'url(#discClipBox)' } }, t0);
    tl.set(w, { attr: { 'clip-path': 'none' } }, t1);
  };

  // ============================================================ B10: FREE, B2B wholesale, 38.10–41.50
  // Shop Access "Return 404 (product not found)": the trade cartons turn to ghosts, 404 stamp.
  const h10 = K.head(['Trade catalog,', '[out of sight].']);
  const s10 = K.sub('Gone from listings and sitemaps');
  const st10 = K.status('Hidden');
  const d10 = K.disc(C.p2);
  K.BATON(37.65, K.markRect(h10), 0.5);
  K.batonSwap(38.06, C.orange); // after B9's ink 'only.' has risen out, still while the baton travels

  // The shelf scene is drawn ×1.3 about the shelf line (cartons 182×156; strokes divided by Q so the
  // outlines stay 8 px; the brackets keep their 54×42 look). Square: the scene sits higher and the stamp
  // rises so the (×1.45) buyers chip clears both the bracket tips and the tick row.
  const Q = 1.3, sw = (v) => (v / Q).toFixed(2);
  const shelfY = PHONE ? 80 : 104, stampY = PHONE ? -205 : -150, buyersY = PHONE ? 212 : 230;
  const boxY = shelfY - 70; // carton bottoms rest on the shelf line
  const shelfG = K.GO(0, 0, '', K.zMid); // pushes in as one group
  const shelfQ = K.S('g', { transform: `translate(0 ${shelfY}) scale(${Q}) translate(0 ${-shelfY})` }, shelfG);
  const shelf = K.G(0, shelfY, `
    ${[-1, 1].map((sd) => `<polygon points="${sd * 158},4 ${sd * 200},4 ${sd * 200},36" fill="${C.ink}" stroke="${C.ink}" stroke-width="${sw(6)}" stroke-linejoin="round"/>`).join('')}
    <line x1="-236" y1="0" x2="236" y2="0" stroke="${C.ink}" stroke-width="${sw(12)}" stroke-linecap="round"/>`, shelfQ);
  const CARTON = `<rect x="-70" y="-60" width="140" height="120" rx="10" fill="${C.white}"/>
    <rect x="-13" y="-60" width="26" height="54" fill="${C.violet}"/>
    <rect x="12" y="18" width="40" height="24" rx="5" fill="${C.orange}"/><rect x="20" y="27" width="24" height="6" rx="3" fill="${C.white}"/>
    <rect x="-70" y="-60" width="140" height="120" rx="10" fill="none" stroke="${C.ink}" stroke-width="${sw(8)}" stroke-linejoin="round"/>`;
  // dashes 18/14 fitted to the outline (16 whole periods), starting mid-dash at the top centre
  const GHOST = `<path d="M0 -60 H60 A10 10 0 0 1 70 -50 V50 A10 10 0 0 1 60 60 H-60 A10 10 0 0 1 -70 50 V-50 A10 10 0 0 1 -60 -60 Z" pathLength="512" fill="none" stroke="${C.ink}" stroke-width="${sw(6)}" stroke-dasharray="18 14" stroke-dashoffset="9"/>`;
  const boxX = [-160, 0, 160]; // ±208 after Q, so the shelf ends (±313) stay inside the disc rim
  const cartons = boxX.map((x) => K.G(x, boxY, CARTON, shelfQ));
  const ghosts = boxX.map((x) => K.G(x, boxY, GHOST, shelfQ));
  // Cartons and ghosts own their visibility: FLIP2's sets record 'visible' as their revert value, and an
  // inline 'visible' on a child overrides the hidden shelfG after a backward seek.
  gsap.set([...cartons, ...ghosts], { visibility: 'hidden' });
  gsap.set(shelfG, { x: 700, visibility: 'hidden' });

  const stamp = K.chipO('404', 170, stampY, { bg: C.ink, fg: C.white, size: 72, h: 110, pad: 34 });
  stamp.style.fontFamily = "'FD', sans-serif";
  stamp.style.letterSpacing = '-0.03em';
  stamp.style.borderRadius = `${22 * L.chipK}px`;
  gsap.set(stamp, { rotation: 6 });
  const buyers = K.chipO('', 0, buyersY, { bg: C.tint, fg: C.vs, html: `${window.ICONS['user-check']}<span>Approved buyers only</span>` });
  // spark just off the stamp's top-right corner (storyboard point in the wide cut)
  const sp10 = SQR ? [170 + stamp.offsetWidth / 2 + 24, stampY - stamp.offsetHeight / 2 - 16] : [300, -225];

  K.IRIS(d10, 38.10); K.tickOn(9, 38.10);
  // objL is clipped to the disc from 37.60 (segment f) for the push; this segment ends the clip at 38.70
  tl.set([shelfG, ...cartons], { visibility: 'visible' }, 38.10);
  tl.fromTo(shelfG, { x: 700 }, { x: 0, duration: 0.55, ease: 'expo.out' }, 38.10);
  K.clipOff(38.70);
  K.headIn(h10, 38.15); // USE_FLIP "B2B wholesale" at 38.15 is kit-owned
  K.subIn(s10, 38.60);
  [38.85, 38.97, 39.09].forEach((t, i) => K.FLIP2(cartons[i], ghosts[i], t));
  K.STAMP(39.20, stamp, 0.25);
  K.STATUS(st10, 39.35);
  K.SPARK(39.40, ...K.P(sp10[0], sp10[1]));
  K.pop(buyers, 39.50);
  K.bob(stamp, 40.05, 6, 0.9); // hold: the 404 chip bobs once
  K.BEAT_OUT(41.05, h10, s10, st10);
  // ghosts, shelf, stamp, buyers chip: one 0.03 stagger, all gone by 41.45 (before the 41.50 iris)
  tl.to([...ghosts, shelf], { scale: 0, duration: 0.25, ease: 'power3.in', stagger: 0.03 }, 41.05);
  K.unpop(stamp, 41.17, 0.25, 'power3.in');
  K.unpop(buyers, 41.20, 0.25, 'power3.in');
  tl.set(shelfG, { visibility: 'hidden' }, 41.55);

  // ============================================================ B11: FREE, Community forum, 41.50–44.90
  // Role Mapping: plan starts -> Member role; plan ends -> Customer (the fallback role) returns.
  const h11 = K.head(['Plan starts,', '[role] follows.']);
  const s11 = K.sub('Forum tools follow the billing');
  const st11 = K.status('Assigned');
  const d11 = K.disc(C.o100);
  K.BATON(41.05, K.markRect(h11), 0.5);
  K.batonSwap(41.30, C.violet);

  // Member card (380x240 at (0,+20): the ring, bubbles and badge follow it, so the group centres in
  // the disc); grown in the square/reel cuts so the chipK-scaled role chip fits
  const k = PHONE ? 1.3 : REEL ? 1.1 : 1;
  const CY = 20, cw = 380 * k, ch = 240 * k, pad = 22 * k, ar = 55 * k;
  const ax = -cw / 2 + pad + ar, ay = -ch / 2 + pad + ar; // avatar centre (card-local)
  const cCust = K.chip('Customer', 0, 0, { ring: C.ink, size: 40, h: 76, pad: 26 });
  const cMem = K.chip('Member', 0, 0, { bg: C.violet, fg: C.white, ring: C.violet, size: 40, h: 76, pad: 26 });
  const rw = Math.max(cCust.offsetWidth, cMem.offsetWidth), rh = cCust.offsetHeight;
  const rx = cw / 2 - pad - rw / 2; // right-aligned on the card, under the avatar row
  const ry = Math.min(ay + ar + 12 * k + rh / 2, ch / 2 - pad - rh / 2);
  [cCust, cMem].forEach((c) => { c.style.left = `${1440 + rx}px`; c.style.top = `${620 + CY + ry}px`; });
  const bx0 = ax + ar + 26 * k, bx1 = cw / 2 - pad - 6 * k, bh = 16 * k;
  const cardG = K.GO(0, CY, `<rect x="${n(-cw / 2)}" y="${n(-ch / 2)}" width="${n(cw)}" height="${n(ch)}" rx="${n(28 * k)}" fill="${C.white}" stroke="${C.ink}" stroke-width="8"/>
    <clipPath id="g11-avatar"><circle cx="${n(ax)}" cy="${n(ay)}" r="${n(ar)}"/></clipPath>
    <circle cx="${n(ax)}" cy="${n(ay)}" r="${n(ar)}" fill="${C.o100}"/>
    <g clip-path="url(#g11-avatar)">
      <circle cx="${n(ax)}" cy="${n(ay - 16 * k)}" r="${n(20 * k)}" fill="${C.violet}"/>
      <path d="M${n(ax - 40 * k)} ${n(ay + 64 * k)} C${n(ax - 40 * k)} ${n(ay + 26 * k)} ${n(ax - 22 * k)} ${n(ay + 12 * k)} ${n(ax)} ${n(ay + 12 * k)} C${n(ax + 22 * k)} ${n(ay + 12 * k)} ${n(ax + 40 * k)} ${n(ay + 26 * k)} ${n(ax + 40 * k)} ${n(ay + 64 * k)} Z" fill="${C.violet}"/>
    </g>
    <circle cx="${n(ax)}" cy="${n(ay)}" r="${n(ar)}" fill="none" stroke="${C.ink}" stroke-width="6"/>
    <rect x="${n(bx0)}" y="${n(ay - 18 * k - bh / 2)}" width="${n(bx1 - bx0)}" height="${n(bh)}" rx="${n(bh / 2)}" fill="${C.line}"/>
    <rect x="${n(bx0)}" y="${n(ay + 14 * k - bh / 2)}" width="${n((bx1 - bx0) * 0.6)}" height="${n(bh)}" rx="${n(bh / 2)}" fill="${C.line}"/>`, K.zMid);
  gsap.set(cardG, { y: 320, scale: 0 });
  gsap.set([cCust, cMem], { y: 320 });

  // Plan ring: violet 300° arc (r 70) with an arrowhead and an orange start dot, up-left of the card
  const RX = PHONE ? -cw / 2 - 92 : -cw / 2 - 60, RY = PHONE ? CY - ch / 2 - 36 : CY - ch / 2 - 70;
  const [hx, hy] = K.polar(70, 210);
  const ringG = K.GO(RX, RY, `<path class="arc" d="${K.arcPath(0, 0, 70, -90, 210)}" fill="none" stroke="${C.violet}" stroke-width="16" stroke-linecap="round"/>
    <g class="hd">${K.arrowHead(hx, hy, 300, 22, C.violet)}</g>
    <g class="dt"><circle cx="0" cy="-70" r="12" fill="${C.orange}" stroke="${C.ink}" stroke-width="4"/></g>`, K.zMid);
  const arc = ringG.querySelector('.arc'), arcHead = ringG.querySelector('.hd'), startDot = ringG.querySelector('.dt');
  gsap.set(arc, { drawSVG: '0%' });
  gsap.set(arcHead, { scale: 0, svgOrigin: `${n(hx)} ${n(hy)}` });
  gsap.set(startDot, { scale: 0, svgOrigin: '0 -70' });
  gsap.set(ringG, { visibility: 'hidden' });
  // X badge: Ø120, the ring's footprint, at the ring centre (stamped over the cycle when the plan ends)
  const xBadge = K.GO(RX, RY, `<circle r="60" fill="${C.ink}"/>${K.icon('x', -35, -35, 70, C.white, 3.5)}`, K.zTop);
  gsap.set(xBadge, { scale: 0 });

  // Forum bubbles up-right of the card (tails point at the card; they pop from the tail tip)
  const bubble = (w, h, r) => {
    const x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2;
    return { tip: [x0 + 14, y1 + 26], d: `M${x0 + r} ${y0} H${x1 - r} A${r} ${r} 0 0 1 ${x1} ${y0 + r} V${y1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} H${x0 + 54} L${x0 + 14} ${y1 + 26} L${x0 + 28} ${y1} H${x0 + r} A${r} ${r} 0 0 1 ${x0} ${y1 - r} V${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} Z` };
  };
  const bA = bubble(130, 90, 24), bB = bubble(110, 76, 22);
  const AX = cw / 2 + 60, AY = CY - ch / 2 - 90, BX = cw / 2 + 110, BY = CY - ch / 2 + 20;
  const bubA = K.GO(AX, AY, `<path d="${bA.d}" fill="${C.tint}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>
    ${[-30, 0, 30].map((x) => `<circle cx="${x}" cy="0" r="9" fill="${C.violet}"/>`).join('')}`, K.zMid);
  const bubB = K.GO(BX, BY, `<path d="${bB.d}" fill="${C.white}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="-32" y="-18" width="64" height="12" rx="6" fill="${C.line}"/><rect x="-32" y="4" width="40" height="12" rx="6" fill="${C.line}"/>`, K.zMid);
  const bubbles = [bubA, bubB];
  gsap.set(bubA, { scale: 0, svgOrigin: `${bA.tip[0]} ${bA.tip[1]}` });
  gsap.set(bubB, { scale: 0, svgOrigin: `${bB.tip[0]} ${bB.tip[1]}` });

  K.IRIS(d11, 41.50); K.tickOn(10, 41.50);
  K.headIn(h11, 41.55); // USE_FLIP "Community forum" at 41.55 is kit-owned
  tl.fromTo(cardG, { y: 320, scale: 1 }, { y: 0, scale: 1, duration: 0.45, ease: 'back.out(1.4)' }, 41.55);
  tl.fromTo([cCust, cMem], { y: 320 }, { y: 0, duration: 0.45, ease: 'back.out(1.4)' }, 41.55); // chips ride with the card
  groupClip(cardG, 41.54, 42.01); // the card rises out of the disc in every cut
  K.pop(cCust, 41.80, 0.30);
  tl.set(ringG, { visibility: 'visible' }, 41.85);
  tl.fromTo(arc, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.40, ease: 'power2.inOut' }, 41.85);
  K.subIn(s11, 42.00);
  tl.fromTo(startDot, { scale: 0 }, { scale: 1, duration: 0.25, ease: 'back.out(2.4)' }, 42.20);
  tl.fromTo(arcHead, { scale: 0 }, { scale: 1, duration: 0.20, ease: 'back.out(2)' }, 42.22);
  K.FLIP2(cCust, cMem, 42.30); // Customer -> Member
  K.SPARK(42.45, 1440 + rx + rw / 2 - 8, 620 + CY + ry - rh / 2 + 6);
  bubbles.forEach((b, i) => tl.fromTo(b, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(1.7)' }, 42.50 + i * 0.08));
  K.STATUS(st11, 42.85);
  // the plan ends: the ring undraws, the X badge takes its place, bubbles go, the fallback role returns
  tl.to(arcHead, { scale: 0, duration: 0.12, ease: 'power2.in' }, 43.55);
  tl.to(arc, { drawSVG: '0% 0%', duration: 0.25, ease: 'power2.in' }, 43.55);
  tl.to(startDot, { scale: 0, duration: 0.12, ease: 'power2.in' }, 43.55); // leaves with the arc
  tl.set(ringG, { visibility: 'hidden' }, 43.84);
  K.STAMP(43.55, xBadge, 0.25); // stamped 'cancelled' mark lands over the undrawing cycle
  bubbles.forEach((b, i) => tl.to(b, { scale: 0, duration: 0.3, ease: 'back.in(1.7)' }, 43.75 + i * 0.05));
  K.FLIP2(cMem, cCust, 43.80); // Member -> Customer
  // exit -> violet flood (USE_OUT 44.25, baton -> "free" 44.25, ring/ticks recolour are owned elsewhere)
  K.BEAT_OUT(44.25, h11, s11, st11);
  tl.to(cardG, { scale: 0, duration: 0.3, ease: 'power3.in' }, 44.25);
  K.unpop(cCust, 44.25, 0.28, 'power3.in');
  K.unpop(xBadge, 44.28, 0.28, 'power3.in');
  tl.set([cardG, xBadge, ...bubbles], { visibility: 'hidden' }, 44.60);
  tl.to(d11, { attr: { fill: C.violet }, duration: 0.10, ease: 'none' }, 44.30);
  const [fx, fy] = K.toStage(1440, 620);
  K.FLOOD_UP(K.floodViolet, 44.40, { x: fx, y: fy, r0: K.DISC_R, d: 0.5, ease: 'expo.inOut' });
  tl.set(d11, { visibility: 'hidden' }, 44.90);
};
