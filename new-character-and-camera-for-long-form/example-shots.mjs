// example pictures: his four views and six poses. Copy a line and change the pose, the face or the camera.
const views = [0, -90, 90, 180].map((yaw, i) => ({ name: 'hero', key: 'h' + i, at: [-1.5 + i, 0, 0], yaw: yaw - Math.atan2(-1.5 + i, 9) * 180 / Math.PI, face: { expr: 'neutral' } }));
const poses = [['guard', 'focused'], ['punch', 'yell'], ['run:0.2', 'focused'], ['power', 'strain'], ['cross', 'smirk'], ['shock', 'shock']].map(([pose, expr], i) => ({ name: 'hero', key: 'h' + i, at: [-2.6 + i * 1.04, 0, 0], yaw: 32, pose, face: { expr } }));
export default {
  views: { cam: { pos: [0, 1.0, 9], at: [0, 0.85, 0], fov: 14.2 }, light: [-0.34, 1.15, 0.80], shadowR: 3.4, who: views },
  poses: { cam: { pos: [0, 1.35, 11], at: [0, 0.95, 0], fov: 17.5 }, light: [-0.34, 1.15, 0.80], shadowR: 4.4, who: poses },
};
