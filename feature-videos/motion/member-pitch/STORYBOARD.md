# Member Access pitch storyboard

This is the final merged storyboard for `qa/feature-videos/motion/member-pitch/`. It is a voiceless motion-graphics sales pitch for ArraySubs **Member Access & Content Gate**, built as one seekable GSAP timeline with three cuts. It reuses the vocabulary in `home-pitch/STORYBOARD.md` and the helpers in `bf-pitch/pitch.js`. Layout values were checked against the `L` table in `bf-pitch/pitch.js`.

**Story.**
- **Act 1 (the visitor):** one shopper hits a locked recipe, gets the right message, is sent to the plans page, joins, and picks up drip lessons, member prices, free shipping and bonus files.
- **Breakdown:** the view turns to the store owner.
- **Act 2 (the owner):** site-wide rules for a members area, members-only products, a hidden trade catalog and roles.
- **Pro:** a divider, then two Pro beats.
- **End card.**

Every beat names a business in the use-case chip.

Base: the gate-journey board. Grafts and fact fixes are listed in §10.

---

## 0. Spec

| Item | Value |
|---|---|
| Cuts | Wide 1920×1200 (default), square 1080×1080 (`?layout=phone`), reel 1080×1920 (`?layout=reel`). All three come from one timeline |
| Frame rate | 30 fps |
| Length | **60.20 s = 1806 frames (0–1805).** The video ends on a held end card with no loop. Close the timeline with `tl.set({}, {}, 60.20)` |
| Music grid | 141.18 BPM. A bar is 1.70 s (51 frames) and a beat is 0.425 s. **Bar 0 = 2.40 s (frame 72).** Every section starts on a bar line |
| Sound | No voice. Original score, with sound effects on the video event times in §5 |
| Poster | Frame 0: the centred violet marker "members only." with an open padlock on its shoulder |
| Order | Hook → Identity → **Act 1, the visitor (Free):** B1–B7 → Breakdown → **Act 2, the owner (Free):** B8–B11 → Divider → **Pro:** P1–P2 → End card |
| Tiers | FREE chip on B1–B11. PRO chip on P1–P2 |
| Content | Kinetic type, flat shapes, palette colours and simple flat objects. Chips and pills are type on shapes |
| Not allowed | Screenshots, app windows, admin panels, editor sidebars, browser chrome, mock UI, UI on device screens, gradients, shadows, 3D, blur, opacity fades |
| Prices | None. No Pro price, "from" price, Pro discount or saving appears. "15% off" (B6) is an example of a store's own member price |

---

## 1. Global system

### 1.1 Layout per cut (from `bf-pitch/pitch.js` `L`)

| Element | Wide 1920×1200 | Square 1080×1080 | Reel 1080×1920 |
|---|---|---|---|
| Text x | 192 (column 192–1064) | 72 | 80 |
| Chip row top (tier chip + use-case chip) | 268 | 140 | 300 |
| Headline: size, line 1 / line 2 baselines, max width, floor | 120, 508 / 618, 872, 110 | 112, 332 / 435, 936, 96 | 124, 520 / 634, 920, 100 |
| Sub: size, baseline, max width | 52, 730, 872 | 54, 512, 936 | 56, 740, 920 |
| Status row top (96 tall) | 816 | 548 | 790 |
| Scene | Disc centre (1440, 620), r 340 | Scene ×0.58 centred on (540, 862), `chipK` 1.45 | Scene ×0.9 centred on (540, 1290), `chipK` 1.1. `objClip` at y 230 |
| Flood scale | 4.7 | 5.6 | 5.0 |
| Ticks: left, top, dot, gap, active width, Pro split | 192, 1104, 14, 16, 56, 24 | 72, 1036, 10, 10, 36, 14 | 80, 1690, 12, 12, 44, 18 |
| Dot grid; orange circle; violet ring | (1650, 1036); (1880, 30) r 260; r 190 sw 40 | (906, 970); (1048, 14) r 170; r 112 sw 28 | (880, 1690); (1050, 24) r 230; r 150 sw 34 |
| Hook: size, "Make it" baseline, marker baseline, drop | 168, 615, 700, 70 | 118, 492, 562, 50 | 118, 880, 950, 50 |
| Centred cards, `L.dv` (ID, BR): size, line 1 base, pitch, max width | 120, 540, 120, 1520 | 84, 492, 96, 980 | 90, 900, 104, 980 |
| ID sub baseline / module chip centre | 770 / 880 | 680 (size 48) / 790 | 1110 (size 50) / 1230 |
| Divider: line baselines / tab row centre / chip centre | 470, 590 / 760 / 860 | 400, 496 / 620 / 690 | 800, 904 / 1000 / 1090 |
| End card: wordmark, tagline, pill rows (centres) | 72 @ 410; 112 @ 590; pills 46 px, 88 tall, rows 712 and 808 | 56 @ 330; 80 @ 470; pills 40 px, 76 tall, rows 580, 672 and 764 | 60 @ 720; 86 @ 870; pills 40 px, 76 tall, rows 990, 1082 and 1174 |
| Squiggle | `L.squig` (230, 900, w 220) | (96, 770, w 180) | (110, 1160, w 200) |

**Scene coordinates.** All scene positions are **(dx, dy) offsets from the disc centre (1440, 620)** in wide pixels. The square and reel cuts apply the scene transform.
- **Safe box:** dx −430…+430, dy −380…+330.
- Keep scene items centred at dy ≤ +300.
- Keep anything above dy −330 left of dx +200, which keeps it clear of the orange circle.
- Scene chips grow by `chipK` in the square cut. Long chips get a short label there (see §9).

### 1.2 Type

| Role | Spec |
|---|---|
| Hook | Funnel Display 700, 168, tracking −0.045em, line-height 0.92, centred |
| Beat headline | Display 700, 120, auto-fit to the floor, ink. Every line is 15 characters or fewer |
| Centred cards (ID, BR, D) | Display 700. White on floods, ink on white |
| Wordmark | Display 700, 72, ink, plain type |
| Sub | Funnel Sans 600, 52, `#262626`, tracking −0.01em. `#EFE8FE` on the ink flood. Every sub is 34 characters or fewer |
| Status word | Sans 700, 50. Pill 96 tall, padding 0 36, Lucide icon 48 at stroke 2 |
| Tier chip | Sans 700, 44, uppercase, +0.09em, 76 tall, padding 0 28. FREE: white fill, 4 px ink ring, ink text. PRO: `#7E43F6` fill, white text. On the violet flood, PRO is white with violet text |
| Use-case chip | Sans 700, 40, sentence case, 76 tall, padding 0 26, Lucide icon 36 with a 12 gap. `#EFE8FE` fill, `#6A38CF` text. Sits 16 px right of the tier chip on the same row. The widest label, "Template library", ends near x 850 (wide) |
| Scene chips | Sans 700, 44, 80 tall (×`chipK`) |
| End pills | Sans 700, 46, 88 tall, padding 0 36. Pills, not buttons |

**The baton.** One `#baton` div is the marker for the whole piece.
- The word on it is white. Punctuation sits outside it in ink.
- Default colour is violet.
- It turns **orange** on B1 "locked" (swap at 5.45, back at 9.00) and on B10 "out of sight" (swap at 37.90, back at 41.30).
- It is **white with violet text** on the violet divider flood.
- Colour changes are hard `batonSwap` cuts, made while the baton is moving between words.

### 1.3 Colour tokens

| Token | Hex | Token | Hex |
|---|---|---|---|
| violet | `#7E43F6` | ink | `#14100B` |
| violet-strong (vs) | `#6A38CF` | ink-3 | `#262626` |
| tint | `#EFE8FE` | p2 | `#F2F2F2` |
| orange | `#FF4D00` | p3 | `#E7E7E7` |
| peach | `#FFE3D5` | line | `#DCDCDC` |
| orange text (otext) | `#A13504` | dot | `#C7AEFB` |
| dim violet | `#39225D` | flood pending tick | `#AB85F9` |

**Colour rules:**
- Objects on light discs have 8 px ink outlines with round joins. On ink discs, line art is white or coloured with no ink outline.
- Every `#FF4D00` fill carries white text or a white icon.
- Every flip is a flat scaleX flip: 1→0 (power2.in 0.15), swap, then 0→1 (power2.out 0.15).

### 1.4 Persistent layer

**Layers, back to front:** white canvas, **floodL**, violet ring, dot grid, orange circle, disc, objects, scene chips, effects, baton, text, ticks. The ink flood (ID) and the violet flood (D) live in floodL, under the motifs, so the corner shapes stay visible on both.

**Violet ring:** two 120° arcs that rotate 0→360° with ease `none` over 0.00–60.20. It turns white during 44.70–44.90 (on the violet flood) and back to violet during 48.10–48.30.

**Orange circle heartbeat:** scale 1→1.035 (power2.out 0.20), then back to 1 (power2.inOut 0.35). It runs at:
0.68, 2.40, 3.10, 6.55, 9.95, 13.35, 16.75, 20.15, 23.55, 26.95, 30.20, 31.30, 32.05, 35.45, 38.85, 42.25, 45.55, 48.30, 49.05, 52.45, 55.10, 55.75, 57.65, 59.35.

**Dot grid:** 5×3 dots. Each dot scales 1→1.6→1 (sine.inOut 0.40), staggered 0.03 from the left. It runs at the same times, except 57.65 and 59.35.

**Progress ticks.** There are 13 ticks in groups **7 | 4 | 2**.
- The act gap before tick 8 (index 7) is half the split: 12 / 8 / 10 px.
- The Pro gap before tick 12 (index 11) is the full split: 24 / 14 / 18 px.
- Pending ticks are `#DCDCDC`. The active tick is a violet pill. Done ticks are violet dots.

