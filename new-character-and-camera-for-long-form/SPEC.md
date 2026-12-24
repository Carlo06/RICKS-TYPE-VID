# Long-form character + camera: the numbers

The camera was measured on the user's 3 long-form reference videos: the background of 482 shots was tracked frame by frame.
Only the way the camera moves is copied. Never reuse the reference channel's characters, costumes, places or shots.

## Camera

| Move | Share of shots | Typical length | Typical speed | Strong (top 10 %) | Over the whole shot |
|---|---|---|---|---|---|
| Push-in | 66 % | 1.2 s | zoom 8.4 % per second | 26 % per second | zoom ×1.10, strong ×1.41 |
| Pull-out (reveal) | 9 % | 1.6 s | zoom 13 % per second | 42 % per second | zoom ×0.81, strong ×0.36 |
| Pan | 9 % | 1.5 s | 12 % of the picture width per second | 36 % | |
| Tilt | 8 % | 1.1 s | 10 % of the picture width per second | 40 % | |
| Almost still | 8 % | 1.6 s | zoom 0.6 % per second | 1 % | never fully frozen |

"Push-in" counts every shot that gets closer, also the very slow ones. About 40 of 100 shots move so slowly that they feel still.

**The camera zooms, it does not walk.** In 46 push-ins and pull-outs the background grew exactly as fast as the person (ratio 1.00): the whole picture scales as one. In 24 pans and tilts the near and the far parts slid at almost the same speed (0.89 to 0.96). So the new camera stands still, zooms with the lens and turns on the spot. Only when it follows a runner does it travel along. `walk: 1` and `slide: 1` switch to a travelling camera for a deeper 3D look, but that is not how the references move.

| Accent | Numbers |
|---|---|
| Crash-in | 13 frames, zoom ×1.21 (strong ×1.64), starts about 11 frames after the cut, rolls 0.35° (strong 3.4°) |
| Fast pull-out | 16 frames, zoom ×0.79 (strong ×0.53) |
| Whip | 12 frames, 17 % of the picture width (strong 54 %) |
| Shake | 11 frames, 4 direction changes, 28 px high on a 1920 picture (strong 112 px), fading out |

### How the moves feel
- Every move eases in and out over the WHOLE shot: speed in fifths of the shot is 0.55, 1.15, 1.48, 1.25, 0.57.
- The cut comes while the camera still moves. It never stops first.
- Long shots push slower: ×1.06 in 0.6 s, ×1.08 in 1.1 s, ×1.17 in 1.8 s and after that.
- A push also slides 1 % of the picture width sideways or up, and rolls 0.3°.
- About 1 moving shot in 4 changes direction in the middle to follow a character. The camera follows about 3 frames late.
- 7 of 10 moving shots are followed by another moving shot.
- Shake only on real impacts: at most 1 % of all frames.

### Cutting
- Middle shot length 1.3 s, average 1.6 s, 35-38 cuts per minute from the first minute to the last.
- 35 % of the shots are under 1 s, 38 % are 1-2 s, 22 % are 2-4 s, 5 % are longer.
- 3-6 s only on emotional faces, with a slow push-in.
- Hard cuts, whips and impact flashes. No dissolves.

## Character
- 3.4 heads tall, 5 ft 10 in to the top of the head. The head is the exact oval of the Shorts guy, turned into a ball.
- White skin `#fbf7f2` with a flat purple-grey shadow, blue shorts `#2f6fd0`, black ink `#120d18`. Never recoloured. Nothing is added to him.
- Thick outer outline, thinner inner outline (42 % of it), tapered ink lines for the muscles. The lines get thinner with distance.
- Flat two-tone light: one light colour, one shadow colour, a small half tone, a thin rim light.
- `strong: 0` is thin (day one), `strong: 1` is trained. Same bones, same face.
- In side views the face slides a little towards the camera and the far eye disappears.

## Movement
- Every frame is a new drawing (30 per second). Never hold a pose for two frames.
- Action = a small wind-up the other way (3 frames), a fast hit (7-8 frames), a small overshoot and settle.
- Walk 1/32 of the cycle per frame, sprint 1/12, heavy steps 1/64, jabs 1/10.
- He is never frozen: breathing, a slow head tilt, blinks every 16-45 frames (2 frames closed).
