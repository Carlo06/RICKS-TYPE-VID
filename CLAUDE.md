# Shorts pipeline notes

## Shorts or long form?
- SHORTS (vertical, 35-40 s): the red-cap guy and the camera in `new-character-and-camera/`. All rules below are for Shorts.
- LONG FORM (user, 2026-12-24): anime style, 8-10 minutes, normal voice speed (1.0x), 1920x1080, 16:9, 30 fps. Main character = the Shorts guy without the cap and the yellow shirt (bald, bare feet, blue shorts, nothing added). Character and camera are in `new-character-and-camera-for-long-form/`, numbers in its `SPEC.md`. The stories do not have to be real. Suggest original stories first and wait for the pick; example titles from the user are only examples.
- Never mix the two folders and never change one for the other.

## Which rule wins
The newest rule wins. Newest first:
1. `tools/VIEWER_TEST.md`: the 6 viewer checks for every idea, script and finished video, and at least 3 upgrades over the last video (2026-12-24).
2. `tools/REF_STORY_FORMULA.md`: the 7-step story shape and the comedy points (2026-12-24).
3. `new-character-and-camera/SPEC.md`: the character, his movement and the camera (2026-12-23).
4. `tools/COMEDY_FACE_RULES.md`: deadpan red-cap guy against an escalating mocker (2026-12-19).
5. `tools/SHORTS_3D_RENDER_RULES_V2.md`: outlines, posing, 22-26 shots, no dissolves, no banners or badges, clean hard-cut ending (2026-12-18).
6. `tools/SHORTS_RENDER_RULES.md`: water, light, physics, signs (2026-12-17).
7. `tools/SHORTS_BUILD_SPEC.md`: safe box x 48-888, y 288-1248, caption position, sound levels (2026-12-17).
8. `tools/QA_7PASS.md` with `tools/qa7.py`: the checks before every delivery (2026-12-17).
9. `tools/HOOK_LOOP_RULES.md`: open on the biggest moment (2026-12-16).
10. `tools/SCRIPT_FORMULA.md` and `tools/REF_STYLE.md`: script format and style study.

