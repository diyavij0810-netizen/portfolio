# Google Flow prompts — portfolio character ("DV-01")

These prompts generate the final character that replaces the placeholder robot
in the scroll scene (`public/models/character.glb`, configured in
`src/scene/config.ts`). The design is original: it borrows the *mood* of
screenagers.io (dark chrome, glowing face display, lime accent), not its android.

**Flow gives you images and video, not a 3D model.** The site needs a rigged GLB,
so the path is: Flow images → image-to-3D → rig → GLB (see "Pipeline" at the end).
The videos are for the intro, the background loops, and a fallback scroll mode.

---

## 0. How to keep the character consistent in Flow

1. Generate **Prompt 1** first. Regenerate until you love it, then save the best
   front view as an **Ingredient** named `DV-01`.
2. For every later image/video prompt, attach `DV-01` as an Ingredient and paste
   the **Character block** below at the start of the prompt. Never rephrase it.
3. Keep the same aspect ratio (16:9 for site shots, 1:1 for reference sheets) and
   a **pure black background (#000000)** unless the prompt says otherwise —
   black keys out cleanly and reconstructs better in 3D tools.
4. For video, use **Frames to Video** with a still from this set as the start
   frame. That keeps the design locked better than text-only video.

### Character block (paste verbatim into every prompt)

> DV-01: a sleek, athletic **female** humanoid robot, clearly feminine
> silhouette — defined waist, gently curved hips and chest plating, slender
> neck, long legs, graceful athletic posture like a sprinter or footballer —
> 1.68 m tall, standing upright. Elegant and strong, not sexualised. Matte-black
> armour plating over a dark gunmetal under-suit, panelled like elite women's
> sportswear (segmented shoulder caps, ribbed torso panels, compression-style
> forearms and shins). The head is a smooth, slightly oval helmet with a
> sculpted shape suggesting a sleek high ponytail of layered black plates at the
> back, and **one narrow wraparound visor band** at eye level. Inside
> the visor is a dot-matrix LED display that shows two rectangular pixel eyes in
> acid-lime (#B4FF39). Thin acid-lime light piping runs along the collar,
> the spine and the outer seams of the arms and legs. A small embossed "DV"
> monogram sits on the left chest, and the number "27" is printed in small matte
> grey on the right shoulder cap. Subtle wear, no logos, no text other than "DV"
> and "27". Hard-surface, high-end product-render look.

If a result drifts bulky or masculine, add to the end of the prompt:
*"Avoid: broad bulky shoulders, male body shape, heavy armour, human face,
hair strands, revealing design."*

---

## 1. Hero still (the master reference)

> [Character block] Full body, head to toe, front view, neutral standing pose with
> arms relaxed at the sides, feet shoulder-width apart, looking straight into the
> camera. Centred, entire figure visible with space above the head and below the
> feet. Studio product render, soft key light from the upper right, faint lime
> rim light from behind, pure black background, no floor reflection. 85 mm lens,
> eye-level camera, ultra-detailed, 8k.

## 2. Turnaround sheet (for 3D reconstruction)

Generate each view as its **own image** (image-to-3D tools want separate,
matching views). Same prompt, change only the bracketed angle.

> [Character block] Full body, head to toe, **[FRONT | 45° FRONT-LEFT | LEFT
> SIDE PROFILE | 45° BACK-LEFT | BACK | RIGHT SIDE PROFILE]** view, strict **A-pose**
> (arms angled 30° away from the body, palms facing the thighs, legs straight,
> feet slightly apart). Orthographic-style camera at chest height, no perspective
> distortion, figure fills 85% of the frame height. Even, shadowless studio
> lighting, LED visor showing neutral pixel eyes, pure black background. Exact
> same proportions and details as the reference. Character design turnaround,
> clean, sharp, 8k.

Optional combined sheet (good for reviewing, not for 3D):

> [Character block] Character turnaround reference sheet, five full-body views in
> one row — front, three-quarter front, side, three-quarter back, back — all in an
> identical A-pose, same scale, evenly spaced, aligned on a common ground line.
> Flat neutral grey background, even lighting, no shadows, labelled with small
> view names under each figure.

## 3. Close-ups and detail shots

**Head, three angles** (one image each):

> [Character block] Close-up portrait of the helmet and shoulders, **[front |
> three-quarter left | left profile]**, visor LED showing the two lime pixel eyes,
> fine panel lines and micro-scratches visible, soft key light, lime rim light,
> pure black background, macro product photography, 8k.

**Face-display states** (front close-up, change only the visor content):

> [Character block] Extreme close-up of the visor, front view. The dot-matrix
> LED visor shows **[blank and dark | two rectangular pixel eyes | eyes
> squinting in a smile | the word "HELLO" scrolling in pixel letters | a loading
> bar | a small heart icon]** in acid-lime (#B4FF39), individual LED dots
> visible, slight glow bloom, pure black background.

**Details** (one image each):

> [Character block] Macro detail of **[the left chest "DV" monogram and collar
> piping | the right hand, open palm, articulated fingers | the boots and shins |
> the back spine light strip]**, studio lighting, pure black background, 8k.

## 4. Pose stills (for the scroll sections and social previews)

> [Character block] Full body, **[waving hello with the right hand raised |
> nodding slightly, head tilted down | arms crossed, confident stance |
> pointing to the left of frame | turning to look over the left shoulder]**,
> three-quarter view, studio lighting, lime rim light, pure black background,
> centred with room on the **left** third of the frame for text, 16:9.

## 5. Video clips (Veo in Flow, 8 s each, 16:9)

Use **Frames to Video** with the matching still as the first frame. Ask for a
**locked-off camera** unless the prompt says the camera moves.

1. **Boot-up (intro loader → hero):**
   > [Character block] The female robot stands in darkness, powered down, visor
   > dark. The lime piping lights up from the feet upward along the seams, then
   > the visor flickers on and the two pixel eyes appear and blink once. Locked
   > camera, front view, full body, pure black background, subtle volumetric haze.
2. **Idle loop:**
   > [Character block] Standing still in a neutral pose, subtle breathing
   > motion in the chest, a slight weight shift, pixel eyes blink every few
   > seconds. Locked camera, full body, front view, pure black background,
   > seamless loop — the last frame matches the first.
3. **Head turn / look-around (pointer tracking reference):**
   > [Character block] Head-and-shoulders shot. The head slowly turns to look
   > left, pauses, turns to look right, pauses, then returns to centre; the
   > pixel eyes slide in the direction of the look. Locked camera, pure black
   > background.
4. **Wave (contact section):**
   > [Character block] Full body, three-quarter view. She raises her
   > right hand and waves twice, friendly, then lowers the arm; the visor eyes
   > squint into a smile while waving. Locked camera, pure black background.
5. **Nod (about section):**
   > [Character block] Upper body, three-quarter view. She nods twice,
   > confident and calm. Locked camera, pure black background.
6. **360° turntable (3D reconstruction + scroll fallback):**
   > [Character block] The female robot stands perfectly still in an A-pose on an
   > invisible turntable that rotates a full 360 degrees at constant speed.
   > Camera completely locked at chest height, orthographic feel, even shadowless
   > lighting, pure black background, no motion blur.
7. **Camera push-in (hero transition):**
   > [Character block] Slow dolly-in from a full-body view to an extreme
   > close-up of the visor; the pixel eyes look into the lens at the end.
   > Pure black background, lime rim light, cinematic.
8. **Chamber background loop:**
   > A dark circular sci-fi chamber seen from the front: concentric rings of
   > segmented panels slowly rotating in opposite directions, a few segments
   > glowing acid-lime (#B4FF39), thin tick marks on the outer ring, faint haze,
   > deep black, no character, seamless loop, 16:9.

---

## Pipeline: Flow → `character.glb`

1. **3D model:** feed the turnaround views (Prompt 2, front/side/back at
   minimum) into an image-to-3D tool — Meshy, Tripo, Hunyuan3D or Rodin. Ask for
   a quad/low-poly-friendly mesh with PBR textures, around 20–60k triangles.
2. **Clean-up (optional):** in Blender, put the visor and light piping on a
   material whose name contains `glow`. The site makes any `glow` material emit
   the lime accent and pulse it with scroll.
3. **Rig + animations:** auto-rig in Mixamo (upload as FBX/OBJ), then download
   *Idle*, *Waving* and *Head Nod Yes* with the same skeleton. Merge them in
   Blender into one file. Use the Flow clips (5.2–5.5) as timing references.
4. **Export:** glTF Binary (`.glb`), Draco compression on, under ~10 MB.
5. **Drop in:** replace `public/models/character.glb`, then edit `CLIPS` in
   `src/scene/config.ts` to the new clip names, for example:
   ```ts
   export const CLIPS = { idle: 'Idle', nod: 'Head Nod Yes', wave: 'Waving' }
   ```
   Size and floor position fit automatically; fine-tune camera framing per
   section in `KEYFRAMES` in the same file.

**Video-only fallback:** if the 3D route stalls, the 360° turntable (5.6) and the
other clips can drive the scroll as an image sequence instead of a live 3D model.
That needs a small code change: swap the GLB scene for a frame-scrubbing canvas.
