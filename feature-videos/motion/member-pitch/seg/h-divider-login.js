/* Segment h-divider-login: see STORYBOARD.md §3 "D" and "P1". Built by pitch.js with the kit K.
 *   D  (44.25–48.36) Free → Pro divider on the violet flood (segment g grew it by 44.90): centred white
 *      type, 10-pill tab row (pill 9 orange "PRO"), chip "9 of 10 rule tabs free", starburst behind "Pro".
 *      Owns BATON → "free" at 44.25 (white baton from 44.55) and the free → Pro handover 46.45–46.90.
 *      Exit 47.85: the flood shrinks onto the P1 ink disc and turns ink; the disc takes over at 48.33.
 *   P1 (47.80–51.70) PRO, Online fitness, Login Limit on the ink disc: laptop + phone (solid violet
 *      screens, no UI), dock rings, orange session token arcing laptop → phone, chip "Premium: 3 devices".
 *      Owns BATON → "one device" at 47.80 (white → violet 48.00–48.25). Leaves the baton there (segment i
 *      moves it at 51.25) and the ink disc as the current disc (P2's IRIS hides it). */
window.SEG = window.SEG || {};
window.SEG['h-divider-login'] = (K) => {
  const { tl, gsap, C, L, PHONE, REEL, baton } = K;

  // ============================================================== D: divider 44.25–48.36
  // per-cut layout (§1.1 divider row, §3 D tab sizes, §9 square override)
  const DV = REEL
    ? { size: L.dv.size, b1: 800, b2: 904, tabY: 1000, pw: 72, ph: 32, gap: 12, pro: 17, chipY: 1090, chipSize: 42, chipH: 76, chipPad: 28 }
    : PHONE
      ? { size: L.dv.size, b1: 400, b2: 496, tabY: 620, pw: 64, ph: 28, gap: 10, pro: 15, chipY: 690, chipSize: 38, chipH: 68, chipPad: 26 }
      : { size: L.dv.size, b1: 470, b2: 590, tabY: 760, pw: 96, ph: 40, gap: 16, pro: 22, chipY: 860, chipSize: 44, chipH: 80, chipPad: 30 };

  // "Pro"'s open gap is wider on the right (PRO_MR) so "when" clears the starburst at the baton's right end;
  // the fit width leaves room for that extra margin beyond K.text's 0.22em (only the reel refits)
  const PRO_MR_EM = 0.5, PRO_MR = `${PRO_MR_EM}em`;
  const dv = K.text({
    lines: ['That was all [free].', 'Add [Pro] when you grow.'], size: DV.size, base: DV.b1, pitch: DV.b2 - DV.b1,
    align: 'center', color: C.white, mark: C.violet, maxW: L.dv.max - Math.ceil((PRO_MR_EM - 0.22) * L.dv.size),
  });
  const dvFree = dv.marks[0].el, dvPro = dv.marks[1].el;
  dvPro.style.marginRight = PRO_MR;
  gsap.set(dvPro, { yPercent: 0 }); // re-measure "Pro" at rest (K.text parks the words at yPercent 140)
  const rFree = K.brect(dv.marks[0].r, dv.size), rPro = K.brect(K.rectOf(dvPro), dv.size); // measured with both gaps open
  gsap.set(dvPro, { yPercent: 140 });
  dvPro.style.color = C.white; // "Pro" starts white and unmarked; its gap opens when the baton arrives
  gsap.set(dvPro, { marginLeft: '0em', marginRight: '0em' });

  // tab row: 10 flat pills in tab order, pill 9 = Login Limit's slot (orange "PRO")
  const rowW = 10 * DV.pw + 9 * DV.gap;
  const ck = Math.round(DV.ph * 0.7);
  const pills = Array.from({ length: 10 }, (_, i) => {
    const x = L.cx - rowW / 2 + DV.pw / 2 + i * (DV.pw + DV.gap);
    const box = `<rect x="${-DV.pw / 2}" y="${-DV.ph / 2}" width="${DV.pw}" height="${DV.ph}" rx="${DV.ph / 2}" fill="${i === 8 ? C.orange : C.white}"/>`;
    const mark = i === 8
      ? `<text x="0" y="${(DV.pro * 0.355).toFixed(1)}" text-anchor="middle" font-family="FS" font-weight="700" font-size="${DV.pro}" fill="${C.white}">PRO</text>`
      : K.icon('check', -ck / 2, -ck / 2, ck, C.violet, 3.2);
    const g = K.G(x, DV.tabY, box + mark, K.fxL);
    gsap.set(g, { scale: 0 });
    return g;
  });
  const pill9 = pills[8];

  const dvChip = K.chip('', L.cx, DV.chipY, {
    parent: K.textL, bg: C.white, fg: C.vs, size: DV.chipSize, h: DV.chipH, pad: DV.chipPad,
    html: `${window.ICONS.check.replace('stroke-width="2"', 'stroke-width="3"')}<span>9 of 10 rule tabs free</span>`,
  });

  // starburst behind the "Pro" baton's right end (the ID / end-card motif): it fans out right of the pill and
  // just above its shoulder, its top tips under line 1's baseline and its right tips short of "when"
  const bR = 0.55 * rPro.height;
  const burst = K.G(rPro.left + rPro.width - 0.15 * rPro.height, rPro.top + 0.4 * rPro.height, `<polygon points="${K.burstPts(12, bR, bR * 0.72)}" fill="${C.orange}"/>`, K.fxL);
  gsap.set(burst, { scale: 0 });

  // baton → "free" (B11's exit), white with violet text on the flood
  K.BATON(44.25, rFree, 0.5);
  K.batonColor(44.55, C.white, 0.25);

  K.IN(dv.lines[0].words, 44.95, 0.5, 0.05);
  K.IN(dv.lines[1].words, 45.05, 0.5, 0.05);
  pills.forEach((p, i) => tl.fromTo(p, { scale: 0 }, { scale: 1, duration: 0.25, ease: 'back.out(2)' }, 45.5 + i * 0.05));
  K.pop(dvChip, 46.2, 0.3);

  // handover free → Pro: both words ink while the white baton changes words, then "free" white and "Pro" violet.
  // The baton never crosses the white type: it collapses into the centre of "free", then re-forms from the
  // centre of "Pro" (its edges stay inside Pro's opening gap, clear of "Add" and "when").
  tl.to(baton, { left: rFree.left + rFree.width / 2, width: 0, duration: 0.17, ease: 'power3.in' }, 46.45);
  tl.set(baton, { left: rPro.left + rPro.width / 2, top: rPro.top, height: rPro.height }, 46.62);
  tl.to(baton, { left: rPro.left, width: rPro.width, duration: 0.28, ease: 'power3.out' }, 46.62);
  K.unmark(dvFree, 46.45);
  tl.to(dvPro, { marginLeft: '0.22em', marginRight: PRO_MR, duration: 0.45, ease: 'power3.inOut' }, 46.45);
  tl.set([dvFree, dvPro], { color: C.ink }, 46.45);
  tl.set(dvFree, { color: C.white }, 46.9);
  tl.set(dvPro, { color: C.violet }, 46.9);
  tl.to(pill9, { scale: 1.25, duration: 0.15, ease: 'power2.out' }, 46.55);
  tl.to(pill9, { scale: 1, duration: 0.15, ease: 'power2.inOut' }, 46.7);
  tl.fromTo(burst, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(1.8)' }, 46.95);

  // exit: words, row, chip and starburst go out; the flood shrinks onto the P1 ink disc.
  // Words leave like K.exitText (the baton word sinks with the departing baton, the rest rise) but at the
  // board's tighter stagger: K.exitText's 0.025 / 0.35 s left white words on the P1 disc until 48.43.
  // Words and pills are gone by ≈48.12, before the square cut's shrinking flood bares the white canvas
  // (white pill bodies and white glyphs on the recolouring baton would show as stray PRO pills / glyph slices).
  tl.to(dvPro, { yPercent: 140, duration: 0.3, ease: 'power3.out' }, 47.85);
  tl.to(dv.words.filter((w) => w !== dvPro), { yPercent: -140, duration: 0.22, ease: 'power3.in', stagger: 0.008 }, 47.85);
  tl.to(pills, { scale: 0, duration: 0.2, ease: 'back.in(1.7)', stagger: 0.008 }, 47.85);
  K.unpop(dvChip, 47.88, 0.25);
  tl.to(burst, { scale: 0, rotation: 40, duration: 0.28, ease: 'back.in(1.7)' }, 47.85);
  K.FLOOD_DOWN(K.floodViolet, 47.85, { d: 0.5, hideAt: 48.36 });
  tl.to(K.floodViolet, { fill: C.ink, duration: 0.25, ease: 'none' }, 48.05);

  // ============================================================== P1: PRO, Online fitness 47.80–51.70
  const h1 = K.head(['One account,', '[one device].']);
  const s1 = K.sub('New login wins, oldest signs out');
  const st1 = K.status('Limited');
  const dP1 = K.disc(C.ink);

  K.BATON(47.8, K.markRect(h1), 0.5);
  K.batonColor(48.0, C.violet, 0.25);
  K.tickOn(11, 48.3);
  K.DISC_SET(dP1, 48.33);

  // white / coloured line art on the ink disc; device screens are solid violet with no UI
  // board positions, except the laptop moves in from dx -150 so its screen corner and base clear the disc rim
  // (white line art past the rim would vanish into the white canvas)
  const LX = -130, LY = -70;
  const PX = 200, PY = -50, DOCK = 130;
  const laptop = K.GO(LX, LY, `<rect class="scr" x="-150" y="-95" width="300" height="190" rx="16" fill="${C.violet}" stroke="${C.white}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="-180" y="98" width="360" height="26" rx="13" fill="${C.white}"/>`, K.zMid);
  const scrL = laptop.querySelector('.scr');
  const phone = K.GO(PX, PY, `<rect x="-60" y="-110" width="120" height="220" rx="24" fill="${C.violet}" stroke="${C.white}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="-18" y="-112" width="36" height="12" rx="6" fill="${C.white}"/>`, K.zMid);
  const ring = (dx) => K.GO(dx, DOCK, `<circle r="40" fill="none" stroke="${C.white}" stroke-width="4"/>`, K.zBack);
  const ringL = ring(LX), ringP = ring(PX);
  const ringLc = ringL.querySelector('circle');
  // session token: outer group travels (x/y offsets from the laptop dock), inner group squashes from its base
  const token = K.GO(LX, DOCK, '', K.zTop);
  const tokSq = K.S('g', {}, token);
  tokSq.innerHTML = `<circle r="32" fill="${C.orange}"/>${K.icon('key-round', -18, -18, 36, C.white, 2.6)}`;
  gsap.set(tokSq, { svgOrigin: '0 32' });
  gsap.set([laptop, phone, ringL, ringP, token], { scale: 0 });
  // at dy +250 the chip's ends cross the disc rim (more so with L.chipK in the reel): a 3 px ink ring, invisible
  // on the ink disc, keeps the white pill's edge on the white canvas
  const pChip = K.chipO(PHONE ? 'Premium: 3' : 'Premium: 3 devices', 0, 250, { bg: C.white, fg: C.ink, ring: C.ink, ringW: 3 });

  K.headIn(h1, 48.35);
  tl.fromTo(laptop, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(1.8)' }, 48.4);
  tl.fromTo(ringL, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, 48.5);
  // token pops above the laptop's dock, drops in and clicks
  tl.fromTo(token, { scale: 0, y: -80 }, { scale: 1, y: -80, duration: 0.12, ease: 'back.out(2)' }, 48.7);
  tl.to(token, { y: 0, duration: 0.17, ease: 'power2.in' }, 48.78);
  tl.fromTo(tokSq, { scaleX: 1.18, scaleY: 0.82 }, { scaleX: 1, scaleY: 1, duration: 0.2, ease: 'back.out(3)' }, 48.95);
  tl.to(ringL, { scale: 1.12, duration: 0.1, ease: 'power2.out' }, 48.95);
  tl.to(ringL, { scale: 1, duration: 0.2, ease: 'back.out(2)' }, 49.05);
  K.subIn(s1, 48.85);
  tl.fromTo(phone, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(1.8)' }, 49.05);
  tl.fromTo(ringP, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, 49.1);

  // the new login wins: the token arcs to the phone (peak dy -300); the laptop's dock goes dashed and its screen dims
  const span = PX - LX;
  tl.to(token, { motionPath: { path: [{ x: 0, y: 0 }, { x: span / 2, y: -300 - DOCK }, { x: span, y: 0 }], curviness: 1.2 }, duration: 0.45, ease: 'power2.inOut' }, 49.4);
  tl.set(ringLc, { attr: { 'stroke-dasharray': '12 9.4' } }, 49.45);
  tl.to(scrL, { fill: C.band, duration: 0.2, ease: 'none' }, 49.45);
  tl.fromTo(tokSq, { scaleX: 1.2, scaleY: 0.8 }, { scaleX: 1, scaleY: 1, duration: 0.22, ease: 'back.out(3)' }, 49.85);
  tl.to(ringP, { scale: 1.12, duration: 0.1, ease: 'power2.out' }, 49.85);
  tl.to(ringP, { scale: 1, duration: 0.2, ease: 'back.out(2)' }, 49.95);
  K.SPARK(49.85, ...K.P(PX + 64, PY - 112));
  K.STATUS(st1, 49.85);
  K.pop(pChip, 49.95);

  // hold: the token bobs once
  tl.to(token, { y: -6, duration: 0.3, ease: 'sine.inOut' }, 50.45);
  tl.to(token, { y: 0, duration: 0.3, ease: 'sine.inOut' }, 50.75);

  // exit (the baton stays on "one device"; segment i moves it at 51.25)
  K.BEAT_OUT(51.25, h1, s1, st1);
  tl.to([laptop, ringL, phone, ringP, token], { scale: 0, duration: 0.28, ease: 'back.in(1.7)', stagger: 0.03 }, 51.25);
  K.unpop(pChip, 51.4, 0.28);
};
