// Shared coordinates for the sets (used by main.js world and story.js shots).
export const HILLC = [0, -42, -95], HILLR = 50;
export const hillY = (x, z) => HILLC[1] + Math.sqrt(Math.max(0, HILLR * HILLR - (x - HILLC[0]) ** 2 - (z - HILLC[2]) ** 2));
export const TEL = [3, hillY(3, -90), -90];          // telescope tripod base on the hill
export const OBS = [-7, hillY(-7, -97), -97];         // observatory on the hill
export const LOOK = [7, hillY(7, -80), -80];          // hilltop lookout where the hero stands
export const PR = [400, 0, 0];                        // press room
export const LB = [-400, 0, 0];                       // mission control lab
export const SP = [0, 0, -3000];                      // space (Earth centre)
