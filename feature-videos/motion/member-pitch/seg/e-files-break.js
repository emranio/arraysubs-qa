/* Segment e-files-break: B7 (bonus files in My Account, ink disc, 26.20–29.60) and BR (breakdown,
 * "You build it. / No code.", white canvas, 29.60–31.30). See STORYBOARD.md §3 B7 / BR, §9.
 * Built by pitch.js with the kit K.
 *
 * Hand-over in:  baton on B6 "free shipping"; visitor (member, violet, ink outline) at (−340, −40) ×0.9.
 *                At 26.20 it hops on to (−270, +30) ×0.68, fully on the ink disc; its outline turns white at
 *                26.43, as it crosses the iris rim.
 * Hand-over out: baton on BR "No code" (segment f moves it at 30.90); no disc, no flood; the visitor is
 *                hidden (scale 0, ink outline) at the disc centre and is not used again. */
window.SEG = window.SEG || {};
window.SEG['e-files-break'] = (K) => {
  const { tl, gsap, C, L, PHONE, REEL } = K;

  // ================================================================ B7 — FREE, Template library, 26.20–29.60
  const h7 = K.head(['[Bonus files]', 'in My Account.']);
  const s7 = K.sub('Links recheck access on every use');
  const st7 = K.status('Delivered');
  const d7 = K.disc(C.ink);
  K.BATON(25.75, K.markRect(h7), 0.5);

  // Everything of B7 lives on the ink disc: a clip circle that grows with the iris and shrinks with
  // DISC_OUT keeps the white, outline-free files off the white canvas (and off the orange circle in
  // the wide cut, where the kit's rimClip does not apply).
  const clipDef = K.S('clipPath', { id: 'e7DiscClip', clipPathUnits: 'userSpaceOnUse' }, K.S('defs'));
  const clipC = K.S('circle', { cx: 1440, cy: 620, r: 0 }, clipDef);
  const clipWrap = K.S('g', { 'clip-path': 'url(#e7DiscClip)' }, K.zMid);

  // File sheet 150x190, r14, 36 px fold, 40 px header band, orange download glyph. No ink outline.
  const FW = 150, FH = 190, FR = 14, FC = 36, BAND = 40;
  const fileSvg = (band) => {
    const x0 = -FW / 2, y0 = -FH / 2, x1 = FW / 2, y1 = FH / 2;
    const body = `M${x0 + FR} ${y0} H${x1 - FC} L${x1} ${y0 + FC} V${y1 - FR} A${FR} ${FR} 0 0 1 ${x1 - FR} ${y1} H${x0 + FR} A${FR} ${FR} 0 0 1 ${x0} ${y1 - FR} V${y0 + FR} A${FR} ${FR} 0 0 1 ${x0 + FR} ${y0} Z`;
    const top = `M${x0} ${y0 + BAND} V${y0 + FR} A${FR} ${FR} 0 0 1 ${x0 + FR} ${y0} H${x1 - FC} L${x1} ${y0 + FC} V${y0 + BAND} Z`;
    const fold = `M${x1 - FC} ${y0} V${y0 + FC - 8} A8 8 0 0 0 ${x1 - FC + 8} ${y0 + FC} H${x1} Z`;
    const gy = (y0 + BAND + y1) / 2;
    return `<path d="${body}" fill="${C.white}"/><path d="${top}" fill="${band}"/><path d="${fold}" fill="${C.p3}"/>
      <g class="arw">${K.icon('download', -28, gy - 28, 56, C.orange, 2.6)}</g>`;
  };
  // the fan sits 30 px right of the disc centre (−120 / +30 / +180) to leave room for the member at dx −270
  const filesG = K.G(1440 + 30, 620, '', clipWrap);
  // draw order: sides first, the middle file (the one the shield stamps) in front
  const fL = K.G(-150, -60, fileSvg(C.violet), filesG);
  const fR = K.G(150, -60, fileSvg(C.o100), filesG);
  const fM = K.G(0, -80, fileSvg(C.orange), filesG);
  const files = [fL, fM, fR];
  const arrows = files.map((f) => f.querySelector('.arw'));
  gsap.set(files, { svgOrigin: `0 ${FH / 2}`, y: -520, visibility: 'hidden' }); // squash + fan around the bottom centre
  gsap.set(arrows, { y: 0 });
  const shield = K.G(60, 10, `<circle r="46" fill="${C.orange}"/>${K.icon('shield-check', -27, -27, 54, C.white, 2.4)}`, filesG);
  gsap.set(shield, { scale: 0 });

  // Chips, stacked inside the disc rim (square: centred, short expiry label; see §9 for the dy values).
  // Wide and reel keep a small left step; the reel's chips are ×1.1, so its top chip sits higher.
  const c1 = K.chipO('3 downloads left', PHONE ? 0 : -40, PHONE ? 128 : (REEL ? 120 : 132), { bg: C.white, fg: C.ink });
  const c2 = K.chipO(PHONE ? '30-day expiry' : 'Expires in 30 days', 0, PHONE ? 256 : 222, { bg: C.o100, fg: C.otext });

  K.IRIS(d7, 26.2);
  K.tickOn(6, 26.2);
  // the member's outline turns white on the ink disc: at 26.43, as its body crosses the growing iris rim
  // (it stays ink while it still stands on the grey disc / white canvas)
  K.VIS_LINE(26.43, C.white);
  // 26.20–26.54 the member hops in from the rim to (−270, +30) ×0.68, fully on the disc (≈15 px clear of
  // the rim and ≈19 px clear of the left file), and squashes on landing
  tl.to(K.VIS.g, { x: -270, scale: 0.68, duration: 0.34, ease: 'power1.inOut' }, 26.2);
  tl.to(K.VIS.g, { y: -70, duration: 0.14, ease: 'power2.out' }, 26.2);
  tl.to(K.VIS.g, { y: 30, duration: 0.2, ease: 'power2.in' }, 26.34);
  tl.to(K.VIS.body, { scaleY: 0.88, scaleX: 1.08, duration: 0.06, ease: 'power2.out' }, 26.54);
  tl.to(K.VIS.body, { scaleY: 1, scaleX: 1, duration: 0.25, ease: 'back.out(3)' }, 26.6);
  tl.fromTo(clipC, { attr: { r: 0 } }, { attr: { r: 340 }, duration: 0.6, ease: 'expo.out' }, 26.2); // = IRIS
  K.headIn(h7, 26.25);

  // 26.30–26.81 files drop in (power2.in 0.35, stagger 0.08) and squash on landing
  tl.set(files, { visibility: 'visible' }, 26.3);
  tl.fromTo(files, { y: -520 }, { y: 0, duration: 0.35, ease: 'power2.in', stagger: 0.08 }, 26.3);
  files.forEach((f, i) => {
    tl.fromTo(f, { scaleY: 0.82, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: 0.22, ease: 'back.out(3)' }, 26.65 + i * 0.08);
  });
  K.subIn(s7, 26.7);
  // 26.81–27.10 fan to −10° / 0° / +10°; the download arrows bounce
  tl.to(fL, { rotation: -10, duration: 0.29, ease: 'back.out(1.6)' }, 26.81);
  tl.to(fR, { rotation: 10, duration: 0.29, ease: 'back.out(1.6)' }, 26.81);
  tl.to(arrows, { y: 10, duration: 0.08, ease: 'power2.out', stagger: 0.03 }, 26.82);
  tl.to(arrows, { y: 0, duration: 0.18, ease: 'back.out(3)', stagger: 0.03 }, 26.9);
  K.pop(c1, 27.0);
  K.pop(c2, 27.1);
  K.STAMP(27.15, shield, 0.3);
  K.SPARK(27.2, ...K.P(78 + 30, -180));
  K.STATUS(st7, 27.45);
  // hold 27.80–29.15: one bob of the files
  K.bob(filesG, 28.2, 6, 0.8);

  // 29.15 TEXT_OUT; files fly up (power3.in 0.35, stagger 0.04); chips and badge scale to 0
  K.BEAT_OUT(29.15, h7, s7, st7);
  tl.to(files, { y: -760, duration: 0.35, ease: 'power3.in', stagger: 0.04 }, 29.15);
  K.unpop(shield, 29.15);
  K.unpop(c1, 29.15);
  K.unpop(c2, 29.18);
  tl.set(files, { visibility: 'hidden' }, 29.62);

  // member waves (±12°, wig3) and leaves with the disc: it scales into the disc centre on DISC_OUT's ease,
  // a touch faster (0.35 vs 0.40), so it stays inside the shrinking ink disc, clear of the baton arriving
  // on "No code", and never crosses the text column.
  tl.to(K.VIS.g, { rotation: '+=12', duration: 0.4, ease: 'wig3' }, 29.15);
  tl.to(K.VIS.g, { x: 0, y: 0, scale: 0, duration: 0.35, ease: 'power3.in' }, 29.2);
  tl.set(K.VIS.g, { scale: 0 }, 29.75);
  K.VIS_LINE(29.75, C.ink); // hidden: back to the ink outline of light grounds

  // 29.20–29.60 the disc scales to 0 (tier chip, use-case chip and tick 7 are the kit's)
  K.DISC_OUT(29.2);
  tl.to(clipC, { attr: { r: 0 }, duration: 0.4, ease: 'power3.in' }, 29.2); // = DISC_OUT

  // ================================================================ BR — breakdown, 29.60–31.30 (white, centred)
  const hBR = K.text({
    lines: ['You build it.', '[No code].'], size: L.dv.size, base: L.dv.base, pitch: L.dv.pitch,
    align: 'center', color: C.ink, mark: C.white, maxW: L.dv.max,
  });
  const brRect = K.markRect(hBR);
  K.BATON(29.1, brRect, 0.5);
  K.lineIn(hBR, 0, 29.62, 0.5);
  K.lineIn(hBR, 1, 29.72, 0.5);

  // ink squiggle under line 2
  const sq = K.G(L.dvSquig.x, L.dvSquig.y, `<path d="${K.zig(L.dvSquig.w)}" fill="none" stroke="${C.ink}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`, K.fxL);
  const sqP = sq.querySelector('path');
  gsap.set(sqP, { drawSVG: '0%' });
  gsap.set(sq, { visibility: 'hidden' });
  tl.set(sq, { visibility: 'visible' }, 29.85);
  tl.fromTo(sqP, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.45, ease: 'power2.out' }, 29.85);
  tl.to(sqP, { drawSVG: '0%', duration: 0.3, ease: 'power2.in' }, 30.95);
  tl.set(sq, { visibility: 'hidden' }, 31.26);

  // flat cursor (arrow pointer ~84x118, white fill, ink 8) at the baton's right end. fxL sits under the
  // baton and the text, so the tip stops clear of the "." (28 px) at the baton's mid-height: the arrow
  // hangs in free canvas and never touches or hides the "." or slips under the baton.
  const k = L.dv.size / 120;
  const hr = brRect.height / 2;
  const endY = brRect.top + hr; // baton mid-height
  const dotW = hBR.lines[1].words[hBR.lines[1].words.length - 1].getBoundingClientRect();
  const tipX = dotW.left + dotW.width + 28 * k, tipY = endY - 0.12 * hr;
  // six-stroke orange burst at the tip, fanned up and right (the open side; the arrow covers 44°–90°)
  const burst = K.G(tipX, tipY, '', K.fxL);
  const burstLines = [-100, -74, -48, -22, 4, 30].map((a) => {
    const [x1, y1] = K.polar(32 * k, a), [x2, y2] = K.polar(70 * k, a);
    return K.S('line', { x1, y1, x2, y2, stroke: C.orange, 'stroke-width': 11 * k, 'stroke-linecap': 'round' }, burst);
  });
  gsap.set(burst, { scale: 0, visibility: 'hidden' });
  const cur = K.G(0, 0, `<path d="M0 0 V100 L24 78 L40 114 L58 106 L42 71 H74 Z" transform="scale(${k})" fill="${C.white}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>`, K.fxL);
  const sx = L.W + 120 * k, sy = tipY + 520 * k; // off the bottom-right
  gsap.set(cur, { x: sx, y: sy, visibility: 'hidden' });
  tl.set(cur, { visibility: 'visible' }, 30.22);
  tl.to(cur, {
    motionPath: { path: [{ x: sx, y: sy }, { x: tipX + 220 * k, y: tipY + 150 * k }, { x: tipX, y: tipY }], curviness: 1 },
    duration: 0.35, ease: 'power3.out',
  }, 30.22);
  // 30.62 click: 1 -> 0.86 -> 1 and the burst fires
  tl.to(cur, { scale: 0.86, duration: 0.06, ease: 'power2.in' }, 30.62);
  tl.to(cur, { scale: 1, duration: 0.15, ease: 'back.out(3)' }, 30.68);
  tl.set(burst, { visibility: 'visible' }, 30.62);
  tl.fromTo(burst, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'expo.out' }, 30.62);
  tl.fromTo(burstLines, { drawSVG: '0% 100%' }, { drawSVG: '100% 100%', duration: 0.2, ease: 'power2.in' }, 30.97);
  tl.set(burst, { visibility: 'hidden' }, 31.18);

  // 30.95–31.25 words exit, squiggle undraws, cursor unpops (the baton leaves at 30.90: segment f)
  K.exitText(hBR, 30.9); // with the baton's departure; the last word clears by 31.30
  K.unpop(cur, 30.95);
  tl.set(cur, { visibility: 'hidden' }, 31.26);
};
