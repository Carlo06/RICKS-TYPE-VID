import { place } from './new-camera.js'; import { POSE, CYC } from './new-character-poses.js';
const FARMER = { shirt: '#f2ebda', vest: '#8a5a34', bottom: 'pants', pants: '#59452f', hat: 'straw', hatCol: '#e9c66c', hair: 'short', hairCol: '#b7afa4', moustache: true, fat: 0.85, skin: '#fbeee2' };
export const lookFrame = (f) => { const K = [
  [{ x: 0, y: 1.05, z: 0, az: 0, el: 8, d: 4.6, roll: 0, fov: 38, sx: 0, sy: -0.05 }, [{ x: 0, z: 0, yaw: 0, pose: POSE.relaxed, expr: 'unbothered' }], {}],
  [{ x: 0, y: 1.1, z: 0, az: 62, el: 3, d: 4.6, roll: -4, fov: 46, sx: 0.12, sy: -0.02 }, [{ x: 0, z: -0.6, yaw: 90, pose: CYC.run(0.1), expr: 'panic' }], { bale: { x: -2.9, z: -0.6, rot: 0.4 } }],
  [{ x: -1, y: 1.0, z: -0.6, az: -72, el: 26, d: 10.5, roll: -5, fov: 44, sx: 0, sy: 0 }, [{ x: 0, z: -0.6, yaw: 90, pose: CYC.run(0.6), expr: 'panic' }], { bale: { x: -3, z: -0.6, rot: 0.4 } }],
  [{ x: 17, y: 1.2, z: -0.3, az: -52, el: 0, d: 3.2, roll: 3, fov: 40, sx: 0, sy: 0 }, [{ x: 17, z: -0.3, yaw: -90, pose: POSE.point, expr: 'smuglaugh', outfit: FARMER }], {}],
  [{ x: 12, y: 1.3, z: 1.6, az: -60, el: 11, d: 8, roll: 0, fov: 42, sx: 0, sy: -0.1 }, [{ x: 12, z: 1.6, yaw: 0, pose: POSE.hips, expr: 'doubt' }, { x: 48, z: -0.6, yaw: 90, pose: CYC.run(0.3), expr: 'panic', outfit: FARMER }], { bale: { x: 45, z: -0.6, rot: 0.4 } }],
  [{ x: 12, y: 1.55, z: 1.6, az: 12, el: 4, d: 2.1, roll: 2, fov: 38, sx: 0, sy: 0 }, [{ x: 12, z: 1.6, yaw: 0, pose: POSE.hips, expr: 'unbothered', look: [0.9, 0] }], {}]][f];
  return { cam: place(K[0]), shadowAt: [K[1][0].x, 0, K[1][0].z], dof: { focus: K[0].d, cinf: 6 }, actors: K[1], fx: K[2] }; };
