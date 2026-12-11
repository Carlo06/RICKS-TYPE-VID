FACE.panic = { eye: ["shock", "shock"], brow: [-6, 5], mouth: "O" };
FACE.terror = { eye: ["shock", "shock"], brow: [-6, 5], mouth: "wave" };
FACE.glare = { eye: ["slit", "slit"], brow: [7, -5], mouth: "frown" };
FACE.happy = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smileWide" };
FACE.sly = { eye: ["lid", "slit"], brow: [-2, 5], mouth: "smirk" };
FACE.dead = { eye: ["dash", "dash"], brow: [0, 0], mouth: "o" };
FACE.scheme = { eye: ["lid", "lid"], brow: [6, -4], mouth: "smirk" };
FACE.yell = { eye: ["lid", "lid"], brow: [7, -4], mouth: "teeth" };
FACE.yuck = { eye: ["slit", "slit"], brow: [5, -4], mouth: "lick" };
FACE.smirk = { eye: ["lid", "lid"], brow: [2, -2], mouth: "smirk" };
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.amazed = { eye: ["shock", "shock"], brow: [-6, -6], mouth: "smileWide" };
FACE.scared = { eye: ["shock", "shock"], brow: [-5, 4], mouth: "wave" };
FACE.worried = { eye: ["small", "small"], brow: [-4, 3], mouth: "frown" };
FACE.curious = { eye: ["dot", "dot"], brow: [-4, 2], mouth: "o" };
FACE.focused = { eye: ["slit", "lid"], brow: [3, -1], mouth: "dash" };
FACE.angry = { eye: ["lid", "lid"], brow: [6, -3], mouth: "teeth" };
FACE.sob = { eye: ["teary", "teary"], brow: [-7, 6], mouth: "cry" };
FACE.pleading = { eye: ["teary", "teary"], brow: [-7, 6], mouth: "pout" };
FACE.despair = { eye: ["sad", "sad"], brow: [-7, 6], mouth: "wave" };
FACE.weary = { eye: ["sad", "sad"], brow: [-3, 4], mouth: "frown" };
FACE.grimace = { eye: ["squeeze", "squeeze"], brow: [6, -4], mouth: "grit" };
FACE.exhausted = { eye: ["tired", "tired"], brow: [-2, 4], mouth: "pant" };
FACE.thirsty = { eye: ["tired", "tired"], brow: [-4, 4], mouth: "dry" };
FACE.hopeful = { eye: ["sparkle", "sparkle"], brow: [-6, -5], mouth: "smile" };
FACE.horror = { eye: ["wide", "wide"], brow: [-8, 6], mouth: "gasp" };
FACE.dread = { eye: ["wide", "wide"], brow: [-6, 5], mouth: "grit" };
FACE.desperate = { eye: ["wide", "wide"], brow: [-7, 6], mouth: "cry" };
FACE.startled = { eye: ["shock", "shock"], brow: [-7, -7], mouth: "gasp" };
FACE.yawn = { eye: ["dash", "dash"], brow: [3, 3], mouth: "O" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  // ---- modern cast (second moon) ----
  hero: { tunic: "#3f6fb5", pants: "#2e3550", skin: "#fbf7f2", hair: "#4a3022", hood: true, shoes: "#f1efe9" },
  // ---- MILO: the channel's permanent main character (picked by the user). Use in EVERY video. ----
  guide: { tunic: "#8a7a4a", pants: "#5a4a30", skin: "#fbf7f2", hat: "straw", hatCol: "#b8a070", moustache: "#3a2a20", shoes: "#3a2a20" },
  // ---- basketball cast (Game 7) ----
  mate: { tunic: "#f2c230", pants: "#f2c230", skin: "#fbf7f2", hair: "#2b211c", shorts: true, shoes: "#f4f4f4", num: 7, numCol: "#2f3a8a", bareArms: true, noBelt: true },
  mate2: { tunic: "#f2c230", pants: "#f2c230", skin: "#fbf7f2", hair: "#5a3420", shorts: true, shoes: "#f4f4f4", num: 23, numCol: "#2f3a8a", bareArms: true, noBelt: true },
  mate3: { tunic: "#f2c230", pants: "#f2c230", skin: "#fbf7f2", hair: "#1a1418", shorts: true, shoes: "#f4f4f4", num: 11, numCol: "#2f3a8a", bareArms: true, noBelt: true },
  opp: { tunic: "#4a2a7a", pants: "#4a2a7a", skin: "#fbf7f2", hair: "#1a1418", shorts: true, shoes: "#1a1a1e", num: 1, numCol: "#ffffff", bareArms: true, noBelt: true, stout: true, band: "#ffffff" },
  opp2: { tunic: "#4a2a7a", pants: "#4a2a7a", skin: "#fbf7f2", hair: "#3a2418", shorts: true, shoes: "#1a1a1e", num: 34, numCol: "#ffffff", bareArms: true, noBelt: true },
  opp3: { tunic: "#4a2a7a", pants: "#4a2a7a", skin: "#fbf7f2", hair: "#2b211c", shorts: true, shoes: "#1a1a1e", num: 8, numCol: "#ffffff", bareArms: true, noBelt: true },
  coach: { tunic: "#2a2e3a", pants: "#2a2e3a", skin: "#fbf7f2", hair: "#9a9aa2", tie: "#c0353a", shoes: "#151518", stout: true, moustache: "#8a8a92" },
  ref: { tunic: "#f4f4f4", pants: "#1a1a1e", skin: "#fbf7f2", hair: "#2b211c", shoes: "#151518", stripes: true, noBelt: true },
  fan: { tunic: "#4a6a9a", pants: "#2b2f3a", skin: "#fbf7f2", hair: "#2b211c", shoes: "#f1efe9" },
  capman: { tunic: "#f2c230", pants: "#2f6fd0", skin: "#fbf7f2", cap: "#d8302a", shorts: true, shoes: "#f1efe9" },
  champ: { tunic: "#f1e6dc", pants: "#c8202a", skin: "#fbf7f2", hair: "#1a1418", shorts: true, shoes: "#16161a", bareArms: true, noBelt: true, stout: true, trunks: "#c8202a", title: "#d9a845" },
  // ---- Shahid Khan story (true story; his own cartoon look: tan skin, black hair; the famous handlebar moustache once he is the owner) ----
  khanY: { tunic: "#f4f2ec", pants: "#3b3f52", skin: "#e2b48c", hair: "#1a1418", apron: "#cfdde4", shoes: "#2b2b30" },
  khanT: { tunic: "#8a5a3a", pants: "#3b3f52", skin: "#e2b48c", hair: "#1a1418", shoes: "#2b2b30" },
  khanE: { tunic: "#f4f6f8", pants: "#5a4a3a", skin: "#e2b48c", hair: "#1a1418", tie: "#8a5a2a", shoes: "#3a2a20" },
  khanB: { tunic: "#1e2230", pants: "#1e2230", skin: "#e2b48c", hair: "#3a3438", tie: "#0f8a96", moustache: "H#241c1e", shoes: "#151518" },
  mgr: { tunic: "#6a5a48", pants: "#4a3a2a", skin: "#fbf7f2", hair: "#c9c9cf", tie: "#c0353a", glasses: true, stout: true, shoes: "#2b2018", moustache: "#b9b9c0" },
  lect: { tunic: "#7a6a5a", pants: "#4a4038", skin: "#fbf7f2", hair: "#8e8e98", glasses: true, shoes: "#2b2b30" },
  staff: { tunic: "#0f6a78", pants: "#1a1a20", skin: "#fbf7f2", hair: "#2b211c", headset: true, shoes: "#151518" },
  staff2: { tunic: "#0f6a78", pants: "#1a1a20", skin: "#d9a983", hair: "#1a1418", shoes: "#151518", cap: "#0f6a78" },
  milo: { tunic: "#e86a3a", pants: "#2e3550", skin: "#fbf7f2", hair: "#3a2418", hood: true, scarf: "#2f9e8f", shoes: "#f1efe9" },
  miloBlack: { tunic: "#26262c", pants: "#2e3550", skin: "#fbf7f2", hair: "#3a2418", hood: true, scarf: "#2f9e8f", shoes: "#f1efe9" },
  farmer: { tunic: "#c8584a", pants: "#3a5a8a", skin: "#f3d6bb", hat: "straw", hatCol: "#e8c878", braces: "#3a5a8a", moustache: "#6a4a30", shoes: "#5a3b2a", stout: true },
  worker1: { tunic: "#f4f6f8", pants: "#3b3f52", skin: "#fbf7f2", hair: "#2b211c", tie: "#2f6fb5", shoes: "#151518" },
  worker2: { tunic: "#c8d8ec", pants: "#4a4f63", skin: "#fbf7f2", hair: "#8e4a2a", dress: "#5a6a8a", shoes: "#3a2a20" },
  worker3: { tunic: "#e8c8a0", pants: "#3b3f52", skin: "#fbf7f2", hair: "#1e1714", stout: true, glasses: true, shoes: "#2b2b30" },
  oper: { tunic: "#3a4a6a", pants: "#2b2f3a", skin: "#fbf7f2", hair: "#2b211c", headset: true, shoes: "#151518" },
  oper2: { tunic: "#5a6a7a", pants: "#2b2f3a", skin: "#fbf7f2", hair: "#7a4a2a", headset: true, glasses: true, shoes: "#151518" },
  friend: { tunic: "#4f9a5a", pants: "#2b2f3a", skin: "#fbf7f2", hair: "#2b211c", shoes: "#2b2b30" },
  miloBike: { tunic: "#e86a3a", pants: "#2e3550", skin: "#fbf7f2", hair: "#3a2418", hood: true, scarf: "#2f9e8f", shoes: "#f1efe9", hat: "bike", hatCol: "#f2c84a" },
  antHero: { tunic: "#e86a3a", pants: "#2e3550", skin: "#fbf7f2", hair: "#3a2418", hood: true, shoes: "#f1efe9" },
  photo: { tunic: "#e9a93a", pants: "#3b3f52", skin: "#fbf7f2", hair: "#2b211c", dress: "#c25a7a", shoes: "#5a3b2a" },
  astro: { tunic: "#f4f6f8", pants: "#3b3f52", skin: "#fbf7f2", hair: "#c9c9cf", coat: true, glasses: true, shoes: "#2b2b30", moustache: "#c9c9cf" },
  sci: { tunic: "#f4f6f8", pants: "#4a4f63", skin: "#fbf7f2", hair: "#1e1714", coat: true, glasses: true, shoes: "#2b2b30", stout: true },
  official: { tunic: "#26304a", pants: "#26304a", skin: "#fbf7f2", hair: "#8e8e98", tie: "#c0353a", shoes: "#151518", stout: true },
  aide: { tunic: "#3b3f52", pants: "#3b3f52", skin: "#fbf7f2", hair: "#2b211c", tie: "#2f6fb5", shoes: "#151518" },
  civ1: { tunic: "#5d8a3a", pants: "#3b3f52", skin: "#fbf7f2", cap: "#e2453c", shoes: "#f1efe9" },
  civ2: { tunic: "#8c3b4a", pants: "#2e3550", skin: "#fbf7f2", hair: "#7a4a2a", dress: "#5a8fc2", shoes: "#5a3b2a" },
  civ3: { tunic: "#2f5f6a", pants: "#3b3f52", skin: "#fbf7f2", hair: "#1e1714", stout: true, moustache: "#1e1714", shoes: "#2b2b30" },
  civ4: { tunic: "#b5653f", pants: "#2e3550", skin: "#fbf7f2", cap: "#3f6fb5", shoes: "#f1efe9" },
  // ---- Renaissance / corpse-medicine cast ----
  customer: { tunic: "#3f6fb5", pants: "#3b3f52", skin: "#fbf7f2", hat: "beret", hatCol: "#b8322f", shoes: "#3a2a20", hair: "#5a3b2a" },
  apoth: { tunic: "#7a5434", pants: "#4a3a2a", skin: "#fbf7f2", apron: "#e8dcc4", hat: "coif", hatCol: "#e8dcc4", beard: "#8e8e98", glasses: true, shoes: "#3a2a20", stout: true },
  doctor: { tunic: "#2b2b33", pants: "#2b2b33", skin: "#fbf7f2", dress: "#2b2b33", hat: "doctor", hatCol: "#1e1e24", beard: "#d9d4c8", ruff: true, shoes: "#151518" },
  patient: { tunic: "#eef1f4", pants: "#c9d0da", skin: "#fbf7f2", dress: "#e8ecf2", hat: "nightcap", hatCol: "#cfe0f2", shoes: "#c9d0da" },
  noble: { tunic: "#8a2a5a", pants: "#3b2a4a", skin: "#fbf7f2", hat: "feather", hatCol: "#2b2b33", moustache: "#3a2a20", ruff: true, chain: true, shoes: "#151518", stout: true },
  lady: { tunic: "#d9a441", pants: "#3b3f52", skin: "#fbf7f2", hair: "#8e4a2a", dress: "#c25a7a", ruff: true, chain: true, shoes: "#3a2a20" },
  oldman: { tunic: "#6a5a7a", pants: "#4a4a52", skin: "#fbf7f2", beard: "#f4f1ea", brows: "#f4f1ea", hat: "beret", hatCol: "#4a3a6a", shoes: "#3a2a20" },
  critic1: { tunic: "#3f5f8a", pants: "#e8dcc4", skin: "#fbf7f2", hat: "tricorn", hatCol: "#2b2b33", wig: true, shoes: "#151518" },
  critic2: { tunic: "#6a3a2a", pants: "#e8dcc4", skin: "#fbf7f2", hat: "tricorn", hatCol: "#2b2b33", wig: true, glasses: true, shoes: "#151518", stout: true },
  critic3: { tunic: "#3a6a4a", pants: "#3b3f52", skin: "#fbf7f2", hair: "#e8e4dc", dress: "#5a8fc2", shoes: "#3a2a20" },
  scientist: { tunic: "#f4f6f8", pants: "#3b3f52", skin: "#fbf7f2", hair: "#1e1714", coat: true, glasses: true, shoes: "#2b2b30" },
  kid: { tunic: "#3f6fb5", pants: "#2e3550", skin: "#fbf7f2", hair: "#4a3022", hood: true, shoes: "#f1efe9" },
  mom: { tunic: "#5a8fc2", pants: "#3b3f52", skin: "#fbf7f2", hair: "#7a4a2a", dress: "#e9a93a", shoes: "#5a3b2a" },
  mummy: { tunic: "#e2d6b8", pants: "#d8cba8", skin: "#e8dcc0", mummy: true, shoes: "#d8cba8" },
  // ---- Cadaver Synod cast (897) ----
  stephen: { tunic: "#f4f0e6", pants: "#e8e2d4", skin: "#fbf7f2", dress: "#f4f0e6", cape: "#b8282b", hat: "mitre", hatCol: "#f6f0e0", beard: "#4a3022", brows: "#3a2418", shoes: "#b8282b", stout: true, pallium: true },
  stephenJail: { tunic: "#8a8478", pants: "#6a665e", skin: "#f2ece2", dress: "#8a8478", beard: "#4a3022", brows: "#3a2418", shoes: "#4a4a4a", stout: true },
  formosus: { tunic: "#f4f0e6", pants: "#e8e2d4", skin: "#fbf7f2", dress: "#f4f0e6", cape: "#c9a040", hat: "mitre", hatCol: "#f6f0e0", beard: "#f4f1ea", brows: "#f4f1ea", shoes: "#b8282b", pallium: true },
  corpse: { tunic: "#f4f0e6", pants: "#e8e2d4", skin: "#e4e6dc", dress: "#f4f0e6", cape: "#c9a040", hat: "mitre", hatCol: "#f6f0e0", beard: "#dcdccc", brows: "#dcdccc", shoes: "#b8282b", pallium: true, dead: true },
  corpseNoHat: { tunic: "#f4f0e6", pants: "#e8e2d4", skin: "#e4e6dc", dress: "#f4f0e6", cape: "#c9a040", beard: "#dcdccc", brows: "#dcdccc", shoes: "#b8282b", pallium: true, dead: true },
  corpseShroud: { tunic: "#cfc8b6", pants: "#bdb6a4", skin: "#e4e6dc", dress: "#cfc8b6", beard: "#dcdccc", brows: "#dcdccc", shoes: "#bdb6a4", dead: true },
  corpseBare: { tunic: "#a8a49a", pants: "#8e8a80", skin: "#e4e6dc", beard: "#dcdccc", brows: "#dcdccc", shoes: "#8e8a80", dead: true },
  deacon: { tunic: "#2b2b33", pants: "#2b2b33", skin: "#fbf7f2", dress: "#2b2b33", hair: "#8a5a34", collar: true, shoes: "#151518" },
  cardinal1: { tunic: "#b8282b", pants: "#8a1e22", skin: "#fbf7f2", dress: "#b8282b", hat: "zucchetto", hatCol: "#b8282b", beard: "#8e8e98", shoes: "#151518", stout: true },
  cardinal2: { tunic: "#b8282b", pants: "#8a1e22", skin: "#fbf7f2", dress: "#b8282b", hat: "zucchetto", hatCol: "#b8282b", moustache: "#3a2a20", glasses: true, shoes: "#151518" },
  bishop: { tunic: "#6a3a8a", pants: "#4a2a6a", skin: "#fbf7f2", dress: "#6a3a8a", hat: "zucchetto", hatCol: "#6a3a8a", beard: "#d9d4c8", shoes: "#151518", stout: true },
  monk1: { tunic: "#7a5a3a", pants: "#5a4228", skin: "#fbf7f2", dress: "#7a5a3a", hood: true, hair: "#5a4228", shoes: "#3a2a20" },
  monk2: { tunic: "#6a5034", pants: "#4a3a24", skin: "#fbf7f2", dress: "#6a5034", hood: true, hair: "#4a3a24", shoes: "#3a2a20", stout: true },
  digger1: { tunic: "#6a7a4a", pants: "#4a4a3a", skin: "#fbf7f2", cap: "#5a4a3a", moustache: "#4a3020", shoes: "#3a2a20", stout: true },
  digger2: { tunic: "#8a5d3b", pants: "#4a4f63", skin: "#fbf7f2", hair: "#2b211c", shoes: "#3a2a20" },
  guard1: { tunic: "#7a2a2a", pants: "#4a4a52", skin: "#fbf7f2", helmet: true, armor: true, spear: false, shield: false, shoes: "#3a2a20" },
  roman1: { tunic: "#5d8a3a", pants: "#3b3f52", skin: "#fbf7f2", hair: "#5a3b2a", shoes: "#3a2a20" },
  roman2: { tunic: "#b5653f", pants: "#2e3550", skin: "#fbf7f2", hair: "#2b211c", dress: "#c25a7a", shoes: "#5a3b2a" },
  roman3: { tunic: "#3f6fb5", pants: "#3b3f52", skin: "#fbf7f2", cap: "#e2453c", moustache: "#3a2a20", shoes: "#3a2a20", stout: true },
  roman4: { tunic: "#8c3b4a", pants: "#4a4a52", skin: "#fbf7f2", beard: "#f4f1ea", brows: "#f4f1ea", shoes: "#3a2a20" },
  // ---- 1919 Boston cast ----
  newsboy: { tunic: "#8a6a4a", pants: "#4a4f63", skin: "#fbf7f2", cap: "#7a6a5a", shoes: "#3a2a20", scarf: "#c0353a" },
  kidA: { tunic: "#e2a24a", pants: "#3b3f52", skin: "#fbf7f2", hair: "#5a3b2a", dress: "#c25a7a", shoes: "#3a2a20", bow: "#e2453c" },
  kidB: { tunic: "#5d8a3a", pants: "#3b3f52", skin: "#fbf7f2", cap: "#3f6fb5", shoes: "#3a2a20" },
  kidC: { tunic: "#3f8aa8", pants: "#5a4a3a", skin: "#fbf7f2", hair: "#c98a3a", shoes: "#3a2a20" },
  worker: { tunic: "#4f7fb8", pants: "#3f5f8a", skin: "#fbf7f2", cap: "#5a4a3a", shoes: "#2b2b30", moustache: "#4a3020", apron: "#3f5f8a", stout: true },
  worker2: { tunic: "#8a5d3b", pants: "#4a4f63", skin: "#fbf7f2", cap: "#3a3a3a", shoes: "#2b2b30" },
  boss: { tunic: "#2b2b33", pants: "#2b2b33", skin: "#fbf7f2", tie: "#9a2a2a", hat: "tophat", moustache: "#3a2a20", shoes: "#151518", stout: true },
  neighW: { tunic: "#7a5ac9", pants: "#3b3f52", skin: "#fbf7f2", hair: "#8e4a2a", dress: "#5a4a7a", shoes: "#3a2a20" },
  neighM: { tunic: "#5a6a4a", pants: "#3b3f52", skin: "#fbf7f2", cap: "#3a3a3a", moustache: "#6a4a2a", shoes: "#2b2b30", scarf: "#d9a441" },
  sailor: { tunic: "#f1f2f4", pants: "#26304a", skin: "#fbf7f2", hat: "sailor", tie: "#26304a", shoes: "#151518" },
  fireman: { tunic: "#2a3046", pants: "#2a3046", skin: "#fbf7f2", hat: "fire", moustache: "#3a2a20", shoes: "#151518", stout: true },
  inspector: { tunic: "#6a6a72", pants: "#4a4a52", skin: "#fbf7f2", tie: "#2f6fb5", hat: "bowler", glasses: true, shoes: "#151518" },
  civ5: { tunic: "#7b5ac9", pants: "#3b3f52", skin: "#fbf7f2", hair: "#d9a441", dress: "#e9a93a", shoes: "#5a3b2a" },
  // ---- Hinterkaifeck 1922 ----
  andreas: { tunic: "#f2efe6", pants: "#34302c", skin: "#fbf7f2", vest: "#2e2a2c", hair: "#b9b9bf", moustache: "#8a8a92", shoes: "#2a2420", stout: true },
  andreasCoat: { tunic: "#3a3634", pants: "#34302c", skin: "#fbf7f2", long: true, hat: "felt", hatCol: "#3a3430", moustache: "#8a8a92", shoes: "#2a2420", stout: true },
  cazilia: { tunic: "#3a3442", pants: "#2a2630", skin: "#fbf7f2", dress: "#3a3442", apron: "#8a8278", hat: "kerchief", hatCol: "#4a4a5a", shoes: "#2a2420" },
  viktoria: { tunic: "#5a4a6a", pants: "#2a2630", skin: "#fbf7f2", dress: "#4a4058", hair: "#4a3022", bun: "#4a3022", apron: "#d8d0c0", shoes: "#2a2420" },
  girl: { tunic: "#8a3a3a", pants: "#3b3f52", skin: "#fbf7f2", dress: "#9a4a42", hair: "#7a5030", braids: "#7a5030", apron: "#e8e0d0", shoes: "#3a2a20" },
  josef: { tunic: "#6a7a9a", pants: "#4a4f63", skin: "#fbf7f2", hair: "#c9a060", shoes: "#3a2a20" },
  maria: { tunic: "#4a3a30", pants: "#2a2630", skin: "#fbf7f2", dress: "#2e2a30", hat: "kerchief", hatCol: "#6a4a3a", shoes: "#2a2420", long: true },
  sister: { tunic: "#3a4a5a", pants: "#2a2630", skin: "#fbf7f2", dress: "#3a3a48", hat: "kerchief", hatCol: "#5a6a7a", shoes: "#2a2420" },
  neighbor: { tunic: "#7a5a3a", pants: "#3a3430", skin: "#fbf7f2", cap: "#4a4038", moustache: "#5a3a22", scarf: "#8a3a2a", shoes: "#2a2420", stout: true },
  farmer2: { tunic: "#4a5a4a", pants: "#3a3430", skin: "#fbf7f2", vest: "#3a3028", cap: "#3a3a3a", beard: "#6a5a4a", shoes: "#2a2420" },
  farmer3: { tunic: "#6a5a4a", pants: "#3a3a3a", skin: "#fbf7f2", long: true, cap: "#4a4038", moustache: "#2a2220", shoes: "#2a2420" },
  gendarme: { tunic: "#3f4a36", pants: "#2e3328", skin: "#fbf7f2", hat: "peaked", hatCol: "#3f4a36", moustache: "#3a2a20", shoes: "#151518", belt: "#2a2018", stout: true },
  detective: { tunic: "#4a4a50", pants: "#3a3a40", skin: "#fbf7f2", long: true, hat: "felt", hatCol: "#2a2a30", moustache: "#2a2220", glasses: true, shoes: "#151518" },
  ludwig: { tunic: "#22346a", pants: "#f2efe6", skin: "#fbf7f2", hair: "#7a4a2a", hat: "bicorne", hatCol: "#1e1e26", sash: "#7ab8e8", epaul: "#e0b040", chain: true, shoes: "#151518", belt: "#e0b040" },
  therese: { tunic: "#f6f2ea", pants: "#f6f2ea", skin: "#fbf7f2", dress: "#f6f2ea", hair: "#5a3420", bun: "#5a3420", hat: "tiara", chain: true, shoes: "#e8dcc4" },
  herald: { tunic: "#2a5aa8", pants: "#f2efe6", skin: "#fbf7f2", hat: "tricorn", hatCol: "#1e1e26", wig: true, sash: "#f2f2f2", shoes: "#151518", stout: true },
  bav1: { tunic: "#f2efe6", pants: "#5a3a22", skin: "#fbf7f2", vest: "#2a5a3a", hat: "felt", hatCol: "#2a3a2a", moustache: "#5a3a22", shoes: "#2a2420", stout: true },
  bav2: { tunic: "#f2efe6", pants: "#3a3a48", skin: "#fbf7f2", dress: "#2a4a8a", apron: "#e8dcc4", hair: "#8a5a2a", braids: "#8a5a2a", shoes: "#2a2420" },
  bav3: { tunic: "#8a3a2a", pants: "#4a3a2a", skin: "#fbf7f2", vest: "#3a2a20", hat: "tyrol", hatCol: "#3a4a2a", beard: "#6a4a2a", shoes: "#2a2420" },
  bav4: { tunic: "#f2efe6", pants: "#3a3a48", skin: "#fbf7f2", dress: "#8a2a3a", apron: "#f2efe6", hat: "kerchief", hatCol: "#c9a040", shoes: "#2a2420" },
  bav5: { tunic: "#3a4a6a", pants: "#d8cfb8", skin: "#fbf7f2", hat: "tophat", hatCol: "#26262e", tie: "#f2f2f2", shoes: "#151518" },
  bav6: { tunic: "#6a4a2a", pants: "#3a3430", skin: "#fbf7f2", cap: "#5a2a2a", hair: "#c98a3a", shoes: "#2a2420" },
  farmerA: { tunic: "#f2efe6", pants: "#4a3a2a", skin: "#fbf7f2", vest: "#6a2a2a", hat: "felt", hatCol: "#3a3430", beard: "#8a6a4a", shoes: "#2a2420", stout: true },
  farmerB: { tunic: "#e8e2d4", pants: "#3a3a48", skin: "#fbf7f2", dress: "#4a6a3a", apron: "#e8dcc4", hat: "kerchief", hatCol: "#8a2a2a", shoes: "#2a2420" },
  lederhosen: { tunic: "#f4f2ec", pants: "#6a4628", skin: "#fbf7f2", braces: "#6a4628", hat: "tyrol", hatCol: "#3a5a3a", shoes: "#3a2a20", hair: "#c98a3a" },
  dirndl: { tunic: "#f8f6f0", pants: "#3a3a48", skin: "#fbf7f2", dress: "#2a6a4a", apron: "#f0b8c8", hair: "#e0b050", braids: "#e0b050", chain: false, shoes: "#3a2a20" },
  hero: { tunic: "#f2c84a", pants: "#2e5ea8", skin: "#fbf7f2", shoes: "#151518" },
  office: { tunic: "#f4f2ec", pants: "#3b3f52", skin: "#e8b890", hair: "#3a2a22", tie: "#2e5ea8", shoes: "#151518" },
  driver: { tunic: "#5a8fc2", pants: "#3b3f52", skin: "#c98a5a", hair: "#1a1418", cap: "#c8302a", shoes: "#151518" },
  jA: { tunic: "#d8463a", pants: "#3a4a6a", skin: "#fbf7f2", hair: "#2b211c", hood: true, shoes: "#f1efe9" },
  jB: { tunic: "#f2c84a", pants: "#3a4a6a", skin: "#fbf7f2", hair: "#7a4a2a", braids: "#7a4a2a", dress: "#3a8ad0", shoes: "#5a3b2a" },
  jC: { tunic: "#4f9a6a", pants: "#4a4f63", skin: "#fbf7f2", cap: "#2e5ea8", moustache: "#5a3a22", shoes: "#2b2b30", stout: true },
  jD: { tunic: "#8a5ad0", pants: "#2e3550", skin: "#fbf7f2", hair: "#c88a3a", shoes: "#f1efe9" },
  jE: { tunic: "#2b2f3a", pants: "#2b2f3a", skin: "#fbf7f2", hair: "#6a6a72", tie: "#d0303a", shoes: "#151518" },
  jF: { tunic: "#e86a9a", pants: "#3b3f52", skin: "#fbf7f2", hair: "#2b211c", dress: "#e86a9a", shoes: "#f1efe9" },
  jG: { tunic: "#f08a3a", pants: "#2e3550", skin: "#c98a5a", hair: "#1a1418", shoes: "#f1efe9" },
  jH: { tunic: "#3ab0b0", pants: "#3b3f52", skin: "#8a5a3a", hair: "#1a1418", dress: "#f2c84a", braids: "#1a1418", shoes: "#5a3b2a" },
  jI: { tunic: "#e8e4dc", pants: "#4a4f63", skin: "#e8b890", hair: "#d8d8dc", moustache: "#d8d8dc", hat: "beret", hatCol: "#2e5ea8", shoes: "#3a2a20", stout: true },
  jJ: { tunic: "#c8302a", pants: "#1e2236", skin: "#6a4028", cap: "#f2c84a", shoes: "#f1efe9" },
  jK: { tunic: "#5a8fc2", pants: "#3b3f52", skin: "#e8b890", hair: "#1a1418", dress: "#e86a9a", shoes: "#f1efe9" },
  jL: { tunic: "#6aa84a", pants: "#2e3550", skin: "#8a5a3a", hair: "#1a1418", beard: "#3a2a24", shortBeard: true, shoes: "#2b2b30", stout: true },
  jM: { tunic: "#f2c84a", pants: "#2e3550", skin: "#c98a5a", hair: "#7a4a2a", hood: true, shoes: "#f1efe9" },
  prof: { tunic: "#f4f6f8", pants: "#4a4f63", skin: "#fbf7f2", hair: "#d8d8dc", coat: true, glasses: true, shoes: "#2b2b30", moustache: "#d8d8dc", tie: "#2e5ea8" },
  modern3: { tunic: "#c0453a", pants: "#3a4a6a", skin: "#fbf7f2", hair: "#2b211c", shoes: "#f1efe9" },
  modern4: { tunic: "#f4f2ec", pants: "#5a3a22", skin: "#fbf7f2", braces: "#5a3a22", vest: "#2a4a3a", hat: "tyrol", hatCol: "#5a4a3a", moustache: "#5a3a22", shoes: "#3a2a20", stout: true },
  shade: { tunic: "#141018", pants: "#141018", skin: "#141018", shade: true },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** 1919 hats: bowler, sailor cap, fire helmet */
const customHat = (p, kind, H, cx, hc, light, u, ow, thick, col = "#2b2b33") => {
  const crown = hc - H.b;
  if (kind === "straw") {
    p.ell(cx, crown + 0.44 * H.b, 1.6 * H.a, 0.24 * H.b, col, ow * 0.8);
    const d = ellPts(cx, crown + 0.44 * H.b, 0.72 * H.a, 0.66 * H.b, 180, 360, 0, 30); d.push([cx + 0.72 * H.a, crown + 0.44 * H.b]);
    p.shadedFill(d, col, mul(col, [0.8, 0.74, 0.6]), light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.band([[cx - 0.7 * H.a, crown + 0.32 * H.b], [cx + 0.7 * H.a, crown + 0.32 * H.b]], "#8a3a2a", 7 * u, 1.2 * u);
    for (let k = -3; k <= 3; k++) p.stroke([[cx + k * 0.2 * H.a, crown + 0.4 * H.b], [cx + k * 0.42 * H.a, crown + 0.6 * H.b]], 1.2 * u, "#b89a50");
  } else if (kind === "bowler") {
    const d = ellPts(cx, crown + 0.42 * H.b, 0.72 * H.a, 0.62 * H.b, 180, 360, 0, 30); d.push([cx + 0.72 * H.a, crown + 0.42 * H.b]);
    p.shadedFill(d, "#2e2a30", "#1a181c", light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.band([[cx - 0.7 * H.a, crown + 0.34 * H.b], [cx + 0.7 * H.a, crown + 0.34 * H.b]], "#5a2a2a", 6 * u, 1.2 * u);
    p.ell(cx, crown + 0.44 * H.b, 0.98 * H.a, 0.1 * H.b, "#2e2a30", ow * 0.8);
  } else if (kind === "sailor") {
    const d = ellPts(cx, crown + 0.5 * H.b, 0.78 * H.a, 0.42 * H.b, 180, 360, 0, 30); d.push([cx + 0.78 * H.a, crown + 0.5 * H.b]);
    p.shadedFill(d, "#f4f6f8", "#c9d0da", light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.poly(rrect(cx - 0.8 * H.a, crown + 0.4 * H.b, cx + 0.8 * H.a, crown + 0.58 * H.b, 4 * u), "#f4f6f8", ow * 0.8);
  } else if (kind === "beret") {
    const d = ellPts(cx - 6 * u, crown + 0.36 * H.b, 0.92 * H.a, 0.42 * H.b, 180, 360, -8, 30); d.push([cx + 0.86 * H.a, crown + 0.44 * H.b]);
    p.shadedFill(d, col, mul(col, [0.7, 0.7, 0.75]), light, 0.8 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.stroke([[cx + 0.3 * H.a, crown + 0.1 * H.b], [cx + 0.9 * H.a, crown - 0.5 * H.b]], 5 * u, "#f4f1ea"); p.stroke([[cx + 0.3 * H.a, crown + 0.1 * H.b], [cx + 0.9 * H.a, crown - 0.5 * H.b]], 1.2 * u);
  } else if (kind === "coif") {
    const d = ellPts(cx, crown + 0.5 * H.b, 0.9 * H.a, 0.58 * H.b, 180, 360, 0, 30); d.push([cx + 0.9 * H.a, crown + 0.5 * H.b]);
    p.shadedFill(d, col, mul(col, [0.8, 0.8, 0.85]), light, 0.8 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
  } else if (kind === "doctor") {
    p.poly([[cx - 0.8 * H.a, crown + 0.42 * H.b], [cx + 0.8 * H.a, crown + 0.42 * H.b], [cx + 0.95 * H.a, crown - 0.05 * H.b], [cx - 0.95 * H.a, crown - 0.05 * H.b]], col, ow * 0.85);
    p.poly([[cx - 1.05 * H.a, crown - 0.05 * H.b], [cx + 1.05 * H.a, crown - 0.05 * H.b], [cx + 0.9 * H.a, crown - 0.22 * H.b], [cx - 0.9 * H.a, crown - 0.22 * H.b]], col, ow * 0.85);
  } else if (kind === "nightcap") {
    const d = [[cx - 0.95 * H.a, crown + 0.5 * H.b], [cx + 0.95 * H.a, crown + 0.5 * H.b], [cx + 0.5 * H.a, crown - 0.3 * H.b], [cx + 1.5 * H.a, crown + 0.3 * H.b], [cx - 0.2 * H.a, crown - 0.5 * H.b]];
    p.shadedFill(d, col, mul(col, [0.8, 0.8, 0.85]), light, 0.8 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick); p.ell(cx + 1.5 * H.a, crown + 0.3 * H.b, 10 * u, 10 * u, "#ffffff", 2 * u);
    p.poly(rrect(cx - H.a, crown + 0.4 * H.b, cx + H.a, crown + 0.6 * H.b, 5 * u), "#ffffff", ow * 0.7);
  } else if (kind === "feather") {
    p.ell(cx, crown + 0.42 * H.b, 1.25 * H.a, 0.16 * H.b, col, ow * 0.8);
    const d = ellPts(cx, crown + 0.42 * H.b, 0.7 * H.a, 0.62 * H.b, 180, 360, 0, 30); d.push([cx + 0.7 * H.a, crown + 0.42 * H.b]);
    p.shadedFill(d, col, mul(col, [0.7, 0.7, 0.75]), light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.band([[cx + 0.4 * H.a, crown + 0.1 * H.b], [cx + 1.2 * H.a, crown - 0.7 * H.b], [cx + 1.5 * H.a, crown - 0.2 * H.b]], "#e2453c", 12 * u, 2 * u, "round");
  } else if (kind === "tricorn") {
    p.poly([[cx - 1.2 * H.a, crown + 0.3 * H.b], [cx + 1.2 * H.a, crown + 0.3 * H.b], [cx + 0.7 * H.a, crown + 0.55 * H.b], [cx, crown + 0.42 * H.b], [cx - 0.7 * H.a, crown + 0.55 * H.b]], col, ow * 0.85);
    const d = ellPts(cx, crown + 0.36 * H.b, 0.75 * H.a, 0.55 * H.b, 180, 360, 0, 30); d.push([cx + 0.75 * H.a, crown + 0.36 * H.b]);
    p.shadedFill(d, col, mul(col, [0.7, 0.7, 0.75]), light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.band([[cx - 0.9 * H.a, crown + 0.3 * H.b], [cx + 0.9 * H.a, crown + 0.3 * H.b]], "#d9a845", 4 * u, 1 * u);
  } else if (kind === "mitre") {
    const b0 = crown + 0.48 * H.b, top = crown - 1.15 * H.b, w = 0.78 * H.a;
    const d = [[cx - w, b0], [cx + w, b0], [cx + w * 0.92, crown - 0.45 * H.b], [cx + 0.12 * w, top + 0.12 * H.b], [cx, top], [cx - 0.12 * w, top + 0.12 * H.b], [cx - w * 0.92, crown - 0.45 * H.b]];
    p.shadedFill(d, col, mul(col, [0.82, 0.8, 0.76]), light, 0.8 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.clip(d, () => { p.band([[cx, b0], [cx, top]], "#d9a845", 14 * u, 0); p.band([[cx - w, b0 - 0.12 * H.b], [cx + w, b0 - 0.12 * H.b]], "#d9a845", 14 * u, 0); });
    p.poly(rrect(cx - 3 * u, crown - 0.62 * H.b, cx + 3 * u, crown - 0.22 * H.b, 1 * u), "#b8282b", 0); p.poly(rrect(cx - 10 * u, crown - 0.5 * H.b, cx + 10 * u, crown - 0.44 * H.b, 1 * u), "#b8282b", 0);
    p.poly(d, null, ow * 0.85);
  } else if (kind === "zucchetto") {
    const d = ellPts(cx, crown + 0.22 * H.b, 0.55 * H.a, 0.3 * H.b, 180, 360, 0, 24); d.push([cx + 0.55 * H.a, crown + 0.22 * H.b]);
    p.shadedFill(d, col, mul(col, [0.75, 0.7, 0.75]), light, 0.6 * H.a, 0.4); p.inkRing(d, ow * 0.8, thick);
  } else if (kind === "felt") {
    p.ell(cx, crown + 0.36 * H.b, 1.18 * H.a, 0.15 * H.b, col, ow * 0.8);
    const d = [[cx - 0.66 * H.a, crown + 0.36 * H.b], [cx - 0.6 * H.a, crown - 0.32 * H.b], [cx - 0.2 * H.a, crown - 0.42 * H.b], [cx, crown - 0.3 * H.b], [cx + 0.2 * H.a, crown - 0.42 * H.b], [cx + 0.6 * H.a, crown - 0.32 * H.b], [cx + 0.66 * H.a, crown + 0.36 * H.b]];
    p.shadedFill(d, col, mul(col, [0.7, 0.7, 0.75]), light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.band([[cx - 0.64 * H.a, crown + 0.2 * H.b], [cx + 0.64 * H.a, crown + 0.2 * H.b]], "#1e1a18", 7 * u, 1.2 * u);
  } else if (kind === "kerchief") {
    const d = [...ellPts(cx, hc - 0.05 * H.b, 1.08 * H.a, 1.02 * H.b, 180, 360, 0, 30), [cx + 1.08 * H.a, hc + 0.55 * H.b], [cx + 0.86 * H.a, hc + 0.7 * H.b], [cx + 0.8 * H.a, hc - 0.05 * H.b], ...ellPts(cx, hc + 0.05 * H.b, 0.8 * H.a, 0.55 * H.b, 0, -180, 0, 24).slice(1, -1), [cx - 0.8 * H.a, hc - 0.05 * H.b], [cx - 0.86 * H.a, hc + 0.7 * H.b], [cx - 1.08 * H.a, hc + 0.55 * H.b]];
    p.shadedFill(d, col, mul(col, [0.72, 0.72, 0.78]), light, 0.8 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    for (let k = 0; k < 5; k++) p.dot(cx - 0.5 * H.a + k * 0.25 * H.a, crown + 0.16 * H.b + (k % 2) * 6 * u, 2.4 * u, mul(col, [1.35, 1.35, 1.35]));
  } else if (kind === "bike") {
    const d = ellPts(cx, crown + 0.55 * H.b, 1.06 * H.a, 0.78 * H.b, 180, 360, 0, 36); d.push([cx + 1.06 * H.a, crown + 0.55 * H.b]);
    p.shadedFill(d, col, mul(col, [0.72, 0.72, 0.78]), light, 0.9 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    for (const k of [-0.45, 0, 0.45]) p.poly(rrect(cx + k * H.a - 7 * u, crown + 0.02 * H.b, cx + k * H.a + 7 * u, crown + 0.32 * H.b, 4 * u), "#1e1f24", 1.4 * u);
    p.poly([[cx - 1.0 * H.a, crown + 0.55 * H.b], [cx + 1.0 * H.a, crown + 0.55 * H.b], [cx + 0.8 * H.a, crown + 0.66 * H.b], [cx - 0.8 * H.a, crown + 0.66 * H.b]], "#1e1f24", ow * 0.6);
    for (const s of [-1, 1]) p.stroke([[cx + s * 0.98 * H.a, crown + 0.62 * H.b], [cx + s * 0.75 * H.a, hc + 0.75 * H.b]], 2.6 * u, "#1e1f24");
  } else if (kind === "peaked") {
    const d = ellPts(cx, crown + 0.4 * H.b, 0.9 * H.a, 0.5 * H.b, 180, 360, 0, 30); d.push([cx + 0.9 * H.a, crown + 0.4 * H.b]);
    p.shadedFill(d, col, mul(col, [0.7, 0.7, 0.75]), light, 0.8 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.band([[cx - 0.88 * H.a, crown + 0.34 * H.b], [cx + 0.88 * H.a, crown + 0.34 * H.b]], "#7a2a22", 9 * u, 1.4 * u);
    p.poly([[cx - 0.7 * H.a, crown + 0.42 * H.b], [cx + 0.7 * H.a, crown + 0.42 * H.b], [cx + 0.5 * H.a, crown + 0.6 * H.b], [cx - 0.5 * H.a, crown + 0.6 * H.b]], "#1a1a1e", ow * 0.7);
    p.ell(cx, crown + 0.12 * H.b, 7 * u, 7 * u, "#d9b84a", 1.6 * u);
  } else if (kind === "bicorne") {
    const b = [[cx - 1.35 * H.a, crown + 0.42 * H.b], [cx - 0.9 * H.a, crown - 0.05 * H.b], [cx - 0.3 * H.a, crown - 0.42 * H.b], [cx + 0.3 * H.a, crown - 0.42 * H.b], [cx + 0.9 * H.a, crown - 0.05 * H.b], [cx + 1.35 * H.a, crown + 0.42 * H.b], [cx, crown + 0.5 * H.b]];
    p.shadedFill(b, col, mul(col, [0.7, 0.7, 0.75]), light, 1.0 * H.a, 0.4); p.inkRing(b, ow * 0.85, thick);
    p.band([[cx - 1.2 * H.a, crown + 0.38 * H.b], [cx - 0.3 * H.a, crown - 0.36 * H.b], [cx + 0.3 * H.a, crown - 0.36 * H.b], [cx + 1.2 * H.a, crown + 0.38 * H.b]], "#e0b040", 3.5 * u, 0, "round");
    p.ell(cx, crown + 0.05 * H.b, 11 * u, 11 * u, "#7ab8e8", 1.8 * u); p.ell(cx, crown + 0.05 * H.b, 5 * u, 5 * u, "#f4f4f4", 1.2 * u);
  } else if (kind === "tiara") {
    const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8, x = cx - 0.62 * H.a + t * 1.24 * H.a, up = k % 2 ? 0.08 : (k === 4 ? 0.42 : 0.26); pts.push([x, crown + (0.2 - up) * H.b]); }
    const d = [...pts, [cx + 0.62 * H.a, crown + 0.26 * H.b], [cx - 0.62 * H.a, crown + 0.26 * H.b]];
    p.shadedFill(d, "#f0c850", "#b8902a", light, 0.6 * H.a, 0.4); p.inkRing(d, ow * 0.7, thick);
    for (const [k, c] of [[-0.36, "#7ab8e8"], [0, "#d0304a"], [0.36, "#7ab8e8"]]) p.ell(cx + k * H.a, crown + 0.12 * H.b, 5 * u, 5 * u, c, 1.2 * u);
  } else if (kind === "tyrol") {
    p.ell(cx, crown + 0.36 * H.b, 1.05 * H.a, 0.14 * H.b, col, ow * 0.8);
    const d = [[cx - 0.6 * H.a, crown + 0.36 * H.b], [cx - 0.5 * H.a, crown - 0.3 * H.b], [cx, crown - 0.45 * H.b], [cx + 0.5 * H.a, crown - 0.3 * H.b], [cx + 0.6 * H.a, crown + 0.36 * H.b]];
    p.shadedFill(d, col, mul(col, [0.7, 0.7, 0.75]), light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.band([[cx - 0.58 * H.a, crown + 0.22 * H.b], [cx + 0.58 * H.a, crown + 0.22 * H.b]], "#c9a040", 6 * u, 1.2 * u);
    p.band([[cx + 0.42 * H.a, crown + 0.16 * H.b], [cx + 0.5 * H.a, crown - 0.12 * H.b]], "#4a423a", 13 * u, 1.2 * u, "round"); p.ell(cx + 0.42 * H.a, crown + 0.2 * H.b, 0.09 * H.a, 0.07 * H.b, "#c9a040", ow * 0.5);
  } else if (kind === "tophat") {
    p.ell(cx, crown + 0.4 * H.b, 1.05 * H.a, 0.13 * H.b, col, ow * 0.8);
    const d = rrect(cx - 0.58 * H.a, crown - 0.75 * H.b, cx + 0.58 * H.a, crown + 0.4 * H.b, 3 * u); p.shadedFill(d, col, mul(col, [0.7, 0.7, 0.75]), light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.band([[cx - 0.56 * H.a, crown + 0.22 * H.b], [cx + 0.56 * H.a, crown + 0.22 * H.b]], "#8a2a2a", 7 * u, 1.2 * u);
  } else if (kind === "fire") {
    const d = ellPts(cx, crown + 0.5 * H.b, 0.8 * H.a, 0.78 * H.b, 180, 360, 0, 30); d.push([cx + 0.8 * H.a, crown + 0.5 * H.b]);
    p.shadedFill(d, "#d2372f", "#8f2228", light, 0.7 * H.a, 0.4); p.inkRing(d, ow * 0.85, thick);
    p.poly([[cx - 1.15 * H.a, crown + 0.5 * H.b], [cx + 1.15 * H.a, crown + 0.5 * H.b], [cx + 0.9 * H.a, crown + 0.66 * H.b], [cx - 0.9 * H.a, crown + 0.66 * H.b]], "#b82a28", ow * 0.8);
    p.poly(rrect(cx - 12 * u, crown + 0.05 * H.b, cx + 12 * u, crown + 0.42 * H.b, 4 * u), "#d9a845", 1.8 * u);
  }
};

const shadeFigure = (p, o) => { const g = p.g; g.save(); g.filter = `blur(${o.blur ?? 14}px)`; g.fillStyle = o.col || "rgba(10,8,14,0.92)";
  g.beginPath(); g.ellipse(300, 290, 92, 104, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(200, 400); g.quadraticCurveTo(300, 360, 400, 400); g.lineTo(430, 700); g.lineTo(380, 975); g.lineTo(220, 975); g.lineTo(170, 700); g.closePath(); g.fill(); g.restore();
  if (o.eyes) { const lx = (o.look || 0) * 14; for (const s of [-1, 1]) { const ex = 300 + s * 34 + lx, ey = 280; const gr = g.createRadialGradient(ex, ey, 2, ex, ey, 46); gr.addColorStop(0, 'rgba(255,240,190,0.9)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.fillRect(ex - 50, ey - 50, 100, 100); g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(ex, ey, 17, o.blinkE ? 2 : 9, s * 0.18, 0, 7); g.fill(); g.fillStyle = '#100c08'; g.beginPath(); g.arc(ex + lx * 0.4, ey + 1, 5, 0, 7); g.fill(); } } };
/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  if (O.shade) return shadeFigure(p, opts);
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = opts.skin ?? O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const crouch = opts.sit ? 0.42 : (opts.crouch || 0); const torsoBot = sole - legsL * HH - bob * HH + crouch * 0.55 * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = O.shorts ? mix(skin, INK, 0.72) : O.pants ? mix(O.pants, INK, 0.35) : mix(O.tunic, INK, 0.62), armCol = O.bareArms ? mix(skin, INK, 0.72) : O.coat ? mix(O.tunic, INK, 0.35) : mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  if (opts.gust !== undefined) { const gd = opts.gustDir || 1, ph = opts.gust; for (let k = 0; k < 9; k++) { const y = 120 + ((k * 97 + 31) % 780), L = 90 + ((k * 53) % 140), x0 = ((k * 211 + ph * 900) % 1000) - 200, xa = gd > 0 ? x0 : 600 - x0;
      const g_ = p.g; g_.save(); g_.globalAlpha = 0.55; p.stroke([[xa, y], [xa + gd * L, y + 4]], 3.2, "#ffffff"); g_.restore(); } }
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const kk = opts.kick !== undefined ? Math.sin(opts.kick + (side > 0 ? 1.9 : 0)) : 0, ka = opts.kick !== undefined ? (opts.kickAmp ?? 1) : 0;
    const hx = cx + side * 16 * u, fx = opts.sit ? cx + side * 36 * u : cx + side * (22 + 14 * ka * (0.6 + 0.4 * kk)) * u, fy = opts.sit ? hipY + 0.55 * HH : sole - 4 * u - up - ka * (30 + 34 * kk) * u;
    if (opts.sit) { const kx = cx + side * 46 * u, ky = hipY + 0.05 * HH, fx2 = fx; p.stroke([[kx, ky], [fx2, fy]], 5.8 * u, legCol); p.ell(kx, ky, 11 * u, 10 * u, legCol, 0); }
    else p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * (2 + 26 * crouch) * u, (hipY + fy) / 2 - crouch * 0.05 * HH], [fx, fy]), 5.8 * u, legCol);
    if (opts.scrape === side) { const kx_ = opts.sit ? cx + side * 46 * u : (hx + fx) / 2 + side * (2 + 26 * crouch) * u * 0.5, ky_ = opts.sit ? hipY + 0.05 * HH : (hipY + fy) / 2 - crouch * 0.05 * HH;
      const g_ = p.g; g_.save(); g_.fillStyle = '#d8342a'; g_.beginPath(); g_.ellipse(kx_, ky_, 7.5 * u, 6 * u, 0.3, 0, 7); g_.fill(); g_.strokeStyle = '#8a1a14'; g_.lineWidth = 1.6 * u;
      for (let k = -1; k <= 1; k++) { g_.beginPath(); g_.moveTo(kx_ - 5 * u, ky_ + k * 3 * u - 2 * u); g_.lineTo(kx_ + 5 * u, ky_ + k * 3 * u + 1 * u); g_.stroke(); } g_.restore(); }
    if (opts.concrete) { const g_ = p.g; g_.save(); const bx = fx + side * 4 * u, by = fy - 8 * u; p.poly(rrect(bx - 24 * u, by - 34 * u, bx + 24 * u, by + 12 * u, 3 * u), "#9c9a92", 3 * u);
      g_.strokeStyle = "#5a5852"; g_.lineWidth = 1.6 * u; g_.beginPath(); g_.moveTo(bx - 10 * u, by - 34 * u); g_.lineTo(bx - 4 * u, by - 18 * u); g_.lineTo(bx - 12 * u, by - 6 * u); g_.moveTo(bx + 14 * u, by + 12 * u); g_.lineTo(bx + 8 * u, by - 4 * u); g_.stroke();
      g_.fillStyle = "#6a6862"; for (const [dx, dy] of [[-14, -24], [10, -14], [-4, 2], [16, -28]]) { g_.beginPath(); g_.arc(bx + dx * u, by + dy * u, 2 * u, 0, 7); g_.fill(); } g_.restore(); }
    if (opts.mud) { const g_ = p.g; g_.save(); g_.fillStyle = '#5a3a22'; g_.globalAlpha = 0.85; g_.beginPath(); g_.ellipse(fx + side * 4 * u, fy - 6 * u, 13 * u, 9 * u * opts.mud + 4 * u, 0, 0, 7); g_.fill(); g_.restore(); }
    const sandal = opts.bare === side ? (opts.skin ?? O.skin ?? SKIN) : (opts.shoes || O.shoes || (O.helmet ? LEATHER : "#5a3b2a"));
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  if (O.shorts && opts.sit) { const sp = [[cx - 27 * u, hipY - 0.08 * HH], [cx + 27 * u, hipY - 0.08 * HH], [cx + 50 * u, hipY - 0.01 * HH], [cx + 52 * u, hipY + 0.06 * HH], [cx + 34 * u, hipY + 0.09 * HH], [cx, hipY + 0.07 * HH], [cx - 34 * u, hipY + 0.09 * HH], [cx - 52 * u, hipY + 0.06 * HH], [cx - 50 * u, hipY - 0.01 * HH]];
    p.gradFill(sp, O.pants, mul(O.pants, [0.65, 0.65, 0.75]), light); p.inkRing(sp, ow * 0.8, thick); }
  else if (O.shorts) { const sy = hipY + 0.36 * HH, wx = 29;
    const sp = [[cx - 27 * u, hipY - 0.08 * HH], [cx + 27 * u, hipY - 0.08 * HH], [cx + wx * u, sy], [cx + 5 * u, sy + 0.02 * HH], [cx, hipY + 0.12 * HH], [cx - 5 * u, sy + 0.02 * HH], [cx - wx * u, sy]];
    p.gradFill(sp, O.pants, mul(O.pants, [0.65, 0.65, 0.75]), light); p.inkRing(sp, ow * 0.8, thick); }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "count": return { pts: [s, [X(18), s[1] - 0.22 * HH], [X(16), s[1] - 0.62 * HH]], front: false, fingers: opts.n || 1 };
      case "ruler": return { pts: [s, [X(14), s[1] + 0.22 * HH], [X(30), s[1] + 0.08 * HH]], front: false, ruler: opts.rulerLen || 40 };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      case "remote": return { pts: [s, [X(26), s[1] - 0.1 * HH], [X(46 + 6 * (opts.press || 0)), s[1] - 0.42 * HH]], front: false, remote: true };
      case "phone": return { pts: [s, [X(16), s[1] - 0.32 * HH], [X(-2), hc - 1.35 * H.b]], front: false, phone: true, over: true };
      case "cover": return { pts: [s, [X(10), s[1] + 0.12 * HH], [cx + side * 0.38 * H.a + 7 * u * facing, hc - 0.02 * H.b]], front: false, over: true };
      case "chin": return { pts: [s, [X(6), s[1] + 0.35 * HH], [cx + side * 0.15 * H.a + 8 * u * facing, hc + 0.78 * H.b]], front: true, over: true };
      case "scope": return { pts: [s, [X(14), s[1] + 0.1 * HH], [X(26), s[1] - 0.06 * HH]], front: false };
      case "fist": return { pts: [s, [X(20), s[1] - 0.05 * HH], [X(30), s[1] - 0.42 * HH]], front: false };
      case "spoon": return { pts: [s, [X(10), s[1] + 0.15 * HH], [cx + side * 0.25 * H.a, hc + 1.0 * H.b]], front: false, over: true, spoon: true };
      case "vial": return { pts: [s, [X(14), s[1] - 0.05 * HH], [cx + side * 0.35 * H.a, hc + 0.85 * H.b]], front: false, over: true, vial: true };
      case "vialUp": return { pts: [s, [X(16), s[1] - 0.3 * HH], [X(10), s[1] - 0.72 * HH]], front: false, vial: true };
      case "present": return { pts: [s, [X(14), s[1] + 0.22 * HH], [X(34), s[1] + 0.12 * HH]], front: false, palm: true };
      case "grind": { const a = (opts.grind || 0); return { pts: [s, [X(8), s[1] + 0.25 * HH], [tcx + side * (0.15 + 0.15 * Math.sin(a)) * T.a, torsoBot - (0.05 + 0.05 * Math.cos(a)) * HH]], front: true }; }
      case "quill": return { pts: [s, [X(10), s[1] + 0.3 * HH], [tcx + side * 0.2 * T.a, torsoBot - 0.25 * HH]], front: true, quill: true };
      case "stein": return { pts: [s, [X(16), s[1] - 0.22 * HH], [X(12), s[1] - 0.66 * HH]], front: false, stein: true };
      case "steinLow": return { pts: [s, [X(12), s[1] + 0.3 * HH], [X(16), s[1] + 0.12 * HH]], front: false, stein: true };
      case "cup": return { pts: [s, [X(10), s[1] + 0.1 * HH], [X(-4), s[1] - 0.42 * HH]], front: false, cup: true, over: true };
      case "brush": return { pts: [s, [X(16), s[1] - 0.12 * HH], [X(14), s[1] - 0.5 * HH]], front: false, brush: true };
      case "shrug": return { pts: [s, [X(22), s[1] + 0.22 * HH], [X(40), s[1] - 0.02 * HH]], front: false, palm: true };
      case "run": { const ph = Math.sin(Math.PI * 2 * ((opts.step || 0) + (side > 0 ? 0.5 : 0))); return { pts: [s, [X(16), s[1] + 0.3 * HH], [X(6), s[1] + (0.08 + 0.22 * ph) * HH]], front: false }; }
      case "clip": return { pts: [s, [X(4), s[1] + 0.36 * HH], [tcx - side * 0.1 * T.a, s[1] + 0.3 * HH]], front: true, clip: true };
      case "staff": return { pts: [s, [X(14), s[1] + 0.3 * HH], [X(22), s[1] + 0.12 * HH - (opts.raise || 0) * 0.4 * HH]], front: false, staff: true };
      case "shovel": { const a = opts.dig || 0; return { pts: [s, [X(6), s[1] + 0.3 * HH], [tcx + side * 0.1 * T.a, torsoBot - (0.15 + 0.25 * a) * HH]], front: true, shovel: true }; }
      case "scroll": return { pts: [s, [X(4), s[1] + 0.32 * HH], [tcx + side * 0.15 * T.a, s[1] + 0.26 * HH]], front: true, scroll: true };
      case "pull": return { pts: [s, [X(24), s[1] + 0.12 * HH], [tcx + (opts.pullDir || 1) * (T.a * 1.1 + 52 * u), s[1] + 0.2 * HH]], front: false };
      case "grocery": return { pts: [s, [X(8), s[1] + 0.46 * HH], [X(7), chin + 1.0 * HH]], front: true, grocery: true };
      case "bag": return { pts: [s, [X(6), s[1] + 0.48 * HH], [X(5), chin + 1.02 * HH]], front: false, bag: true };
      case "lantern": return { pts: [s, [X(18), s[1] - 0.05 * HH], [X(16), s[1] - 0.46 * HH]], front: false, lantern: 1 };
      case "lanternLow": return { pts: [s, [X(10), s[1] + 0.4 * HH], [X(16), chin + 0.78 * HH]], front: false, lantern: 1 };
      case "paper": return { pts: [s, [X(4), s[1] + 0.3 * HH], [tcx + side * 0.18 * T.a, s[1] + 0.16 * HH]], front: true, paper: true };
      case "no": return { pts: [s, [X(20), s[1] + 0.25 * HH], [X(34 + 8 * Math.sin(opts.wv || 0)), s[1] + 0.02 * HH]], front: false, palm: true };
      case "phoneLow": return { pts: [s, [X(6), s[1] + 0.38 * HH], [tcx + side * 0.12 * T.a, s[1] + 0.24 * HH]], front: true, phone: true };
      case "broom": return { pts: [s, [X(10), s[1] + 0.3 * HH], [tcx + side * 0.35 * T.a, s[1] + 0.18 * HH]], front: true, broom: side };
      case "broomHold": return { pts: [s, [X(8), s[1] + 0.22 * HH], [tcx + side * 0.2 * T.a, s[1] + 0.02 * HH]], front: true };
      case "nose": return { pts: [s, [X(12), s[1] + 0.12 * HH], [cx + 6 * u * facing, hc + 0.08 * H.b]], front: false, over: true, pinch: true };
      case "curtain": return { pts: [s, [X(18), s[1] - 0.1 * HH], [X(10), s[1] - 0.5 * HH]], front: false };
      case "umb": return { pts: [s, [X(12), s[1] - 0.18 * HH], [X(10), s[1] - 0.5 * HH]], front: false, umb: true };
      case "fanHand": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 12 * u), hc + 0.35 * H.b]], front: false, over: true, fanH: side };
      case "newsUp": return { pts: [s, [X(14), s[1] - 0.38 * HH], [cx + side * 0.8 * H.a, hc - 1.3 * H.b]], front: false, over: true, news: side };
      case "visor": return { pts: [s, [X(18), s[1] - 0.05 * HH], [cx + side * 0.05 * H.a + 7 * u * facing, hc - 0.6 * H.b]], front: false, over: true, flat: side };
      case "shade": return { pts: [s, [X(18), s[1] - 0.4 * HH], [cx + side * 0.15 * H.a, hc - 1.22 * H.b]], front: false, over: true, flat: side };
      case "wipe": { const w = opts.wipe || 0; return { pts: [s, [X(18), s[1] - 0.02 * HH], [cx + side * (0.55 - 0.75 * w) * H.a, hc - 0.55 * H.b]], front: false, over: true, flat: side }; }
      case "glass": return { pts: [s, [X(10), s[1] + 0.32 * HH], [tcx + side * 0.4 * T.a, s[1] + 0.12 * HH]], front: true, glass: true };
      case "glassUp": return { pts: [s, [X(10), s[1] + 0.1 * HH], [cx + side * 0.3 * H.a, hc + 0.95 * H.b]], front: false, over: true, glass: true };
      case "minifan": return { pts: [s, [X(12), s[1] + 0.18 * HH], [cx + side * 0.5 * H.a, hc + 1.25 * H.b]], front: false, over: true, minifan: side };
      case "shirt": return { pts: [s, [X(8), s[1] + 0.3 * HH], [tcx + side * 0.2 * T.a, chin + 0.22 * HH]], front: true, tug: side };
      case "stop": return { pts: [s, [X(26), s[1] + 0.05 * HH], [X(36), s[1] - 0.32 * HH]], front: false, flat: side, stopH: true };
      case "hold": return { pts: [s, [X(4), s[1] + 0.34 * HH], [tcx + side * 0.5 * T.a, s[1] + 0.3 * HH]], front: true };
      case "catch": return { pts: [s, [X(12), s[1] + 0.22 * HH], [tcx + side * 0.55 * T.a, s[1] + 0.06 * HH]], front: true };
      case "shoot": return { pts: [s, [X(14), s[1] - 0.25 * HH], [cx + side * 0.42 * H.a, hc - 1.22 * H.b]], front: false, over: true };
      case "rise": { const k = opts.rk || 0, A0 = [X(4), s[1] + 0.34 * HH], A1 = [tcx + side * 0.5 * T.a, s[1] + 0.3 * HH], B0 = [X(14), s[1] - 0.25 * HH], B1 = [cx + side * 0.42 * H.a, hc - 1.22 * H.b], m = (P, Q) => [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k];
        return { pts: [s, m(A0, B0), m(A1, B1)], front: k < 0.35, over: k >= 0.35 }; }
      case "dribble": return { pts: [s, [X(16), s[1] + 0.3 * HH], [X(26), s[1] + 0.62 * HH]], front: false };
      case "defend": return { pts: [s, [X(34), s[1] + 0.06 * HH], [X(70), s[1] - 0.06 * HH]], front: false, flat: side };
      case "block": return { pts: [s, [X(10), s[1] - 0.4 * HH], [X(8), s[1] - 1.0 * HH]], front: false };
      case "grab": return { pts: [s, [X(30), s[1] + 0.08 * HH], [X(54), s[1] + 0.06 * HH]], front: false };
      case "blow": return { pts: [s, [X(10), s[1] + 0.15 * HH], [cx + side * 0.3 * H.a, hc + 0.95 * H.b]], front: false, over: true };
      case "guard": return { pts: [s, [X(8), s[1] + 0.32 * HH], [tcx + side * 0.62 * T.a, chin - 0.05 * HH]], front: false, over: true };
      case "guardLow": return { pts: [s, [X(10), s[1] + 0.36 * HH], [tcx + side * 0.75 * T.a, s[1] + 0.12 * HH]], front: true };
      case "punch": return { pts: [s, [X(48), s[1] + 0.0 * HH], [X(100), s[1] - 0.03 * HH]], front: false };
      case "hook": return { pts: [s, [X(52), s[1] + 0.06 * HH], [X(66), s[1] - 0.24 * HH]], front: false };
      case "flex": return { pts: [s, [X(44), s[1] + 0.02 * HH], [X(34), s[1] - 0.4 * HH]], front: false };
      case "lift2": return { pts: [s, [X(12), s[1] - 0.3 * HH], [X(16), s[1] - 0.78 * HH]], front: false };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const blendArm = (side, pa, pb, k) => { const a = arm(side, pa); if (!pb || !k) return a; const b = arm(side, pb); if (k >= 1) return b;
    const m = (P, Q) => [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k]; return { ...(k < 0.5 ? a : b), pts: [a.pts[0], m(a.pts[1], b.pts[1]), m(a.pts[2], b.pts[2])] }; };
  const arms = [blendArm(-1, L, opts.Lb, opts.Lk), blendArm(1, R, opts.Rb, opts.Rk)];
  const drawArm = (a) => {
    if (opts.solidArm) { const cv = curve(a.pts[0], a.pts[1], a.pts[2]); p.stroke(cv, 10 * u, INK); p.stroke(cv, 6 * u, opts.skin ?? O.skin ?? SKIN); }
    else p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    if (opts.gloves) { const gc = opts.gloves, sd = Math.sign(hx - a.pts[1][0]) || 1, gr = 19 * u * (opts.gloveS || 1);   // boxing glove: padded mitt + thumb + white cuff
      p.ell(hx - sd * 0.15 * gr, hy, gr * 1.02, gr * 0.92, gc, 3 * u); p.ell(hx + sd * 0.55 * gr, hy + 0.25 * gr, gr * 0.36, gr * 0.3, gc, 2.4 * u);
      p.ell(hx - sd * 0.35 * gr, hy - 0.3 * gr, gr * 0.35, gr * 0.22, mix(gc, "#ffffff", 0.45), 0);
      const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy) || 1, cxx = hx - dx / l * gr * 0.95, cyy = hy - dy / l * gr * 0.95;
      p.stroke([[cxx - dy / l * gr * 0.45, cyy + dx / l * gr * 0.45], [cxx + dy / l * gr * 0.45, cyy - dx / l * gr * 0.45]], 7 * u, INK); p.stroke([[cxx - dy / l * gr * 0.42, cyy + dx / l * gr * 0.42], [cxx + dy / l * gr * 0.42, cyy - dx / l * gr * 0.42]], 4.5 * u, "#f4f2ec"); return; }
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.fingers) { for (let k = 0; k < a.fingers; k++) { const an = a.fingers === 1 ? 0 : a.fingers === 2 ? (k ? 0.22 : -0.22) : (k - 1) * 0.36; const L_ = 30 * u, fx_ = hx + Math.sin(an) * L_, fy_ = hy - 4 * u - Math.cos(an) * L_; p.stroke([[hx, hy - 4 * u], [fx_, fy_]], 9.5 * u, INK); p.stroke([[hx, hy - 4 * u], [fx_, fy_]], 6.5 * u, opts.skin ?? O.skin ?? SKIN); } p.ell(hx, hy, 9 * u, 8 * u, opts.skin ?? O.skin ?? SKIN, 2.4 * u); }
    if (a.ruler) { const L = a.ruler * u, sd = Math.sign(hx - cx) || 1; p.poly(rrect(Math.min(hx - sd * 2 * u, hx + sd * L), hy - 5 * u, Math.max(hx - sd * 2 * u, hx + sd * L), hy + 1 * u, 1 * u), "#f2c84a", 1.6 * u); for (let k = 1; k < 6; k++) p.stroke([[hx + sd * k * L / 6, hy - 5 * u], [hx + sd * k * L / 6, hy - 3 * u]], 0.8 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
    if (a.spoon) { p.stroke([[hx, hy], [hx - Math.sign(hx - cx) * 26 * u, hy - 8 * u]], 3 * u, "#c9ccd6"); p.ell(hx - Math.sign(hx - cx) * 30 * u, hy - 9 * u, 8 * u, 5 * u, opts.spoonCol || "#e8e2d0", 2 * u); }
    if (a.vial) { const vp = rrect(hx - 7 * u, hy - 34 * u, hx + 7 * u, hy + 6 * u, 5 * u); p.poly(vp, "#d22a2a", 2.2 * u); p.poly(rrect(hx - 5 * u, hy - 42 * u, hx + 5 * u, hy - 32 * u, 2 * u), "#8a5a34", 1.6 * u); p.ell(hx - 3 * u, hy - 22 * u, 2 * u, 6 * u, "#ffb0b0", 0); }
    if (a.quill) { p.stroke([[hx, hy], [hx + 18 * u, hy - 44 * u]], 2 * u); p.poly([[hx + 10 * u, hy - 24 * u], [hx + 26 * u, hy - 56 * u], [hx + 14 * u, hy - 50 * u]], "#f4f1ea", 1.6 * u); }
    if (a.stein) { const sp = rrect(hx - 14 * u, hy - 44 * u, hx + 14 * u, hy + 6 * u, 3 * u); p.poly(sp, "#e8b838", 2.4 * u); p.poly(rrect(hx - 15 * u, hy - 54 * u, hx + 15 * u, hy - 40 * u, 6 * u), "#fbf7ee", 2.2 * u);
      const sd = Math.sign(hx - cx) || 1; p.stroke(ellPts(hx + sd * 16 * u, hy - 20 * u, 8 * u, 14 * u, -90, 90 * 1, 0, 10).map(([x, y]) => [hx + sd * (x - hx), y]), 2.8 * u); for (const k of [-6, 6]) p.stroke([[hx + k * u, hy - 36 * u], [hx + k * u, hy - 2 * u]], 1.4 * u, "#f8e8a0"); }
    if (a.cup) { const cp = [[hx - 12 * u, hy - 22 * u], [hx + 12 * u, hy - 22 * u], [hx + 9 * u, hy + 4 * u], [hx - 9 * u, hy + 4 * u]]; p.poly(cp, "#dfe3ea", 2.4 * u); p.ell(hx, hy - 22 * u, 12 * u, 3.5 * u, opts.cupFill ? "#5a2a0e" : "#9aa2ae", 2 * u); }
    if (a.brush) { p.band([[hx, hy + 30 * u], [hx + 4 * u, hy - 150 * u]], "#8a5a34", 4 * u, 1.4 * u, "round"); p.poly(rrect(hx - 14 * u + 4 * u, hy - 178 * u, hx + 18 * u, hy - 150 * u, 3 * u), "#6b3a1c", 2 * u); }
    if (a.staff) { const top = hy - 0.5 * HH - (opts.raise || 0) * 0.4 * HH; p.band([[hx, sole - 2 * u - (opts.raise || 0) * 0.4 * HH], [hx, top]], "#d9a845", 4.5 * u, 1.4 * u, "round"); p.band([[hx - 16 * u, top + 16 * u], [hx + 16 * u, top + 16 * u]], "#d9a845", 4.5 * u, 1.4 * u, "round"); p.band([[hx, top + 2 * u], [hx, top + 34 * u]], "#d9a845", 4.5 * u, 1.4 * u, "round"); }
    if (a.shovel) { const bx = hx - Math.sign(hx - cx) * 10 * u, by = sole - 8 * u - (opts.dig || 0) * 0.35 * HH; p.band([[hx, hy - 30 * u], [bx, by - 20 * u]], "#8a5a34", 4 * u, 1.4 * u, "round"); p.poly([[bx - 14 * u, by - 22 * u], [bx + 14 * u, by - 22 * u], [bx + 12 * u, by + 8 * u], [bx, by + 16 * u], [bx - 12 * u, by + 8 * u]], "#8e9298", 2 * u); }
    if (a.scroll) { const x0 = cx - 34 * u, x1 = cx + 34 * u, y0 = hy - 30 * u, y1 = hy + 26 * u; p.poly(rrect(x0, y0, x1, y1, 2 * u), "#f2e6c8", 2 * u); for (let k = 0; k < 4; k++) p.stroke([[x0 + 8 * u, y0 + (12 + k * 11) * u], [x1 - 8 * u - (k % 2) * 14 * u, y0 + (12 + k * 11) * u]], 1.6 * u, "#8a6a3a"); for (const yy of [y0, y1]) p.poly(rrect(x0 - 4 * u, yy - 5 * u, x1 + 4 * u, yy + 5 * u, 5 * u), "#e2d2a8", 2 * u); }
    if (a.grocery) { const bp = [[hx - 30 * u, hy - 4 * u], [hx + 30 * u, hy - 4 * u], [hx + 34 * u, hy + 62 * u], [hx - 34 * u, hy + 62 * u]];
      p.ell(hx - 14 * u, hy - 10 * u, 9 * u, 16 * u, "#5aa83a", 2 * u); p.ell(hx + 4 * u, hy - 16 * u, 7 * u, 22 * u, "#e8c07a", 2 * u); p.ell(hx + 18 * u, hy - 8 * u, 10 * u, 11 * u, "#d83a2a", 2 * u);
      p.poly(bp, "#c89a62", 2.6 * u); p.stroke([[hx - 30 * u, hy + 4 * u], [hx + 30 * u, hy + 4 * u]], 1.6 * u, "#8a6a3a"); }
    if (a.bag) { const bp = rrect(hx - 26 * u, hy + 4 * u, hx + 26 * u, hy + 44 * u, 5 * u); p.poly(bp, "#6a4a2e", 2.4 * u); p.band([[hx - 26 * u, hy + 14 * u], [hx + 26 * u, hy + 14 * u]], "#4a3020", 3 * u, 0); p.stroke(ellPts(hx, hy + 5 * u, 10 * u, 9 * u, 180, 360, 0, 10), 2.4 * u); }
    if (a.lantern) { const ly = hy + 6 * u; p.stroke([[hx, hy], [hx, ly]], 1.6 * u); const g = p.g; if (opts.glow) { g.save(); g.globalAlpha = 0.28; p.ell(hx, ly + 26 * u, 70 * u, 70 * u, "#ffd27a", 0); g.restore(); }
      p.poly([[hx - 12 * u, ly], [hx + 12 * u, ly], [hx + 15 * u, ly + 12 * u], [hx - 15 * u, ly + 12 * u]], "#3a3430", 1.8 * u); p.poly(rrect(hx - 13 * u, ly + 12 * u, hx + 13 * u, ly + 42 * u, 3 * u), "#ffe08a", 2 * u); p.ell(hx, ly + 30 * u, 5 * u, 8 * u, "#fff6d0", 0);
      for (const sd of [-1, 1]) p.stroke([[hx + sd * 13 * u, ly + 12 * u], [hx + sd * 13 * u, ly + 42 * u]], 2.2 * u, "#3a3430"); p.poly(rrect(hx - 15 * u, ly + 42 * u, hx + 15 * u, ly + 48 * u, 2 * u), "#3a3430", 1.6 * u); }
    if (a.paper) { const x0 = cx - 46 * u, x1 = cx + 46 * u, y0 = hy + 4 * u, y1 = hy + 100 * u; p.poly([[x0, y0 + 4 * u], [x1, y0], [x1 + 2 * u, y1], [x0 - 2 * u, y1 + 3 * u]], "#e6e0d0", 2.2 * u);
      p.poly(rrect(x0 + 8 * u, y0 + 8 * u, x1 - 8 * u, y0 + 20 * u, 1 * u), "#3a3634", 0); p.stroke([[x0 + 6 * u, y0 + 25 * u], [x1 - 6 * u, y0 + 25 * u]], 1.2 * u);
      for (let c = 0; c < 3; c++) for (let k = 0; k < 6; k++) p.stroke([[x0 + (8 + c * 28) * u, y0 + (32 + k * 9) * u], [x0 + (30 + c * 28) * u, y0 + (32 + k * 9) * u]], 1.4 * u, "#8a8680");
      p.poly(rrect(x0 + 36 * u, y0 + 30 * u, x0 + 62 * u, y0 + 52 * u, 1 * u), "#a8a49a", 1 * u); }
    if (a.broom) { const sd = a.broom, t0 = [hx + sd * 40 * u, hy - 0.55 * HH], t1 = [hx - sd * 46 * u, hy + 0.5 * HH]; p.band([t1, t0], "#b07a44", 4.2 * u, 1.4 * u, "round");
      const ang = Math.atan2(t0[1] - t1[1], t0[0] - t1[0]), ca = Math.cos(ang), sa = Math.sin(ang), Q = (al, pr) => [t0[0] + ca * al - sa * pr, t0[1] + sa * al + ca * pr];
      p.poly([Q(-6 * u, -9 * u), Q(-6 * u, 9 * u), Q(52 * u, 26 * u), Q(52 * u, -26 * u)], "#e8c25a", 2.2 * u); p.poly([Q(-10 * u, -11 * u), Q(-10 * u, 11 * u), Q(6 * u, 12 * u), Q(6 * u, -12 * u)], "#d8402a", 2 * u);
      for (let k = -2; k <= 2; k++) p.stroke([Q(12 * u, k * 4 * u), Q(50 * u, k * 9 * u)], 1.2 * u, "#b8902a"); }
    if (a.umb) { const inv = opts.umbInv || 0, R = 236, c = cx + 8 * u + inv * 10 * u * Math.sin(opts.umbW || 0), headTop = hc - H.b, hub = 40 + (headTop - 60 - 40) * inv, D = (0.45 - 1.0 * inv) * R;
      const yr = (x) => hub + D * (1 - Math.pow(1 - Math.min(1, Math.abs(x - c) / R), 2)) + (inv * 14 * Math.sin(x * 0.05 + (opts.umbW || 0) * 3)) * u * 0.4;
      p.band([[hx, hy + 18 * u], [c, hub]], "#3a3034", 3.2 * u, 1.2 * u, "round"); p.stroke(ellPts(hx - 8 * u, hy + 18 * u, 8 * u, 8 * u, 0, 180, 0, 10), 3 * u, "#3a3034");
      const cols = ["#e8402a", "#f4f2ec"], rim = hub + D; for (let i = 0; i < 6; i++) { const x0 = c - R + i * R / 3, x1 = x0 + R / 3;
        const pts = []; for (let k = 0; k <= 8; k++) { const x = x0 + (x1 - x0) * k / 8; pts.push([x, yr(x)]); } for (let k = 8; k >= 0; k--) { const t = k / 8, x = x0 + (x1 - x0) * t; pts.push([x, rim + Math.sin(t * Math.PI) * (D >= 0 ? 0.08 : -0.08) * R]); } p.poly(pts, cols[i % 2], 2.6 * u); }
      for (let i = 0; i <= 6; i++) { const x = c - R + i * R / 3; p.stroke([[c, hub], [x, yr(x)]], 1.4 * u, "#3a3034"); } p.ell(c, hub - 3 * u, 4 * u, 5 * u, "#3a3034", 0); }
    if (a.fanH) { const sd = a.fanH, g = p.g, ph = Math.sin(opts.fanPh || 0) * 0.35; g.save(); g.translate(hx, hy); g.rotate(-sd * 0.5 + ph); const R_ = 46 * u, a0 = -Math.PI / 2 - 0.9, a1 = -Math.PI / 2 + 0.9, pts = [[0, 0]];
        for (let k = 0; k <= 12; k++) { const a_ = a0 + (a1 - a0) * k / 12; pts.push([Math.cos(a_) * R_, Math.sin(a_) * R_]); } p.poly(pts, opts.fanCol || "#e8402a", 2.4 * u); for (let k = 0; k <= 6; k++) { const a_ = a0 + (a1 - a0) * k / 6; p.stroke([[0, 0], [Math.cos(a_) * R_, Math.sin(a_) * R_]], 1.2 * u, "#ffffff"); } g.restore();
        p.ell(hx, hy, 6 * u, 6 * u, opts.skin ?? O.skin ?? SKIN, 2 * u); }
    if (a.news && a.news > 0) { const x0 = cx - 1.15 * H.a, x1 = cx + 1.15 * H.a, y0 = hc - 1.62 * H.b, y1 = hc - 1.18 * H.b; p.poly([[x0, y0 + 6 * u], [x1, y0], [x1 + 4 * u, y1], [x0 - 4 * u, y1 + 5 * u]], "#ece6d6", 2.4 * u);
        p.poly(rrect(x0 + 10 * u, y0 + 8 * u, x1 - 10 * u, y0 + 22 * u, 1 * u), "#2a2624", 0); for (let k = 0; k < 3; k++) p.stroke([[x0 + 10 * u, y0 + (32 + k * 9) * u], [x1 - 14 * u, y0 + (31 + k * 9) * u]], 1.6 * u, "#8a8680"); }
    if (a.flat) p.ell(hx, hy, 15 * u, 6.5 * u, opts.skin ?? O.skin ?? SKIN, 2.2 * u);
    if (a.glass && opts.bottle) { const gx = hx, gy = hy - 8 * u, g = p.g, lv = opts.lvl ?? 0.15, top = gy - 40 * u, bot = gy + 14 * u;
      const body = [[gx - 10 * u, gy - 22 * u], [gx - 5 * u, gy - 32 * u], [gx - 4 * u, top], [gx + 4 * u, top], [gx + 5 * u, gy - 32 * u], [gx + 10 * u, gy - 22 * u], [gx + 10 * u, bot], [gx - 10 * u, bot]];
      g.save(); g.globalAlpha = 0.5; p.poly(body, "#d8f2ff", 0); g.restore(); const wy = bot - lv * (bot - gy + 22 * u);
      if (lv > 0) p.poly([[gx - 10 * u, wy], [gx + 10 * u, wy], [gx + 10 * u, bot], [gx - 10 * u, bot]], "#5ab4ea", 0);
      p.poly(body, null, 2.2 * u); p.poly(rrect(gx - 5 * u, top - 6 * u, gx + 5 * u, top + 1 * u, 1.5 * u), "#2a7ad0", 1.6 * u); p.stroke([[gx - 6 * u, gy - 18 * u], [gx - 6 * u, bot - 4 * u]], 1.6 * u, "#ffffff");
      p.ell(hx, hy + 4 * u, 6 * u, 6 * u, opts.skin ?? O.skin ?? SKIN, 2 * u); }
    else if (a.glass) { const gx = hx, gy = hy - 6 * u, g = p.g; g.save(); g.globalAlpha = 0.55; p.poly([[gx - 13 * u, gy - 30 * u], [gx + 13 * u, gy - 30 * u], [gx + 10 * u, gy + 12 * u], [gx - 10 * u, gy + 12 * u]], "#cfeeff", 0); g.restore();
        p.poly([[gx - 12 * u, gy - 18 * u], [gx + 12 * u, gy - 18 * u], [gx + 10 * u, gy + 11 * u], [gx - 10 * u, gy + 11 * u]], "#7ac8f0", 0); p.poly(rrect(gx - 8 * u, gy - 20 * u, gx - 1 * u, gy - 13 * u, 1.5 * u), "#f4fbff", 1.2 * u); p.poly(rrect(gx + 1 * u, gy - 16 * u, gx + 8 * u, gy - 9 * u, 1.5 * u), "#f4fbff", 1.2 * u);
        p.poly([[gx - 13 * u, gy - 30 * u], [gx + 13 * u, gy - 30 * u], [gx + 10 * u, gy + 12 * u], [gx - 10 * u, gy + 12 * u]], null, 2.4 * u); p.stroke([[gx - 7 * u, gy - 24 * u], [gx - 6 * u, gy + 4 * u]], 1.6 * u, "#ffffff"); p.ell(hx, hy + 6 * u, 6 * u, 6 * u, opts.skin ?? O.skin ?? SKIN, 2 * u); }
    if (a.minifan) { const fx_ = hx, fy_ = hy - 26 * u; p.band([[hx, hy + 4 * u], [fx_, fy_ + 14 * u]], "#3a8ad0", 5 * u, 1.6 * u, "round"); p.ell(fx_, fy_, 17 * u, 17 * u, "#f4f4f0", 2.4 * u); const g = p.g; g.save(); g.globalAlpha = 0.5;
        for (let k = 0; k < 3; k++) { const a_ = (opts.fanPh || 0) * 3 + k * 2.09; p.ell(fx_ + Math.cos(a_) * 8 * u, fy_ + Math.sin(a_) * 8 * u, 7 * u, 4 * u, "#8ac8f0", 0); } g.restore(); p.ell(fx_, fy_, 3 * u, 3 * u, "#3a8ad0", 0);
        const sd = Math.sign(cx - hx) || 1; for (let k = 0; k < 3; k++) p.stroke([[fx_ + sd * 22 * u, fy_ - 8 * u + k * 8 * u], [fx_ + sd * 36 * u, fy_ - 10 * u + k * 8 * u]], 1.6 * u, "#ffffff"); }
    if (a.tug) { for (let k = 0; k < 3; k++) p.stroke([[hx - a.tug * (6 + k * 6) * u, hy - 10 * u + k * 9 * u], [hx - a.tug * (14 + k * 7) * u, hy - 2 * u + k * 9 * u]], 1.6 * u); }
    if (a.pinch) p.ell(hx, hy - 2 * u, 7 * u, 6 * u, opts.skin ?? O.skin ?? SKIN, 2 * u);
    if (a.palm) p.ell(hx + Math.sign(hx - cx) * 4 * u, hy - 4 * u, 8 * u, 4 * u, "#fbf7f2", 2 * u);
    if (a.clip) { p.poly(rrect(hx - 26 * u, hy - 40 * u, hx + 18 * u, hy + 20 * u, 3 * u), "#b98a5a", 2.2 * u); p.poly(rrect(hx - 22 * u, hy - 34 * u, hx + 14 * u, hy + 14 * u, 2 * u), "#f4f1e8", 1.2 * u); for (let k = 0; k < 4; k++) p.stroke([[hx - 18 * u, hy - 24 * u + k * 9 * u], [hx + 8 * u, hy - 24 * u + k * 9 * u]], 1.4 * u, "#8a8f9a"); }
    if (a.remote) { const rr = rrect(hx - 8 * u, hy - 30 * u, hx + 8 * u, hy + 6 * u, 3 * u); p.poly(rr, "#2a2d36", 2.4 * u); p.ell(hx, hy - 22 * u, 3 * u, 3 * u, "#e8402a", 0); for (let k = 0; k < 3; k++) p.ell(hx, hy - 12 * u + k * 6 * u, 2.2 * u, 1.6 * u, "#8a909a", 0); }
    if (a.phone) { const ph = rrect(hx - 11 * u, hy - 30 * u, hx + 11 * u, hy + 8 * u, 4 * u); p.poly(ph, "#2a2d36", 2.4 * u); p.ell(hx - 5 * u, hy - 22 * u, 2.6 * u, 2.6 * u, "#9fd4ff", 0);
      if (opts.flash) { const g = p.g; g.save(); g.globalAlpha = opts.flash; p.ell(hx - 5 * u, hy - 22 * u, 34 * u, 34 * u, "#fffbe0", 0); g.restore(); } }
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front && !a.over) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const LC = O.coat || O.long, skB = LC ? 0.78 : O.tie ? 0.12 : 0.3;
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + (LC ? 1.08 : 1.0) * T.a, torsoBot + skB * HH], [tcx - (LC ? 1.08 : 1.0) * T.a, torsoBot + skB * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (LC) p.stroke([[tcx, torsoBot - 0.2 * HH], [tcx, torsoBot + skB * HH]], 2 * u);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (opts.dirt) { const g_ = p.g; g_.save(); g_.globalAlpha = 0.45 * Math.min(1, opts.dirt); g_.fillStyle = '#6a4a2a'; for (const [dx, dy, rx, ry] of [[-0.45, 0.7, 0.22, 0.12], [0.35, 0.35, 0.16, 0.1], [0.1, 0.9, 0.3, 0.1], [-0.2, 0.15, 0.12, 0.08]]) { g_.beginPath(); g_.ellipse(tcx + dx * T.a, chin + dy * (torsoBot - chin), rx * T.a, ry * (torsoBot - chin), 0.3, 0, 7); g_.fill(); } g_.restore(); }
    if (opts.wet) { const g_ = p.g; g_.save(); g_.globalAlpha = 0.32 * Math.min(1, opts.wet); g_.fillStyle = mix(O.tunic, INK, 0.5); for (const [dx, dy, rx, ry] of [[0, 0.2, 0.34, 0.3], [-0.55, 0.5, 0.2, 0.32], [0.55, 0.55, 0.2, 0.3], [0, 0.85, 0.5, 0.16]]) { g_.beginPath(); g_.ellipse(tcx + dx * T.a, chin + dy * (torsoBot - chin), rx * T.a * (0.6 + 0.4 * opts.wet), ry * (torsoBot - chin) * (0.6 + 0.4 * opts.wet), 0, 0, 7); g_.fill(); } g_.restore(); }
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      if (O.tie) { p.poly([[tcx - 0.32 * T.a, chin - 0.05 * HH], [tcx + 0.32 * T.a, chin - 0.05 * HH], [tcx, chin + 0.5 * HH]], "#f4f4f4", 1.6 * u);
        p.poly([[tcx - 7 * u, chin + 0.02 * HH], [tcx + 7 * u, chin + 0.02 * HH], [tcx + 9 * u, chin + 0.36 * HH], [tcx, chin + 0.46 * HH], [tcx - 9 * u, chin + 0.36 * HH]], O.tie, 1.6 * u);
        for (const k of [0.62, 0.8]) p.dot(tcx, chin + k * HH, 2.2 * u, "#c9ccd6"); }
      else if (O.coat) { for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.3 * T.a, chin - 0.04 * HH], [tcx + sd * 0.05 * T.a, chin + 0.42 * HH], [tcx, torsoBot]], 2.2 * u);
        p.poly([[tcx - 0.22 * T.a, chin - 0.03 * HH], [tcx + 0.22 * T.a, chin - 0.03 * HH], [tcx, chin + 0.38 * HH]], "#5f86c9", 1.4 * u);
        p.poly(rrect(tcx + 0.4 * T.a, chin + 0.25 * HH, tcx + 0.72 * T.a, chin + 0.38 * HH, 2 * u), null, 1.6 * u); p.stroke([[tcx + 0.5 * T.a, chin + 0.2 * HH], [tcx + 0.5 * T.a, chin + 0.3 * HH]], 2.2 * u, "#3f6fb5"); }
      else if (O.long) { p.stroke([[tcx, chin + 0.1 * HH], [tcx, torsoBot]], 2.2 * u);
        for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.05 * T.a, chin - 0.02 * HH], [tcx + sd * 0.55 * T.a, chin - 0.04 * HH], [tcx + sd * 0.3 * T.a, chin + 0.22 * HH]], mul(O.tunic, [0.8, 0.8, 0.85]), 1.6 * u);
        for (const k of [0.38, 0.62, 0.86]) p.dot(tcx + 5 * u, chin + k * HH, 2.4 * u, "#1a1614"); }
      else if (O.hood) { p.poly(rrect(tcx - 0.55 * T.a, torsoBot - 0.5 * HH, tcx + 0.55 * T.a, torsoBot - 0.28 * HH, 5 * u), null, 1.6 * u);
        for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.15 * T.a, chin + 0.04 * HH], [tcx + sd * 0.17 * T.a, chin + 0.32 * HH]], 2 * u, "#f1efe9"); }
      else if (!O.noBelt) p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      if (!O.tie && !O.coat) p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  if (O.vest) p.clip(tp, () => { for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.12 * T.a, chin + 0.12 * HH], [tcx + sd * 0.42 * T.a, chin - 0.06 * HH], [tcx + sd * 1.5 * T.a, chin - 0.06 * HH], [tcx + sd * 1.5 * T.a, torsoBot + 0.1 * HH], [tcx + sd * 0.12 * T.a, torsoBot + 0.1 * HH]], O.vest, 1.8 * u);
    for (const k of [0.3, 0.5, 0.7]) p.dot(tcx + 0.2 * T.a, chin + k * HH, 2.2 * u, "#c9b48a"); p.stroke([[tcx + 0.25 * T.a, chin + 0.42 * HH], [tcx + 0.65 * T.a, chin + 0.5 * HH]], 1.4 * u, "#d9b84a"); });
  if (O.belt) p.clip(tp, () => { p.band([[tcx - 1.5 * T.a, torsoBot - 0.24 * HH], [tcx + 1.5 * T.a, torsoBot - 0.24 * HH]], O.belt, 0.07 * HH, 1.4 * u); p.poly(rrect(tcx - 7 * u, torsoBot - 0.29 * HH, tcx + 7 * u, torsoBot - 0.19 * HH, 1 * u), "#c9b04a", 1.2 * u);
    for (const k of [0.3, 0.55]) p.dot(tcx, chin + k * HH, 2.2 * u, "#c9b04a"); });
  if (O.braces) p.clip(tp, () => { for (const sd of [-1, 1]) p.band([[tcx + sd * 0.42 * T.a, chin - 0.05 * HH], [tcx + sd * 0.3 * T.a, torsoBot + 0.1 * HH]], O.braces, 6 * u, 1.4 * u); p.band([[tcx - 0.4 * T.a, chin + 0.34 * HH], [tcx + 0.4 * T.a, chin + 0.34 * HH]], O.braces, 5 * u, 1.4 * u);
    p.ell(tcx, chin + 0.34 * HH, 6 * u, 6 * u, "#3a5a3a", 1.2 * u); p.band([[tcx - 1.5 * T.a, torsoBot - 0.05 * HH], [tcx + 1.5 * T.a, torsoBot - 0.05 * HH]], O.braces, 0.18 * HH, 1.4 * u); });
  if (O.stripes) p.clip(tp, () => { for (let i = -9; i <= 9; i++) p.band([[tcx + i * 0.2 * T.a, chin - 0.4 * HH], [tcx + i * 0.2 * T.a, torsoBot + 0.5 * HH]], "#1a1a1e", 0.035 * HH, 0); });
  if (O.num !== undefined) p.clip(tp, () => { const g_ = p.g; g_.save(); g_.font = `900 ${Math.round(0.4 * HH)}px "Arial Black", Arial, sans-serif`; g_.textAlign = "center"; g_.textBaseline = "middle";
    g_.lineJoin = "round"; g_.lineWidth = 4 * u; g_.strokeStyle = INK; g_.fillStyle = O.numCol || "#ffffff"; const y_ = chin + 0.44 * HH; g_.strokeText(String(O.num), tcx, y_); g_.fillText(String(O.num), tcx, y_);
    g_.strokeStyle = O.numCol || "#ffffff"; g_.lineWidth = 3 * u; g_.beginPath(); g_.moveTo(tcx - 0.62 * T.a, chin - 0.06 * HH); g_.quadraticCurveTo(tcx, chin + 0.12 * HH, tcx + 0.62 * T.a, chin - 0.06 * HH); g_.stroke(); g_.restore(); });
  if (O.trunks) p.clip(tp, () => { const yb = torsoBot - 0.48 * HH;   // boxer: bare chest lines, red trunks, white waistband, gold title belt
    for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.08 * T.a, chin + 0.3 * HH], [tcx + sd * 0.45 * T.a, chin + 0.36 * HH], [tcx + sd * 0.7 * T.a, chin + 0.22 * HH]], 2 * u);
    for (const k of [0, 1]) for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.06 * T.a, chin + (0.5 + 0.14 * k) * HH], [tcx + sd * 0.2 * T.a, chin + (0.5 + 0.14 * k) * HH]], 1.6 * u);
    p.poly([[tcx - 1.6 * T.a, yb], [tcx + 1.6 * T.a, yb], [tcx + 1.6 * T.a, torsoBot + 0.6 * HH], [tcx - 1.6 * T.a, torsoBot + 0.6 * HH]], O.trunks, 1.6 * u);
    p.band([[tcx - 1.6 * T.a, yb], [tcx + 1.6 * T.a, yb]], "#f4f2ec", 0.05 * HH, 1.4 * u);
    if (O.title) { p.band([[tcx - 1.6 * T.a, yb + 0.07 * HH], [tcx + 1.6 * T.a, yb + 0.07 * HH]], O.title, 0.08 * HH, 1.4 * u); p.ell(tcx, yb + 0.07 * HH, 0.32 * T.a, 0.085 * HH, "#f2d26a", 1.8 * u); p.ell(tcx, yb + 0.07 * HH, 0.16 * T.a, 0.045 * HH, "#c8202a", 1.2 * u); } });
  if (O.sash) p.clip(tp, () => { p.band([[tcx - 0.9 * T.a, chin - 0.02 * HH], [tcx + 0.9 * T.a, torsoBot - 0.1 * HH]], O.sash, 11 * u, 1.6 * u); });
  p.inkRing(tp, ow, thick);
  if (O.epaul) for (const sd of [-1, 1]) { p.ell(tcx + sd * 0.78 * T.a, chin + 0.07 * HH, 0.3 * T.a, 0.07 * HH, O.epaul, 1.8 * u); for (let k = -2; k <= 2; k++) p.stroke([[tcx + sd * 0.78 * T.a + k * 4 * u, chin + 0.12 * HH], [tcx + sd * 0.78 * T.a + k * 4.5 * u, chin + 0.2 * HH]], 2 * u, O.epaul); }
  if (O.ruff) { for (let k = -5; k <= 5; k++) p.ell(tcx + k * 0.17 * T.a, chin + 0.02 * HH, 0.13 * T.a, 0.06 * HH, "#f8f6f0", 1.6 * u); }
  if (O.chain) p.stroke(ellPts(tcx, chin + 0.1 * HH, 0.5 * T.a, 0.3 * HH, 20, 160, 0, 16), 3.5 * u, "#e0b040");
  if (O.pallium) { p.stroke(ellPts(tcx, chin + 0.06 * HH, 0.62 * T.a, 0.26 * HH, 15, 165, 0, 20), 9 * u, "#f8f6f0"); p.band([[tcx, chin + 0.3 * HH], [tcx, chin + 0.95 * HH]], "#f8f6f0", 9 * u, 1.6 * u);
    for (const yy of [0.5, 0.8]) { p.stroke([[tcx - 4 * u, chin + yy * HH], [tcx + 4 * u, chin + yy * HH]], 2 * u); p.stroke([[tcx, chin + yy * HH - 4 * u], [tcx, chin + yy * HH + 4 * u]], 2 * u); } }
  if (O.collar) p.poly(rrect(tcx - 7 * u, chin + 0.01 * HH, tcx + 7 * u, chin + 0.07 * HH, 2 * u), "#f8f6f0", 1.6 * u);
  if (O.scarf) { p.band([[tcx - 0.5 * T.a, chin + 0.04 * HH], [tcx + 0.5 * T.a, chin + 0.04 * HH]], O.scarf, 0.09 * HH, 1.6 * u, "round");
    if (opts.wind) { const wd = opts.wind, sg = wd > 0 ? 1 : -1, wa = Math.abs(wd), fl = opts.flap || 0; const x0 = tcx + sg * 0.35 * T.a, y0 = chin + 0.06 * HH;
      p.band([[x0, y0], [x0 + sg * 0.9 * wa * T.a, y0 - 0.04 * HH + 10 * u * Math.sin(fl)], [x0 + sg * 1.8 * wa * T.a, y0 - 0.02 * HH - 12 * u * Math.sin(fl + 1.7)]], O.scarf, 0.075 * HH, 1.6 * u, "round"); } }
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.wig) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) p.ell(cx + sd * 1.02 * H.a, hc - 0.2 * H.b + k * 0.32 * H.b, 0.2 * H.a, 0.17 * H.b, "#f4f1ea", 2.4 * u);
  if (O.bun) p.ell(cx + 0.1 * H.a, hc - 1.0 * H.b, 0.36 * H.a, 0.26 * H.b, O.bun, ow * 0.8);
  if (O.braids) for (const sd of [-1, 1]) { p.band([[cx + sd * 0.92 * H.a, hc + 0.1 * H.b], [cx + sd * 1.0 * H.a, hc + 1.2 * H.b]], O.braids, 14 * u, 2.4 * u, "round"); p.ell(cx + sd * 1.0 * H.a, hc + 1.28 * H.b, 6 * u, 5 * u, "#c0353a", 1.6 * u); }
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.hat === "tophat") hatOn(p, { hat: "tophat", jacket: "#9a2a2a" }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hat) customHat(p, O.hat, H, cx, hc, light, u, ow, thick, O.hatCol);
  else if (O.cap && !opts.nocap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = O.shortBeard ? blobPts(cx + 6 * u * facing, hc + 0.98 * H.b, { a: 0.5 * H.a, b: 0.36 * H.b, nTop: 2.0, nBot: 1.7, egg: -0.2, asym: 0, rot: 0, noise: 0.01, seed: seed + 4 })
      : blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    if (!O.shortBeard) p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  TALK = opts.talk || 0;
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.shortBeard ? (O.moustache || null) : O.beard ? O.beard : O.moustache, !!O.stout);
  TALK = 0;
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.glasses) { const fx = cx + 7 * u * facing; for (const s of [-1, 1]) p.ell(fx + s * 13 * u, hc, 10.5 * u, 9.5 * u, null, 2.6 * u); p.stroke([[fx - 3 * u, hc - 2 * u], [fx + 3 * u, hc - 2 * u]], 2.4 * u); }
  if (opts.blush) for (const s of [-1, 1]) { const g = p.g; g.save(); g.globalAlpha = 0.35; p.ell(cx + 7 * u * facing + s * 24 * u, hc + 12 * u, 8 * u, 5 * u, "#ff7a7a", 0); g.restore(); }
  if (O.mummy) { p.clip(hp, () => { for (let k = -6; k < 8; k++) p.stroke([[cx - H.a * 1.2, hc + k * 0.17 * H.b], [cx + H.a * 1.2, hc + k * 0.17 * H.b + 0.12 * H.b]], 2.4 * u, "#b8a888"); });
    p.clip(tp, () => { for (let k = 0; k < 14; k++) p.stroke([[tcx - 1.6 * T.a, chin + k * 0.1 * HH], [tcx + 1.6 * T.a, chin + k * 0.1 * HH - 0.06 * HH]], 2.4 * u, "#b8a888"); }); }
  if (O.bow) for (const sd of [-1, 1]) p.poly([[cx + 0.55 * H.a, hc - 0.85 * H.b], [cx + 0.55 * H.a + sd * 18 * u, hc - 0.85 * H.b - 10 * u], [cx + 0.55 * H.a + sd * 18 * u, hc - 0.85 * H.b + 10 * u]], O.bow, 2 * u);
  if (opts.goo) { const gp = blobPts(cx, hc - 0.82 * H.b, { a: 0.75 * H.a, b: 0.32 * H.b, nTop: 2.2, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.05, seed: seed + 2 }); p.poly(gp, "#4f240c", ow * 0.8);
    for (const [dx, l] of [[-0.45, 0.55], [0.1, 0.9], [0.5, 0.4]]) { p.band([[cx + dx * H.a, hc - 0.6 * H.b], [cx + dx * H.a, hc - (0.6 - l) * H.b]], "#4f240c", 9 * u, 1.5 * u, "round"); }
    p.ell(cx - 0.25 * H.a, hc - 0.9 * H.b, 10 * u, 4 * u, "#c98a5a", 0); }
  if (opts.sweat) { const sx = cx + (facing > 0 ? -1 : 1) * 0.78 * H.a, sy = hc - 0.42 * H.b + (opts.sweatY || 0) * u;
    p.poly([[sx, sy - 13 * u], [sx + 6 * u, sy + 1 * u], [sx + 4.5 * u, sy + 6 * u], [sx, sy + 8 * u], [sx - 4.5 * u, sy + 6 * u], [sx - 6 * u, sy + 1 * u]], "#8fd0ff", 2.2 * u);
    p.ell(sx - 2 * u, sy + 1 * u, 1.6 * u, 2.6 * u, "#ffffff", 0); }
  if (opts.flush) { const g = p.g; g.save(); g.globalAlpha = 0.22 * opts.flush; p.ell(cx + 6 * u * facing, hc + 0.25 * H.b, 0.8 * H.a, 0.5 * H.b, "#ff4a3a", 0); g.restore(); }
  if (opts.tongue) { p.ell(cx + 8 * u * facing, hc + 31 * u, 6 * u, 8 * u, "#e8606a", 2 * u); p.stroke([[cx + 8 * u * facing, hc + 27 * u], [cx + 8 * u * facing, hc + 34 * u]], 1.2 * u, "#b8404a"); }
  if (opts.drip) { const ph = opts.drip; for (const [dx, dy, k] of [[-0.55, -0.6, 0], [0.62, -0.35, 1], [-0.75, 0.15, 2], [0.4, -0.75, 3]]) { const tt = (ph * 0.5 + k * 0.27) % 1, sx = cx + dx * H.a, sy = hc + dy * H.b + tt * 26 * u;
      p.poly([[sx, sy - 9 * u], [sx + 4.5 * u, sy + 1 * u], [sx + 3.2 * u, sy + 4.5 * u], [sx, sy + 6 * u], [sx - 3.2 * u, sy + 4.5 * u], [sx - 4.5 * u, sy + 1 * u]], "#8fd0ff", 1.8 * u); } }
  if (opts.bodySteam) { const ph = opts.bodySteam, g = p.g; g.save(); for (let k = 0; k < 5; k++) { const tt = (ph * 0.4 + k / 5) % 1, x = tcx + (k - 2) * 0.42 * T.a, y = chin - tt * 0.6 * HH; g.globalAlpha = 0.8 * Math.sin(tt * Math.PI);
      const pts = []; for (let j = 0; j <= 8; j++) pts.push([x + 6 * u * Math.sin(j * 0.9 + ph * 4 + k), y - j * 5 * u]); p.stroke(pts, 3 * u, "#ffffff"); } g.restore(); }
  if (O.headset) { p.stroke(ellPts(cx, hc - 0.05 * H.b, 1.06 * H.a, 1.05 * H.b, 195, 345, 0, 20), 3.2 * u, "#2a2c32"); p.ell(cx - 1.02 * H.a, hc + 0.05 * H.b, 7 * u, 10 * u, "#2a2c32", 0); p.stroke([[cx - 1.0 * H.a, hc + 0.2 * H.b], [cx - 0.45 * H.a, hc + 0.72 * H.b]], 2 * u, "#2a2c32"); p.ell(cx - 0.42 * H.a, hc + 0.74 * H.b, 3 * u, 3 * u, "#2a2c32", 0); }
  if (opts.lines) { const ph = opts.lines; for (let i = 0; i < 7; i++) { const a = rad(-160 + i * 23 + 4 * Math.sin(ph + i)), r0 = 1.18 * H.a, r1 = r0 + (16 + 8 * ((i + Math.floor(ph)) % 2)) * u;
    p.stroke([[cx + Math.cos(a) * r0, hc + Math.sin(a) * r0 * 1.05], [cx + Math.cos(a) * r1, hc + Math.sin(a) * r1 * 1.05]], 3 * u); } }
  if (opts.steam) { const ph = opts.steam; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const t = (ph * 0.35 + k / 3) % 1, x = cx + sd * (0.75 * H.a + t * 30 * u), y = hc - 0.75 * H.b - t * 40 * u, r = (7 + t * 10) * u;
    const g = p.g; g.save(); g.globalAlpha = 1 - t; p.ell(x, y, r, r * 0.8, "#ffffff", 2 * u); g.restore(); } }
  if (O.dead) { const fx = cx + 7 * u * facing; for (const s of [-1, 1]) p.arc(fx + s * 14 * u, hc + 7 * u, 9 * u, 4 * u, 20, 160, 1.6 * u); }
  if (O.beard && !O.shortBeard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore" || expr === "dead" || expr === "yell") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  if (arms.some((a) => a.over)) { p.rot = tilt ? [rad(tilt), cx, hipY] : null; for (const a of arms) if (a.over) drawArm(a); }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }  if (O.band) { const hp = ellPts(cx - (opts.bandUp ? 0.12 * H.a * facing : 0), hc - (opts.bandUp ? 0.6 : 0.38) * H.b, (opts.bandUp ? 0.76 : 0.98) * H.a, 0.16 * H.b, 180, 360, 0, 16); p.band(hp, O.band, 0.12 * H.b, 1.6 * u); }
  if (opts.ball) { const br = 25 * u; let bx = tcx, by = chin + 0.42 * HH;
    if (opts.ball === "catch") by = chin + 0.18 * HH; else if (opts.ball === "up") { bx = cx + 3 * u * facing; by = hc - H.b - 30 * u; } else if (opts.ball === "rise") { const k = opts.rk || 0; bx = tcx + (cx + 3 * u * facing - tcx) * k; by = chin + 0.42 * HH + (hc - H.b - 30 * u - chin - 0.42 * HH) * k; }
    else if (opts.ball === "dribble") { const hx = tcx + (T.a * 1.1 + 26 * u), hy = chin + 0.12 * HH + 0.62 * HH; bx = hx + 4 * u; by = hy + br + (sole - br - (hy + br)) * (opts.bounce || 0); }
    drawBall(p, bx, by, br, u, opts.spin || 0);
    if (opts.ball !== "dribble") for (const a_ of arms) { const [hx, hy] = a_.pts[2]; if (Math.hypot(hx - bx, hy - by) < br * 1.8) p.dot(hx, hy, 5.5 * u); } }
};
const drawBall = (p, x, y, r, u, spin = 0) => { p.ell(x, y, r, r, "#e8782a", 3 * u); const g = p.g; g.save(); g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 7); g.clip();
  g.strokeStyle = "#2a1a12"; g.lineWidth = 1.8 * u; g.beginPath(); g.moveTo(x - r, y + r * 0.15 * Math.sin(spin)); g.lineTo(x + r, y - r * 0.15 * Math.sin(spin)); g.stroke();
  g.beginPath(); g.ellipse(x + r * 0.15 * Math.cos(spin), y, r * 0.22, r, 0, 0, 7); g.stroke(); for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(x + sd * r * 1.05, y, r * 0.62, r * 0.95, 0, 0, 7); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(x - r * 0.4, y - r * 0.45, r * 0.3, r * 0.18, -0.6, 0, 7); g.fill(); g.restore(); };
export const ballCard = (p, spin = 0) => drawBall(p, 300, 500, 200, 10, spin);

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
FACE.hot = { eye: ["dash", "dash"], brow: [-4, 3], mouth: "O" };
FACE.annoyed = { eye: ["slit", "slit"], brow: [5, -3], mouth: "frown" };
FACE.regret = { eye: ["small", "small"], brow: [-5, 4], mouth: "wave" };
