# Reference flow → portfolio map

Studied screenagers.io section by section (2026-12-14). The site is one pinned,
scroll-scrubbed scene framed as an **elevator dropping through a chamber**. Every
beat is listed below with what it becomes here and which Flow clip plays it.
Copy, logos and 3D assets are ours; only the structure and interaction patterns
follow the reference.

## Global HUD (always on screen)

| Reference | Portfolio |
|---|---|
| Wordmark top-left, `AUDIO` + wave icon top-right | `DIYA VIJ` wordmark, audio toggle (ambient from the Flow clips) |
| Inset frame with lime corner brackets | same |
| Left rail: lime tick + vertical `UNIT ID: SCRN-2026` | `UNIT ID: DV-2027` |
| Bottom-left: `000%`, `NEXT // ABOUT`, `SCROLL 00000 / 74819` | same, live |
| Bottom-right: `01/06`, level name, `RF // +25.0 M`, isometric stack icon | same, our levels/elevations |
| Bottom-centre tab bar in a notch: HOME ABOUT WORK PLAYGROUND CONTACT | HOME ABOUT WORK EXPERIENCE CONTACT |
| Hidden "chamber levels" list 01–06 | same, used for jump links |

Levels: `01 Home` RF +25.0 · `02 About` RF +25.0 · `03 Dome` FL +00.0 ·
`04 Selected works` GR +09.0 · `05 Services` L02 +14.0 · `06 Team` L01 +19.6.

## Beats, in scroll order

| # | Reference beat | Portfolio beat | Flow clip / still |
|---|---|---|---|
| 0 | Radial segmented dial loader, needle sweep, `[091]` counter, logo mark in centre → `ENTER THE CHAMBER` + "Better with speakers on" | Same loader, `DV` mark → `ENTER THE CHAMBER` | — |
| 1 | **Hero.** `MULTIDISCIPLINARY` eyebrow, giant scanline `CREATIVE` / `STUDIO` around the character, signal ticker. On scroll the bottom word shatters into glitch slices and the camera pushes into the visor; LED eyes change. | `FOUNDERS' OFFICE` · `BUSINESS` / `OPERATIONS`, ticker `[ Signal acquired ] // Gurugram — Open to work` | **Visor push-in** (full body → visor) |
| 2 | **Manifesto A.** `Index // Manifesto`, `WE DON'T / spend time on / SCREENS.` left; character on the right turns | `I DON'T / chase / CHAOS.` | **Head turn** |
| 3 | **Manifesto B.** Character rotates across to the left; `WE MAKE / SCREENS / worth spending / TIME ON.` right | `I MAKE / CHAOS / run like / CLOCKWORK.` | **Turntable** |
| 4 | **Collaborations.** Camera pulls back, chamber revealed; `WORK WORTH / putting your / NAME ON.` + client-logo grid | `WORK WORTH / putting my / NAME ON.` + typographic wordmarks of orgs she worked with | **Rings** |
| 5 | **02 About.** Rises through the dome iris; `WE ✦ ARE / SCREENAGERS`; opens the About page (seal ring, manifesto, methods, collaborations + awards, capabilities, two cities with live clocks) | `I ✦ AM / DIYA VIJ`; tap opens the About overlay with her summary, methods, education, certificates, cities | **Power-on** |
| 6 | **03 Dome.** Floor with emblem + earth hologram, "Hold to interact", "Our world: where the work went" | Emblem + rings, `WHERE` — Gurugram HQ / Bengaluru base camp, live clocks | **Rings** + helmet portrait |
| 7 | **04 Selected works.** Curved ring of screens drifting past with scroll, numbered, title + type; ribbon `SELECTED WORKS — 04 // 2023–2026 WORK // SCRN` | Same ring with her live projects (Role.via, Nivia × Huddle, Perfora, One8, dropshipping, research, freelance) | typographic cards (swap for project images later) |
| 8 | **05 Services.** Blueprint sheet `Dwg no. / Sheet / L1 // Shell`, capability heading + list, "acceptance tests" (Blink, Nod, Heart, Palm flip) | Blueprint sheet cycling her 4 capability groups; acceptance tests use the visor states (Eyes, Smile, Hello, Heart) | **Nod** + visor-states sheet |
| 9 | **06 Team.** Camera tracks a line of suspended figures; reticle locks on each with a role tag; ends `END OF THE LINE — TRY AN INTERN` + "Join us / YOU / Hold to join" card | Line of her roles (AURM, Batra & Batra, Taaswiq, Riwaayat, Meta Fraternity, community) locked on one by one; `END OF THE LINE — HIRE ME` + `OPEN SEAT // YOU` card, hold to connect | **Wave** + posing stills |
| 10 | **Contact drawer.** `INITIALIZE A PROJECT`, grid brief form, scope chips, `SEND BRIEF`; footer with sitemap / connect / cities / copy email | `INITIALIZE A CONVERSATION`, same form → opens a pre-filled email; footer | — |

## Build approach

Flow produces video, not 3D. Each clip is re-encoded **all-intra** (every frame a
keyframe) so `currentTime` can be scrubbed frame-accurately from scroll; a tiny
idle oscillation keeps the character alive when scrolling stops. One sticky stage
cross-fades between clips; text overlays read the scene's local progress.