| Time | Tick change |
|---|---|
| Each beat start | `tickOn(i)` |
| 29.20–31.30 (BR) | Tick 7 is done and none is active |
| 44.60–44.85 | Violet flood: done ticks turn white and pending ticks turn `#AB85F9` |
| 48.25 | Ticks return to normal colours |
| 55.10 | Flourish |

**Tier chip:**

| Time | Change |
|---|---|
| 5.85 | FREE pops |
| 29.20 | FREE unpops |
| 31.35 | FREE pops again |
| 46.60–46.90 | Flips to PRO (white fill, violet text) |
| 48.05–48.30 | Flips to violet fill, white text |
| 54.70 | Unpops |

**Use-case chip:** hidden during H, ID, BR, D and E.

### 1.5 Status pills (event words, never subscription statuses)

| Beat | Word | Lucide | Fill / text |
|---|---|---|---|
| B1 | Locked | `lock` | ink / white |
| B2 | Tailored | `message-square-text` | tint / vs |
| B3 | Redirected | `signpost` | peach / otext |
| B4 | Unlocked | `lock-open` | violet / white |
| B5 | Dripped | `calendar-clock` | white, 4 px violet ring / vs |
| B6 | Discounted | `badge-percent` | peach / otext |
| B7 | Delivered | `file-down` | tint / vs |
| B8 | Covered | `folder-lock` | white, 4 px violet ring / vs |
| B9 | Reserved | `shopping-cart` | violet / white |
| B10 | Hidden | `eye-off` | ink / white |
| B11 | Assigned | `user-check` | peach / otext |
| P1 | Limited | `monitor-smartphone` | ink / white |
| P2 | Qualified | `badge-check` | violet / white |

### 1.6 Use-case chips

| Beats | Label | Icon |
|---|---|---|
| B1, B2 | Recipe club | `chef-hat` |
| B3, B4 | Yoga studio | `flower-2` |
| B5 | Online course | `graduation-cap` |
| B6 | Coffee club | `coffee` |
| B7 | Template library | `layout-template` |
| B8 | Membership site | `key-round` |
| B9 | Wine club | `wine` |
| B10 | B2B wholesale | `warehouse` |
| B11 | Community forum | `messages-square` |
| P1 | Online fitness | `dumbbell` |
| P2 | Software team | `code` |

**Chip motion:**
- `USE_IN(T)`: scale 0.6→1, back.out(1.6) 0.35.
- `USE_FLIP(T, label, icon)`: a flat flip, done by T+0.30.
- `USE_PULSE(T)`, used when the business repeats: scale 1→1.06 (power2.out 0.14), then back to 1 (power2.inOut 0.30).
- `USE_OUT(T)`: scale→0, back.in(1.7) 0.25.

### 1.7 Recurring flat objects

**VISITOR (the hero of Act 1).** Its origin is the feet centre. The head is a circle r 40 spanning y −135…−55. The body is a shoulder dome 150 wide and 70 tall, ending at y 0.

| State | Look |
|---|---|
| Guest | White fills, 8 px ink outline |
| Signed in (B2–B3) | Adds an ink check badge (Ø48 with a white 6 px check) at (50, −60) |
| Member (B4–B7) | Fills turn violet. An orange star badge (Ø52, 5 px ink ring, white `star`) at (40, −40) replaces the check badge. On the ink disc the outline turns white |

**Other objects:**
- **PAGE:** white sheet, r 22, ink 8, with a 60 px folded corner at the top right in `#E7E7E7`. Text bars are `#E7E7E7`, 14 tall, radius 7.
- **PADLOCK:** violet body, r 30, ink 8. White keyhole (Ø36 plus an 18×40 slot). Ink shackle with a 28 px stroke, raised 26 px when open.
- **LOCK BADGE:** Ø60 (Ø76 on pages), white, 5 px ink ring, ink `lock` icon.
- **Accents:** 12-point `#FF4D00` starburst; ink squiggle (14 px, 3 waves); SPARK (three orange strokes).

### 1.8 Motion macros

| Macro | Behaviour |
|---|---|
| `HEAD_IN(T)` | Line 1 at T, line 2 at T+0.10. Words rise yPercent 140→0, expo.out 0.55, stagger 0.045. **Landed by T+0.70** |
| `SUB_IN(T)` | yPercent 140→0, power3.out 0.45 |
| `STATUS(T)` | Icon disc pops (back.out(2) 0.30). Pill grows scaleX from the left at T+0.08. Word wipes in at T+0.15. **Done T+0.35** |
| `TEXT_OUT(T)` | `exitText`: the baton word sinks into the pill, other words rise out (power3.in 0.35, stagger 0.025). Also `subOut` and `STATUS_OUT` |
| `BATON(T, rect)` | Tweens to the next marked word, power3.inOut 0.50 |
| `IRIS(T, hex, ox, oy)` | New disc scales 0→1 from the origin (expo.out 0.60). The old disc hides at T+0.60 |
| `SPARK(T, x, y)` | Pops (expo.out 0.30), holds 0.15, retracts with DrawSVG (power2.in 0.20), then hides |
| `STAMP(T, el)` | Scale 1.6→1, back.out(2.2) 0.25–0.30 |
| `RING_SPARK(T)` | 12 orange 14 px strokes from r 372 to r 432 around the disc. Scale 0.9→1 (expo.out 0.30), hold 0.10, retract, hide at T+0.62 |
| `FLOOD_UP(T, x, y, hex)` / `FLOOD_DOWN(T, disc)` | A floodL circle tweens `attr {cx, cy, r}` between a point or the current disc and full cover (distance to the farthest corner + 24). Scene points map to the stage as x = sx + dx·s, y = sy + dy·s |
| `pop` / `unpop` | back.out(1.6) 0.35 / back.in(1.7) 0.30 |
| `rimClip` / `clipDisc` / `clipOff` | As in bf-pitch. `rimClip` applies only to square and reel drops through the white gap |

Idle during holds: one bob of the hero object (y 0→−6→0, sine). Text never moves while it is held.

### 1.9 Beat template (3.40 s beat, T on a bar line)

| Offset | Action |
|---|---|
| T−0.45 | BATON moves to this beat's word during the previous exit |
| T | IRIS, `tickOn`. USE_FLIP or USE_PULSE at T+0.05 |
| T+0.05 | HEAD_IN, landed T+0.75 |
| T+0.05–0.55 | Hero object comes in |
| T+0.50 | SUB_IN |
| T+0.55–1.20 | Main action. It finishes as the pill lands |
| ≈T+1.25 | STATUS (done ≈T+1.60) and one SPARK |
| Until T+2.95 | Hold. Headline readable about 2.2 s, pill 1.05–1.35 s |
| T+2.95 | TEXT_OUT. Objects leave over 0.30–0.40 |

---

## 2. Master beat table

`[ ]` marks the word on the baton.

| # | Time (s) | Frames | Bars | Tier | Use case | Headline | Sub | Status | Disc |
|---|---|---|---|---|---|---|---|---|---|
| H | 0.00–2.40 | 0–71 | pickup | — | — | "Make it" / "[members only]." | — | — | none |
| ID | 2.40–5.80 | 72–173 | 0–1 | — | — | "Memberships for" / "[WooCommerce]." | Inside ArraySubs. No extra plugin. | chip "Member Access & Content Gate" | ink flood |
| B1 | 5.80–9.20 | 174–275 | 2–3 | FREE | Recipe club | "Free teaser," / "rest [locked]." | Block, Elementor or shortcode | Locked | tint |
| B2 | 9.20–12.60 | 276–377 | 4–5 | FREE | Recipe club | "[Right message]," / "right visitor." | Each gets the right next step | Tailored | peach |
| B3 | 12.60–16.00 | 378–479 | 6–7 | FREE | Yoga studio | "Not a member?" / "Sent to [plans]." | A plans page or any URL you pick | Redirected | p2 |
| B4 | 16.00–19.40 | 480–581 | 8–9 | FREE | Yoga studio | "They join." / "Classes [open]." | Ends on lapse, back on renewal | Unlocked | tint |
| B5 | 19.40–22.80 | 582–683 | 10–11 | FREE | Online course | "New lessons" / "[week by week]." | Timed from each member's signup | Dripped | peach |
| B6 | 22.80–26.20 | 684–785 | 12–13 | FREE | Coffee club | "Member prices," / "[free shipping]." | One rule, no coupon code | Discounted | p2 |
| B7 | 26.20–29.60 | 786–887 | 14–15 | FREE | Template library | "[Bonus files]" / "in My Account." | Links recheck access on every use | Delivered | ink |
| BR | 29.60–31.30 | 888–938 | 16 | — | — | "You build it." / "[No code]." | — | — | none (white) |
| B8 | 31.30–34.70 | 939–1040 | 17–18 | FREE | Membership site | "One rule locks" / "[/members/]." | Signup and preview pages stay open | Covered | peach |
| B9 | 34.70–38.10 | 1041–1142 | 19–20 | FREE | Wine club | "Reserve wines," / "[members] only." | Everyone sees it. Members buy it. | Reserved | tint |
| B10 | 38.10–41.50 | 1143–1244 | 21–22 | FREE | B2B wholesale | "Trade catalog," / "[out of sight]." | Gone from listings and sitemaps | Hidden | p2 |
| B11 | 41.50–44.90 | 1245–1346 | 23–24 | FREE | Community forum | "Plan starts," / "[role] follows." | Forum tools follow the billing | Assigned | peach |
| D | 44.90–48.30 | 1347–1448 | 25–26 | FREE→PRO | — | "That was all [free]." / "Add [Pro] when you grow." | tab row + chip "9 of 10 rule tabs free" | — | violet flood |
| P1 | 48.30–51.70 | 1449–1550 | 27–28 | **PRO** | Online fitness | "One account," / "[one device]." | New login wins, oldest signs out | Limited | ink |
| P2 | 51.70–55.10 | 1551–1652 | 29–30 | **PRO** | Software team | "Unlock by what" / "[plans include]." | Team Seats add up across plans | Qualified | tint |
| E | 55.10–60.20 | 1653–1805 | 31–33 | — | — | "ArraySubs" + "Make it [members only]." | Pills: No second membership plugin · 5 ways to gate content · 9 of 10 rule tabs free | — | none |

