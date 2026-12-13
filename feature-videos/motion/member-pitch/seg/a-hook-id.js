/* Segment a-hook-id: see STORYBOARD.md. Built by pitch.js with the kit K.
 * H (hook) 0.00–2.40 and ID (identity) 2.40–5.80.
 * Owns the baton from its poster rect on "[members only]" up to "WooCommerce" (it re-forms there
 * from a zero-width rect at the padlock point at 2.45). b-recipe moves it on at 5.20.
 * Hook objects (padlock, starburst, squiggle, spark) and the ID accents live in fxL (stage coords). */
window.SEG = window.SEG || {};
window.SEG['a-hook-id'] = (K) => {
  const { tl, gsap, C, L, PHONE, REEL, G, S, fxL, textL, baton } = K;
  const FC = [L.W / 2, L.H / 2]; // frame centre (stage coords)

  /** Spark (three orange strokes) in fxL. The kit SPARK lives in the clipped, scaled scene layer. */
  const sparkFx = (t, x, y, k = 1) => {
    const g = G(x, y, '', fxL);
    const lines = [-20, -55, -90].map((a) => {
      const r = (a * Math.PI) / 180;
      return S('line', { x1: Math.cos(r) * 34 * k, y1: Math.sin(r) * 34 * k, x2: Math.cos(r) * 78 * k, y2: Math.sin(r) * 78 * k, stroke: C.orange, 'stroke-width': 10 * k, 'stroke-linecap': 'round' }, g);
    });
    gsap.set(g, { scale: 0 });
    tl.fromTo(g, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'expo.out' }, t);
    tl.fromTo(lines, { drawSVG: '0% 100%' }, { drawSVG: '100% 100%', duration: 0.2, ease: 'power2.in' }, t + 0.45);
    tl.set(g, { visibility: 'hidden' }, t + 0.66);
  };
  const squiggle = (x, y, w, color) => {
    const g = G(x, y, `<path d="${K.zig(w)}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`, fxL);
    gsap.set(g, { svgOrigin: `${w / 2} 0` });
    return { g, path: g.querySelector('path') };
  };

  // ================================================================ H: hook 0.00–2.40
  const HK = L.hook, hk = HK.size / 168, SH = HK.shift;
  const textMax = L.W - 2 * L.tx;
  const hookMake = K.text({ lines: ['Make it'], size: HK.size, base: HK.builtBase, align: 'center', maxW: textMax });
  const kc = K.text({ lines: ['[members only].'], size: HK.size, base: HK.kcBase, align: 'center', maxW: textMax, hidden: false });
  const kcLine = kc.lines[0].el;
  gsap.set(hookMake.words, { yPercent: -140 });
  const hookB = K.markRect(kc);
  gsap.set(baton, { ...K.px(hookB), scaleX: 1, scaleY: 1, backgroundColor: C.violet });

  // open padlock (×0.5) on the baton's right shoulder, tilted 10°, starburst behind it
  const padX = hookB.left + hookB.width - 70 * hk, padY = hookB.top - 34 * hk;
  const burstH = G(padX, padY - 30 * hk, `<polygon points="${K.burstPts(12, 100 * hk, 71 * hk)}" fill="${C.orange}"/>`, fxL);
  const lockG = G(padX, padY, K.PADLOCK(hk), fxL);
  const sh = lockG.querySelector('.sh'), shPath = sh.querySelector('path');
  const lockBody = S('g', {}, lockG);
  [...lockG.children].filter((n) => n !== sh && n !== lockBody).forEach((n) => lockBody.appendChild(n));
  gsap.set(lockBody, { svgOrigin: '0 0' });
  gsap.set(sh, { y: -26 * hk, svgOrigin: `0 ${-106 * hk}` });
  gsap.set(lockG, { scale: 0.5, rotation: 10 });
  const sqH = squiggle(L.squig.x, L.squig.y, L.squig.w, C.ink);

  // the marker drops first, then "Make it" falls in from above and lands on it
  tl.to(kcLine, { y: SH, duration: 0.38, ease: 'power3.inOut' }, 0.08);
  tl.to(baton, { top: hookB.top + SH, duration: 0.38, ease: 'power3.inOut' }, 0.08);
  tl.to([lockG, burstH], { y: SH, duration: 0.38, ease: 'power3.inOut' }, 0.08);
  tl.fromTo(hookMake.words, { yPercent: -140 }, { yPercent: 0, duration: 0.42, ease: 'expo.out', stagger: 0.06 }, 0.26);
  tl.to(baton, { scaleY: 0.92, duration: 0.07, ease: 'power2.in' }, 0.46);
  tl.to(baton, { scaleY: 1, duration: 0.3, ease: 'back.out(3)' }, 0.53);
  tl.fromTo(burstH, { rotation: 0 }, { rotation: 30, duration: 0.45, ease: 'power3.out' }, 0.3);
  tl.to(burstH, { scale: 1.12, duration: 0.22, ease: 'power2.out' }, 0.3);
  tl.to(burstH, { scale: 1, duration: 0.23, ease: 'power2.inOut' }, 0.52);
  tl.fromTo(sqH.g, { rotation: 0 }, { rotation: 6, duration: 0.6, ease: 'wig4' }, 0.35);
  // shackle snaps shut
  tl.to(sh, { y: 0, duration: 0.15, ease: 'back.out(3)' }, 0.92);
  tl.to(lockG, { rotation: 0, duration: 0.15, ease: 'back.out(2)' }, 0.92);
  // spark on the starburst's top-right rim (orange strokes would vanish on the orange burst)
  sparkFx(0.98, padX + 68 * hk, padY + SH - 30 * hk - 68 * hk, 0.8 * hk);
  // hold: one bob of the padlock
  tl.to(lockG, { y: SH - 6 * hk, duration: 0.3, ease: 'sine.inOut' }, 1.3);
  tl.to(lockG, { y: SH, duration: 0.3, ease: 'sine.inOut' }, 1.6);
  // exit
  K.exitText(hookMake, 1.85);
  K.exitText(kc, 1.85);
  tl.to(sqH.path, { drawSVG: '0%', duration: 0.3, ease: 'power2.in' }, 1.85);
  tl.set(sqH.g, { visibility: 'hidden' }, 2.15);
  tl.to(burstH, { scale: 0, rotation: 70, duration: 0.3, ease: 'back.in(1.7)' }, 1.85);
  tl.set(burstH, { visibility: 'hidden' }, 2.15);
  // padlock to frame centre at full size; the baton retracts into it. y and scale land early (on the
  // baton's right end, clear of the exiting "Make it"); x eases in late (power4.in), so the lock
  // only crosses the headline's column once its words have risen out (reaches FC at 2.25)
  tl.to(lockG, { y: FC[1] - padY, scale: 1, duration: 0.35, ease: 'power3.out' }, 1.9);
  tl.to(lockG, { x: FC[0] - padX, duration: 0.35, ease: 'power4.in' }, 1.9);
  tl.set(baton, { transformOrigin: `${padX - hookB.left}px 50%` }, 1.9);
  tl.to(baton, { scaleX: 0, duration: 0.3, ease: 'power3.in' }, 1.9);
  tl.to(lockG, { scale: 0.9, duration: 0.15, ease: 'power2.in' }, 2.25);
  // DROP: the shackle flies off, the body bursts into the ink flood
  // the shackle turns white once the ink flood is under it (frame 73); on frame 72 the flood is still r 0
  tl.set(shPath, { attr: { stroke: C.white } }, 2.41);
  // both pieces clear the ID headline band before its words show: the shackle flies well above
  // line 1 and is gone by 2.65; the body is gone by 2.54 (line 1 starts rising at 2.50)
  tl.to(sh, { y: -300 * hk, rotation: -30, duration: 0.3, ease: 'expo.out' }, 2.4);
  tl.to(sh, { scale: 0, duration: 0.15, ease: 'back.in(1.7)' }, 2.5);
  tl.to(lockBody, { scale: 1.25, duration: 0.04, ease: 'power2.out' }, 2.4);
  tl.to(lockBody, { scale: 0, duration: 0.1, ease: 'back.in(1.7)' }, 2.44);
  tl.set(lockG, { visibility: 'hidden' }, 2.85);
  K.FLOOD_UP(K.floodInk, 2.4, { x: FC[0], y: FC[1], d: 0.55, ease: 'expo.out' });

  // ================================================================ ID: identity 2.40–5.80 (ink flood)
  const DV = L.dv, dk = DV.size / 120;
  // the reel lifts the ID block 60 px off L.dv (BR keeps it): with the squiggle under the chip it
  // would otherwise sit well below the other centred cards
  const ID_SUB = REEL ? { base: 1050, size: 50 } : PHONE ? { base: 680, size: 48 } : { base: 770, size: L.sub.size };
  const ID_CHIP = REEL ? 1170 : PHONE ? 790 : 880;
  const idH = K.text({ lines: ['Memberships for', '[WooCommerce].'], size: DV.size, base: REEL ? DV.base - 60 : DV.base, pitch: DV.pitch, align: 'center', color: C.white, mark: C.white, maxW: DV.max });
  const idSub = K.sub('Inside ArraySubs. No extra plugin.', { size: ID_SUB.size, base: ID_SUB.base, align: 'center', color: C.tint, maxW: DV.max });
  const chipSz = PHONE || REEL ? { size: 40, h: 76, pad: 26 } : { size: 44, h: 80, pad: 30 };
  const idChip = K.chip('', FC[0], ID_CHIP, {
    parent: textL, bg: C.tint, fg: C.vs, ...chipSz,
    html: `${window.ICONS['lock-keyhole']}<span>Member Access &amp; Content Gate</span>`,
  });
  const wcR = K.markRect(idH, 0);
  // starburst behind the baton's right end
  // (its centre sits 8 px below the baton's middle so the top spikes stay under line 1's baseline)
  const burstI = G(wcR.left + wcR.width - 34 * dk, wcR.top + wcR.height / 2 + 8 * dk, `<polygon points="${K.burstPts(12, 90 * dk, 64 * dk)}" fill="${C.orange}"/>`, fxL);
  gsap.set(burstI, { scale: 0 });
  // violet squiggle beside line 2 (left of the baton; the sub leaves no room under it). The reel's
  // baton leaves only a stub at the left edge, so there it sits centred under the module chip.
  const sqGap = 32 * dk, sqMinX = PHONE ? 48 : L.tx;
  const sqW = REEL ? 200 : Math.min(L.squig.w, Math.max(110, wcR.left - sqGap - sqMinX));
  const sqI = REEL ? squiggle(FC[0] - sqW / 2, ID_CHIP + 95, sqW, C.violet)
    : squiggle(wcR.left - sqGap - sqW, wcR.top + wcR.height * 0.55, sqW, C.violet);
  gsap.set(sqI.path, { drawSVG: '0%' });
  gsap.set(sqI.g, { visibility: 'hidden' });

  // baton re-forms on "WooCommerce" from a zero-width rect at the padlock point
  tl.set(baton, { left: FC[0], top: FC[1] - wcR.height / 2, width: 0, height: wcR.height, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%', backgroundColor: C.violet }, 2.45);
  K.BATON(2.45, wcR, 0.45);
  K.lineIn(idH, 0, 2.5, 0.5);
  K.lineIn(idH, 1, 2.6, 0.455);
  tl.fromTo(burstI, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(1.8)' }, 2.7);
  tl.set(sqI.g, { visibility: 'visible' }, 2.8);
  tl.fromTo(sqI.path, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.45, ease: 'power2.out' }, 2.8);
  K.subIn(idSub, 3.05);
  K.pop(idChip, 3.45);
  // bar 1 accent
  K.pulse(idChip, [4.1]);
  tl.to(burstI, { rotation: 20, duration: 0.35, ease: 'back.out(2)' }, 4.1);
  // exit (b-recipe moves the baton on to "locked" at 5.20)
  K.BEAT_OUT(5.2, idH, idSub, null);
  K.unpop(idChip, 5.2);
  tl.to(burstI, { scale: 0, duration: 0.3, ease: 'back.in(1.7)' }, 5.2);
  tl.set(burstI, { visibility: 'hidden' }, 5.5);
  tl.to(sqI.path, { drawSVG: '0%', duration: 0.3, ease: 'power2.in' }, 5.2);
  tl.set(sqI.g, { visibility: 'hidden' }, 5.5);
  // the flood contracts onto the B1 disc and turns tint; b-recipe's DISC_SET takes over at 5.80
  K.FLOOD_DOWN(K.floodInk, 5.3, { d: 0.5, hideAt: 5.8 });
  // ink -> violet -> tint keeps every in-between frame on the purple ramp (a straight ink -> tint blend goes grey)
  tl.to(K.floodInk, { attr: { fill: C.violet }, duration: 0.15, ease: 'none' }, 5.45);
  tl.to(K.floodInk, { attr: { fill: C.tint }, duration: 0.15, ease: 'none' }, 5.6);
  tl.set(K.floodInk, { attr: { fill: C.ink } }, 5.8); // hidden from here; reset for any later reuse
};
