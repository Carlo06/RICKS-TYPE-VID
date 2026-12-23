# SHORTS RENDER RULES (user, 2026-12-17; ALL future Shorts; any violation = failed build, fix + re-render before delivery)
Supersedes older rules where stricter.
Newer: SHORTS_3D_RENDER_RULES_V2.md wins where the two disagree (no hook text or badges, no forced loop, pure-black outlines).
 9:16 1080x1920, voice at 1.2x, follow the storyboard + voiceover strictly.

## 1. Character rig, shaders, expressions
- Solid OPAQUE blue shorts + yellow shirt in every shot; no stick-leg lines showing through clothing.
- No stray black triangles/marks on the shirt chest (the V-neck mark must read cleanly), no dark purple halo/outline bleed around the body. Cap, shirt, shorts, head shape, limb proportions identical in all scenes.
- No T-poses, no stiff plank-flat lying poses, no locked straight-arm point/reach (keep a slight elbow bend), no sudden arms-down reset before a cut.
- Expressions match mood: shocked O_O, tense brows, clenched teeth for danger/exertion. NO smiling :), no goofy dust-puff walk cycles, no half-closed sleepy eyes or panting :P tongue faces in serious/chase beats (avoid 'exhausted', 'despair' half-lids, 'lick', 'happy', 'smile', 'grin' there).

## 2. Water, liquids, surfaces (no placeholder looks)
- Floodwater/harbors: never flat green with brown cow-print splotches or jagged flat grey camo polygons. Use smooth, slightly translucent layered water planes, animated ripples/normals, subtle sky reflection.
- Waves/spray/foam: never solid white cotton balls/snowballs/toothpaste tubes. Translucent irregular spray particles, foaming crest layers, soft alpha edges.
- Faucets/small liquids: recognizable fixture (spout + handles), continuous tapered stream; no blocky square drops, flat mud discs, floating plug parts.

## 3. Time of day + lighting continuity
- One consistent sky, light direction and colour temperature across consecutive scenes. No grey day -> orange sunset -> starry midnight jumps unless the script explicitly passes time on screen.

## 4. Physics, contact, interiors, state logic
- No clipping of hands/legs/feet through rails, tables, chairs, doors, signs or torso; feet grounded.
- No debris/cones/trash jammed through hero vehicles.
- Objects exit only through open doors/gaps (boxes out of open rear doors, never through walls). VO actions happen physically; waves respect real building height.
- Any opened door shows real walls/steps/corridor behind it, never a black void.
- Diegetic state matches VO: power out = buttons, displays, lights stay OFF when pressed. Background details match narration (no static floor "1" sign during a 20-floor climb).
- Props next to rulers match stated US units. Scan all four corners for stray limbs, floating dots, translucent rings, z-fighting inside badge pills.

## 5. Camera, composition, signs, safe zone
- Safe box x 48-888, y 288-1248 for subtitles, HUD, badges and faces.
- No foreground poles/pillars/walls/arches/cabinet doors cutting the character or blocking 30%+ of frame; no foggy translucent foreground shelves over the torso in POV shots.
- Character and outstretched arms fully in frame (never sliced at left/right edges); avoid long blank back-of-head shots; avoid tangents (palm growing out of a truck roof).
- 3D signs/labels/LEDs short, centred, glare-free, 100% uncropped (no "ELEVAT").
- Hook text fully gone before any badge. No overlap between subtitles, bars, badges, HUD and faces. Blackout metrics (41°F -> 70°F) are clean non-diegetic floating HUD graphics, never lit screens on dead appliances.
- Continuity: vehicles/doors/props keep positions across cuts. Comparison split-screens are true side-by-side, held >= 2 s.

## 6. Audio
- VO crisp and dominant. Harsh SFX (horns, sirens, alarms, crashes, electrical blasts, water roars, ship horns) 6-12 dB below the VO.
- 0.3-0.5 s quiet breather right before the twist/payoff.
- No clipped words, pops, or double-impact SFX at the loop cut.

## 7. Seamless loop
- Final frame identical to frame 0 (expression, pose, framing, lighting, props, location) OR an active full-frame spray/wipe that is still MOVING and covers 100% of the frame with no dark/empty slivers at top or edges, then hard cut to frame 0. No static white hold, no fade-out, no end card.

## 8. Mandatory post-render self-QA
Extract stills of: 0:00; 0:01.5-0:02.5; midpoint + peak action of EVERY scene; every open doorway/stairwell shot; every HUD/stat/sign shot; every scene transition (sky/lighting match); the final 0.5 s of the wipe/loop; last frame side by side with 0:00. Inspect each against sections 1-7, fix + re-render + re-inspect any failure. Deliver the MP4 + a concise timestamped PASS/FAIL report of what was inspected and every fix made.
