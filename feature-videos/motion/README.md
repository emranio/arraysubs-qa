# Motion pieces (text, shapes and objects only)

Voiceless motion graphics for the website, built as seekable HTML + GSAP and rendered frame by
frame. No screenshots or recorded UI: every frame is type, flat shapes, palette colours and flat
objects (brand rules in `AGENTS.md`, "Image Generation Style").

## Layout

- `render.mjs`: renders a piece to MP4, PNG stills or a contact sheet. The page must define
  `window.__duration` and a synchronous `window.__seek(t)`. Time is stepped (30 fps), not real.
- `publish.mjs`: web encode (H.264, no audio, faststart) into `web-content/public/<path>.mp4`
  plus a frame-0 WebP poster (through the website's sharp; this ffmpeg has no libwebp).
- `icons.mjs`: writes `<piece>/icons.js` from lucide-react's icon data (same icons as the site).
- `home-pitch/`: the homepage hero pitch. `pitch.js` holds one paused GSAP timeline; `?layout=phone`
  renders the 1080x1080 phone cut from the same timeline. `STORYBOARD.md` is the design source.
  GSAP plugins and the Funnel fonts are vendored in `home-pitch/vendor/`.
- `bf-pitch/`: Black Friday cut (2026): a sale intro (master timeline, 0–2.6 s) in front of the
  home pitch, then an "up to 75% off" act, a plan-tickets act and a sale end card (holds, no loop).
  It shares `home-pitch/vendor/`. Sale facts come from `web-content/src/data/pricing.ts`; update
  the copy there first if the offer changes. Not published to the site: render it to a file.
  Three cuts: wide (default), `--query=layout=phone --w=1080 --h=1080` and
  `--query=layout=reel --w=1080 --h=1920`. `bf-pitch/music.mjs <out.wav>` writes the original
  synth score (no samples; tempo puts the 6.2 s and 48.8 s drops on bar lines, SFX on exact video
  event times). Retime both if the timeline changes. Mux:
  `ffmpeg -i cut.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out.mp4`.
- `member-pitch/`: Member Access + content gate pitch (2026, 60.2 s, holds on the end card). Same three
  cuts and the same mux. Unlike the other pieces it is split: `pitch.js` is the kit (layout, text,
  baton, discs, floods, visitor, shapes) plus the persistent layer (ring, orange heartbeat, dots,
  ticks, FREE/PRO tier chip, use-case chip); `seg/*.js` hold the beats and are built in timeline
  order. The header of `pitch.js` documents the kit API. `STORYBOARD.md` holds every time, line of
  copy and fact source. `music.mjs <out.wav>` writes the score (B minor, 141.18 BPM, bar 0 at
  2.40 s, so every beat starts on a bar line). Not published to the site: render it to a file.

## Commands

```bash
cd "/Users/emran/Local Sites/wp-test2/app/public/wp-content/plugins/qa/feature-videos/motion"
node render.mjs home-pitch --sheet=/tmp/sheet.jpg --every=1.1            # contact sheet
node render.mjs home-pitch --stills=2.9,38.8 --still-dir=/tmp/stills      # full-size PNG stills
node render.mjs home-pitch --out=/tmp/pitch.mp4 --png                     # desktop 1920x1200
node render.mjs home-pitch --query=layout=phone --w=1080 --h=1080 --out=/tmp/pitch-phone.mp4 --png
node publish.mjs /tmp/pitch.mp4 media/home/pitch
node publish.mjs /tmp/pitch-phone.mp4 media/home/pitch-phone
```

The homepage hero (`web-content/src/data/product/homepage.ts`, `hero.primary`) plays
`media/home/pitch` and switches to `media/home/pitch-phone` below 640 px (`MediaAsset.phone`).

## Traps

- `page.evaluate(() => window.__seek(t))` must not return the GSAP timeline (serializing it hangs).
- Set `CSSPlugin.defaultSmoothOrigin = false`: irises that grow from different points of one disc
  otherwise drift off centre.
- Tweening a margin keeps its original unit: animate `'0.22em'` strings, never `0.22 * size`.
- Hidden words in line masks need `yPercent` ±140, not ±110, or glyph tops leak under the mask.
- Retracted round-cap strokes leave dots: hide spark groups after they retract.