**Transitions:**

| Change | Transition |
|---|---|
| H → ID | The padlock bursts into the ink flood (main drop) |
| ID → B1 | The flood contracts into the tint disc |
| B1 → B2 | The page carries over. Peach iris from the padlock |
| B2 → B3 | The page drops out. Grey iris |
| B3 → B4 | The page, ticket and visitor carry over. Tint iris |
| B4 → B5 | The visitor walks to the track. Peach iris |
| B5 → B6 | Grey iris |
| B6 → B7 | The truck drives off and the member hops up. Ink iris |
| B7 → BR | The disc scales out to white |
| BR → B8 | Peach iris plus RING_SPARK (second drop) |
| B8 → B9 | Tint iris |
| B9 → B10 | The scene pushes left. The shelf pushes in over a grey iris |
| B10 → B11 | Peach iris |
| B11 → D | Violet flood |
| D → P1 | The flood contracts onto the ink disc |
| P1 → P2 | Tint iris |
| P2 → E | The disc scales out |

---

## 3. Beat by beat

### H: hook, 0.00–2.40

**Frame 0 (poster):**
- "[members only]." in Display 168, centred on x 960, baseline 700. The baton is behind "members only" (white text); "." is ink.
- PADLOCK at ×0.5 (body 100×84) on the baton's top edge at (baton right −70, baton top −34). It is rotated 10° with the shackle open.
- Orange starburst, Ø200, behind the padlock.
- Ink squiggle at `L.squig`.
- No disc and no chips. All ticks pending.
- Square and reel use 118 px type; the padlock scales by 118/168.

| Time | Action |
|---|---|
| 0.08–0.46 | Marker group, baton, padlock and starburst move y +70 (square and reel +50), power3.inOut 0.38 |
| 0.26–0.68 | "Make it" (168, ink, baseline 615) falls in: yPercent −140→0, expo.out 0.42, stagger 0.06 |
| 0.46–0.83 | Baton squash: scaleY 0.92 (power2.in 0.07), then back.out(3) 0.30, from the bottom |
| 0.30–0.75 | Starburst rotates 0→30° and scales 1→1.12→1 |
| 0.35–0.95 | Squiggle wiggles ±6° (wig4 0.60) |
| 0.92–1.07 | **Shackle snaps shut:** y −26→0, back.out(3) 0.15. Padlock rotates 10→0°. SPARK at the padlock's top-right at 0.98 |
| 1.07–1.85 | Hold |
| 1.85–2.15 | `exitText` on both lines. Squiggle undraws. Starburst scales to 0 with rotation +40° (back.in(1.7) 0.30) |
| 1.90–2.25 | Padlock moves to frame centre and scales 0.5→1. Baton collapses scaleX→0 toward it (power3.in 0.30) |
| 2.25–2.40 | Anticipation: padlock scales 1→0.9 (power2.in 0.15) |
| **2.40** | **DROP.** Shackle flies up (y −120, rotation −30°). Body pops to 1.25, then 0 (back.in 0.15). `FLOOD_UP(2.40, padlock centre, ink)`, expo.out 0.55, covers by 2.95 |

### ID: identity, 2.40–5.80 (ink flood, centred, motifs visible)

| Time | Action |
|---|---|
| 2.45–2.90 | Baton re-forms on "WooCommerce" from a zero-width rect at the padlock point. Violet, power3.inOut 0.45 |
| 2.50 / 2.60 | "Memberships for" / "[WooCommerce]." rise in white. Landed 3.10 |
| 2.70–3.10 | Orange starburst, Ø180, behind the baton's right end: rotation −30→0°, back.out(1.8) 0.40 |
| 2.80–3.25 | Violet squiggle draws under line 2 |
| 3.05 | Sub "Inside ArraySubs. No extra plugin." rises in `#EFE8FE` |
| 3.45–3.80 | Module chip **"Member Access & Content Gate"** pops (tint fill, vs text, `lock-keyhole`) |
| 4.10 | Bar 1 accent: chip pulses 1→1.06→1 and the starburst turns +20° |
| 3.80–5.20 | Hold |
| 5.20–5.50 | Words exit (yPercent −140, stagger 0.015). Sub exits. Chip and starburst scale to 0. Squiggle undraws |
| 5.20–5.70 | BATON → B1 "locked". `batonSwap` to orange at 5.45 |
| 5.30–5.80 | `FLOOD_DOWN` into the B1 disc (expo.inOut 0.50). Recolours ink→tint during 5.45–5.75. Swaps for the discL tint disc at 5.80 |

### B1: FREE, Recipe club, teaser and lock, 5.80–9.20

**Feature:** the Restricted Content block. The same message-only partial gate exists as an Elementor container and as the shortcode.

**Objects:**
- **PAGE**, 320×420, at (+40, −20). Contents, relative to the page centre:
  - Peach photo block, 240×90, at (0, −130), with an orange bowl semicircle and two violet garnish dots.
  - Teaser bars, 240 / 240 / 170 wide, at y −55, −25 and +5.
  - Members block, 260×150, r 18, tint with three violet bars, at (0, +115).
- **Cover:** violet, 260×150, over the members block.
- **PADLOCK:** white body, ink 6, ink 16 px shackle, centred on the cover.
- **VISITOR** (guest) at (−300, +190).

| Time | Action |
|---|---|
| 5.80 | Disc in place. tickOn(0) |
| 5.85 | FREE chip pops. HEAD_IN; landed 6.55 |
| 5.85–6.35 | Page rises y +320→0, back.out(1.4) 0.50 (rimClip) |
| 5.95 | USE_IN "Recipe club" |
| 6.10–6.40 | Photo block and bars draw (scaleX from the left, stagger 0.04) |
| 6.15–6.55 | Visitor hops in from dx −560 (power2.out 0.40, y arc −50) and squashes on landing |
| 6.30 | SUB_IN "Block, Elementor or shortcode" |
| 6.55–6.85 | Cover slides down over the members block (scaleY 0→1 from its top, power3.inOut) |
| 6.75–7.05 | Padlock pops onto the cover, shackle open |
| 6.85–7.10 | Visitor leans in and recoils (x +18 → −10 → 0, wig3) |
| 6.95–7.10 | Shackle snaps shut. SPARK at (+130, +40) at 6.98 |
| 7.05 | STATUS "Locked". Done 7.40 |
| 7.40–8.75 | Hold. Visitor bobs |
| 8.75 | TEXT_OUT. Page, cover and padlock stay on screen |
| 8.75–9.25 | BATON → "Right message". `batonSwap` to violet at 9.00 |

**Do not show:** a redirect from the block. Blocks, containers and the shortcode show a message only.

### B2: FREE, Recipe club, guest vs signed-in message, 9.20–12.60

**Objects:**
- The page group moves to (+170, +40) at ×0.72.
- **Bubble:** 380×180, r 40, white, ink 8, centred (−110, −190). Its tail runs from the bottom-right corner to the padlock.
- **Version 1** (guest): two bars plus a **"Sign in"** chip (violet fill, white text, `log-in`).
- **Version 2** (signed in): two bars plus a **"See plans"** chip (orange fill, white text, `ticket`).
- The visitor stays at (−300, +190).

| Time | Action |
|---|---|
| 9.20 | IRIS peach from the padlock (+40, +115). tickOn(1). USE_PULSE |
| 9.20–9.60 | Page group moves and scales, power3.inOut 0.40 |
| 9.25 | HEAD_IN. "[Right message]," auto-fits to about 119 px. Landed 9.95 |
| 9.40–9.75 | Bubble pops from its tail point, back.out(1.7) 0.35 |
| 9.60–9.80 | Bars draw. "Sign in" chip pops at 9.70 |
| 9.70 | SUB_IN "Each gets the right next step" |
| 9.95–10.20 | Visitor signs in: check badge pops (back.out(2.4) 0.25), body squashes |
| 10.15–10.45 | Bubble flat-flips to version 2 ("See plans") |
| 10.45 | SPARK at the bubble's top-right. STATUS "Tailored". Done 10.80 |
| 10.80–12.15 | Hold |
| 12.15 | TEXT_OUT. Bubble scales into its tail (back.in 0.30) |
| 12.15–12.50 | Page group drops y +460, power3.in 0.35 (clipDisc 12.15–12.55) |
| 12.15–12.65 | BATON → "plans" |

**Do not show:**
- Message paragraphs or placeholders.
- A signed-in customer being asked to sign in again.

### B3: FREE, Yoga studio, page gate redirect to plans, 12.60–16.00

**Objects:**
- **Class page**, 280×360, at (−140, −70). It has a `#DCDCDC` play disc (Ø120, white triangle) and two bars. A Ø76 LOCK BADGE sits at its top-right corner.
- **Redirect arrow:** ink, 16 px, round caps. Runs (+10, −230) → (+130, −330) → (+200, −60), arrowhead pointing down.
- **Plan tickets:**
  - Back ticket: peach, 260×150, r 20, at (+228, +12), rotated 8°.
  - Front ticket: orange, 260×150, at (+210, +30), rotated −4°. White "Join" (Display 700 64), side notches, dashed white perforation. No price.

