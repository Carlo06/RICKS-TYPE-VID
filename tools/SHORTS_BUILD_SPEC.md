# Shorts build spec (user, 2026-12-17) — MANDATORY for every future Short. Stricter rule wins; this supersedes older caption/text positions.
Format: 9:16, 1080×1920, 30 fps, 1.2× final pacing, built from `new-character-and-camera/demo/` (2.5D red-cap guy and cast in a 3D set).

Newer: SHORTS_3D_RENDER_RULES_V2.md wins where the two disagree (no hook text or badges, no forced loop, pure-black outlines).


## 1. Character rig, shaders & poses
- Solid opaque blue shorts and torso in EVERY shot, with zero transparency and no stick-leg lines bleeding through.
- Red cap, yellow shirt, solid blue shorts and limb proportions stay consistent in every scene.
- Zero T-poses, zero plank-flat lying poses, zero sudden arms-down resets before a cut.
- Expressions match the storyboard mood: shocked or panicked on danger. Never a smiling face or goofy dust-puff walk during danger.

## 2. Physics, scale & scene cleanliness
- Zero clipping: hands, knees and limbs never pass through tables, desks, chairs, doors, signs or the torso.
- Feet are grounded; no floating seated or standing poses (e.g. sitting on air at a window).
- Stated actions are animated for real: if the VO says dishes crash, plates visibly fall off the counter.
- Scale is accurate: props beside rulers match the number (0.2 in spans two tenths of an inch).
- Realistic 3D damage and effects; no flat clip-art crack overlays.
- Scan corners and edges for stray limbs, disembodied legs, floating dots, translucent donut rings, and z-fighting inside text pills.

## 3. Camera, continuity & text safe zone (1080×1920)
- **SAFE BOX:** x 48–888 px, y 288–1248 px (clear margins: 288 top, 672 bottom, 48 left, 192 right). ALL text, badges, subtitles and the hero's face sit inside it.
- Centred text is centred on **x = 468** (the middle of the box), not 540.
  - Captions: tools/make_subs_word.py now places words at \pos(468,1185) (middle-centre, so the bottom sits ≤1248). This REPLACES the old y=1382/1460 lock.
  - Hook text: inside the box, e.g. \pos(468,360).
- The hook text fades out completely BEFORE any secondary badge appears; never two badges at 0:01–0:02.
- Zero overlap between subtitles, bars/equalizers, badges, background signs and the character.
- Zero occlusion: no wall, pillar, arch or cabinet door blocks 30%+ of the shot or slices over the cap or head.
- No extended back-of-head shots. The hero stays fully inside the frame, never half-cropped.
- 3D signs and LED screens: short text, centred, unclipped, no glare washing out letters.
- Comparison split-screens are true side-by-side layouts, held cleanly for ≥2 s raw (no 0.5 s whiplash cuts).
- Exact car, door and prop positions are kept across consecutive cuts; nothing teleports or reverses.

## 4. Audio & ear-fatigue mix
- The VO is crisp and always on top.
- Harsh or high SFX (horns, sirens, alarms, crashes, jackhammers, ringing) sit 6–12 dB BELOW the VO. Aim for 12–15 dB under, plus 6 dB of ducking while talking.
- Honour the 0.3–0.5 s quiet breather before the twist or payoff (SFX and music pulled sharply down).
- Clean joins: no clipped words and no abrupt SFX pops at scene cuts (fade every SFX tail at boundaries).

## 5. Seamless loop
- The final frame matches frame 0:00 exactly: expression, hands/pose, camera framing, lighting, prop positions and location.
- Zero fade-out, zero end card.
- The audio plays straight from the end back into 0:00 with no stutter or dead gap.

## 6. Mandatory self-QA before delivering
After rendering, extract verification stills:
- frame 0:00
- 0:01.5–0:02.5
- the midpoint of EVERY scene
- every text, stat or split-screen moment
- the pre-loop transition
- the final frame side-by-side with 0:00

`python3 ../tools/qa7.py "<mp4>"` draws the safe box and loop pair and runs the audio check.

Inspect every still against sections 1–5. If ANY frame has a T-pose, see-through shorts, clipping, cropped text, wall occlusion, safe-zone spill, a teleporting prop or an overlapping badge: FIX it, re-render that shot, and re-inspect.

Deliver the final MP4 with a brief PASS/FAIL QA summary listing the exact timestamps checked and the fixes made during inspection.