## Standing rules
- Standing style for ALL videos: follow tools/REF_STYLE.md (studied from the user's 7 reference shorts):
  - clean, moderately saturated cinematic grade with bloom on light sources
  - expressive faces that change per beat (sweat, shock lines, steam, blush). Use the full range: all 59 faces are in `FACE25` in `new-character-and-camera/new-character.js`.
  - dense sets with readable text props
  - close, low and wide camera angles with constant motion
  - a new setup every about 2 s, alternating huge wides and chest-up close-ups; faces change every 2 s; prop gags; whip-pans and crash-ins on shocked faces; a diagram/cutaway beat
  - captions from tools/make_subs_word.py: one bold pure-white word at a time, thick black outline, no highlight, LOCKED at \pos(468,1185) inside the safe box, never jumping per shot; frame shots so bodies sit clear of that line where possible
- MAIN CHARACTER (user, 2026-12-23, replaces every earlier look): the new 2.5D red-cap guy in `new-character-and-camera/`, for every video. White head, thick pure-black outline, thick eyebrows, red cap with a brim, yellow shirt with a V-neck, blue shorts, black stick arms and legs. Never recoloured or restyled. Other people use the same body in their own clothes; nobody else wears his outfit.
- BLENDER FOR ALL FUTURE VIDEOS (user, 2026-12-24: "in the future videos use blender 5.3.1 but as a python package called bpy"): starting with the video after "What If Oxygen Vanished for 5 Seconds", build and render the 3D sets with Blender 5.3.1 as the Python package `bpy`: `python3.13 -m venv blenv && blenv/bin/pip install bpy==5.3.1` (428 MB, Linux, Python 3.13 only, from PyPI; download.blender.org is blocked here). The red-cap guy and the camera moves stay the 2.5D kit: draw him over the Blender sets with the same camera numbers. Test the render time of a few frames first and give the user a real finish time.
- CAMERA (user, 2026-12-23): use the moves in `new-character-and-camera/new-camera.js`. Start every new Short by copying `new-character-and-camera/demo/`.
- Look: cinematic 3D environments with the flat 2.5D ink characters (smooth lit materials, no world outlines, no toy geometry). True stories stay factual: no supernatural figures. Evidence shots show exactly what the narration names. See the v3-review rules at the end of tools/REF_STYLE.md.
- Hook (every video): voice and motion start on frame 0, the most gripping factual image, the first cut by 2 s, a sound hit at frame 0, and a first-3-s QA sheet. Full checklist in tools/REF_STYLE.md.
- Scripts: for every "WHAT IF" topic, write the script + storyboard with tools/SCRIPT_FORMULA.md (max 45 s, NO fixed scene count (user, 2026-12-24: "forget the 20 scenes, that's from the old videos"; use as many as the story needs), pain-first close-up hook, one character, exact output format).
- VIDEO LENGTH (user, 2026-12-11): every final video is MAX 45 s. Target 40-45 s, about 150 words at 1.2x.
- NICHE (user, 2026-12-16): WHAT IF Shorts are Science & Educational Entertainment (Speculative Science). The science is the star: diagrams, scale comparisons, real numbers. The red-cap guy is the "you" viewpoint character, never a hero.
- FULL-BODY ACTION (user, 2026-12-16): characters act with their whole body (run, shove, fall, climb, throw), at least 3-4 action beats per Short, each with a sound.
- SCRIPT PRE-CHECK (user, 2026-12-11): when the user sends a script, rate it before any build: GO / FIX / SKIP, score out of 10, hook strength, length, niche fit, risk flags, title idea and line fixes. Do not build until the voiceover arrives.
- Standing rules:
  - Voice at 1.2x (atempo); music about -22 dB under the voice with ducking; SFX peaks no more than 0.5x the voice peak. No screechy/piercing sounds (user, 2026-12-11): no screech(), no glitch(), birds/crickets soft and low-passed, rustle/swish band-limited, low-pass the SFX bus at ~4.5 kHz and music at ~5 kHz (see `new-character-and-camera/demo/audio.py`).
  - The music cuts before the twist and a sting plays. Music also drops to silence for 0.3 s right before each pivot line ("But here's...", "Then comes...").
  - Loop (only when a video is planned as a loop; otherwise a clean hard cut after the last line): the final frame must match frame 0's camera distance and framing (no close-up end into a wide start); no stray voice tails at splices. Vary the lighting between scenes. Master to -14 LUFS.
  - Run QA. Progress updates: send the user ONLY ONE image per update (one combined contact sheet), never several files (user: it uses up their weekly limit). Keep sends to a minimum. No render progress updates: give one estimated finish time (in Philippine time, PHT = UTC+8, plus minutes left), then stay silent until the video is delivered (saves the user's limits).
  - Deliver ONLY the subtitled version (user: "do not add anymore the NO Subtitle, I only use the w/ subtitle one"). No clean version.
  - Deliver with a short timestamped PASS/FAIL report of the checks.
  - Report the exact time from receipt to delivery.
- STORY TYPE + LENGTH FOR FUTURE VIDEOS (user, 2026-12-24: "after this video our future video that you suggest make sure same as the reference videos like same story but only 35-40 secs at x1.1 speed", "also by using our new character and camera movement"): starting with the video after "What If the Moon Crashed Into Earth?", every idea and script I suggest follows the same kind of story as the user's 7 reference Shorts (their topics, story shape and pacing, see tools/REF_STYLE.md), always with the new 2.5D character and the new camera movement, but with an original story: never their script, characters or shots. Final length 35-40 s with the voice at 1.1x = about 103-118 words (measured: 133 words = 45 s at 1.1x). This REPLACES the 45 s / 150 words / 1.2x numbers above.
- VIEWER TEST + ALWAYS BETTER (user, 2026-12-24: "make sure in the future vids apply everything", "every video I want it to be upgraded than last one", "think thoroughly if you think that typical short viewers will watch it full", "make sure it all passed this before suggesting stories and scripts"): follow tools/VIEWER_TEST.md for EVERY video. The 6 checks (first second: stop scrolling? / first 3 s: curious? / every 2-3 s: something interesting? / middle: still building? / ending: worth it? / replay: watch again?) must ALL pass before I suggest any idea or script, and again on the finished video before delivery. "Partly" = fail = fix it first. Also all 7 steps of tools/REF_STORY_FORMULA.md. Every video needs at least 3 named upgrades over the last one.
- DIFFERENT VOICE FOR EVERY CHARACTER (user, 2026-12-24: "if theres a character talking change the voice okay especially if theres a girl character talking"): whenever a character speaks a line, that line gets its own voice, never the narrator's. Each speaking character keeps one voice for the whole video, and girls and women always get a female voice. This applies ONLY IF the story already has a girl or woman in it (user, 2026-12-24: "you dont need to force to have a woman on every video"): never add one just to have a female voice, and never count it as a plus when choosing ideas. The narrator reads only the narration ("The owner laughs."), the character says the quoted words. Put a short pause between narrator and character, match the loudness of all voices, and move the mouth of the character who is talking.
- THUMBNAIL WITH EVERY YOUTUBE DRAFT (user, 2026-12-24: "remember this also when your sending yt draft it comes also with the thumbnail"): whenever a YouTube draft is sent, a finished thumbnail for that video is sent with it, without being asked. So every video delivery = the subtitled MP4 + the thumbnail + the YouTube draft (title, description, tags, pinned comment). Thumbnail style: 1080x1920, a new poster shot made for it (not a video frame), the red-cap guy's face big, one huge impossible thing behind him, 2-3 giant words (white line + yellow line) that add to the title instead of repeating it, still readable at phone size, and nothing the video does not show. Build it with tools/thumb_bg.py, thumb_pv.sh, thumb_text.py and thumb_both.sh.