| Time | Action |
|---|---|
| 12.60 | IRIS p2. tickOn(2) |
| 12.65 | USE_FLIP "Yoga studio". HEAD_IN; landed 13.35 |
| 12.65–13.10 | Class page drops in, y −320→0, back.out(1.6) 0.45 (rimClip). Lock badge pops at 12.95 |
| 12.90–13.20 | Visitor walks to (−250, +200) and bumps the page at 13.15 (wig3 ±14) |
| 13.10 | SUB_IN "A plans page or any URL you pick" |
| 13.20–13.55 | Arrow draws (DrawSVG, power2.inOut 0.35). Arrowhead pops at 13.52 |
| 13.30–13.60 | Tickets pop, back.out(1.8) 0.30, stagger 0.06 |
| 13.45–13.85 | Visitor hops on a MotionPath (−250, +200) → (0, +150) → (+210, +290) and squashes on landing |
| 13.85 | STATUS "Redirected". Done 14.20. SPARK at the ticket's top-right at 13.88 |
| 14.20–15.55 | Hold. Front ticket sways ±3° |
| 15.55 | TEXT_OUT. Arrow undraws. Back ticket scales to 0. Page, front ticket and visitor carry into B4 |
| 15.55–16.05 | BATON → "open" |

**Do not show:**
- A return arrow after sign-in. The page-gate redirect does not bring the visitor back.
- A 403 page.
- A login screen.

### B4: FREE, Yoga studio, join and unlock, 16.00–19.40

**Objects:**
- The class page moves to (+120, +10) at ×1.15.
- The ticket moves to (−230, −190) at ×0.75, rotated −8°.
- **Stamp:** Ø100 violet, 6 px ink ring, white check.
- **Chip "Active":** white fill, 3 px ink ring, Ø16 violet dot, at (−230, −80).
- **Orange play ring:** 8 px, around the play disc.

| Time | Action |
|---|---|
| 16.00 | IRIS tint. tickOn(3). USE_PULSE. **Music lift** |
| 16.00–16.40 | Page and ticket move, power3.inOut 0.40 |
| 16.05 | HEAD_IN; landed 16.75 |
| 16.40–16.70 | STAMP the check stamp onto the ticket |
| 16.50 | SUB_IN "Ends on lapse, back on renewal" |
| 16.55–16.85 | "Active" chip pops |
| 16.70–17.00 | `VISITOR_FLIP` guest → member |
| 16.95–17.35 | The page's lock badge pops off (y −70, rotation 25°, 0.10), then falls y +520 (clipDisc 17.05–17.45) |
| 17.00–17.20 | Play disc turns `#DCDCDC`→violet. Triangle bumps 1→1.25→1 |
| 17.10–17.40 | Visitor hops to (−120, +260) |
| 17.15–17.45 | Play ring draws (r 66), then scales out to r 104 |
| 17.28 | SPARK at the page's top-right |
| 17.45 | STATUS "Unlocked". Done 17.80 |
| 17.80–18.95 | Hold |
| 18.95 | TEXT_OUT. Page, ticket, stamp and chip scale to 0 (stagger 0.03). Visitor shrinks to ×0.62 and moves to (−220, +150) |
| 18.95–19.45 | BATON → "week by week" |

**Do not show:**
- A price on the ticket.
- Pause or grace-day mechanics.

### B5: FREE, Online course, drip lessons, 19.40–22.80

**Feature:** Post Types rule Timing, with "Show with lock icon".

**Objects:**
- **Track:** ink, 12 px, from dx −220 to +220 at dy +150.
- **Lesson cards:** 170×130, r 20, at dx −220 / 0 / +220, dy −10.
  - Card 1: white with a violet play triangle.
  - Cards 2 and 3: `#E7E7E7` with `#DCDCDC` triangles and a LOCK BADGE at (+70, −58).
- **Node chips** at dy +240 (40 px, 76 tall): "Signup" (white, ink ring), "Day 7" (tint / vs), "Day 14" (white, ink ring).
- **Fill:** violet, 20 px.

| Time | Action |
|---|---|
| 19.40 | IRIS peach. tickOn(4) |
| 19.45 | USE_FLIP "Online course". HEAD_IN; landed 20.15 |
| 19.50–19.90 | Track draws |
| 19.55–19.95 | Cards pop (back.out(1.8) 0.35, stagger 0.08). Lock badges pop at 19.75 |
| 19.70–20.05 | Node chips pop, stagger 0.08 |
| 19.90 | SUB_IN "Timed from each member's signup" |
| 19.95–20.40 | Fill runs to card 2 (power2.inOut 0.45). The member walks along the track with two 12 px hops |
| 20.40–20.80 | Card 2's lock badge pops off and falls (clipDisc 20.50–20.85) |
| 20.40–20.70 | Card 2 flat-flips open (white fill, violet triangle). "Day 7" turns violet with white text, bump 1→1.1→1 |
| 20.50 | SPARK at card 2 |
| 20.70 | STATUS "Dripped". Done 21.05. Card 3 ("Day 14") stays locked |
| 21.05–22.35 | Hold |
| 22.35 | TEXT_OUT. Cards, chips and badges scale to 0. Track and fill undraw. Member moves to (−330, +200) at ×0.8 |
| 22.35–22.85 | BATON → "free shipping" |

**Do not show:**
- A "Day 0" setting. Lesson 1 simply has no Timing.
- Calendar dates.
- LMS names.
- Drip on a page gate or block.

### B6: FREE, Coffee club, member price and free shipping, 22.80–26.20

**Feature:** one Discount rule gives both perks. Free shipping is a toggle inside it.

**Objects:**
- **Coffee bag** at (−150, −20): violet, 200×270, r 24, ink 8. Crimped white top strip, 34 tall, with a zigzag top edge. Orange Ø100 label with a flat white bean (ellipse 40×56 with an orange centre curve).
- **Tag:** orange, 220×100, r 20, white Ø14 hole, white **"15% off"** (Sans 700 48). Hangs at (+50, −170) on a 4 px ink string from the bag's top-right corner.
- **Chip "Member Price":** violet fill, white text, at (+60, −300).
- **Truck** at (+150, +200): white cargo box 200×130 with a violet stripe, peach cab 110×100 with a tint window, ink Ø60 wheels with white hubs, ink 8.
- **Rate chip** at (+170, +60): **"Flat rate"** (white, 3 px ink ring) flips to **"Free for members"** (violet fill, white text).
- The member stands at (−330, +200), ×0.8.

| Time | Action |
|---|---|
| 22.80 | IRIS p2. tickOn(5) |
| 22.85 | USE_FLIP "Coffee club". HEAD_IN; landed 23.55 |
| 22.85–23.30 | Bag rises, back.out(1.4) 0.45 (rimClip) |
| 23.05–23.65 | Tag swings in: scale 0→1 (0.15), then rotation −40→0° (wig3 0.60) |
| 23.20–23.50 | "Member Price" chip pops |
| 23.30 | SUB_IN "One rule, no coupon code" |
| 23.45–23.95 | Truck drives in from dx +760 (expo.out 0.50), wheels turning 360° (clipDisc 23.40–23.95) |
| 23.70–24.00 | "Flat rate" chip pops |
| 24.00–24.30 | Rate chip flat-flips to "Free for members". Member hops once (y −24, back.out(3) 0.25) |
| 24.30 | SPARK at the chip. STATUS "Discounted". Done 24.65 |
| 24.65–25.75 | Hold. Truck idles (3 px bob). Tag sways ±3° |
| 25.75 | TEXT_OUT. Truck drives off x −1000 (power3.in 0.40; clipDisc 25.70–26.20) while the member hops up to (−340, −40) at ×0.9 (MotionPath 0.40). Bag drops. Tag and chips scale to 0 |
| 25.75–26.25 | BATON → "Bonus files" |

**Do not show:**
- Currency amounts or struck-through prices.
- A coupon field or stacked discounts.
- Free shipping for everyone.

### B7: FREE, Template library, member downloads, 26.20–29.60 (ink disc, no ink outlines)

**Objects:**
- **Three file sheets**, 150×190, r 14, 36 px folded corners, at (−150, −60), (0, −80) and (+150, −60). White with a 40 px header band (violet, orange or peach) and an orange 56 px `download` glyph.
- **Shield badge:** Ø92 orange with a white `shield-check`, at (+60, +10).
- **Chips:** "3 downloads left" (white fill, ink text) at (−120, +170). "Expires in 30 days" (peach / otext) at (+120, +260).
- The member is at (−340, −40), ×0.9, with a white outline.

| Time | Action |
|---|---|
| 26.20 | IRIS ink. tickOn(6). The member's outline turns white |
| 26.25 | USE_FLIP "Template library". HEAD_IN; landed 26.95 |
| 26.30–26.80 | Files drop in (y −520→0, power2.in 0.35, stagger 0.08) with a squash (rimClip) |
| 26.70 | SUB_IN "Links recheck access on every use" |
| 26.80–27.10 | Files fan to −10°, 0° and +10°. Arrows bounce |
| 27.00 / 27.10 | Chips pop |
| 27.15–27.45 | STAMP the shield onto the middle file. SPARK at 27.20 |
| 27.45 | STATUS "Delivered". Done 27.80 |
| 27.80–29.15 | Hold |
| 29.15 | TEXT_OUT. Files fly up (power3.in 0.35, stagger 0.04). Chips and badge scale to 0 |
| 29.15–29.55 | Member waves (±12°, wig3), then exits x −700 from 29.30 |
| 29.20–29.60 | Disc scales to 0. FREE and use-case chips unpop. Tick 7 goes to done |
| 29.10–29.60 | BATON → "No code" (centred) |

**Do not show:**
- "A forwarded link is useless."
- Protected folders.
- Downloads refilling on renewal.

### BR: breakdown, 29.60–31.30 (white canvas, centred, `L.dv` positions)

| Time | Action |
|---|---|
| 29.62 / 29.72 | "You build it." / "[No code]." rise, expo.out 0.50. Landed 30.12 / 30.22 |
| 29.85–30.30 | Ink squiggle draws under line 2 |
| 30.22–30.57 | A flat cursor (arrow pointer 84×118, white fill, ink 8) glides on a MotionPath from the bottom-right to the baton's right end, power3.out 0.35 |
| 30.62 | Click: cursor scales 1→0.86→1 (back.out(3) 0.15). A six-stroke orange burst fires at the tip |
| 30.95–31.25 | Words exit (stagger 0.015). Squiggle undraws. Cursor unpops |
| 30.90–31.35 | BATON → "/members/" (0.45) |

