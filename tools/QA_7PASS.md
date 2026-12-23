# 7-pass pre-upload QA (user, 2026-12-17) — run on the FINAL exported MP4 of EVERY Short before delivery
Do 7 separate passes. Don't rely on one normal watch: your eyes fill in mistakes you already expect. If any box fails, fix it before delivering.

Newer: SHORTS_3D_RENDER_RULES_V2.md wins where the two disagree (no hook text, badges or corner meters; the loop check is only for videos planned as a loop).

## Pass 1: Hook & mute test (0:00–0:03, sound off)
- [ ] Peak action on frame 0: the disaster, impact or weird event is already happening. No dry setup, no character standing still, no floating title sign.
- [ ] Instant mute readability: a stranger gets the premise in under 1 s from frame 0 alone.
- [ ] Short opener: VO line 1 is under 10 words and drops straight into the scenario (no "Imagine if..." or "What would happen if...").
- [ ] Zero opening clutter: hook text is 2–3 bold words max, and no second badge (130 dB etc.) crashes onto it at 0:01–0:02.

## Pass 2: Glitch, rig & continuity scrub (0.5× speed)
- [ ] No T-poses or stiff resets: no straight-armed T-poses, no plank-flat lying poses, no arms snapping down right before a cut.
- [ ] Solid shaders: no see-through clothing or limbs. In particular, stick legs must not show through the shorts or torso.
- [ ] No clipping or floating: check hands, knees and feet against tables, floors, chairs, doors and signs.
- [ ] Clean edges and props: scan all 4 corners of every shot for:
  - stray limbs
  - floating dots or orange circles (light glows/sprites) over faces
  - donut rings
  - z-fighting or fuzzy boxes behind text pills
- [ ] Consistent props and positions: cars, doors and backgrounds don't teleport or flip between cuts, and props actually move when the VO names them (e.g. dishes fall when it says "crashing").

## Pass 3: Framing, text & safe zones (watch on phone size)
- [ ] Nothing blocks the subject: no pillar, wall, arch or cabinet door over 30% of the frame, no blob jammed into the lens, and never 2 s of the blank back or side of his head.
- [ ] No half-cropped character during key reactions; keep him inside the frame.
- [ ] No overlapping text layers: subtitles, badges, equalizer bars and characters never stack.
- [ ] No cropped signs, scoreboards or LED screens (no "THE DECIB" or a lone cut-off letter), and no glare washing out letters.
- [ ] Data graphics stay on screen cleanly for 2 s or more, clear of YouTube's bottom title area and right-side button stack. No half-empty black frames.
- [ ] Expression matches mood: no smiles or goofy walks during panic beats.

## Pass 4: US units, math & facts
- [ ] Imperial units only: mph, ft, in, oz, lb, °F.
- [ ] Rulers and visual scale match the numbers.
- [ ] VO matches screen text 1-for-1, and the baseline is shown (110 dB → 130 dB, not just "+20 dB").
- [ ] Escalating numbers actually rise; never jump around like 130 → 100 → 130 → 120.
- [ ] No fact-check traps: +20 dB on a 60 dB conversation is ~80 dB (a blender), NOT a chainsaw.

## Pass 5: Retention & pacing (0:03–0:20)
- [ ] No repeated list beats: never the same gag (object → hands on ears → rings) more than 3 times in a row. Every cut adds a new consequence or escalation.
- [ ] Open loop before 0:08: the VO teases a twist or peak coming later.
- [ ] The twist or science reveal lands before the halfway mark (~0:09–0:12 on a 25–35 s Short).
- [ ] Diagrams and comparisons run 4–6 s max.

## Pass 6: Audio-only & ear-fatigue test (eyes closed, phone speakers at 50%)
- [ ] The VO always sits on top; no masked consonants.
- [ ] Horns, sirens, alarms, crashes and ringing sit ~6–12 dB below the VO (felt, never painful in earbuds). No nonstop SFX wall under the narration; leave space between hits.
- [ ] At least one quiet breather: a 0.3–0.5 s drop of SFX and music before the twist or payoff.
- [ ] Clean joins: no clipped words, odd breath gaps, or SFX tails cut off at scene boundaries.

## Pass 7: Loop & upload prep
- [ ] Frame match: the last frame next to frame 0 shows the same expression, pose, camera, lighting and location.
- [ ] Audio loop: let it auto-replay twice. The last sentence flows into line 1 with no repeated opening words.
- [ ] The title literally matches frame 0, and a debate-sparking pinned comment is drafted.

## BUILD RULES (apply while building, so the 7 passes pass the first time)
**FX realism:**
- Glass cracks sit ON the actual pane: the pane bows, shards fall from it, glints catch the light. Never a flat crack decal floating over a street view.
- No glow sprites, lamp flares or warm "spr" dots within ~0.6 m of any face in the shot. Check every face for orange or white blobs.

**Camera:**
- Never closer than ~1.5 m to a big flat prop, sign or blob, and no near-plane hacks.
- Never more than ~1 s on the back or side of a blank head.
- During reactions, keep the character's whole body inside the middle 70% of the frame width.
- Check every shot's corners for wall edges cutting across the subject.

**Data and text frames:** one element at a time (badge OR big number OR bars).
- Bars hide while a readout or number shows.
- Nothing except captions in the bottom 20% (YouTube UI band) or in the right button column.
- No half-black empty frames. If a set has a dark void, fill it or reframe.
- Signs and LED walls are never cropped mid-word.

**Pacing:**
- List sections hold max 3 items with the same gag. Each item needs a NEW consequence and a NEW hero action (dive, cover, run, duck, fall), not hands-on-ears every time.
- Keep a persistent corner meter (baseline → new value) from ~0:03 so there is a visible escalation the whole time.
- An open-loop line before 0:08.
- The science reveal or twist lands before the midpoint.

**Audio:**
- SFX gated RMS 12–15 dB under the voice, ducked another 6 dB while the VO talks, peaks ≤ 0.35× the voice peak.
- SFX are short hits BETWEEN VO phrases. Sustained beds (jackhammer, siren, jet, alarm) run max ~1.5 s under the VO, then duck out.
- At least 2 quiet breathers (0.3–0.5 s): one mid-video and one before the twist.
- Run `python3 ../tools/qa7.py "out/<title> (subtitles).mp4"` after finish.sh. VERDICT_audio must be PASS.
  - It needs ≤4 masking windows and no SFX run longer than 4 s.
  - Check the loop pair and the red safe zones on out/qa7_sheet.jpg. The loop diff includes the hook text, so compare the poses and camera by eye.
