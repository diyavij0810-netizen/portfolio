# Scroll-scrubbed video (Flow clips) — what worked

- **Encode every clip all-intra** (`-g 1 -keyint_min 1 -sc_threshold 0`, H.264, CRF 25,
  `+faststart`). Seeking a normal GOP video from scroll stutters; all-intra seeks
  instantly. 8 × 4 s clips at 1280×720 ≈ 11 MB total.
- **Damp the target time, don't set it raw.** One rAF loop lerps a shown time toward
  the scroll target and only writes `currentTime` when it moved > 1/40 s and the
  video is not already `seeking`. A ±0.045 s sine "breathe" keeps the character alive
  when scrolling stops.
- **iOS:** call `play().then(pause)` on every clip inside the Enter click, or seeking
  does nothing until the user taps.
- **Cross-fade, never dip to black:** each scene's clip fades in on top of the previous
  one (higher z-index) over ~1.2 % of the scroll; the previous clip stays visible until
  covered.
- **Gotcha:** an element with `position: fixed` inside a parent that has a CSS
  transform (e.g. `-translate-x-1/2`) is positioned relative to that parent, not the
  viewport. Keep fixed captions out of transformed wrappers.
- **Testing:** the Playwright Chromium in this environment decodes H.264
  (`canPlayType('video/mp4; codecs="avc1.64001F"')` → "probably"); check that before
  trusting screenshots, otherwise you only see posters.
- Scene ranges live in `src/story/scenes.ts`; change a scene's `vh`, clip `range` or
  `shift` there rather than in components.