### B8: FREE, Membership site, URL rule, 31.30–34.70 (second drop)

**Objects:**
- **Rule chip "Starts with /members/":** ink fill, white text, at (−60, −270).
- **Trunk:** ink, 10 px, at dx −250 from dy −220 to +180, with 40 px branches.
- **Leaf chips** (white, 3 px ink ring), left-aligned at dx −200, on rows dy −150, −40, +70 and +180: "/videos/", "/guides/", "/signup/", "/preview/".
- **Lock badges:** Ø56 violet with a white `lock`, at dx +120 on each row.
- **Chip "Exclusions":** orange fill, white text, at (+200, +280).

| Time | Action |
|---|---|
| **31.30** | **DROP 2.** IRIS peach, RING_SPARK, tickOn(7) |
| 31.35 | FREE chip pops. HEAD_IN; landed 32.05 |
| 31.42 | USE_IN "Membership site" |
| 31.40–31.70 | Rule chip pops |
| 31.55–31.90 | Trunk and branches draw |
| 31.65–32.05 | Leaf chips slide in (x −60→0, scale 0.6→1, back.out(1.6), stagger 0.07) |
| 31.80 | SUB_IN "Signup and preview pages stay open" |
| 32.05–32.35 | Lock badges pop on all four rows (stagger 0.05) |
| 32.30–32.60 | "Exclusions" chip slides in from x +400, expo.out 0.30 |
| 32.50–32.90 | The "/signup/" and "/preview/" badges pop off and fall (clipDisc 32.45–32.95). Those chips flat-flip to tint fill, vs text, `lock-open` |
| 32.75 | SPARK at the rule chip. STATUS "Covered". Done 33.10 |
| 33.10–34.25 | Hold |
| 34.25 | TEXT_OUT. Chips and badges scale to 0. Lines undraw |
| 34.25–34.75 | BATON → "members" |

**Do not show:**
- A full URL with a domain.
- Query strings.
- An admin bypass. URL rules have none.

### B9: FREE, Wine club, members-only purchase, 34.70–38.10

**Feature:** Shop Access, "Show product, block purchase".

**Objects:**
- **Crate front:** peach, 380×150, r 14, ink 8, with two ink slat lines, at (−110, +110), in the front layer.
- **Bottles** at ×0.8 (96×264), standing in the crate:
  - W1: violet with a white label, at (−220, −10).
  - W2: ink with a white label, at (−110, −10).
  - W3: orange with a white label, at (0, −10).
- **Chip "Reserve":** orange fill, white text, on the crate front at (−110, +150).
- **Cart** at (+230, +150): ink 10 px frame, white basket trapezoid 200×120 with ink rails, handle and Ø40 ink wheels.
- **Stamp chip "Members Only":** ink fill, white text, `lock`, rotated −6°, at (+250, +30).

| Time | Action |
|---|---|
| 34.70 | IRIS tint. tickOn(8) |
| 34.75 | USE_FLIP "Wine club". HEAD_IN; landed 35.45 |
| 34.75–35.20 | Crate rises y +420→0, back.out(1.4) 0.45 (clipDisc 34.74–35.21) |
| 34.80 / 34.90 / 35.00 | Bottles drop into their slots (y −420→0, power2.in 0.30, rimClip). Each squashes on landing |
| 35.10–35.45 | Cart rolls in x +500→0 (expo.out 0.35), wheels turning −360° |
| 35.20 | SUB_IN "Everyone sees it. Members buy it." |
| 35.30 | "Reserve" chip pops |
| 35.45–35.85 | W3 hops on a MotionPath (0, −10) → (+130, −250) → (+220, −60), rotation →15°, power2.inOut 0.40 |
| 35.85–36.10 | STAMP "Members Only" onto the cart. Cart shakes x ±16 (wig5 0.40) |
| 35.90–36.25 | W3 bounces back along the arc to its slot |
| 35.95 | STATUS "Reserved". Done 36.30 |
| 36.00 | SPARK at (+360, −20) |
| 36.30–37.65 | Hold. Stamp pulses 1→1.05→1 at 36.90 |
| 37.60 | clipDisc (push window 37.60–38.70) |
| 37.65 | TEXT_OUT. All objects push x −760 (power3.in 0.45). Hidden at 38.10 |
| 37.65–38.15 | BATON → "out of sight". `batonSwap` to orange at 37.90 |

**Do not show:**
- The product hidden from the shop. That is B10.
- Stock counts or prices.
- A lifetime cap.

### B10: FREE, B2B wholesale, hidden trade catalog, 38.10–41.50

**Feature:** Shop Access, "Return 404 (product not found)".

**Objects:**
- **Shelf:** ink, 12 px, from (−260, +130) to (+260, +130), with ink brackets.
- **Cartons C1–C3** at (−170, +60), (0, +60) and (+170, +60): 140×120, r 10, white, ink 8, with a 26 px violet tape stripe and an orange 40×24 label.
- **Ghosts:** the same outline with no fill, 6 px ink, dashed 18/14.
- **Stamp "404":** ink fill, white Display 700 72, 110 tall, rotated 6°, at (+170, −150).
- **Chip "Approved buyers only":** tint fill, vs text, `user-check`, at (0, +230).

| Time | Action |
|---|---|
| 38.10 | IRIS p2. tickOn(9). Shelf and cartons push in x +700→0, expo.out 0.55 |
| 38.15 | USE_FLIP "B2B wholesale". HEAD_IN, with white "out of sight" on the orange baton. Landed 38.85 |
| 38.60 | SUB_IN "Gone from listings and sitemaps" |
| 38.85 / 38.97 / 39.09 | FLIPX each carton into its ghost, left to right |
| 39.20–39.45 | STAMP "404" |
| 39.35 | STATUS "Hidden". Done 39.70 |
| 39.40 | SPARK at (+300, −225) |
| 39.50–39.85 | "Approved buyers only" chip pops |
| 39.85–41.05 | Hold. 404 chip bobs |
| 41.05 | TEXT_OUT. Ghosts, shelf and chips scale to 0, stagger 0.03 |
| 41.05–41.55 | BATON → "role". `batonSwap` to violet at 41.30 |

**Do not show:**
- Search bars or a sitemap screen.
- "Hidden from Google" claims.
- The word "guests". Signed-in customers who don't qualify can't see the catalog either.
- Prices.

### B11: FREE, Community forum, Role Mapping, 41.50–44.90

**Objects:**
- **Member card:** 380×240, r 28, white, ink 8, at (0, −40).
  - Peach avatar circle, Ø110, with a violet head-and-shoulders pictogram, at the card's left.
  - Two grey bars.
  - **Role chip** at (+70, +50) on the card: **"Customer"** (white, ink ring) ⇄ **"Member"** (violet fill, white text).
- **Plan ring:** violet, 16 px, a 300° arc of r 70 with an arrowhead and an orange Ø24 start dot, at (−250, −230).
- **Forum bubbles:**
  - Bubble A: tint, 130×90, with three violet dots, at (+240, −230).
  - Bubble B: white, ink 6, 110×76, at (+300, −140).
- **X badge:** ink Ø64 with a white `x`.

| Time | Action |
|---|---|
| 41.50 | IRIS peach. tickOn(10) |
| 41.55 | USE_FLIP "Community forum". HEAD_IN; landed 42.25 |
| 41.55–42.00 | Card rises, back.out(1.4) 0.45 |
| 41.80–42.10 | "Customer" chip pops |
| 41.85–42.25 | Plan ring draws. Start dot pops at 42.20 |
| 42.00 | SUB_IN "Forum tools follow the billing" |
| 42.30–42.60 | Role chip flat-flips to "Member". SPARK at 42.45 |
| 42.50–42.85 | Forum bubbles pop, stagger 0.08 |
| 42.85 | STATUS "Assigned". Done 43.20 |
| 43.55–43.85 | The plan ends: the ring undraws and the X badge pops in its place |
| 43.75–44.10 | Bubbles unpop. Role chip flips back to "Customer", the fallback role |
| 44.25 | TEXT_OUT. USE_OUT. Card, badge and ring scale to 0 |
| 44.30–44.40 | Disc recolours peach→violet |
| 44.40–44.90 | `FLOOD_UP` from the disc: the violet floodL circle covers the frame (expo.inOut 0.50) |
| 44.25–44.75 | BATON → "free". Recolours to white with violet text during 44.55–44.80 |
| 44.60–44.90 | Ticks recolour for the flood. Ring turns white |

**Do not show:**
- Administrator or other privileged roles.
- Role creation.
- A bulk update of existing members on save.

### D: Free → Pro divider, 44.90–48.30 (violet flood, centred, white type)

