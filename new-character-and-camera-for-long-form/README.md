# New character and camera for long form

The main character and the camera moves for the long-form anime videos: widescreen, 1920×1080, 30 frames per second.

This folder is for long-form videos only. The Shorts have their own folder, [`new-character-and-camera/`](../new-character-and-camera).

![The main character from the front, the left, the right and the back](new-character-views.jpg)

He is our own Shorts guy without the cap and the yellow shirt: white head, thick eyebrows, blue shorts, bare feet. Here he is a real 3D figure, drawn flat with thick ink lines like an anime.

## Watch him move

**[`demo-video.mp4`](demo-video.mp4)** is a 12-second test clip with sound: seven shots on a city rooftop, one camera move in each. The name of the move is in the corner.

## Which file is which

| File | What it is |
|---|---|
| **`new-character-long-form.js`** | **The new character.** Bends him with a real skeleton and draws him from any angle. |
| **`new-camera-long-form.js`** | **The new camera.** Push-ins, reveals, pans, tilts, crash-ins, whips, shakes, and following a runner. |
| **`demo-video.mp4`** | **The test clip.** |
| `new-character-face.js` | His 36 faces and the mouth shapes for talking. |
| `new-character-movement.js` | His poses, his cycles (walk, run, push-up, squat, punches) and his timing. |
| `cast/` | His sculpted body, ready to load. |
| `sculpt/` | The Python code that sculpts his body. Run `hero.py` only to change his shape. |
| `still-viewer.html`, `still-viewer.js`, `shoot.mjs` | Make still pictures of him in any pose, from any camera. |
| `scene-engine-long-form.js` | Draws a set and the characters together in the anime look: painted colours, ink lines, sky, dust, cracks, focus blur. |
| `blender/` | The Python code that builds the rooftop set with Blender (`bpy`). |
| `sets/` | The finished rooftop set, ready to load. |
| `demo.html`, `demo.js`, `render-demo.mjs` | The seven shots of the test clip, and the script that renders them. |
| `camera-test.mjs` | Checks that the camera still moves at the measured speeds. |
| `SPEC.md` | All the numbers: camera speeds, shot lengths, line widths, body size. |

## The camera in one minute

Every shot is one line. The camera does the rest at the measured speed. It zooms like a lens, so the background grows together with him, as in the reference videos:

```js
import { shotCamera } from './new-camera-long-form.js';

const shot = { n: 36, at: [0, 1.4, 0], d: 4, fov: 28, move: 'push' };   // 36 frames, slow push-in on his face
const camera = shotCamera(shot, 12);                                    // where the camera is on frame 12
```

| Move | Write | Used for |
|---|---|---|
| Push-in | `move: 'push'` | two of every three shots |
| Reveal | `move: 'pull'` | showing how big a place is |
| Pan or tilt | `move: 'pan'` / `'tilt'`, `by: 0.12` | looking along a place or up a body |
| Follow | `at: (f) => [x(f), 1, 0]` | runs and chases |
| Almost still | `move: 'hold'` | jokes and quiet moments, still drifting a little |
| Crash-in | `hits: [{ f: 11, do: 'crash' }]` | a shocked face |
| Whip | `whipOut: 1` on one shot, `whipIn: 1` on the next | jumping to another place |
| Shake | `hits: [{ f: 8, do: 'shake' }]` | real impacts only |

`planMoves(shots)` fills in a fitting move for every shot that has none.

## Make pictures of him

You need Node and Playwright with Chromium.

```bash
cd new-character-and-camera-for-long-form
node shoot.mjs example-shots.mjs pictures
node camera-test.mjs
```

The pictures go into the `pictures/` folder.

## Make the test clip again

```bash
node render-demo.mjs frames 0-361
```

This writes 362 pictures into the `frames/` folder, one for each frame of the clip. The sound is not part of this script.

To change the rooftop, edit `blender/rooftop.py` and run it with a Python 3.13 that has Blender installed (`pip install bpy==5.3.1`):

```bash
python blender/rooftop.py
```
