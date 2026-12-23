# 2.5D character + movement + camera (matched to the user's 7 reference Shorts)

This is THE character and camera for every Short (user, 2026-12-23).

Requested 2026-12-23: "copy the exact 2.5d character front, left, right, back, movement, and camera movement".
The technique, proportions, line weights, turnaround, timing and camera are matched to the references. The costume stays
the user's own: red cap, yellow V-neck shirt, blue shorts, black stick limbs, thick brows. Never reuse the reference
channel's characters, costumes or shots.

## What "2.5D" is
A flat ink drawing standing in a real 3D set. The drawing is not a fixed card: it has a real skeleton, and the outline,
cap, face, shirt and shorts slide round with the view angle, so orbiting the camera shows front, 3/4, side and back.

## Look (W = head width including its outline)
| Part | References (measured by eye, about +/-3%) | Ours |
|---|---|---|
| Whole figure with cap | about 3.0-3.1 W | 3.05 W |
| Body visible below the chin | 0.79-0.95 W | 0.93 W |
| Bottom of the body to the ground | 1.08-1.2 W | 1.03 W (his shorts have legs) |
| Body width at the belly | 0.60-0.72 W, sides bulge like a barrel | 0.66 W |
| Limb thickness | 0.057-0.065 W, constant, round ends | 0.062 W |
| Hand | ball 0.12 W with a small thumb | 0.12 W |
| Head outline | 0.02-0.035 W lit side, 0.06-0.07 W shadow side | 0.026 / 0.065 W |
| Half-lid eye | lid 0.16-0.25 W, brush shaped, pupil hangs from it | 0.20 W |
| Eye spacing | 0.26-0.27 W front, 0.185-0.22 W side | same |
| No neck, no sleeves, no shoes | head overlaps the body, arms start inside it, legs come out from under it | same |

Outline colour: the references use dark plum. Ours is pure black (V2 render rules).

Shorts: both legs share ONE closed ink outline (`line_` for both, then `fill_` for both), with a level hem while the thighs are near vertical and
hem corners that snap together when they nearly meet. Do not go back to one outline per leg: it left ink scraps, nubs and an
"envelope" crease on walking and running frames. The seam between the legs shows only when the thighs are nearly parallel.

Trousers (everyone else): both legs are drawn BEHIND the body, so they come out from under its bottom edge from every side (14 of 16 reference
shots checked; the other two overlap a shirt slightly from the front). Only a near thigh lifted level or higher, as when sitting, passes in
front. An earlier version drew the near leg on top of the trousers and it looked like a stick lying on them.

## Turnaround
- 0 front: face centred, brim is a strip under the crown.
- 45: face slides 0.14-0.16 W towards the facing side, brim sticks out past the crown.
- 90 side: BOTH eyes stay visible and the face stays on the head (the cheat that sells the style). Near arm over the body.
- Just past 90 the face disappears on ONE frame. It never slides over the edge.
- 135 back 3/4: blank head, brim tip visible, near arm over the body.
- 180 back: blank head, plain cap, no V-neck.

## Movement (30 fps, on ones)
- Head or body turn: 3-5 frames with a blink. 2 frames eyes closed, 1 frame overshoot, settle. `turn` / `turns`.
- Pose change: 2-3 frames of wind-up, about 6-8 frames of travel, small overshoot, then a drifting hold. `track`, `move`.
- Pop: peaks at frame 3 (about 1.45x), dips, settled by about frame 20. `pop`.
- Faces switch on a single frame. Never morph.
- Blink: 2 frames. Breathing and weight shift never stop. `blinkAt`, `alive`.
- Walk 8 frames a step, run about 5-6, trudge 20-24, laugh bounce 8.5. Move by `GAIT` speed so feet do not slide.

## Camera
- Never dead still. About 24 swoops a minute in the references: median 30 frames, 1.6x size change, 1.6 deg roll, 0.3 W pan.
- Swoop easing, fitted to 47 complete zoom moves (0.5 % average error): quick start, fastest a little before the middle
  (1.8x the average speed), soft landing over 6-8 frames, then a slow drift (about 4-5 %/s push, 0.3-1.6 deg/s roll).
  Never a dead stop: an earlier version of `swoop` ended in one frame and looked wrong.
- Moves used: tracking swing from side to front, crane up behind, over-the-shoulder swing, crash-in on a face, full orbit,
  push-in to a held deadpan.
- Difference from our rules: the references join setups by continuous travel and short dissolves. Our V2 rules ban
  dissolves, so use travel, hard cuts and whip-pans.

## Files
- `new-character.js` the drawing and skeleton. `CAPMAN` = the red-cap guy, `CAST0` = options for everyone else.
- `new-character-poses.js` 31 poses (`POSE`) and 9 cycles (`CYC`). `new-character-movement.js` timing. `new-camera.js` camera. `new-character-in-scene.js` puts actors in
  a three.js scene with real depth and sun shadow. `scene-engine.js` sky, light, glow, focus blur, grade.
- `demo/` = the starter project. Copy it for a new Short, replace `world_farm.js` and `story.js`, then `./build.sh`.
- Render: `node render.mjs frames "0-549"`, 3 workers at most (4 ran out of memory). About 2.3 s a frame each.
  Quick look: `HASH='?s=3' node render.mjs pv "0-549"` (0.45 s a frame).
- Checks: `sheet.py` (labelled contact sheet), `audio.py`, `finish.sh`.

```js
import { place, camera25 } from './new-camera.js'; import { POSE, CYC } from './new-character-poses.js'; import { turns, alive, nudge, blinkAt } from './new-character-movement.js';
export function frame(f) {
  const T = turns([[0, -90], [40, 0]], f);                       // stands side on, then turns to camera from frame 40
  const hero = { x: 0, z: 0, yaw: T.yaw, pose: nudge(POSE.hips, alive(f, 3, 1)), expr: 'unbothered', blink: T.blink || blinkAt(f, 3), t: f };
  const c = camera25([{ f: 0, cut: true, at: [0, 1, 0], az: -14, el: 6, d: 5, fov: 38 }, { f: 40, n: 30, at: [0, 1.5, 0], az: 6, el: 2, d: 2.4, roll: 3 }], f);
  return { cam: place(c), actors: [hero], shadowAt: [0, 0, 0], dof: { focus: c.d, cinf: 5 } };
}
```

## Cast rules
- Other people use the same body with their own outfit (`shirt, vest, pants, hat, hair, skin, fat, tie, glasses, moustache`).
  Nobody else wears red cap + yellow shirt + blue shorts.
- Comedy faces (tools/COMEDY_FACE_RULES.md): `unbothered` for the hero; `sarcastic` -> `smuglaugh` -> `panicgrit` for the mocker.

## Limits
- Measurements are by eye from 576x1024 frames. Only three head turns were measured frame by frame.
- Not tested in a finished Short yet: held props, lying down, lip-sync.

## Checks learned on the oxygen Short
- Arms never cross the face. Hands on the head: `he` [47, 34, 2] with the elbow out [1, -0.1, -0.2]. Running side-on with the head covered: `he` [40, 34, -30]. Pointing up: `sh` [92, 50, -22]. Look at a zoomed crop of the face in every arms-up shot before the full render.
- Falling deep in a pit: pass `light: { shadowNear: 69 }` so the ground far above casts no striped shadows, and put a plain soil shell behind the pit walls so no sky shows through the corners.