**Layout:**
- Lines at the divider baselines in §1.1.
- **Tab row:** 10 flat pills in the real tab order (Role Mapping … Styling).
  - Size: 96×40, r 20, 16 gap (1104 wide) in the wide cut. 64×28 with a 10 gap in the square cut. 72×32 with a 12 gap in the reel cut.
  - Pills 1–8 and 10: white with a violet `check`.
  - **Pill 9** (Login Limit's slot): orange with white "PRO" (Sans 700, 22 / 15 / 17 px).
- **Chip "9 of 10 rule tabs free":** white fill, vs text, `check` icon.
- An orange starburst, Ø200, pops behind "Pro".

| Time | Action |
|---|---|
| 44.95 | Line 1 "That was all [free]." rises (expo.out 0.50, stagger 0.05). Landed 45.45 |
| 45.05 | Line 2 "Add [Pro] when you grow." rises, with "Pro" white and unmarked. Landed 45.55. The reel auto-fits this line to about 87 px |
| 45.50–46.20 | Tab pills pop left to right (back.out(2) 0.25, stagger 0.05) |
| 46.20–46.50 | Chip pops |
| 46.45–46.90 | BATON "free" → "Pro". `unmark` "free". Both words are ink during the handover. At 46.90 "free" is white and "Pro" is violet on the white baton |
| 46.55–46.85 | Pill 9 punches 1→1.25→1 |
| 46.60–46.90 | Tier chip flat-flips FREE→PRO (white fill, violet text) |
| 46.95–47.30 | Starburst pops (rotation −30→0°) |
| 47.30–47.85 | Hold |
| 47.85–48.15 | Words, row, chip and starburst go out (stagger 0.015) |
| 47.85–48.35 | `FLOOD_DOWN` onto the P1 ink disc. Recolours violet→ink during 48.05–48.30. Ring returns to violet |
| 47.80–48.30 | BATON → "one device". Recolours white→violet during 48.00–48.25 |
| 48.05–48.30 | PRO chip flips to violet fill with white text. Ticks return to normal at 48.25 |

### P1: PRO, Online fitness, Login Limit, 48.30–51.70 (ink disc)

**Objects** (white or coloured line art; solid screens with no UI):
- **Laptop:** screen 300×190, r 16, 10 px white outline, solid violet fill, at (−150, −70). White 360×26 base under it.
- **Phone:** 120×220, r 24, white outline, violet fill, at (+200, −50).
- **Dock rings:** white, 4 px, Ø80, at (−150, +130) and (+200, +130).
- **Session token:** Ø64 orange with a white `key-round`.
- **Chip "Premium: 3 devices":** white fill, ink text, at (0, +250).

| Time | Action |
|---|---|
| 48.30 | **PRO LIFT.** tickOn(11). Disc settles at 48.35 |
| 48.35 | HEAD_IN; landed 49.05 |
| 48.40 | USE_IN "Online fitness" at the PRO row's x |
| 48.40–48.80 | Laptop pops, back.out(1.8) 0.40 |
| 48.70–48.95 | Token docks in the laptop's ring (click) |
| 48.85 | SUB_IN "New login wins, oldest signs out" |
| 49.05–49.40 | Phone and its empty dock ring pop |
| 49.40–49.85 | Token arcs from the laptop dock to the phone dock (MotionPath, peak dy −300, power2.inOut). At 49.45 the laptop's ring turns dashed and its screen dims to `#39225D` |
| 49.85 | Token squashes. SPARK at the phone. STATUS "Limited". Done 50.20 |
| 49.95–50.30 | Chip pops |
| 50.20–51.25 | Hold. Token bobs |
| 51.25 | TEXT_OUT. Devices, rings, token and chip scale to 0 (stagger 0.03) |
| 51.25–51.75 | BATON → "plans include" |

**Do not show:**
- A "you were logged out" popup or any text on the old device.
- A blocked new login.
- Administrators being limited.

### P2: PRO, Software team, gate by plan feature, 51.70–55.10 (tint disc)

**Objects:**
- **Ticket A** (`ticketPath` 230×130): white, ink 8. Violet "2" (Display 700 72) with "Team Seats" below (Sans 700 26). At (−165, −175), rotated −6°.
- **Ticket B:** orange, ink 8, white "3" and "Team Seats". At (+165, −175), rotated +6°.
- **Counter:** white Ø170 ring, ink 8, at (0, 0), holding an ink Display 700 120 digit.
- **Value dots:** Ø36 violet. These are values, not people.
- **Toolbox:**
  - Violet body 300×160, r 18, ink 8, at (0, +205).
  - `#6A38CF` lid 320×44, hinged at its back left.
  - Ink handle, 14 px.
  - Orange padlock, 80×66, with an ink shackle on the latch at (0, +150).
  - Ink "5+" tag with white Sans 700 30 text, at (+150, +180).
- **Tools:** three flat bars (orange; white with ink; tint).

| Time | Action |
|---|---|
| 51.70 | IRIS tint. tickOn(12) |
| 51.75 | USE_FLIP "Software team". HEAD_IN; landed 52.45 |
| 51.75–52.20 | Tickets slide in from x ∓420 (expo.out, stagger 0.08, rimClip) |
| 51.95–52.25 | Counter pops showing "0" |
| 52.15–52.55 | Toolbox rises, back.out(1.4) 0.40 (clipDisc 52.14–52.56) |
| 52.20 | SUB_IN "Team Seats add up across plans" |
| 52.20 / 52.28 | Two dots fly from ticket A (MotionPath, power2.inOut 0.30). The counter hard-swaps to 1 and 2 as they land (52.50 / 52.58) |
| 52.50 / 52.58 / 52.66 | Three dots fly from ticket B. The counter swaps to 3, 4 and 5 at 52.80, 52.88 and 52.96 |
| 52.96–53.16 | Counter punches 1.2→1. The "5+" tag pulses |
| 53.00–53.30 | Shackle pops and the padlock falls (clipDisc 53.05–53.40). Lid opens −28° (back.out(1.6) 0.30). Tools pop out, stagger 0.05 |
| 53.10 | SPARK at the lid. STATUS "Qualified". Done 53.45 |
| 53.45–54.65 | Hold |
| 54.65 | TEXT_OUT. Objects scale to 0 |
| 54.70–55.10 | Disc scales to 0 (power3.in 0.40). PRO chip and use-case chip unpop |
| 54.55–55.15 | BATON → end-card "members only", power3.inOut 0.60 |

**Do not show:**
- Team accounts or seat invites.
- People filling seats.
- Product lists.
- Any Free label on this beat.

### E: end card, 55.10–60.20 (holds, no loop)

**Layout:**
- White canvas.
- "ArraySubs" wordmark.
- One tagline line, **"Make it [members only]."**: "members only" is white on the baton; "Make it" and "." are ink.
- Starburst, Ø150, behind the baton's right end.
- PADLOCK at ×0.5 on the baton's shoulder.
- Squiggle at the bottom left.

**Pills** (static, not buttons; none is violet-filled):
1. "No second membership plugin": tint fill, vs text.
2. "5 ways to gate content": peach fill, otext.
3. "9 of 10 rule tabs free": white fill, 4 px violet ring, vs text.

The wide cut wraps to two rows. Square and reel use three rows. **No price and no "$" anywhere.**

| Time | Action |
|---|---|
| **55.10** | **FINAL HIT.** Tick flourish: each tick 1→1.5→1 (back.out(2) 0.30, stagger 0.03) |
| 55.12–55.65 | Wordmark characters rise (expo.out 0.50, stagger 0.02) |
| 55.18 | Tagline rises. "members only" rises white into the waiting baton. Landed 55.75 |
| 55.20–55.65 | Squiggle draws |
| 55.25–55.65 | Starburst pops (rotation −30→0°) |
| 55.40–55.75 | Padlock drops onto the shoulder with the shackle open (back.out(1.6) 0.35) |
| 55.80 | Shackle snaps shut. SPARK |
| 55.85–56.45 | Pills pop: scale 0.6→1, y +20→0, back.out(1.6) 0.40, stagger 0.10 |
| 56.45–60.20 | Hold. Pill 1 pulses 1→1.05→1 (sine 0.40) at 57.65 and 59.35. Starburst turns +20° with ease none. Frame 1805 holds |

The video opens and closes on "Make it members only." with a padlock snapping shut.

---

## 5. Music cues

Tempo is 141.18 BPM (bar 1.70 s = 51 frames, beat 0.425 s). Bar n starts at 2.40 + 1.70n.

| Time (s) | Frame | Bar | Cue |
|---|---|---|---|
| 0.00–2.40 | 0–71 | pickup | Filtered pad, pluck fragment and noise riser. Silence before the drop, 2.32–2.40 |
| **2.40** | **72** | **0** | **MAIN DROP:** kick, sub, chord stab, crash and a low impact on the ink flood |
| 2.40–16.00 | 72–479 | 0–7 | Groove A: four-on-the-floor, plucky chords, sidechained bass. Reverse whoosh at 5.30 |
| **16.00** | **480** | **8** | **LIFT** on "They join.": adds open hats and claps on 2 and 4 |
| 16.00–29.60 | 480–887 | 8–15 | Groove A+ |
| **29.60** | **888** | **16** | **BREAKDOWN:** drums and bass out, low-passed pad and pluck. Snare roll and riser 30.45→31.22, then a gap 31.22–31.30 |
| **31.30** | **939** | **17** | **SECOND DROP** (the biggest section): full kit, bass and lead hook, plus an impact on the RING_SPARK |
| 31.30–44.90 | 939–1346 | 17–24 | Groove B with the lead. Push swish 37.65–38.10. Rising whoosh at 44.40 (flood up) |
| 44.90–48.30 | 1347–1448 | 25–26 | **PRO BUILD:** kick and bass out, half-time pulse, high-pass sweep, pads. Riser and snare roll 47.45→48.22, gap 48.22–48.30. Reverse whoosh at 47.85 |
| **48.30** | **1449** | **27** | **PRO LIFT:** full kit, lead up an octave, arp layer |
| 48.30–55.10 | 1449–1652 | 27–30 | Groove C. Snare fill 54.25–55.10 |
| **55.10** | **1653** | **31** | **FINAL HIT:** impact, crash and a long chord. The drums stop |
| 55.10–60.20 | 1653–1805 | 31–33 | Outro: chord sustain, sparse kick at 56.80 and 58.50. Fade 59.20→60.15 |

**Event sound effects, at exact video times:**

| Effect | Times |
|---|---|
| Iris whooshes | 9.20, 12.60, 16.00, 19.40, 22.80, 26.20, 34.70, 41.50, 51.70 |
| Status pops (pitch rises through each act) | 7.05, 10.45, 13.85, 17.45, 20.70, 24.30, 27.45, 32.75, 35.95, 39.35, 42.85, 49.85, 53.10 |
| Spark ticks | 0.98, 6.98, 10.45, 13.88, 17.28, 20.50, 24.30, 27.20, 32.75, 36.00, 39.40, 42.45, 49.85, 53.10, 55.80 |
| Padlock clicks (shut) | 0.95, 6.95, 55.80 |
| Unlock pops | 16.95, 20.40, 32.50, 53.00 |
| B8 lock-badge clicks | 32.05, 32.10, 32.15, 32.20 |
| B6 truck | In 23.45–23.95, out 25.75–26.15 |
| B9 bottle drops, cart roll, stamp thud | 35.10 / 35.20 / 35.30, 35.10–35.45, 35.85 |
| B10 carton flips, 404 stamp | 38.85 / 38.97 / 39.09, 39.20 |
| B11 role flip, plan-end tock | 42.30, 43.55 |
| BR cursor click | 30.62 |
| D tab blips (10, ascending) | 45.50 → 45.95, every 0.05 |
| D handover chime, flip swish | 46.45 and 46.90, 46.60 |
| P1 dock click, token whoosh, click | 48.95, 49.40–49.85, 49.85 |
| P2 seat blips, lid pop | 52.50, 52.58, 52.80, 52.88, 52.96; 53.00 |
| End pill blips | 55.85, 55.95, 56.05 |

**Mux:**
```
ffmpeg -i cut.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out.mp4
```

---

## 6. Readability and widths

| Beat | Headline readable (s) | Status readable (s) |
|---|---|---|
| H | 0.68→1.85 = 1.17 (poster visible from frame 0) | — |
| ID | 3.10→5.20 = 2.10 | Chip 3.80→5.20 = 1.40 |
| B1 | 6.55→8.75 = 2.20 | 1.35 |
| B2 | 9.95→12.15 = 2.20 | 1.35 |
| B3 | 13.35→15.55 = 2.20 | 1.35 |
| B4 | 16.75→18.95 = 2.20 | 1.15 |
| B5 | 20.15→22.35 = 2.20 | 1.30 |
| B6 | 23.55→25.75 = 2.20 | 1.10 |
| B7 | 26.95→29.15 = 2.20 | 1.35 |
| BR | Line 1 0.83, line 2 0.73 | — |
| B8 | 32.05→34.25 = 2.20 | 1.15 |
| B9 | 35.45→37.65 = 2.20 | 1.35 |
| B10 | 38.85→41.05 = 2.20 | 1.35 |
| B11 | 42.25→44.25 = 2.00 | 1.05 |
| D | Line 1 2.40, line 2 2.30 | Chip 1.35 |
| P1 | 49.05→51.25 = 2.20 | 1.05 |
| P2 | 52.45→54.65 = 2.20 | 1.20 |
| E | Tagline 55.75→60.20 = 4.45 | Pills 3.75 |

**Width checks:**
- Headlines carried from the source boards were measured there with the vendored Funnel fonts, within 872 px (wide) and the square and reel maximums.
- "[Right message]," auto-fits to about 119 px.
- "Add Pro when you grow." auto-fits to about 87 px in the reel.
- Lines new to this board (B1, B3, B6 and P2 subs, and the D line pairing) stay within the limits those measurements cleared: 15 characters per headline line and 34 per sub. They must still pass the `text()` width assert after `document.fonts.ready`.
- End pills measure about 701 / 535 / 490 px at 46 px (two rows, wide) and about 607 / 462 / 423 px at 40 px (three rows, square and reel).

---

## 7. Fact and tier table

Paths are relative to `wp-content/plugins/`.

| Beat | Tier | On-screen claim | Source |
|---|---|---|---|
| H | — | Make content and shop access members only | `arraysubs/src/Features/Modules/Support/Registry.php:499-520` (card: "Restrict content, downloads, and shop access to active subscribers.") |
| ID | Free | "Memberships for WooCommerce". "Inside ArraySubs. No extra plugin." Module name | `Registry.php:499-520` (title "Member Access & Content Gate", badge `free`); `web-content/src/data/product/homepage.ts:567-568`; `web-content/src/pages/features/content-gating.astro:65`; `web-content/src/data/product/useCases/memberships.ts:20` |
| B1 | Free | Teaser public, members' part locked, message in place. Block, Elementor container (free Elementor) or shortcode | `arraysubs/src/Features/GutenbergIntegration/block/block.json`; `.../GutenbergIntegration/Services/Hooks.php:248-250` (message only); `user-guide/docs/content-restriction/restrict-part-of-a-page-with-a-block.md`; `arraysubs/src/Features/ElementorIntegration/Services/Hooks.php`; `user-guide/docs/content-restriction/restrict-an-elementor-container.md`; `arraysubs/src/Features/MembersAccess/Services/Hooks.php` (`[arraysubs_restrict]`); `user-guide/docs/content-restriction/choose-how-to-restrict-content.md` |
| B2 | Free | Guests and signed-in customers without access get different messages and next steps ("Sign in", "See plans") | `arraysubs/src/functions/restriction-helpers.php:29-58`; `arraysubs/src/resources/components/ContentGate/DefaultMessageSettings.jsx`; `arraysubs/src/Features/MembersAccess/Services/ContentGating.php` (`{login_link}`, `{pricing_link}`); `user-guide/docs/content-restriction/set-restricted-content-messages.md` |
| B3 | Free | Denied visitors are sent to a plans page or any URL | `arraysubs/src/Features/MembersAccess/post-restriction/RestrictionFields.jsx:28-90`; `.../Services/PostRestriction.php:68,372-412` (302 before render; page on this site or custom URL); `user-guide/docs/content-restriction/redirect-denied-visitors.md` |
| B4 | Free | Joining opens access. Access ends on lapse and returns on renewal | `restriction-helpers.php` (`arraysubs_get_member_access_subscription_statuses`: Active + Trial); `content-gating.astro:66`; `user-guide/docs/renewals/set-up-a-grace-period.md` |
| B5 | Free | Lessons open 7 and 14 days after each member's own start. Locked lessons show a lock icon | `arraysubs/src/Features/MembersAccess/Services/ScheduleEvaluator.php`; `arraysubs/src/resources/components/RestrictionRuleBuilder/ScheduleFields.jsx` (min 1); `arraysubs/src/resources/pages/MembersAccess/CptRulesTab.jsx:60-82`; `user-guide/docs/member-access/drip-content-over-time.md`; `useCases/online-courses.ts` |
| B6 | Free | "Member Price" badge, percentage discount, no coupon. Free shipping ("Free for members") from the same rule | `arraysubs/src/resources/pages/MembersAccess/DiscountRulesTab.jsx:65-90,459`; `.../Services/DiscountHooks.php:339`; `.../Services/ShippingHooks.php:247`; `user-guide/docs/member-access/create-member-discounts.md`; `user-guide/docs/member-access/offer-member-free-shipping.md` |
| B7 | Free | Bonus files in My Account with a download limit and expiry. Links recheck access on every use | `arraysubs/src/Features/MembersAccess/Services/DownloadManager.php`; `.../pages/MembersAccess/DownloadsRulesTab.jsx`; `user-guide/docs/member-access/share-member-downloads.md` |
| BR | Free | "No code": rules are built in the If this / Then editor | `arraysubs/src/resources/components/RestrictionRuleBuilder/flowSections.js:88-133`; `web-content/src/data/product/integrations.ts:261`; `user-guide/docs/member-access/member-access-explained.md` |
| B8 | Free | One URL rule ("Starts with /members/") covers a section. Exclusions keep signup and preview pages open | `.../pages/MembersAccess/UrlRulesTab.jsx`; `.../Services/UrlRuleMatcher.php`; `.../Services/UrlRestrictor.php`; `user-guide/docs/member-access/restrict-urls.md` |
| B9 | Free | Everyone sees the product, only members can buy. "Members Only" replaces Add to cart | `.../pages/MembersAccess/EcommerceRulesTab.jsx:64-90` ("Show product, block purchase", the default); `.../Services/EcommerceRestriction.php` (`filterLoopAddToCartLink`; add-to-cart, cart and Store API checks); `user-guide/docs/member-access/restrict-shop-products.md` |
| B10 | Free | Trade products return 404 and leave listings and sitemaps. Approved buyers keep access | `EcommerceRulesTab.jsx` ("Return 404 (product not found)"); `EcommerceRestriction.php` (listings, related products, REST, Store API, sitemaps); `restrict-shop-products.md:22` |
| B11 | Free | Member role added at signup, Customer removed. Customer returns as the fallback when the plan ends. Forum tools follow | `.../pages/MembersAccess/RoleMappingRulesTab.jsx`; `.../Services/RoleManager.php`; `MembersAccess/Services/Hooks.php:63`; `user-guide/docs/member-access/map-roles-to-subscriptions.md` |
| D | Free / Pro | "That was all free." "Add Pro when you grow." 9 of 10 rule tabs free. Pro sits in the Login Limit slot | `homepage.ts:492`; `content-gating.astro:656`; `arraysubs/src/Features/MainAdmin/Services/MenuConfig.php:223-283` (tab order; Login Limit visibility from `arraysubspro/src/Features/MultiLoginPrevention/`) |
| P1 | **Pro** | One device by default. The newest login wins and the oldest session signs out. Higher plans can allow more ("Premium: 3 devices") | `arraysubspro/src/Features/MultiLoginPrevention/Provider.php`; `.../Services/SessionManager.php:54-55,119-149`; `arraysubs/src/Features/MainAdmin/REST/SettingsController.php:556` (default 1); `.../pages/MembersAccess/LoginLimitRulesTab.jsx`; `user-guide/docs/member-access/limit-login-sessions.md` (plan: pro) |
| P2 | **Pro** | Content opens when a customer's plans add up to 5+ Team Seats (2 + 3) | `arraysubs/src/resources/components/ContentGate/AccessRuleSections.jsx:36-105` ("Combined amount across their plans is at least…"); `.../Services/ConditionEvaluator.php` (`evaluateFeatureValue`); `arraysubspro/src/Features/FeatureManager/Provider.php`; `user-guide/docs/content-restriction/gate-content-by-plan-feature.md` (plan: pro) |
| E | Free | "No second membership plugin". "5 ways to gate content" (page or product panel, block, Elementor, shortcode, PHP). "9 of 10 rule tabs free" | `homepage.ts:567-568`; `content-gating.astro:65,543,656`; `arraysubs/src/resources/components/ContentGate/contentGateGuideData.js`; `MenuConfig.php` |

**Use-case labels:**

| Label | Source |
|---|---|
| Recipe club | Recipe Vault: `set-restricted-content-messages.md:46` |
| Yoga studio, Online fitness | `useCases/fitness-and-studios.ts` |
| Online course | `useCases/online-courses.ts` |
| Template library | `share-member-downloads.md`, `useCases/software-and-digital.ts` |
| B2B wholesale | `restrict-shop-products.md:22` |
| Community forum | `map-roles-to-subscriptions.md` |
| Coffee club, Wine club | Illustrative, backed by the members-only shop use case |
| Membership site | Illustrative, backed by the members-area URL use case |
| Software team | Illustrative, backed by the Team Seats example in `gate-content-by-plan-feature.md` |

**Example values:**
- "15% off", "3 downloads left", "Expires in 30 days", "Day 7 / Day 14", "Premium: 3 devices" and "2 + 3 Team Seats" are example settings.

**Status words:**
- All status pills are event words.
- The only subscription status on screen is the "Active" object chip in B4. "Customer" and "Member" are role chips.

---

## 8. Left out on purpose, and do-not-show

**Cut:**
- Access-Rule Conflicts. Its menu sits under the Pro Audit Logs item, so a FREE or a PRO chip would each mislead.
- Purchase Limit, Comments, Member Styling (appearance only, never a gate), Login as User, member shortcodes, Manage Members, pause Content Access modes, converting older restrictions.
- Fixed Period Membership, Enrollment Window, and the LMS and WP Fusion pickers. These are Pro and not part of Member Access.
- The "120 pairings" stat and "10 rule tabs in one place". Both count the Pro tab.
- The PHP token. It would contradict "No code"; PHP is counted only inside the end pill's "5 ways".

**Spare beats** (one-for-one swaps, same timing):

| Spare | Headline | Sub | Chip / scene | Status | Sources |
|---|---|---|---|---|---|
| Leak protection | "Locked content," / "[no back doors]." | "Excerpts and REST API stay empty" | Chip "Cache-safe" | "Sealed" (`shield-check`) | `PostRestrictionContent.php`, `RestrictionCache.php`, `content-gating.astro:620` |
| Purchase Limit (Tea shop, Free) | "Non-members get" / "[3 samples]." | "Per-order caps for any audience" | Basket, three tins, a fourth tin bounces off | "Capped" | `PurchaseLimitRulesTab.jsx`, `PurchaseLimit.php`, `limit-purchase-quantities.md` |

**Never show:**
- Any admin screen, editor sidebar, browser chrome or UI on device screens.
- A redirect from a block, container or shortcode.
- A login popup.
- A calendar release date.
- An admin's view of a gate. Denied states always use a guest or customer token.
- Any Pro price, Pro discount, saving or currency amount.

---

## 9. Build notes

**Files.** Build in `/Users/emran/Local Sites/wp-test2/app/public/wp-content/plugins/qa/feature-videos/motion/member-pitch/`.
- `index.html` exists. Add `<svg id="floodL" class="layer">` as the **first** child of `#stage`. Drop the `bfL`, `bfT`, `idL` and `idT` layers. Name the reel cut in the header comment.
- Add `pitch.js`, `icons.js`, `music.mjs` and this board as `STORYBOARD.md`.

**Timeline.** Start `pitch.js` from `bf-pitch/pitch.js`.
- **Keep:**
  - The `L` table.
  - `text` / `head` / `sub`, `exitText`, `unmark`.
  - `BATON` / `markRect` / `brect` / `batonSwap` / `batonColor`.
  - `status` / `STATUS` / `STATUS_OUT`, with the tones in §1.5.
  - `chip` / `pop` / `unpop`, `disc` / `IRIS`, `SPARK`.
  - `G` / `S` / `icon` / `burstPts` / `zig` / `arcPath` / `polar` / `arrowHead` / `check` / `ticketPath`.
  - `rimClip` / `clipDisc` / `clipOff`, the tier chips, and the hook and end-card code (with copy swapped).
- **Remove:** the Black Friday sting, the Black Friday act and the `master` identity timeline.
- **Set up:**
  - One paused `tl`, `DUR = 60.20`, ending in `tl.set({}, {}, 60.20)`.
  - `window.__duration = 60.2` and a synchronous `window.__seek`.
  - **13 ticks**, with the act gap on index 7 and the Pro split on index 11.

**New helpers:**
- `useChip` / `USE_IN` / `USE_FLIP` / `USE_PULSE` / `USE_OUT`
- `VISITOR(state)` / `VISITOR_FLIP`, `PAGE`, `PADLOCK`, `LOCKBADGE`, `STAMP`
- `RING_SPARK`, `FLOOD_UP` / `FLOOD_DOWN` (map scene points with `L.scene`)
- `tabRow`, and a generic `FLIP(el, t, swap)`

**Icons** (every name checked against `web-content/node_modules/lucide-react/dist/esm/icons/*.mjs`):

```
node icons.mjs member-pitch lock message-square-text signpost lock-open calendar-clock badge-percent file-down folder-lock shopping-cart eye-off user-check monitor-smartphone badge-check chef-hat flower-2 graduation-cap coffee layout-template key-round wine warehouse messages-square dumbbell code log-in ticket shield-check download star lock-keyhole check x mouse-pointer-2
```

**Square-cut (`layout=phone`) overrides:**

| Beat | Override |
|---|---|
| B5 | Hide the "Signup" and "Day 14" chips (keep "Day 7") |
| B6 | Rate chip at dx +60 |
| B7 | Stack both chips centred at dx 0, dy +170 and +260. Label "30-day expiry" |
| B8 | Rule chip label "/members/". "Exclusions" chip at dy +250 |
| B9 | Crate group dx −40. Stamp at (+300, +20) |
| D | Tab pills 64×28, 10 gap, "PRO" at 15 px |
| P1 | Chip label "Premium: 3" |

The reel needs no overrides (`chipK` 1.1).

**rimClip** (square and reel drops through the white gap): B1 page, B3 class page, B6 bag, B7 files, B9 bottles, P2 tickets.

**clipDisc windows:**

| Beat | Window(s) |
|---|---|
| B2 | 12.15–12.55 |
| B4 | 17.05–17.45 |
| B5 | 20.50–20.85 |
| B6 | 23.40–23.95, 25.70–26.20 |
| B8 | 32.45–32.95 |
| B9 | 34.74–35.21 |
| B9→B10 push | 37.60–38.70 |
| P2 | 52.14–52.56, 53.05–53.40 |

**Determinism:**
- No MorphSVG and no count-ups. State changes are flat scaleX flips. The P2 counter uses hard `tl.set` swaps.
- No `Math.random`, no CSS animation.
- Set `CSSPlugin.defaultSmoothOrigin = false`. Use yPercent ±140 for masked words. Hide spark groups after they retract.
- Never return the timeline from `page.evaluate`.

**Music.** Copy `bf-pitch/music.mjs` and set:
- `T0 = 2.40`, `BAR = 1.70`, `DUR = 60.2`.
- Drops on bars 0 and 17, lift on bar 8, breakdown on bar 16, Pro build on bars 25–26, Pro lift on bar 27, final hit on bar 31.
- The event effects at the times in §5.

**Render:**

```bash
node render.mjs member-pitch --out=<file>.mp4 --png
node render.mjs member-pitch --query=layout=phone --w=1080 --h=1080 --out=<file>-square.mp4 --png
node render.mjs member-pitch --query=layout=reel --w=1080 --h=1920 --out=<file>-reel.mp4 --png
```

Check with a contact sheet at `--every=1.7`, which gives one frame per bar.

---

## 10. Review record

Each criterion is scored out of 10.

| Board | Clarity | Energy | Use cases | Flat feasibility | Facts | Timing | Total |
|---|---|---|---|---|---|---|---|
| Use-case-led | 7 | 7 | 9 | 8 | 7 | 10 | 48 |
| **Gate-journey (base)** | 9 | 7 | 8 | 8 | 8 | 9 | **49** |
| Feature-tour | 7 | 9 | 8 | 7 | 8 | 9 | 48 |

**From the use-case-led board:**
- Pulsing the use-case chip when the business repeats.
- The reserve-wine beat with the "Members Only" stamp (B9), and the push into the trade catalog.
- Ghost cartons, the 404 stamp and "Approved buyers only" (B10).
- Subs for B2, B4 and B11.
- The "One account, [one device]." headline.
- Seat values drawn as dots.

**From the feature-tour board:**
- Editors named in the B1 sub, and the coffee bag.
- "One rule" free shipping.
- The divider "That was all free." with the 10-tab row.
- The laptop-to-phone session token.
- "Unlock by what [plans include]." with the counter.
- End pills that don't look like buttons.
- The "Starts with /members/" rule chip.

**Fact fixes:**
- Dropped the "any editor" claim and the PHP token, so "No code" holds.
- Cut the enrollment-window and fixed-end-date beat. It is Pro and not part of Member Access.
- Divider pill 9 reads "PRO", not a lock. A Free site hides that tab rather than locking it.
- The B2 sub no longer promises a sign-in link in the guest default message.
- B3 shows no return after a page-gate redirect.
- P1 shows no popup on the signed-out device.
- P2 shows no people filling seats.
- B10 claims only listings and sitemaps.