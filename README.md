# Ricks-type vertical cartoon shorts

Vertical cartoon Shorts, 1080×1920 at 30 fps: a flat 2.5D ink character in a real 3D set (Three.js), drawn frame by frame in headless Chromium, with synthesized music and sound effects.

## Start here

**[`new-character-and-camera/`](new-character-and-camera)** has the new character, the new camera and the demo video. Every new Short starts as a copy of its `demo/` folder.

| What | File |
|---|---|
| The new character | [`new-character.js`](new-character-and-camera/new-character.js) |
| The new camera | [`new-camera.js`](new-character-and-camera/new-camera.js) |
| The demo video, 18 seconds | [`demo-video.mp4`](new-character-and-camera/demo-video.mp4) |

## Long-form videos

**[`new-character-and-camera-for-long-form/`](new-character-and-camera-for-long-form)** has the main character and the camera for the long-form anime videos (widescreen, 1920×1080). It is separate from the Shorts folder above, and nothing in it is used for Shorts.

| What | File |
|---|---|
| The new character for long form | [`new-character-long-form.js`](new-character-and-camera-for-long-form/new-character-long-form.js) |
| The new camera for long form | [`new-camera-long-form.js`](new-character-and-camera-for-long-form/new-camera-long-form.js) |
| The test clip, 12 seconds | [`demo-video.mp4`](new-character-and-camera-for-long-form/demo-video.mp4) |

## Everything else

- `CLAUDE.md`: standing rules for every video, and which rule wins.
- `tools/VIEWER_TEST.md`: the 6 viewer checks every idea, script and video must pass, and the "better than the last one" log.
- `tools/REF_STORY_FORMULA.md`: the story shape and comedy points.
- `new-character-and-camera/SPEC.md`: exact measurements for the character, movement and camera.
- `tools/COMEDY_FACE_RULES.md`: the comedy face rules.
- `tools/SHORTS_3D_RENDER_RULES_V2.md`, `tools/SHORTS_RENDER_RULES.md`, `tools/SHORTS_BUILD_SPEC.md`: the look, camera, captions and sound.
- `tools/HOOK_LOOP_RULES.md`, `tools/SCRIPT_FORMULA.md`: hooks and scripts.
- `tools/QA_7PASS.md`, `tools/qa7.py`: the checks before every delivery.
- `tools/REF_STYLE.md`: the older style study.
- `tools/make_subs_word.py`: the current captions, one bold white word at a time (`make_subs.py`, `make_subs_chunk.py` and `make_subs_pop.py` are older styles).

Rendered frames, voiceovers and finished Shorts are not stored here. The two demo videos are the only exceptions.
