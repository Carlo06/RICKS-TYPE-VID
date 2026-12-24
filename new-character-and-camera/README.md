# New character and camera

The new 2.5D red-cap guy and the new camera moves for the Shorts.

![The new character from the front, the left, the back and the right](new-character-views.jpg)

**Demo video:** [`demo-video.mp4`](demo-video.mp4), 18 seconds. If GitHub does not play it on the page, use the download button there.

He is a flat ink drawing standing in a real 3D set. When the camera goes around him, you see his front, his left, his right and his back.

## Which file is which

| File | What it is |
|---|---|
| **`new-character.js`** | **The new character.** Draws him from any angle, with his 59 faces, cap, shirt, shorts and hands. Other people use the same body in their own clothes. |
| **`new-camera.js`** | **The new camera.** Push-ins, crash-ins, orbits, crane moves, and the slow drift between them. |
| `new-character-poses.js` | His 31 poses, plus moving cycles such as walk, run, laugh and climb. |
| `new-character-movement.js` | His timing: head turns with a blink, quick pops, breathing, blinking, lip-sync. |
| `new-character-in-scene.js` | Places him in the 3D set with the right size, depth and shadow. |
| `new-character-crowd.js` | Draws many people on one plane, for example hundreds of workers under a floor. |
| `scene-engine.js` | Sky, sunlight, glow, focus blur and colour. |
| `demo-video.mp4` | The finished 18-second demo, a giant hay bale chase. |
| `demo/` | Everything that makes the demo: the set, the story, the sound and the render scripts. Copy this folder to start a new Short. |

## Make the demo yourself

You need Node, Playwright with Chromium, Python with numpy, and ffmpeg. `demo/node_modules` must link to a folder that contains Playwright.

```bash
cd new-character-and-camera/demo
./build.sh
node render.mjs frames "0-549"
python3 audio.py
./finish.sh
```

The finished file is `demo/out/demo-video.mp4`.

`build.sh` copies the shared files into `demo/web/`, so run it again after every change to them. For a fast, small preview, use `HASH='?s=3' node render.mjs preview "0-549"`.

## How he is built

W = the width of his head.

- Whole figure 3.05 W tall. Body 0.66 W wide. Arms and legs are lines 0.062 W thick.
- Outline is pure black, thin on the lit side (0.026 W) and thick on the shadow side (0.065 W).
- From the side, both eyes stay visible. Just past the side view, the face disappears in one frame.
- From behind, the head is plain and the shirt has no V-neck.

## How he moves

30 frames a second, with a new drawing every frame.

- Head turn: 3 to 5 frames, eyes closed, a small overshoot, then settled.
- Pose change: 2 or 3 frames of wind-up, 6 to 8 frames of travel, then a hold that keeps breathing.
- Faces switch in one frame. They never morph.
- Walk: 8 frames a step. Run: 5 or 6.

## How the camera moves

- It is never completely still. Between moves it keeps drifting slowly.
- A typical move takes 30 frames and changes his size about 1.6 times, with a slight tilt.
- Every move picks up speed quickly, then lands softly over 6 to 8 frames. It never stops dead.

## Rules

- Never recolour him. Nobody else wears a red cap, yellow shirt and blue shorts together.
- Rendered frames, voiceovers and finished Shorts are not stored here. The demo video is the one exception.
