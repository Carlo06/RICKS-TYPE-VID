import { makeEngine25 } from './scene-engine.js'; import { buildFarm } from './world_farm.js'; import { frame, TOTAL } from './story.js'; import { lookFrame } from './story_look.js'; if (location.hash === '#look') window.__frame = lookFrame;
const sc = +(new URLSearchParams(location.search).get('s') || 1);
const E = makeEngine25(document.getElementById('c'), { W: 1080 / sc, H: 1920 / sc, shadow: sc > 1 ? 1024 : 2048 }), G = buildFarm(E); window.E = E; window.G = G;
window.renderFrame = (f) => { const S = window.__frame ? window.__frame(f) : frame(f); return E.render(f, { ...S, world: () => G.update(f, S.fx || {}) }); };
window.TOTAL = TOTAL; window.ready = true;
