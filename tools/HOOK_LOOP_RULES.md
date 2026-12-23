# Hook + Loop rules (user, 2026-12-16) — apply to EVERY new Short script and build

Newer: SHORTS_3D_RENDER_RULES_V2.md (no hook banner, clean hard-cut ending, no forced loop) wins where the two disagree.

## 0. THE INTRO IS THE BIGGEST MOMENT (user, 2026-12-16)
Frame 0 shows the MOST dramatic consequence in the whole video, already happening (e.g. Sun 100x hotter -> trees
already bursting into flame around the hero, sky white-hot). Pull the climax image to the front; the rest of the
video explains how we got there and how bad it gets. Never build up to the big visual: open on it.

## 1. Script & hook generator (run before writing any new script)
Write the opening hook (0:00–0:03) and matching ending loop for the 9:16 Short.
1. START ON IMPACT (0:00): frame 0 already shows the main event / collision / extreme
   consequence mid-action. Never open on a character standing still, looking confused,
   or reading a title sign.
2. LINE 1 UNDER 10 WORDS (0:00–0:02): drops straight into the action. BANNED openers:
   "Have you ever wondered", "Imagine if", "What would happen if" (the title may still say "What If").
3. MUTE TEST: Scene 1 is a clear, high-contrast visual readable in 0.5 s with sound off.
4. US UNITS ONLY: mph, feet, inches, ounces, pounds, °F (in VO, tags and diagrams).
   On-screen text 2–3 bold words max, centred, wide margins, never clipped.
5. SEAMLESS AUDIO + VISUAL LOOP: the final sentence flows grammatically straight back
   into line 1, and the final frame matches frame 0 (character pose/expression + camera).

Output format (blank line between blocks):

[0:00–0:02] VISUAL:
[0:00–0:02] ON-SCREEN TEXT:
[0:00–0:02] VOICEOVER:

[FINAL 2 SECONDS] VISUAL:
[FINAL 2 SECONDS] VOICEOVER (loops into 0:00):

## 2. Scene 1 (0:00) visual template
Vertical 9:16 peak-action opening at 0.0 s. Detailed 3D [SETTING] at the exact split-second
of peak action: [IMPACT/EVENT]. Character in the foreground reacting mid-motion with wide
shocked eyes (O_O). Dynamic low angle, slight motion blur on flying debris, crisp DOF, clean
upper-middle space for bold white sans-serif "[2–3 WORD HOOK]".
Constraints: action already happening on frame 0; no static standing pose, no floating signs,
no overlapping/cropped text, no stray limbs or clipping objects.
House adaptation: the character is the 2.5D red-cap guy (`new-character-and-camera/`), shocked face
(startled / horror / wide eyes), in a full-body action pose (flinch, duck, flail, dive).

## 3. 3-second pre-render hook check (stills before the full render)
- Mute test: 0:00–0:02 must explain the video without audio; if not, cut the setup and start later.
- 0.0 s frame rule: the object/disaster/twist is visible on frame 0 (before 0:01).
- Loop match: put the last frame next to frame 0 — same expression, pose and camera angle.

## 4. Build lessons (2026-12-16)
- Frame 0 = the impact itself (drop smashing a car hood / through an umbrella), not a bonk on a dry sidewalk
  with squint (> <) face and stars. Frame 0 and the last frame share the SAME shocked (O_O) pose + framing.
- Count-up numbers: if a counter animates, it must already show the FINAL value when the VO says it. Prefer showing the final number, or finish the ramp early.
- Same number, same unit, everywhere: VO, tags, scales, rulers, posters must all agree (US units).
  Rulers/gauges must be drawn to scale (a 0.2 in drop spans 0.2 in on the ruler, not 2 in).
- Labels: one clean label per object, never stacked or overlapping another sign, never clipped at the frame edge
  (e.g. "GIANT DROP 2.9 IN" / "BASEBALL 2.9 IN"). Check every tag in the stills for overlap/crop.
- Word choice: no words that confuse the science ("FAKE FALL" → "UPDRAFT = FREE FALL" / "WIND TUNNEL TEST").
- Clipping QA in stills: hero behind tables must not intersect them (knees/shorts through the table edge);
  arm keyframes must not pass through the torso when lifting props.
- Stray meshes: hide every cast/hero model outside its shot; no legs poking out of cars, no feet creeping
  into frame corners. Hero hiding behind an object = fully hidden or clearly visible, never stray limbs.
- Overlay pills: no z-fighting/noise inside the dark text pill (check slow-mo/label boxes at full res).
- Pacing: any explainer section max ~5–6 s. Combine stages into one fast move (flatten → parachute → burst in ~3 s),
  then hit the limit facts quickly. Target ~35–40 s total when the story is done; no dead air.
