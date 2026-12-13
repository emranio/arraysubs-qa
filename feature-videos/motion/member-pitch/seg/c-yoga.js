/* Segment c-yoga: B3 (not a member? sent to plans) and B4 (they join, classes open), 12.15–19.40.
 * Design source: STORYBOARD.md §3 B3 / B4. Built by pitch.js with the kit K (absolute times on K.tl).
 * Hand-over in: visitor at (-300, +190), scale 1, signed in (check badge), from B2.
 * Hand-over out: baton on "open", tint disc is the current disc, visitor a member (violet, star)
 * at (-220, +150) x0.62. Everything else of this segment is hidden by 19.36. */
window.SEG = window.SEG || {};
window.SEG['c-yoga'] = (K) => {
  const { tl, gsap, C, PHONE, S, G, GO, P, VIS } = K;

  // ---------------------------------------------------------------- local helpers
  /** Visitor squash on landing (origin = feet). */
  const squash = (t, sy = 0.82, sx = 1.14) => {
    tl.to(VIS.body, { scaleY: sy, scaleX: sx, duration: 0.07, ease: 'power2.out' }, t);
    tl.to(VIS.body, { scaleY: 1, scaleX: 1, duration: 0.24, ease: 'back.out(3)' }, t + 0.07);
  };
  // The B4 lock badge falls from the disc rim. K.clipDisc would also cut the ticket, whose top-left
  // corner pokes out of the disc at (-230, -190), so the falling badge gets its own clip: the disc
  // plus everything above the disc centre (it starts on the rim and leaves through the lower rim).
  const fallClip = S('clipPath', { id: 'cyogaBadgeFall', clipPathUnits: 'userSpaceOnUse' }, S('defs', {}, K.objL));
  S('circle', { cx: 1440, cy: 620, r: 340 }, fallClip);
  S('rect', { x: -4000, y: -4000, width: 12000, height: 4620 }, fallClip);
  // B3 rimClip with its own disc circle, in every cut (as B1's page): unclipped on wide the page would
  // pop in whole over the white canvas above the disc. The landed page's top-left corner sits outside
  // r 340 (its far point is at about r 372), so the circle opens out to r 390 as the page settles
  // instead of the corner popping in when the clip comes off.
  const pageRim = S('clipPath', { id: 'cyogaPageRim', clipPathUnits: 'userSpaceOnUse' }, S('defs', {}, K.objL));
  const pageRimC = S('circle', { cx: 1440, cy: 620, r: 340 }, pageRim);
  const pageRimClip = (inner, t0, t1) => {
    const host = inner.parentNode;
    const w = S('g', {}, null);
    host.parentNode.insertBefore(w, host); w.appendChild(host);
    tl.set(w, { attr: { 'clip-path': 'url(#cyogaPageRim)' } }, t0);
    tl.fromTo(pageRimC, { attr: { r: 340 } }, { attr: { r: 390 }, duration: 0.35, ease: 'none' }, t1 - 0.35);
    tl.set(w, { attr: { 'clip-path': 'none' } }, t1);
  };

  // ---------------------------------------------------------------- objects (B3 -> B4)
  const PG3 = { x: -140, y: -70 }, PG4 = { x: 120, y: 10, k: 1.15 };
  const VIS4 = { x: -135, y: 250 }; // B4 spot left of the grown page (its left edge is at -41)
  const BADGE = { x: 130, y: -170, r: 38 }; // Ø76 lock badge on the page's top-right corner

  // redirect arrow: (+10,-230) -> apex near (+130,-330) -> (+200,-60). The line runs behind the page
  // (it leaves from under the lock badge); the head sits in front, since (+200,-60) is on the tickets.
  const arrowG = GO(0, 0, `<path d="M10 -230 Q155 -515 200 -60" fill="none" stroke="${C.ink}" stroke-width="16" stroke-linecap="round"/>`, K.zBack);
  const arrowPath = arrowG.querySelector('path');
  const arrowTip = GO(198, -80, K.arrowHead(0, 0, 84, 30, C.ink), K.zTop);
  gsap.set(arrowG, { visibility: 'hidden' });
  gsap.set(arrowPath, { drawSVG: '0%' });
  gsap.set(arrowTip, { scale: 0 });

  // class page 280x360: grey play disc (white triangle), two bars, lock badge
  const pageG = GO(PG3.x, PG3.y, `${K.PAGE(280, 360)}
    <rect x="-100" y="90" width="200" height="14" rx="7" fill="${C.p3}"/>
    <rect x="-100" y="122" width="140" height="14" rx="7" fill="${C.p3}"/>`, K.zMid);
  const playG = G(0, -40, `<circle r="60" fill="${C.line}"/>`, pageG);
  const playOn = S('circle', { r: 60, fill: C.violet }, playG);
  const playTri = G(4, 0, `<path d="M-18 -26 L26 0 L-18 26 Z" fill="${C.white}" stroke="${C.white}" stroke-width="6" stroke-linejoin="round"/>`, playG);
  const playRing = S('circle', { r: 66, fill: 'none', stroke: C.orange, 'stroke-width': 8, transform: 'rotate(-90)' }, playG);
  const pBadge = G(BADGE.x, BADGE.y, K.LOCKBADGE(BADGE.r), pageG);
  gsap.set(pageG, { visibility: 'hidden', y: -320 });
  gsap.set(playOn, { scale: 0, svgOrigin: '0 0' });
  gsap.set(playRing, { drawSVG: '0%', visibility: 'hidden' });
  gsap.set(pBadge, { scale: 0 });

  // plan tickets: peach back ticket, orange front ticket with white "Join" (no price)
  const TK = K.ticketPath(260, 150, 0, 18, 20);
  const backTk = GO(228, 12, `<path d="${TK}" fill="${C.o100}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>`, K.zMid);
  const frontTk = GO(210, 30, `<path d="${TK}" fill="${C.orange}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>
    <line x1="70" y1="-50" x2="70" y2="50" stroke="${C.white}" stroke-width="6" stroke-dasharray="8 14" stroke-linecap="round"/>
    <text x="-32" y="23" text-anchor="middle" font-family="FD" font-weight="700" font-size="64" letter-spacing="-2.9" fill="${C.white}">Join</text>`, K.zMid);
  const perf = frontTk.querySelector('line');
  gsap.set(backTk, { rotation: 8, scale: 0 });
  gsap.set(frontTk, { rotation: -4, scale: 0 });

  // B4: check stamp on the ticket stub, "Active" chip under the ticket, falling copy of the lock badge
  const stamp = GO(-160, -230, `<circle r="50" fill="${C.violet}" stroke="${C.ink}" stroke-width="6"/>${K.check(10, C.white, 0.9)}`, K.zTop);
  gsap.set(stamp, { scale: 0, rotation: -12 });
  const k = K.L.chipK;
  const activeChip = K.chipO('', -230, PHONE ? -64 : -80, {
    ring: C.ink, ringW: 3,
    html: `<span style="display:inline-block;flex:none;width:${16 * k}px;height:${16 * k}px;border-radius:50%;background:${C.violet}"></span><span>Active</span>`,
  });
  const flyWrap = S('g', {}, K.zTop);
  const FLY = { x: PG4.x + BADGE.x * PG4.k, y: PG4.y + BADGE.y * PG4.k };
  const fly = GO(FLY.x, FLY.y, K.LOCKBADGE(BADGE.r), flyWrap);
  gsap.set(fly, { scale: PG4.k, visibility: 'hidden' });

  // ================================================================ B3 — Yoga studio, redirect to plans, 12.60–16.00
  const h3 = K.head(['Not a member?', 'Sent to [plans].']);
  const s3 = K.sub('A plans page or any URL you pick');
  const st3 = K.status('Redirected');
  const d3 = K.disc(C.p2);
  K.BATON(12.15, K.markRect(h3), 0.5);

  K.IRIS(d3, 12.6); K.tickOn(2, 12.6);
  K.headIn(h3, 12.65);
  tl.set(pageG, { visibility: 'visible' }, 12.65);
  tl.fromTo(pageG, { y: -320 }, { y: 0, duration: 0.45, ease: 'back.out(1.6)' }, 12.65);
  pageRimClip(pageG, 12.64, 13.2);
  tl.fromTo(pBadge, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, 12.95);
  // The visitor steps down to y +282 during B2's exit, before the page lands, so the page's
  // bottom-left corner (and its back.out overshoot) never lands on its head. Then two small steps:
  // a hop in place, and a hop up and right that bumps the page at 13.15. It ends at (-250, +255),
  // where the head (r 40 at y -102 on the kit's figure) just meets the page's bottom edge.
  tl.to(VIS.g, { y: 282, duration: 0.25, ease: 'power2.inOut' }, 12.25);
  tl.to(VIS.g, { x: -250, duration: 0.25, ease: 'power1.inOut' }, 12.9);
  tl.to(VIS.g, { y: 278, duration: 0.06, ease: 'power2.out' }, 12.9);
  tl.to(VIS.g, { y: 282, duration: 0.065, ease: 'power2.in' }, 12.96);
  tl.to(VIS.g, { y: 255, duration: 0.125, ease: 'power2.in' }, 13.025);
  tl.to(pageG, { x: 14, duration: 0.4, ease: 'wig3' }, 13.15);
  squash(13.15, 0.9, 1.08);
  K.subIn(s3, 13.1);
  // arrow draws out from behind the lock badge to the tickets
  tl.set(arrowG, { visibility: 'visible' }, 13.2);
  tl.fromTo(arrowPath, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.35, ease: 'power2.inOut' }, 13.2);
  tl.fromTo(arrowTip, { scale: 0 }, { scale: 1, duration: 0.2, ease: 'back.out(2)' }, 13.52);
  tl.fromTo(backTk, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(1.8)' }, 13.3);
  tl.fromTo(frontTk, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(1.8)' }, 13.36);
  // visitor hops to the plans
  tl.to(VIS.g, { motionPath: { path: [{ x: 0, y: 150 }, { x: 210, y: 290 }], curviness: 1.25 }, duration: 0.4, ease: 'power1.inOut' }, 13.45);
  squash(13.85);
  K.STATUS(st3, 13.85);
  K.SPARK(13.88, ...P(340, -70));
  // hold: front ticket sways ±3°
  tl.to(frontTk, { rotation: -1, duration: 0.34, ease: 'sine.inOut' }, 14.2);
  tl.to(frontTk, { rotation: -7, duration: 0.67, ease: 'sine.inOut' }, 14.54);
  tl.to(frontTk, { rotation: -4, duration: 0.34, ease: 'sine.inOut' }, 15.21);
  // exit: arrow undraws into its head, back ticket goes; page, front ticket and visitor carry on
  K.BEAT_OUT(15.55, h3, s3, st3);
  tl.to(arrowPath, { drawSVG: '100% 100%', duration: 0.3, ease: 'power2.in' }, 15.55);
  K.unpop(arrowTip, 15.72, 0.2);
  K.unpop(backTk, 15.55, 0.3);
  tl.set(arrowG, { visibility: 'hidden' }, 15.93);
  tl.set([backTk, arrowTip], { visibility: 'hidden' }, 15.93);

  // ================================================================ B4 — Yoga studio, join and unlock, 16.00–19.40
  const h4 = K.head(['They join.', 'Classes [open].']);
  const s4 = K.sub('Ends on lapse, back on renewal');
  const st4 = K.status('Unlocked');
  const d4 = K.disc(C.tint);
  K.BATON(15.55, K.markRect(h4), 0.5);

  K.IRIS(d4, 16.0); K.tickOn(3, 16.0);
  tl.to(pageG, { x: PG4.x - PG3.x, y: PG4.y - PG3.y, scale: PG4.k, duration: 0.4, ease: 'power3.inOut' }, 16.0);
  tl.to(frontTk, { x: -230 - 210, y: -190 - 30, scale: 0.75, rotation: -8, duration: 0.4, ease: 'power3.inOut' }, 16.0);
  // the visitor walks left under the growing page (same ease, so it keeps clear of the page's left
  // edge) in two small hops: one down to the rim, low under the page's bottom edge, then one up to
  // its B4 spot left of the page, inside the disc, where the 16.70 flip plays in open space
  tl.to(VIS.g, { x: VIS4.x, duration: 0.4, ease: 'power3.inOut' }, 16.0);
  tl.to(VIS.g, { y: 278, duration: 0.09, ease: 'power2.out' }, 16.0);
  tl.to(VIS.g, { y: 322, duration: 0.11, ease: 'power2.in' }, 16.09);
  tl.to(VIS.g, { y: VIS4.y - 12, duration: 0.08, ease: 'power2.out' }, 16.28);
  tl.to(VIS.g, { y: VIS4.y, duration: 0.07, ease: 'power2.in' }, 16.36);
  K.headIn(h4, 16.05);
  K.STAMP(16.4, stamp);
  tl.set(perf, { visibility: 'hidden' }, 16.4); // the perforation sits under the stamp; its last dash would poke out
  K.subIn(s4, 16.5);
  K.pop(activeChip, 16.55, 0.3);
  K.VIS_FLIP(16.7);
  // the page's lock badge pops off and falls out of the disc (a copy at the same spot takes over)
  tl.set(pBadge, { visibility: 'hidden' }, 16.95);
  tl.set(fly, { visibility: 'visible' }, 16.95);
  tl.to(fly, { y: -70, rotation: 25, duration: 0.1, ease: 'power2.out' }, 16.95);
  tl.set(flyWrap, { attr: { 'clip-path': 'url(#cyogaBadgeFall)' } }, 17.05);
  tl.to(fly, { y: 520, duration: 0.3, ease: 'power2.in' }, 17.05);
  tl.set(fly, { visibility: 'hidden' }, 17.36);
  tl.set(flyWrap, { attr: { 'clip-path': 'none' } }, 17.45);
  // play disc turns violet, triangle bumps
  tl.fromTo(playOn, { scale: 0 }, { scale: 1, duration: 0.2, ease: 'expo.out' }, 17.0);
  tl.to(playTri, { scale: 1.25, duration: 0.09, ease: 'power2.out' }, 17.0);
  tl.to(playTri, { scale: 1, duration: 0.11, ease: 'power2.inOut' }, 17.09);
  // the member hops in place as the class opens
  tl.to(VIS.g, { y: VIS4.y - 24, duration: 0.14, ease: 'power2.out' }, 17.1);
  tl.to(VIS.g, { y: VIS4.y, duration: 0.16, ease: 'power2.in' }, 17.24);
  squash(17.4);
  // orange play ring draws at r 66, then opens out to r 104
  tl.set(playRing, { visibility: 'visible' }, 17.15);
  tl.fromTo(playRing, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.15, ease: 'power2.out' }, 17.15);
  tl.set(playRing, { strokeDasharray: 'none' }, 17.3);
  tl.to(playRing, { attr: { r: 104 }, duration: 0.15, ease: 'power2.out' }, 17.3);
  K.SPARK(17.28, ...P(FLY.x - 4, FLY.y + 4));
  K.STATUS(st4, 17.45);
  // hold: one bob of the member
  K.bob(VIS.g, 18.1, 6, 0.6);
  // exit: page, ticket, stamp and chip scale out; the member shrinks to its B5 spot
  K.BEAT_OUT(18.95, h4, s4, st4);
  [pageG, frontTk, stamp].forEach((el, i) => tl.to(el, { scale: 0, duration: 0.3, ease: 'power3.in' }, 18.95 + i * 0.03));
  K.unpop(activeChip, 19.04, 0.3, 'power3.in');
  tl.set([pageG, frontTk, stamp, activeChip], { visibility: 'hidden' }, 19.36);
  tl.to(VIS.g, { x: -220, y: 150, scale: 0.62, duration: 0.4, ease: 'power3.inOut' }, 18.95);
};
