export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const SH_SKIN = [
    0.96,
    0.86,
    0.84
];
const SH_CLOTH = [
    0.64,
    0.66,
    0.74
];
const SH_FELT = [
    0.62,
    0.62,
    0.7
];
const rad = (d)=>d * Math.PI / 180;
const clamp = (x, a, b)=>Math.max(a, Math.min(b, x));
export const mul = (c, m)=>{
    const n = parseInt(c.slice(1), 16);
    const ch = (v, k)=>Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
    return `#${ch(n >> 16 & 255, m[0])}${ch(n >> 8 & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c, k)=>mul(c, [
        k,
        k,
        k
    ]);
export const mix = (a, b, t)=>{
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s)=>Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed, k)=>{
    const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
};
const rotPts = (pts, a, cx, cy)=>pts.map(([x, y])=>[
            cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
            cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
        ]);
const rotAbout = (q, a, c)=>rotPts([
        q
    ], a, c[0], c[1])[0];
const lerp2 = (a, b, t)=>[
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t
    ];
const curve = (a, k, b, n = 10)=>{
    const c = [
        2 * k[0] - (a[0] + b[0]) / 2,
        2 * k[1] - (a[1] + b[1]) / 2
    ], out = [];
    for(let i = 0; i <= n; i++){
        const t = i / n, s = 1 - t;
        out.push([
            s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
            s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]
        ]);
    }
    return out;
};
export const RIFLEMAN = {
    jacket: "#357650",
    pants: "#3d4440",
    boots: INK,
    hat: "shako",
    belt: "#f1efe6",
    buttons: "#d9dde0",
    rifle: true
};
export const OFFICER = {
    ...RIFLEMAN,
    hat: "shako_tall",
    buttons: "#e8c45a",
    sash: "#c0353a",
    sword: true,
    moustache: "#4a3020",
    rifle: false,
    belt: null,
    build: "stout"
};
export const KID = {
    jacket: "#f08a2c",
    pants: "#3b5b9a",
    boots: "#f4f1ea",
    hat: "cap",
    cap: "#e2453c",
    build: "kid"
};
export const PARENT = {
    jacket: "#7b5ac9",
    pants: "#3b3f52",
    boots: "#5a3b2a",
    hat: "hair",
    hair: "#5a3b2a"
};
export const SKINS = [
    SKIN,
    "#f5c9a0",
    "#ecd0b6",
    "#c99067"
];
export const soldier = (v = 0, extra = {})=>{
    const o = {
        ...RIFLEMAN,
        skin: SKINS[v % 4]
    };
    if (v % 4 === 1) o.moustache = "#4a3426";
    if (v % 4 === 3) o.moustache = "#2a201a";
    return {
        ...o,
        ...extra
    };
};
export const townsfolk = (v = 0)=>{
    const coats = [
        "#3f6fb5",
        "#8c3b4a",
        "#5d7a3a",
        "#b5653f",
        "#2f5f6a",
        "#7b5ac9"
    ];
    const o = {
        jacket: coats[v % 6],
        pants: "#3b3f52",
        boots: "#4a3426",
        skin: SKINS[v % 4]
    };
    return v % 2 ? {
        ...o,
        hat: "bonnet",
        dress: [
            "#d9a441",
            "#c25a7a",
            "#5a8fc2"
        ][v % 3]
    } : {
        ...o,
        hat: "tophat"
    };
};
export class Pen {
    g;
    ol = 12;
    rot = null;
    constructor(g){
        this.g = g;
    }
    P(x, y) {
        if (!this.rot) return [
            x,
            y
        ];
        const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
        return [
            cx + (x - cx) * c - (y - cy) * s + dx,
            cy + (x - cx) * s + (y - cy) * c + dy
        ];
    }
    path(pts, close) {
        const g = this.g;
        g.beginPath();
        pts.forEach((p, i)=>{
            const [x, y] = this.P(p[0], p[1]);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
        });
        if (close) g.closePath();
    }
    poly(pts, fill, ol) {
        const g = this.g, w = ol ?? this.ol;
        this.path(pts, true);
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        if (w) {
            g.lineWidth = w;
            g.strokeStyle = INK;
            g.lineJoin = "round";
            g.stroke();
        }
    }
    ell(cx, cy, rx, ry, fill, ol, a0 = 0, a1 = 360, rot = 0) {
        this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
    }
    line(pts, fill, w, ink = true) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        if (ink) {
            this.path(pts, false);
            g.strokeStyle = INK;
            g.lineWidth = w + 2 * this.ol * 0.9;
            g.stroke();
        }
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    stroke(pts, w, fill = INK) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    arc(cx, cy, rx, ry, a0, a1, w, fill = INK) {
        const pts = [];
        for(let i = 0; i <= 24; i++)pts.push([
            cx + rx * Math.cos(rad(a0 + (a1 - a0) * i / 24)),
            cy + ry * Math.sin(rad(a0 + (a1 - a0) * i / 24))
        ]);
        this.stroke(pts, w, fill);
    }
    dot(cx, cy, r, fill = INK) {
        const [x, y] = this.P(cx, cy);
        this.g.beginPath();
        this.g.arc(x, y, r, 0, Math.PI * 2);
        this.g.fillStyle = fill;
        this.g.fill();
    }
    clip(pts, fn) {
        const g = this.g;
        g.save();
        this.path(pts, true);
        g.clip();
        fn();
        g.restore();
    }
    shadedFill(pts, base, shadow, light, R, shift = 0.45, r0 = 1.05, r1 = 1.25) {
        const g = this.g, n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
        gr.addColorStop(0, base);
        gr.addColorStop(r0 / r1, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    gradFill(pts, base, shadow, light, flat = 0.22) {
        const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
        let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
            const d = x * dx + y * dy;
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
        const dc = cx * dx + cy * dy;
        const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
        const gr = g.createLinearGradient(ax, ay, bx, by);
        gr.addColorStop(0, base);
        gr.addColorStop(flat, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    inkRing(pts, w0, thick, k = 0.45, col = INK) {
        const n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const out = [], inn = [];
        pts.forEach((q, i)=>{
            const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
            let nx = b[1] - a[1], ny = a[0] - b[0];
            const l = Math.hypot(nx, ny) || 1;
            nx /= l;
            ny /= l;
            const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
            out.push([
                q[0] + nx * h,
                q[1] + ny * h
            ]);
            inn.push([
                q[0] - nx * h,
                q[1] - ny * h
            ]);
        });
        const g = this.g;
        const trace = (r)=>{
            r.forEach(([x0, y0], i)=>{
                const [x, y] = this.P(x0, y0);
                if (i) g.lineTo(x, y);
                else g.moveTo(x, y);
            });
            g.closePath();
        };
        g.beginPath();
        trace(out);
        trace(inn.reverse());
        g.fillStyle = col;
        g.fill("evenodd");
    }
    band(pts, fill, w, rim, cap = "butt") {
        const g = this.g;
        g.lineCap = cap;
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = INK;
        g.lineWidth = w + 2 * rim;
        g.stroke();
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
        g.lineCap = "round";
    }
}
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0, n = 48)=>{
    const r = rad(rot), pts = [];
    for(let i = 0; i <= n; i++){
        const a = rad(a0 + (a1 - a0) * i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
        pts.push([
            cx + x * Math.cos(r) - y * Math.sin(r),
            cy + x * Math.sin(r) + y * Math.cos(r)
        ]);
    }
    return pts;
};
const rrect = (x0, y0, x1, y1, r, n = 8)=>{
    const pts = [];
    for (const [cx, cy, a] of [
        [
            x1 - r,
            y0 + r,
            -90
        ],
        [
            x1 - r,
            y1 - r,
            0
        ],
        [
            x0 + r,
            y1 - r,
            90
        ],
        [
            x0 + r,
            y0 + r,
            180
        ]
    ])for(let i = 0; i <= n; i++)pts.push([
        cx + r * Math.cos(rad(a + 90 * i / n)),
        cy + r * Math.sin(rad(a + 90 * i / n))
    ]);
    return pts;
};
const taper = (p, a, b, wa, wb, col = INK)=>{
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.poly([
        [
            a[0] + nx * wa / 2,
            a[1] + ny * wa / 2
        ],
        [
            b[0] + nx * wb / 2,
            b[1] + ny * wb / 2
        ],
        [
            b[0] - nx * wb / 2,
            b[1] - ny * wb / 2
        ],
        [
            a[0] - nx * wa / 2,
            a[1] - ny * wa / 2
        ]
    ], col, 0);
    p.dot(a[0], a[1], wa / 2, col);
    p.dot(b[0], b[1], wb / 2, col);
};
export const blobPts = (cx, cy, B, n = 72)=>{
    const ph = [
        rnd(B.seed, 11),
        rnd(B.seed, 12),
        rnd(B.seed, 13)
    ].map((v)=>v * Math.PI * 2);
    const pts = [];
    for(let i = 0; i < n; i++){
        const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
        let X = Math.sign(c) * Math.abs(c) ** e;
        const Y = Math.sign(s) * Math.abs(s) ** e;
        X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
        const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
        const x = B.a * X * r, y = B.b * Y * r;
        pts.push([
            cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
            cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)
        ]);
    }
    return pts;
};
export const headBlob = (seed, a = 118, facing = 0)=>({
        a,
        b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
        nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5),
        nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
        egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
        asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
        rot: rad(8 * (rnd(seed, 7) - 0.5)),
        noise: 0.008,
        seed
    });
export const thickAngle = (light)=>Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);
const FACE = {
    neutral: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "dash"
    },
    stern: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            3,
            -2
        ],
        mouth: "frown"
    },
    grin: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -3,
            -3
        ],
        mouth: "grin"
    },
    laugh: {
        eye: [
            "squeeze",
            "squeeze"
        ],
        brow: [
            -4,
            -4
        ],
        mouth: "laugh"
    },
    whistle: {
        eye: [
            "dash",
            "dash"
        ],
        brow: [
            -2,
            -4
        ],
        mouth: "o"
    },
    nervous: {
        eye: [
            "small",
            "small"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    shock: {
        eye: [
            "shock",
            "shock"
        ],
        brow: [
            -7,
            -6
        ],
        mouth: "O"
    },
    relief: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "smileWide"
    },
    relief_open: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "grin"
    },
    dazed: {
        eye: [
            "spiral",
            "spiral"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    pained: {
        eye: [
            "squeeze",
            "lid"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "teeth"
    },
    smile: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smirk"
    },
    smile_closed: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smile"
    },
    lick: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "lick"
    }
};
const halfLid = (k)=>k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k;
const eyeKind = (k, lid)=>lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b)=>b === true ? 1 : Number(b) || 0;
const eye = (p, kind, x, ey, u, side, look, skin)=>{
    const lx = x + look * 3 * u, lw = 3.8 * u;
    switch(kind){
        case "dot":
            p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
            break;
        case "small":
            p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
            break;
        case "lid":
            p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey - u
                ],
                [
                    x + 9 * u,
                    ey - u
                ]
            ], lw);
            break;
        case "slit":
            p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey
                ],
                [
                    x + 9 * u,
                    ey
                ]
            ], lw);
            break;
        case "happy":
            p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
            break;
        case "dash":
            p.stroke([
                [
                    x - 8.5 * u,
                    ey
                ],
                [
                    x + 8.5 * u,
                    ey
                ]
            ], lw);
            break;
        case "squeeze":
            p.stroke([
                [
                    x + 6 * u * side,
                    ey - 5 * u
                ],
                [
                    x - 6 * u * side,
                    ey
                ],
                [
                    x + 6 * u * side,
                    ey + 5 * u
                ]
            ], lw);
            break;
        case "shock":
        case "shockHalf":
            p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
            p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
            if (kind === "shockHalf") {
                p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
                p.stroke([
                    [
                        x - 11 * u,
                        ey
                    ],
                    [
                        x + 11 * u,
                        ey
                    ]
                ], 2.6 * u);
            }
            break;
        case "teary":
            p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
            p.ell(lx - side * u, ey + 1.5 * u, 5.4 * u, 6 * u, INK, 0);
            p.ell(lx - side * 2.8 * u, ey - 1.2 * u, 2 * u, 2 * u, WHITE, 0);
            p.ell(lx + side * 0.6 * u, ey + 3.6 * u, 1.1 * u, 1.1 * u, WHITE, 0);
            p.ell(x, ey + 7.5 * u, 9.5 * u, 3.2 * u, "rgba(140,205,255,0.8)", 0);
            p.stroke([[x + side * 5 * u, ey + 9 * u], [x + side * 7 * u, ey + 18 * u], [x + side * 6 * u, ey + 28 * u]], 3.6 * u, "#8fd0ff");
            break;
        case "sad":
            p.ell(lx, ey + 1.5 * u, 6.5 * u, 5 * u, INK, 0, 0, 180);
            p.stroke([[x - side * 9 * u, ey - 2.5 * u], [x + side * 9 * u, ey + 2 * u]], lw);
            break;
        case "wide":
            p.ell(x, ey, 12 * u, 12.5 * u, WHITE, 2.6 * u);
            p.dot(lx, ey, 2 * u);
            break;
        case "tired":
            p.ell(lx, ey + 2 * u, 6.5 * u, 3.8 * u, INK, 0, 0, 180);
            p.stroke([[x - 9 * u, ey + 2 * u], [x + 9 * u, ey + 2 * u]], lw);
            p.arc(x, ey + 6.5 * u, 6.5 * u, 3 * u, 25, 155, 1.6 * u);
            break;
        case "sparkle":
            p.ell(lx, ey, 6.5 * u, 8 * u, INK, 0);
            p.ell(lx - 2 * u, ey - 3 * u, 2.5 * u, 2.7 * u, WHITE, 0);
            p.ell(lx + 2.2 * u, ey + 2.8 * u, 1.3 * u, 1.3 * u, WHITE, 0);
            break;
        default:
            {
                const s = [];
                for(let t = 1; t < 15; t++)s.push([
                    x + Math.cos(t * 0.9) * t * 0.55 * u,
                    ey + Math.sin(t * 0.9) * t * 0.55 * u
                ]);
                p.stroke(s, 2.4 * u);
            }
    }
};
let TALK = 0;   // lip-sync openness (0..1), set per card by roman.js
const dmouth = (p, mx, y, rx, ry, u, tongue = false)=>{
    p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
    p.clip([
        [
            mx - rx,
            y
        ],
        [
            mx + rx,
            y
        ],
        [
            mx + rx,
            y + 3 * u
        ],
        [
            mx - rx,
            y + 3 * u
        ]
    ], ()=>p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
    p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
const mouth = (p, kind, mx, my, u, k = 1)=>{
    const mw = 4 * u;
    switch(kind){
        case "talk":
            dmouth(p, mx, my - u, (7 + 4 * TALK) * u * k, (2.5 + 10 * TALK) * u, u, true);
            break;
        case "dash":
            p.stroke([
                [
                    mx - 5.5 * u * k,
                    my
                ],
                [
                    mx + 5.5 * u * k,
                    my - 0.8 * u
                ]
            ], mw);
            break;
        case "frown":
            p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw);
            break;
        case "smirk":
            p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw);
            break;
        case "smile":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            break;
        case "smileWide":
            p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw);
            break;
        case "grin":
            dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
            break;
        case "laugh":
            dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
            break;
        case "o":
            p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
            break;
        case "O":
            p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
            break;
        case "wave":
            {
                const s = [];
                for(let i = 0; i <= 12; i++)s.push([
                    mx - 9 * u * k + i * 1.5 * u * k,
                    my + 1.5 * u * Math.sin(i * 1.3)
                ]);
                p.stroke(s, 3 * u);
                break;
            }
        case "teeth":
            p.poly([
                [
                    mx - 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 11 * u * k,
                    my + 4 * u
                ],
                [
                    mx - 11 * u * k,
                    my + 4 * u
                ]
            ], WHITE, 3 * u);
            for (const j of [
                -1,
                0,
                1
            ])p.stroke([
                [
                    mx + j * 6 * u * k,
                    my - 4 * u
                ],
                [
                    mx + j * 6 * u * k,
                    my + 4 * u
                ]
            ], 1.5 * u);
            break;
        case "lick":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
            break;
        case "cry":
            p.poly([[mx - 11 * u * k, my + 6 * u], [mx - 7 * u * k, my - 2 * u], [mx, my - 3.5 * u], [mx + 7 * u * k, my - 2 * u], [mx + 11 * u * k, my + 6 * u], [mx + 4 * u * k, my + 4 * u], [mx - 4 * u * k, my + 4.6 * u]], MOUTH, 3 * u);
            p.ell(mx, my + 3.4 * u, 4 * u * k, 1.5 * u, TONGUE, 0);
            break;
        case "gasp":
            p.ell(mx, my + u, 5 * u * k, 8 * u, MOUTH, 3 * u);
            p.ell(mx, my + 5 * u, 3 * u * k, 2.4 * u, TONGUE, 0);
            break;
        case "grit":
            p.poly([[mx - 13 * u * k, my + 3 * u], [mx - 9 * u * k, my - 4 * u], [mx + 9 * u * k, my - 4 * u], [mx + 13 * u * k, my + 3 * u], [mx + 9 * u * k, my + 5 * u], [mx - 9 * u * k, my + 5 * u]], WHITE, 3 * u);
            p.stroke([[mx - 11 * u * k, my + 0.5 * u], [mx + 11 * u * k, my + 0.5 * u]], 1.5 * u);
            for (const j of [-2, -1, 0, 1, 2]) p.stroke([[mx + j * 4.5 * u * k, my - 4 * u], [mx + j * 4.5 * u * k, my + 5 * u]], 1.4 * u);
            break;
        case "pout":
            p.arc(mx, my + 4 * u, 4.5 * u * k, 3 * u, 200, 340, mw);
            break;
        case "dry":
            {
                const s = [];
                for(let i = 0; i <= 10; i++)s.push([mx - 8 * u * k + i * 1.6 * u * k, my + 1.2 * u * Math.sin(i * 1.7)]);
                p.stroke(s, 3.4 * u);
                for (const j of [-1, 0.4, 1]) p.stroke([[mx + j * 5 * u, my - 2.6 * u], [mx + j * 5 * u + u, my + 2.6 * u]], 1.2 * u);
                break;
            }
        case "pant":
            dmouth(p, mx, my, 9 * u * k, 9 * u, u, true);
            p.ell(mx + u, my + 9 * u, 4 * u, 5 * u, TONGUE, 2.2 * u);
            break;
    }
};
const faceFront = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
    const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
    for (const side of [
        -1,
        1
    ]){
        const x = fx + side * ex;
        const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
        eye(p, kind, x, ey, u, side, look, skin);
        const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
        if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
        else taper(p, [
            x - side * 8.5 * u,
            by + dI * u
        ], [
            x + side * 8.5 * u,
            by + dO * u
        ], 5 * u, 2.5 * u);
    }
    const mx = cx + 8 * u * facing, my = cy + 20 * u;
    mouth(p, TALK > 0.05 ? "talk" : F.mouth, mx, my, u);
    if (moustache && moustache[0] === "H") { const mc = moustache.slice(1); for (const s of [-1, 1]) { taper(p, [mx + s * 1.5 * u, cy + 12 * u], [mx + s * 24 * u, cy + 17 * u], 9 * u, 4 * u, mc); taper(p, [mx + s * 23 * u, cy + 17.5 * u], [mx + s * 34 * u, cy + 2 * u], 4.4 * u, 1.4 * u, mc); } }
    else if (moustache) for (const s of [
        -1,
        1
    ])taper(p, [
        mx + s * 1.5 * u,
        cy + 12.5 * u
    ], [
        mx + s * (stout ? 19 : 15) * u,
        cy + (stout ? 10.5 : 15) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const faceSide = (p, hx, hy, W, expr, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
    const kind = eyeKind(F.eye[1], lid);
    eye(p, kind, ex, ey, u, 1, 0.6, skin);
    const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
    if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [
        ex + 8 * u,
        by + dI * u
    ], [
        ex - 7 * u,
        by - u + dO * u
    ], 5 * u, 2.5 * u);
    p.stroke([
        [
            hx + 44 * u,
            hy + 4 * u
        ],
        [
            hx + 47.5 * u,
            hy + 9 * u
        ],
        [
            hx + 43 * u,
            hy + 10 * u
        ]
    ], 3 * u);
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
    if (moustache) taper(p, [
        hx + 41 * u,
        hy + 13.5 * u
    ], [
        hx + 25 * u,
        hy + (stout ? 11.5 : 16) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
const hatBehind = (p, o, H, cx, hc, light, thick, ow, side)=>{
    if (o.hat !== "bonnet") return;
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, {
        ...H,
        a: H.a * 1.17,
        b: H.b * 1.13,
        asym: 0,
        egg: 0.04,
        seed: H.seed + 3
    });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
};
const hatOn = (p, o, hp, H, cx, hc, light, seed, facing, side)=>{
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
    const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
    const R = (pts)=>rotPts(pts, a, cx, hc);
    const sag = (yb, wb)=>{
        const base = [];
        for(let i = 0; i <= 12; i++){
            const t = i / 12;
            base.push([
                cx + wb * (2 * t - 1),
                yb + 3 * u * (1 - (2 * t - 1) ** 2)
            ]);
        }
        return base;
    };
    if (o.hat === "shako" || o.hat === "shako_tall") {
        const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
        if (tall) p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 5 * u,
                    yb - ht + 0.07 * HH
                ],
                [
                    cx + wt + 5 * u,
                    yb - ht + 0.07 * HH
                ]
            ]), "#e8c45a", 0.06 * HH, 1.5 * u));
        p.poly(body, null, ow);
        const deg = a * 180 / Math.PI;
        if (side) {
            p.poly(R([
                [
                    cx + 36 * u,
                    yb - 1 * u
                ],
                [
                    cx + 60 * u,
                    yb + 8 * u
                ],
                [
                    cx + 34 * u,
                    yb + 6 * u
                ]
            ]), "#16171b", 2.5 * u);
            const [tx, ty] = R([
                [
                    cx + 24 * u,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        } else {
            const [px, py] = R([
                [
                    cx + 3 * u * facing,
                    yb + 3 * u
                ]
            ])[0];
            p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg);
            const [bx, by] = R([
                [
                    cx,
                    yb - 0.45 * ht
                ]
            ])[0];
            p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg);
            p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
            const [tx, ty] = R([
                [
                    cx,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        }
    } else if (o.hat === "cap" || o.hat === "hair") {
        const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
        const keep = (x, y)=>y < cut || side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b;
        const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i)=>keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
        const arc = [
            ...hp.slice(startIdx),
            ...hp.slice(0, startIdx)
        ].filter(([x, y])=>keep(x, y)).map(([x, y])=>[
                cx + (x - cx) * 1.03,
                hc + (y - hc) * 1.03
            ]);
        if (arc.length < 3) return;
        if (o.hat === "hair") {
            const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
            for(let i = 1; i < 6; i++)arc.push([
                x0 + (x1 - x0) * i / 6,
                y0 + (y1 - y0) * i / 6 + (i % 2 ? 4 * u : 0)
            ]);
        }
        const col = o.hat === "cap" ? o.cap : o.hair;
        p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
        p.poly(arc, null, ow);
        if (o.hat === "hair") {
            const s = side ? -1 : facing || 1;
            p.stroke([
                [
                    cx + s * 10 * u,
                    cut - 30 * u
                ],
                [
                    cx + s * 2 * u,
                    cut - 12 * u
                ]
            ], 1.2 * u);
        }
        if (o.hat === "cap") {
            const deg = a * 180 / Math.PI;
            if (side) p.poly(R([
                [
                    cx + 40 * u,
                    cut - 2 * u
                ],
                [
                    cx + 74 * u,
                    cut + 4 * u
                ],
                [
                    cx + 40 * u,
                    cut + 6 * u
                ]
            ]), shade(col, 0.8), ow);
            else {
                const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([
                    [
                        cx + s * 4 * u,
                        cut + 1.5 * u
                    ]
                ])[0];
                p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
            }
        }
    } else if (o.hat === "tophat") {
        const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
        p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 4 * u,
                    yb - 0.13 * HH
                ],
                [
                    cx + wt + 4 * u,
                    yb - 0.13 * HH
                ]
            ]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
        p.poly(body, null, ow);
        const [bx, by] = R([
            [
                cx,
                yb + 1 * u
            ]
        ])[0];
        p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, a * 180 / Math.PI);
    } else if (o.hat === "bonnet") {
        const [bx, by] = R([
            [
                cx + (side ? 6 * u : 0),
                crown + 0.16 * HH
            ]
        ])[0];
        p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
        p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
        const cy = hc + H.b * 0.98;
        p.stroke([
            [
                cx - 14 * u,
                cy - 4 * u
            ],
            [
                cx,
                cy + 2 * u
            ],
            [
                cx + 14 * u,
                cy - 4 * u
            ]
        ], 2 * u, BONNET_BRIM);
    }
};
const BUILD = {
    adult: {
        a: 118,
        torso: 1.1,
        legs: 1.4,
        tw: 0.8
    },
    stout: {
        a: 118,
        torso: 1.15,
        legs: 1.32,
        tw: 0.92
    },
    kid: {
        a: 112,
        torso: 0.85,
        legs: 1.0,
        tw: 0.72
    }
};
const footStroke = (p, a, b, w, col)=>{
    if (col !== INK) p.stroke([
        a,
        b
    ], w + 3, INK);
    p.stroke([
        a,
        b
    ], w, col);
};
export const bodyFront = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
    const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
    const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
    const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
    const thick = thickAngle(light), ow = 5 * u;
    const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
    const legW = 5.8 * u, footW = 7.5 * u;
    p.rot = null;
    if (mode === "sit") {
        for (const side of [
            -1,
            1
        ]){
            const h = [
                300 + side * 15 * u,
                hipY
            ], k = [
                300 + side * 36 * u,
                hipY + 0.2 * HH
            ], f = [
                300 + side * 44 * u,
                sole - 8 * u
            ];
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, [
                f[0] - side * 2 * u,
                f[1]
            ], [
                f[0] + side * 12 * u,
                f[1] - 5 * u
            ], footW, footCol);
        }
    } else if (mode === "fall") {
        const legs = [
            [
                [
                    300 - 15 * u,
                    hipY
                ],
                [
                    300 - 46 * u,
                    hipY + 0.5 * HH
                ],
                [
                    300 - 70 * u,
                    hipY + 0.72 * HH
                ]
            ],
            [
                [
                    300 + 15 * u,
                    hipY
                ],
                [
                    300 + 50 * u,
                    hipY + 0.45 * HH
                ],
                [
                    300 + 76 * u,
                    hipY + 0.22 * HH
                ]
            ]
        ];
        legs.forEach(([h, k, f], i)=>{
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, f, [
                f[0] + (i ? 14 : -14) * u,
                f[1] + (i ? -6 : 4) * u
            ], footW, footCol);
        });
    } else if (o.dress) {
        for (const side of [
            -1,
            1
        ]){
            const fx = 300 + side * 12 * u, fy = sole - 4 * u;
            p.stroke([
                [
                    fx,
                    sole - 0.4 * HH
                ],
                [
                    fx + side * u,
                    fy
                ]
            ], legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 12 * u,
                fy + u
            ], footW, footCol);
        }
    } else {
        const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
        for (const [side, ph] of [
            [
                -1,
                0
            ],
            [
                1,
                0.5
            ]
        ]){
            const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
            const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
            const k = [
                (hx + fx) / 2 + side * (1.5 * u + up * 0.16),
                (hipY + fy) / 2 - up * 0.08
            ];
            p.stroke(curve([
                hx,
                hipY
            ], k, [
                fx,
                fy
            ]), legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 13 * u,
                fy + 0.5 * u
            ], footW, footCol);
        }
    }
    const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
    const A = tilt + sway;
    p.rot = A ? [
        rad(A),
        300,
        hipY
    ] : null;
    const dress = !!o.dress && mode !== "sit" && mode !== "fall";
    const T = {
        a: Bd.tw / 2 * W / 1.06,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.6,
        egg: o.build === "stout" ? 0.17 : 0.12,
        asym: 0.04 * facing,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const sh = (side)=>[
            tcx + side * 0.85 * T.a,
            chin + 0.12 * HH
        ];
    const hang = (side, fwd)=>{
        const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
        const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
        return [
            S,
            [
                ex,
                S[1] + 0.48 * HH
            ],
            [
                hx,
                chin + 1.04 * HH - Math.abs(fwd) * 9 * u
            ]
        ];
    };
    const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
    const R0 = [
        300 + 47 * u,
        torsoBot + 0.12 * HH
    ], R1 = [
        300 + 64 * u,
        crown - 0.32 * HH
    ];
    const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
    const arms = [];
    if (mode === "sit") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.1 * T.a + 6 * u),
                sh(side)[1] + 0.4 * HH
            ],
            [
                tcx + side * (1.2 * T.a + 10 * u),
                torsoBot + 0.04 * HH
            ]
        ],
        front: false
    });
    else if (mode === "fall") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.15 * T.a + 12 * u),
                sh(side)[1] - 0.25 * HH
            ],
            [
                tcx + side * (1.3 * T.a + 24 * u),
                sh(side)[1] - 0.68 * HH
            ]
        ],
        front: false
    });
    else {
        arms.push({
            pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw),
            front: false
        });
        if (rifle) {
            const G = lerp2(R0, R1, 0.1);
            arms.push({
                pts: [
                    sh(1),
                    [
                        tcx + 1.12 * T.a + 5 * u,
                        sh(1)[1] + 0.45 * HH
                    ],
                    G
                ],
                front: false
            });
        } else if (wave !== undefined) {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.1 * T.a + 10 * u + 3 * u * wave,
                        S[1] - 0.22 * HH
                    ],
                    [
                        tcx + 1.18 * T.a + 16 * u + 12 * u * wave,
                        S[1] - 0.6 * HH
                    ]
                ],
                front: false
            });
        } else if (prop === "icecream") {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.05 * T.a + 4 * u,
                        S[1] + 0.45 * HH
                    ],
                    [
                        tcx + 0.5 * T.a,
                        S[1] + 0.4 * HH
                    ]
                ],
                front: true
            });
        } else if (Array.isArray(prop)) {
            const S = sh(1), k = clamp(prop[1], 0, 1);
            const E = lerp2([
                tcx + 1.1 * T.a + 10 * u,
                S[1] - 0.15 * HH
            ], [
                tcx + 1.2 * T.a + 10 * u,
                S[1] + 0.3 * HH
            ], k);
            const Hd = lerp2([
                tcx + 1.15 * T.a + 14 * u,
                S[1] - 0.55 * HH
            ], [
                tcx + 1.45 * T.a + 22 * u,
                S[1] + 0.35 * HH
            ], k);
            arms.push({
                pts: [
                    S,
                    E,
                    Hd
                ],
                front: true
            });
        } else arms.push({
            pts: hang(1, sw),
            front: false
        });
    }
    const drawArm = (a)=>{
        p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
        p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    };
    if (rifle) {
        p.band([
            R0,
            R1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(R0, R1, 0.6),
            R1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    if (o.sword && mode !== "sit") {
        const s0 = [
            tcx - 0.75 * T.a,
            torsoBot - 0.2 * HH
        ];
        p.band([
            s0,
            [
                s0[0] - Math.sin(rad(25)) * 0.8 * HH,
                s0[1] + Math.cos(rad(25)) * 0.8 * HH
            ]
        ], "#c9ccd2", 3 * u, 1.2 * u, "round");
    }
    for (const a of arms)if (!a.front) drawArm(a);
    if (dress) {
        const D = {
            a: 0.5 * W * 0.98,
            b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)),
            nTop: 2.0,
            nBot: 3.0,
            egg: 0.35,
            asym: 0.03 * facing,
            rot: 0,
            noise: 0.006,
            seed: seed + 9
        };
        const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
        p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
        p.inkRing(dp, ow, thick);
        const Sw = {
            a: 0.37 * W,
            b: 0.3 * HH,
            nTop: 2.2,
            nBot: 2.4,
            egg: 0.1,
            asym: 0,
            rot: 0,
            noise: 0.006,
            seed: seed + 8
        };
        const sp = blobPts(300, chin + 0.12 * HH, Sw);
        p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.inkRing(sp, ow * 0.9, thick);
    } else {
        p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.clip(tp, ()=>{
            if (o.belt) {
                for (const s of [
                    -1,
                    1
                ])p.band([
                    [
                        tcx - s * 0.75 * T.a,
                        chin - 0.05 * HH
                    ],
                    [
                        tcx + s * 0.8 * T.a,
                        torsoBot - 0.1 * HH
                    ]
                ], o.belt, 5.5 * u, 1.8 * u);
                const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
                p.poly([
                    [
                        xc - 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc + 3.5 * u
                    ],
                    [
                        xc - 3.5 * u,
                        yc + 3.5 * u
                    ]
                ], "#d9dde0", 1.5 * u);
            }
            if (o.sash) p.band([
                [
                    tcx - 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ],
                [
                    tcx + 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ]
            ], o.sash, 0.13 * HH, 1.8 * u);
            for(let i = 0; i < 4; i++){
                const y = chin + 0.12 * HH + i * 0.2 * HH;
                if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
                p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
                p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
            }
        });
        if (o.sash) {
            const s = facing || 1;
            p.poly([
                [
                    tcx + s * 0.55 * T.a,
                    torsoBot - 0.3 * HH
                ],
                [
                    tcx + s * 0.75 * T.a,
                    torsoBot + 0.05 * HH
                ],
                [
                    tcx + s * 0.45 * T.a,
                    torsoBot + 0.02 * HH
                ]
            ], o.sash, 1.6 * u);
        }
        p.inkRing(tp, ow, thick);
    }
    for (const a of arms)if (a.front) {
        drawArm(a);
        const [hx, hy] = a.pts[2];
        if (prop === "icecream") {
            p.poly([
                [
                    hx - 8 * u,
                    hy - 12 * u
                ],
                [
                    hx + 8 * u,
                    hy - 12 * u
                ],
                [
                    hx,
                    hy + 7 * u
                ]
            ], "#e0a35a", 1.8 * u);
            p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        } else if (Array.isArray(prop)) {
            const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
            const Rh = (pts)=>rotPts(pts, ang, hx, hy);
            p.band(Rh([
                [
                    hx,
                    hy + 12 * u
                ],
                [
                    hx,
                    hy - 44 * u
                ]
            ]), "#8a5a34", 5 * u, 1.5 * u, "round");
            p.poly(Rh([
                [
                    hx - 12 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 42 * u
                ],
                [
                    hx - 12 * u,
                    hy - 42 * u
                ]
            ]), "#7d848c", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        }
    }
    if (prop === "shako") {
        const [hx, hy] = arms[0].pts[2];
        p.poly([
            [
                hx - 14 * u,
                hy + 3 * u
            ],
            [
                hx + 14 * u,
                hy + 3 * u
            ],
            [
                hx + 16 * u,
                hy + 30 * u
            ],
            [
                hx - 16 * u,
                hy + 30 * u
            ]
        ], "#3a3d47", 2.2 * u);
        p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
        p.dot(hx, hy, 5.5 * u);
    }
    const Ah = A + headTilt, [cpx, cpy] = rotAbout([
        300,
        chin
    ], rad(A), [
        300,
        hipY
    ]);
    p.rot = Ah ? [
        rad(Ah),
        300,
        chin,
        cpx - 300,
        cpy - chin
    ] : null;
    hatBehind(p, o, H, 300, hc, light, thick, ow, false);
    const hp = blobPts(300, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
const ik = (hip, ank, l1, l2)=>{
    const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
    return [
        hip[0] + l1 * Math.cos(k),
        hip[1] + l1 * Math.sin(k)
    ];
};
const SWING_HIP = 733;
export const bodySide = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = {
        ...headBlob(seed, Bd.a, 1),
        asym: 0.12,
        rot: rad(3 + 3 * (rnd(seed, 7) - 0.5))
    };
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
    const thick = thickAngle(light), ow = 5 * u;
    const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
    const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
    const legs = [];
    let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
    if (mode === "march") {
        const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
        const st = (ph)=>{
            const c = ((phase + ph) % 1 + 1) % 1;
            if (c < 0.5) {
                const s = c / 0.5;
                return {
                    x: S / 2 - S * s,
                    h: 0,
                    stance: true,
                    s
                };
            }
            const s = (c - 0.5) / 0.5;
            return {
                x: -S / 2 + S * s - S / Math.PI * Math.sin(2 * Math.PI * s),
                h: liftH * Math.sin(Math.PI * s),
                stance: false,
                s
            };
        };
        const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
        const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
        hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
        for (const [L, near] of [
            [
                fL,
                false
            ],
            [
                nL,
                true
            ]
        ])legs.push({
            ank: [
                300 + L.x,
                ankY - L.h
            ],
            pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)),
            near
        });
        lean = 4 + 3 * Math.cos(2 * two * phase);
        nearFwd = nL.x / (S / 2);
    } else if (mode === "push") {
        hipY = ankY - 0.87 * legLen;
        legs.push({
            ank: [
                300 - 0.5 * legLen,
                ankY
            ],
            pitch: rad(-8),
            near: false
        }, {
            ank: [
                300 + 0.32 * legLen,
                ankY
            ],
            pitch: 0,
            near: true
        });
        lean = 14 * pose;
    } else if (mode === "swing") {
        hipY = SWING_HIP;
        const a = rad(60 * pose);
        for (const [dx, near] of [
            [
                -6,
                false
            ],
            [
                0,
                true
            ]
        ]){
            const knee = [
                300 + l1 * 0.98 + dx * u,
                hipY + 6 * u
            ];
            legs.push({
                ank: [
                    knee[0] + l2 * Math.sin(a),
                    knee[1] + l2 * Math.cos(a)
                ],
                pitch: -a * 0.5,
                near
            });
        }
    } else {
        legs.push({
            ank: [
                300 - 4 * u,
                ankY
            ],
            pitch: 0,
            near: false
        }, {
            ank: [
                300 + 4 * u,
                ankY
            ],
            pitch: 0,
            near: true
        });
    }
    const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip = [
        300,
        hipY
    ];
    p.rot = null;
    for (const L of legs){
        const knee = mode === "swing" ? [
            300 + l1 * 0.98 + (L.near ? 0 : -6 * u),
            hipY + 6 * u
        ] : ik(hip, L.ank, l1, l2);
        const hp0 = [
            300 + (L.near ? 0 : -5 * u),
            hipY
        ];
        p.stroke([
            hp0,
            knee,
            L.ank
        ], 5.8 * u, L.near ? nearCol : farCol);
        const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
        footStroke(p, [
            L.ank[0] - 3 * u * c,
            L.ank[1] - 3 * u * s
        ], [
            L.ank[0] + 13 * u * c,
            L.ank[1] + 13 * u * s + 0.5 * u
        ], 7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
    }
    p.rot = lean ? [
        rad(lean),
        300,
        hipY
    ] : null;
    const T = {
        a: (o.build === "stout" ? 0.36 : 0.31) * W,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.5,
        egg: 0.1,
        asym: 0.06,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
    const S = [
        tcx + 0.05 * T.a,
        chin + 0.14 * HH
    ], aLen = 0.95 * HH;
    const swingArm = (ang)=>{
        const e = [
            S[0] + Math.sin(ang) * aLen * 0.5,
            S[1] + Math.cos(ang) * aLen * 0.5
        ], a2 = ang + rad(16) * Math.sign(ang || 1);
        return [
            S,
            e,
            [
                e[0] + Math.sin(a2) * aLen * 0.5,
                e[1] + Math.cos(a2) * aLen * 0.5
            ]
        ];
    };
    const rifle = !!o.rifle && (mode === "march" || mode === "stand");
    const B0 = [
        tcx + 0.72 * T.a,
        chin + 0.58 * HH
    ], B1 = [
        tcx - 0.95 * T.a - 22 * u,
        crown - 0.4 * HH
    ];
    let near, far;
    if (mode === "swing") {
        near = [
            S,
            [
                S[0] + 12 * u,
                S[1] - 0.16 * HH
            ],
            [
                300 + 6 * u,
                chin - 0.3 * HH
            ]
        ];
        far = [
            S,
            [
                S[0] + 8 * u,
                S[1] - 0.18 * HH
            ],
            [
                300 + 2 * u,
                chin - 0.36 * HH
            ]
        ];
    } else if (mode === "push") {
        const reach = 0.55 * HH + 0.45 * HH * pose;
        let hN = [
            S[0] + reach,
            S[1] + 0.06 * HH
        ];
        if (opts.hand) {
            const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
            const tg = [
                300 + dx * Math.cos(th) - dy * Math.sin(th),
                hipY + dx * Math.sin(th) + dy * Math.cos(th)
            ];
            hN = [
                hN[0] + (tg[0] - hN[0]) * pose,
                hN[1] + (tg[1] - hN[1]) * pose
            ];
        }
        near = [
            S,
            [
                (S[0] + hN[0]) / 2,
                (S[1] + hN[1]) / 2 + 0.06 * HH
            ],
            hN
        ];
        far = [
            S,
            [
                (S[0] + hN[0]) / 2 - 4 * u,
                (S[1] + hN[1]) / 2 - 0.02 * HH
            ],
            [
                hN[0] - 6 * u,
                hN[1] - 0.08 * HH
            ]
        ];
    } else if (rifle) {
        near = [
            S,
            [
                S[0] - 4 * u,
                S[1] + 0.42 * HH
            ],
            B0
        ];
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0);
    } else {
        near = swingArm(rad(-30) * nearFwd);
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : null;
    }
    if (far) {
        p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
        p.dot(far[2][0], far[2][1], 5.5 * u);
    }
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, ()=>{
        if (o.belt) p.band([
            [
                tcx - 0.65 * T.a,
                chin - 0.05 * HH
            ],
            [
                tcx + 0.75 * T.a,
                torsoBot - 0.1 * HH
            ]
        ], o.belt, 5.5 * u, 1.8 * u);
        if (o.sash) p.band([
            [
                tcx - 1.3 * T.a,
                torsoBot - 0.32 * HH
            ],
            [
                tcx + 1.3 * T.a,
                torsoBot - 0.32 * HH
            ]
        ], o.sash, 0.13 * HH, 1.8 * u);
        if (!o.dress) for(let i = 0; i < 3; i++){
            const y = chin + 0.16 * HH + i * 0.24 * HH;
            p.dot(tcx + 0.8 * T.a, y, 3 * u, INK);
            p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
    });
    p.inkRing(tp, ow, thick);
    if (rifle) {
        p.band([
            B0,
            B1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(B0, B1, 0.6),
            B1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
    p.dot(near[2][0], near[2][1], 5.5 * u);
    const hx = 300 + 4 * u;
    hatBehind(p, o, H, hx, hc, light, thick, ow, true);
    const hp = blobPts(hx, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
export const swingKid = (p, o, kick, expr, light = DEF_LIGHT, blink = 0)=>{
    const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
    const seat = rope + 18, x0 = 150, x1 = 550;
    p.line([
        [
            350,
            20
        ],
        [
            x0 + 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
    p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
    const g = p.g;
    g.save();
    g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
    g.scale(k, k);
    bodySide(new Pen(g), o, {
        expr,
        mode: "swing",
        pose: kick,
        light,
        seed: 5,
        blink
    });
    g.restore();
    p.line([
        [
            350,
            20
        ],
        [
            x1 - 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
};
export const fxNote = (p, kind, col = "#1f2a44")=>{
    p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
    p.stroke([
        [
            110,
            190
        ],
        [
            110,
            40
        ]
    ], 14);
    if (kind === 0) p.poly([
        [
            110,
            40
        ],
        [
            170,
            70
        ],
        [
            170,
            110
        ],
        [
            110,
            82
        ]
    ], col, 8);
    else {
        p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
        p.stroke([
            [
                186,
                160
            ],
            [
                186,
                20
            ]
        ], 14);
        p.poly([
            [
                110,
                40
            ],
            [
                186,
                20
            ],
            [
                186,
                50
            ],
            [
                110,
                70
            ]
        ], col, 8);
    }
};
export const fxBurst = (p, t, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230)=>{
    const c = 250, e = 1 - (1 - t) ** 3;
    for(let i = 0; i < rays; i++){
        const a = rad(i * 360 / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
        p.poly([
            [
                c + r0 * 0.5 * Math.cos(a + 0.18),
                c + r0 * 0.5 * Math.sin(a + 0.18)
            ],
            [
                c + ra * Math.cos(a),
                c + ra * Math.sin(a)
            ],
            [
                c + r0 * 0.5 * Math.cos(a - 0.18),
                c + r0 * 0.5 * Math.sin(a - 0.18)
            ]
        ], col, Math.max(3, 8 * (1 - t)));
    }
    if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};
export const fxSplash = (p, t)=>{
    const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
    const blue = "#bfe8ff", deep = "#6cc0f0";
    if (rise > 0.02) {
        const pts = [];
        for(let i = 0; i < 19; i++){
            const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
            pts.push([
                c - 330 + 660 * i / 18,
                size - 120 - h
            ]);
        }
        p.poly([
            ...pts,
            [
                c + 330,
                size - 90
            ],
            [
                c - 330,
                size - 90
            ]
        ], blue, 10);
        p.ell(c, size - 100, 360, 46, deep, 10);
    }
    for(let i = 0; i < 8; i++){
        const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
        if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
    }
};
export const fxPuff = (p, t)=>{
    for(let i = 0; i < 5; i++){
        const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
        p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
    }
};
export const fxStars = (p, t)=>{
    for(let i = 0; i < 4; i++){
        const a = t * Math.PI * 2 + i * Math.PI / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts = [];
        for(let k = 0; k < 10; k++){
            const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90);
            pts.push([
                x + r * Math.cos(b),
                y + r * Math.sin(b)
            ]);
        }
        p.poly(pts, "#ffd84a", 6);
    }
};
export const fxCreak = (p, t)=>{
    const j = 6 * Math.sin(t * 40);
    for (const a of [
        -30,
        0,
        30
    ]){
        const b = rad(a - 90);
        p.stroke([
            [
                150 + 70 * Math.cos(b) + j,
                230 + 70 * Math.sin(b)
            ],
            [
                150 + 100 * Math.cos(b) + 10 + j,
                230 + 100 * Math.sin(b)
            ],
            [
                150 + 130 * Math.cos(b) + j,
                230 + 130 * Math.sin(b)
            ]
        ], 10);
    }
};
export const fxRing = (p, t)=>{
    const g = p.g;
    for(let k = 0; k < 3; k++){
        const u = t - k * 0.22;
        if (u <= 0 || u >= 1) continue;
        g.beginPath();
        g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
        g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa";
        g.lineWidth = 9 * (1 - u) + 3;
        g.stroke();
    }
};
export const fxSign = (p)=>{
    const g = p.g, RED = "#d42f2f";
    p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
    p.poly(rrect(14, 14, 686, 506, 40), null, 14);
    p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
    g.beginPath();
    g.moveTo(112, 470);
    g.quadraticCurveTo(350, 300, 588, 470);
    g.strokeStyle = INK;
    g.lineWidth = 16;
    g.lineCap = "round";
    g.stroke();
    for (const x of [
        88,
        612
    ])p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
    for (const x of [
        150,
        278,
        406,
        534
    ]){
        p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);
        p.stroke([
            [
                x - 8,
                210
            ],
            [
                x + 34,
                262
            ],
            [
                x + 46,
                338
            ]
        ], 15, INK);
        p.stroke([
            [
                x + 6,
                210
            ],
            [
                x - 12,
                274
            ],
            [
                x - 36,
                336
            ]
        ], 15, INK);
        p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);
        p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
    }
    for (const [a, b] of [
        [
            [
                96,
                70
            ],
            [
                604,
                452
            ]
        ],
        [
            [
                604,
                70
            ],
            [
                96,
                452
            ]
        ]
    ]){
        p.stroke([
            a,
            b
        ], 58, "#ffffff");
        p.stroke([
            a,
            b
        ], 42, RED);
    }
};
export const fxCloud = (p, seed)=>{
    const blobs = [
        [
            150,
            190,
            80
        ],
        [
            250,
            150,
            105
        ],
        [
            360,
            160,
            95
        ],
        [
            450,
            195,
            70
        ],
        [
            300,
            210,
            90
        ]
    ];
    for (const [x, y, r] of blobs)p.ell(x + seed * 37 % 20 - 10, y, r, r * 0.8, "#ffffff", 0);
    p.ell(300, 235, 230, 40, "#ffffff", 0);
};
export const fxShadow = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 256);
    g.save();
    g.filter = "blur(9px)";
    const lg = g.createLinearGradient(0, 205, 0, 22);
    lg.addColorStop(0, mix(col, WHITE, 0.08));
    lg.addColorStop(0.55, mix(col, WHITE, 0.3));
    lg.addColorStop(1, mix(col, WHITE, 0.85));
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(40, 205);
    g.bezierCurveTo(36, 120, 46, 50, 64, 30);
    g.bezierCurveTo(82, 50, 92, 120, 88, 205);
    g.closePath();
    g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
};
export const fxContact = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.32,
            0.02
        ],
        [
            0.5,
            0.22
        ],
        [
            0.66,
            0.58
        ],
        [
            0.82,
            0.88
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
export const fxPlank = (p)=>{
    p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
    p.line([
        [
            40,
            46
        ],
        [
            150,
            44
        ],
        [
            270,
            50
        ]
    ], "#7d5234", 4);
    p.line([
        [
            60,
            62
        ],
        [
            200,
            64
        ],
        [
            284,
            60
        ]
    ], "#7d5234", 4);
    p.dot(36, 54, 5, INK);
    p.dot(284, 54, 5, INK);
};
export const fxDrum = (p)=>{
    p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
    p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
    p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
    p.line([
        [
            52,
            88
        ],
        [
            82,
            172
        ],
        [
            112,
            88
        ],
        [
            142,
            172
        ],
        [
            172,
            88
        ],
        [
            202,
            172
        ]
    ], INK, 6);
    p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};
export const fxBlob = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.5,
            0.04
        ],
        [
            0.64,
            0.18
        ],
        [
            0.76,
            0.42
        ],
        [
            0.87,
            0.72
        ],
        [
            0.95,
            0.92
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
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

// ================= giant ant drawings (design units: wide card 1300 x 1000, ground y = 975, centre x = 650) =================
// o: { view: 'side'|'front'|'back'|'top', ph (gait 0..1), sp (stride 0..1.4), mand (0..1), ant (antenna wiggle phase), look (-1..1 head pitch),
//      sag (0..1 struggling body), trem (tremble phase), stress (0..1), cut (0..1 cutaway), shell (shell px), thick (leg thickness), carry, tint }
const A_INK = '#0e090b';
const antFill = (g, x0, y0, x1, y1, o) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, o.light || '#4a3934'); gr.addColorStop(0.55, o.mid || '#241a19'); gr.addColorStop(1, o.dark || '#0f0a0a'); return gr; };
const aEll = (g, x, y, rx, ry, rot, fill, lw = 9) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = A_INK; g.stroke(); } };
const gloss = (g, x, y, rx, ry, rot, a = 0.5) => { g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = `rgba(255,244,236,${a})`; g.lineCap = 'round'; g.lineWidth = Math.max(4, ry * 0.12);
  g.beginPath(); g.ellipse(0, 0, rx * 0.72, ry * 0.62, 0, Math.PI * 1.12, Math.PI * 1.55); g.stroke(); g.lineWidth = Math.max(3, ry * 0.07); g.beginPath(); g.arc(-rx * 0.08, -ry * 0.52, Math.max(3, ry * 0.06), 0, 7); g.fillStyle = `rgba(255,250,245,${a})`; g.fill(); g.restore(); };
const seg = (g, a, b, w, col) => { g.lineCap = 'round'; g.strokeStyle = A_INK; g.lineWidth = w + 9; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
const legPath = (g, pts, ws, col) => { for (let i = 0; i < pts.length - 1; i++) seg(g, pts[i], pts[i + 1], ws[i], col); for (let i = 1; i < pts.length - 1; i++) { g.beginPath(); g.arc(pts[i][0], pts[i][1], ws[i] * 0.62, 0, 7); g.fillStyle = col; g.fill(); } };
const aik = (h, f, l1, l2, up = 1) => { const dx = f[0] - h[0], dy = f[1] - h[1]; let d = Math.hypot(dx, dy); const dm = Math.min(d, l1 + l2 - 1); const a = (l1 * l1 - l2 * l2 + dm * dm) / (2 * dm), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d, uy = dy / d; let nx = -uy, ny = ux; if (ny * up > 0) { nx = -nx; ny = -ny; } return [h[0] + ux * a + nx * hh, h[1] + uy * a + ny * hh]; };
const glow = (g, x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,60,40,${0.9 * a})`); gr.addColorStop(0.45, `rgba(255,90,40,${0.45 * a})`); gr.addColorStop(1, 'rgba(255,90,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const gaitFoot = (ph, sp) => { const u = ((ph % 1) + 1) % 1; if (u < 0.62) return [sp * (0.5 - u / 0.62), 0]; const v = (u - 0.62) / 0.38; return [sp * (-0.5 + v), Math.sin(v * Math.PI)]; };

const carryDraw = (g, kind, x, y, o) => { // anchor = mandible tip
  g.save(); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = A_INK;
  if (kind === 'container') { const x0 = x - 40, y0 = y - 220, w = 560, h = 250; g.fillStyle = '#c8402e'; g.fillRect(x0, y0, w, h); g.strokeRect(x0, y0, w, h); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; for (let k = 1; k < 16; k++) { g.beginPath(); g.moveTo(x0 + k * w / 16, y0 + 10); g.lineTo(x0 + k * w / 16, y0 + h - 10); g.stroke(); }
    g.fillStyle = '#f4f1ea'; g.font = '900 64px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('CARGO', x0 + w / 2, y0 + h / 2 + 22); }
  else if (kind === 'beam') { const x0 = x - 520, y0 = y - 70; g.fillStyle = '#8e96a2'; g.fillRect(x0, y0, 720, 70); g.strokeRect(x0, y0, 720, 70); g.fillStyle = '#6e7682'; g.fillRect(x0, y0 + 26, 720, 18); g.fillStyle = '#b8c0ca'; g.fillRect(x0 + 8, y0 + 6, 704, 8); }
  else if (kind === 'crate') { const x0 = x - 10, y0 = 975 - 260; g.fillStyle = '#b88848'; g.fillRect(x0, y0, 280, 260); g.strokeRect(x0, y0, 280, 260); g.strokeStyle = '#7a5428'; g.lineWidth = 12; for (const k of [0.33, 0.66]) { g.beginPath(); g.moveTo(x0 + 8, y0 + k * 260); g.lineTo(x0 + 272, y0 + k * 260); g.stroke(); } g.beginPath(); g.moveTo(x0 + 10, y0 + 10); g.lineTo(x0 + 270, y0 + 250); g.stroke(); }
  else if (kind === 'door') { const x0 = x - 20, y0 = y - 200; g.fillStyle = '#2e5ea8'; g.beginPath(); g.moveTo(x0, y0 + 60); g.lineTo(x0 + 60, y0); g.lineTo(x0 + 250, y0); g.lineTo(x0 + 250, y0 + 300); g.lineTo(x0, y0 + 300); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#bcd8ee'; g.beginPath(); g.moveTo(x0 + 30, y0 + 70); g.lineTo(x0 + 72, y0 + 22); g.lineTo(x0 + 228, y0 + 22); g.lineTo(x0 + 228, y0 + 120); g.lineTo(x0 + 30, y0 + 120); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c8ccd6'; g.fillRect(x0 + 190, y0 + 160, 40, 14); }
  else if (kind === 'leaf') { g.save(); g.translate(x - 60, y - 40); g.rotate(-0.9); g.fillStyle = '#5aa83a'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(120, -190, 420, -170, 520, 0); g.bezierCurveTo(420, 170, 120, 190, 0, 0); g.fill(); g.stroke();
    g.strokeStyle = '#3c7a26'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(500, 0); g.stroke(); for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(k * 80, 0); g.lineTo(k * 80 + 50, -60 + (k % 2) * 0); g.moveTo(k * 80, 0); g.lineTo(k * 80 + 50, 60); g.stroke(); } g.restore(); }
  else if (kind === 'bug') { g.fillStyle = '#7a4a22'; g.beginPath(); g.ellipse(x + 90, y - 10, 120, 70, 0.3, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#3a2210'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 10, y - 20); g.lineTo(x + 200, y + 40); g.stroke(); g.fillStyle = 'rgba(255,230,200,.4)'; g.beginPath(); g.ellipse(x + 60, y - 40, 50, 16, 0.3, 0, 7); g.fill(); }
  else if (kind === 'branch') { g.strokeStyle = A_INK; g.lineWidth = 34; g.beginPath(); g.moveTo(x - 300, y - 60); g.lineTo(x + 240, y + 40); g.stroke(); g.strokeStyle = '#7a5434'; g.lineWidth = 22; g.stroke();
    for (const [a, b] of [[-180, -1], [-40, 1], [100, -1]]) { g.fillStyle = '#4f8a3a'; g.beginPath(); g.ellipse(x + a, y - 60 + b * 50, 70, 34, b * 0.6, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = A_INK; g.stroke(); } }
  else if (kind === 'scrap') { g.fillStyle = '#f2c84a'; g.beginPath(); g.moveTo(x - 10, y - 40); g.lineTo(x + 230, y - 90); g.lineTo(x + 120, y + 90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8402a'; for (const [a, b] of [[60, -30], [130, -50], [110, 20]]) { g.beginPath(); g.arc(x + a, y + b, 20, 0, 7); g.fill(); } g.strokeStyle = '#c89a4a'; g.lineWidth = 24; g.beginPath(); g.moveTo(x + 232, y - 88); g.lineTo(x + 124, y + 88); g.stroke(); }
  else if (kind === 'dirt') { g.fillStyle = '#6a4a30'; g.beginPath(); g.ellipse(x + 60, y - 30, 110, 80, 0.2, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#8a6440'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + 20 + (k * 37) % 90, y - 60 + (k * 23) % 60, 12, 0, 7); g.fill(); } }
  else if (kind === 'lid') { g.fillStyle = '#5a6068'; g.beginPath(); g.ellipse(x + 80, y - 40, 150, 50, -0.4, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#7a828c'; g.beginPath(); g.ellipse(x + 80, y - 50, 100, 30, -0.4, 0, 7); g.fill(); }
  g.restore(); };

export const drawAnt = (p, o = {}) => { const g = p.g || p; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const view = o.view || 'side', ph = o.ph || 0, sp = o.sp ?? 0.8, mand = o.mand || 0, wig = o.ant || 0, sag = o.sag || 0, th = o.thick || 1, tr = o.trem || 0, st = o.stress || 0;
  const L1 = '#3a2c28', LD = '#140e0e';
  if (o.flipX) { g.translate(1300, 0); g.scale(-1, 1); }
  if (view === 'side') {
    const yb = 700 + sag * 150, jit = (k) => sag > 0 ? Math.sin(tr * 9 + k * 2.3) * 6 * sag : 0;
    const look = (o.look || 0) * 0.25;
    const hips = [[640, yb + 22], [705, yb + 16], [768, yb + 22]];
    const rest = [[440 - sag * 110, 0], [690, 0], [935 + sag * 90, 0]];
    const legs = (far) => { const col = far ? LD : '#2a1f1d'; for (let i = 0; i < 3; i++) { const setA = (i === 1) === far; const [dx, lift] = gaitFoot(ph + (setA ? 0 : 0.5), 150 * sp);
      const fx = rest[i][0] + dx + (far ? 34 : 0), fy = (far ? 962 : 975) - lift * 46; const h = [hips[i][0] + (far ? 14 : 0), hips[i][1] - (far ? 8 : 0)];
      const fem = (i === 2 ? 230 : 205) * (1 + sag * 0.08), tib = (i === 2 ? 245 : 225); const k = aik(h, [fx - (i === 0 ? 30 : i === 2 ? -24 : 0), fy - 30], fem, tib - 30, 1);
      const kk = [k[0] + jit(i), k[1] + jit(i + 3)]; legPath(g, [h, kk, [fx - (i === 0 ? 30 : i === 2 ? -24 : 0), fy - 30], [fx + (i === 2 ? -18 : 22), fy]], [32 * th, 23 * th, 13 * th], col);
      if (!far && st > 0) { glow(g, kk[0], kk[1], 70 + 30 * st, st); glow(g, h[0], h[1], 55, st * 0.8); } } };
    const antenna = (far) => { const b = [972 + (far ? -8 : 0), yb - 150 + look * 120], a1 = -1.2 + 0.12 * Math.sin(wig + (far ? 1.4 : 0)) - look * 0.4, e = [b[0] + Math.cos(a1) * 175, b[1] + Math.sin(a1) * 175];
      let a2 = 0.32 + 0.22 * Math.sin(wig * 1.3 + (far ? 2.2 : 0.4)) + look * 0.3; const tp_ = o.tap || 0; const a1b = a1 + (-0.15 + 0.08 * Math.sin(wig * 2 + (far ? 1 : 0)) - a1) * tp_; a2 = a2 + (1.25 + 0.12 * Math.sin(wig * 2.6 + (far ? 2 : 0)) - a2) * tp_;
      const e2 = [b[0] + Math.cos(a1b) * 175, b[1] + Math.sin(a1b) * 175], t = [e2[0] + Math.cos(a2) * 200, e2[1] + Math.sin(a2) * 200]; e[0] = e2[0]; e[1] = e2[1];
      legPath(g, [b, e, t], [13, 10], far ? LD : '#2a1f1d'); aEll(g, t[0] - Math.cos(a2) * 14, t[1] - Math.sin(a2) * 14, 24, 14, a2, far ? LD : '#2a1f1d', 7); };
    if (o.carry === 'container' || o.carry === 'beam') g.translate(-300, 0); if (o.carry === 'leaf') carryDraw(g, o.carry, 1060, yb - 60 + look * 80, o);
    legs(true); antenna(true);
    // body
    const cut = o.cut || 0, shell = o.shell || 10;
    const part = (x, y, rx, ry, rot, k) => { aEll(g, x, y, rx, ry, rot, antFill(g, x - rx * 0.4, y - ry, x + rx * 0.3, y + ry, o)); if (cut > 0 && k) { g.save(); g.globalAlpha = cut; g.beginPath(); g.ellipse(x, y, rx - shell, ry - shell, rot, 0, 7); g.fillStyle = '#e6a878'; g.fill(); g.strokeStyle = '#b8704a'; g.lineWidth = 4; for (let q = -3; q <= 3; q++) { g.beginPath(); g.moveTo(x + q * rx * 0.22 - 30, y - ry * 0.6); g.quadraticCurveTo(x + q * rx * 0.22, y, x + q * rx * 0.22 - 30, y + ry * 0.6); g.stroke(); } g.restore(); }
      if (!(cut > 0.5 && k)) gloss(g, x, y, rx, ry, rot); };
    part(400, yb + 10 - sag * 20, 182, 136, -0.12 + sag * 0.08, 1);
    if (!(cut > 0.5)) for (const kx of [0.35, 0.62]) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 6; g.beginPath(); g.ellipse(400, yb + 10 - sag * 20, 182 * kx * 1.6, 136, -0.12, -0.55, 0.55); g.stroke(); }
    part(578, yb - 4, 36, 44, 0, 0); part(708, yb - 26, 134, 70, -0.18, 1);
    const hx = 905, hy = yb - 78 + look * 60; part(hx, hy, 110, 94, 0.22 + look * 0.4, 1);
    aEll(g, hx + 30, hy - 22, 31, 25, 0.2, '#0a0708', 6); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(hx + 20, hy - 32, 8, 0, 7); g.fill(); g.beginPath(); g.arc(hx + 40, hy - 18, 4, 0, 7); g.fill();
    // mandibles
    const mx = hx + 92, my = hy + 34; for (const far of [true, false]) { g.save(); g.translate(mx - (far ? 10 : 0), my - (far ? 6 : 0)); g.rotate((far ? -0.15 : 0.25) * (0.3 + mand) - 0.1); g.fillStyle = far ? LD : '#3a2a22';
      g.beginPath(); g.moveTo(-14, -16); g.quadraticCurveTo(70, -26, 104, 24); g.quadraticCurveTo(64, 6, 40, 22); g.lineTo(28, 12); g.lineTo(14, 24); g.quadraticCurveTo(-6, 18, -14, -16); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = A_INK; g.stroke(); g.restore(); }
    if (o.carry && o.carry !== 'leaf' && o.carry !== 'container') carryDraw(g, o.carry, mx + 70, my + 20, o);
    legs(false); antenna(false); if (o.carry === 'container') carryDraw(g, o.carry, mx + 70, my + 20, o);
    if (o.sweat) { g.fillStyle = '#9fd4ff'; g.strokeStyle = A_INK; g.lineWidth = 6; for (const [x, y] of [[860, yb - 210], [990, yb - 230]]) { g.beginPath(); g.moveTo(x, y - 40); g.quadraticCurveTo(x + 26, y, x, y + 14); g.quadraticCurveTo(x - 26, y, x, y - 40); g.fill(); g.stroke(); } }
  } else if (view === 'front' || view === 'back') {
    const back = view === 'back', cx = 650, yb = 690 + sag * 120;
    const legs = (far) => { for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const setA = ((i % 2) === 0) === (sd > 0); const [, lift] = gaitFoot(ph + (setA ? 0 : 0.5), 1);
      if (far !== (i === 2)) continue; const h = [cx + sd * [70, 95, 80][i], yb + [10, 0, -10][i]], fx = cx + sd * ([250, 420, 540][i] + sag * 60), fy = 975 - lift * 40 * sp;
      const kn = [cx + sd * ([200, 330, 450][i] + sag * 40), yb - [60, 130, 90][i] + sag * 60]; legPath(g, [h, kn, [fx, fy - 26], [fx + sd * 10, fy]], [26 * th, 18 * th, 10 * th], i === 2 ? LD : '#2a1f1d'); if (st > 0 && !far) glow(g, kn[0], kn[1], 70, st); } };
    legs(true);
    const ant = (sd) => { const b = [cx + sd * 60, yb - 230], a = -Math.PI / 2 + sd * (0.55 + 0.1 * Math.sin(wig + sd)), e = [b[0] + Math.cos(a) * 190, b[1] + Math.sin(a) * 190], a2 = a + sd * (0.9 + 0.25 * Math.sin(wig * 1.3 + sd)), t = [e[0] + Math.cos(a2) * (back ? 210 : 150), e[1] + Math.sin(a2) * (back ? 210 : 150)];
      legPath(g, [b, e, t], [14, 11], '#2a1f1d'); aEll(g, t[0], t[1], 24, 16, a2, '#2a1f1d', 7); };
    if (back) { ant(-1); ant(1); aEll(g, cx, yb - 230, 130, 100, 0, antFill(g, cx - 60, yb - 330, cx + 60, yb - 130, o)); aEll(g, cx, yb - 150, 112, 82, 0, antFill(g, cx - 60, yb - 230, cx + 60, yb - 70, o)); gloss(g, cx, yb - 150, 112, 82, 0);
      aEll(g, cx, yb - 70, 50, 46, 0, antFill(g, cx - 30, yb - 110, cx + 30, yb - 30, o)); legs(false);
      aEll(g, cx, yb + 80, 240, 205, 0, antFill(g, cx - 120, yb - 120, cx + 120, yb + 280, o)); for (const k of [0.45, 0.72]) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, yb + 80 - 205 * (1 - k) * 0.4, 240 * k * 1.25, 205 * k, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } gloss(g, cx, yb + 80, 240, 205, 0); }
    else { aEll(g, cx, yb - 20, 120, 90, 0, antFill(g, cx - 60, yb - 110, cx + 60, yb + 70, o)); legs(false);
      const hy = yb - 160 + (o.look || 0) * 40; g.beginPath(); g.moveTo(cx, hy + 190); g.bezierCurveTo(cx - 170, hy + 170, cx - 250, hy + 30, cx - 220, hy - 110); g.bezierCurveTo(cx - 190, hy - 210, cx - 60, hy - 200, cx, hy - 160); g.bezierCurveTo(cx + 60, hy - 200, cx + 190, hy - 210, cx + 220, hy - 110); g.bezierCurveTo(cx + 250, hy + 30, cx + 170, hy + 170, cx, hy + 190); g.closePath();
      g.fillStyle = antFill(g, cx - 120, hy - 200, cx + 120, hy + 190, o); g.fill(); g.lineWidth = 9; g.strokeStyle = A_INK; g.stroke(); gloss(g, cx - 40, hy - 30, 150, 150, 0, 0.35);
      for (const sd of [-1, 1]) { aEll(g, cx + sd * 175, hy - 40, 50, 70, sd * 0.25, '#0a0708', 7); g.fillStyle = 'rgba(160,170,190,.25)'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(cx + sd * 175 + ((k * 37) % 60) - 30, hy - 40 + ((k * 53) % 100) - 50, 5, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(cx + sd * 165, hy - 75, 11, 0, 7); g.fill(); }
      aEll(g, cx, hy + 80, 80, 46, 0, '#3a2c28', 7); ant(-1); ant(1);
      for (const sd of [-1, 1]) { g.save(); g.translate(cx + sd * 70, hy + 150); g.rotate(sd * (0.15 + 0.45 * mand)); g.fillStyle = '#3a2a22'; g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(sd * 30, 70, -sd * 60, 130); g.quadraticCurveTo(-sd * 30, 70, -sd * 34, 40); g.lineTo(-sd * 22, 30); g.lineTo(-sd * 30, 10); g.quadraticCurveTo(-sd * 20, -10, 0, -20); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = A_INK; g.stroke(); g.restore(); } }
  } else if (view === 'top') {
    const cy = 500, legs = () => { const H_ = [[650, 1], [705, 0], [760, -1]]; for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const setA = ((i % 2) === 0) === (sd > 0); const [dx] = gaitFoot(ph + (setA ? 0 : 0.5), 140 * sp);
      const h = [H_[i][0], cy + sd * 40], f = [[450, 720, 940][i] + dx, cy + sd * [290, 320, 270][i]], k = [[560, 712, 860][i] + dx * 0.4, cy + sd * [210, 240, 190][i]]; legPath(g, [h, k, f], [28 * th, 19 * th], '#2a1f1d'); } };
    legs();
    for (const sd of [-1, 1]) { const b = [975, cy + sd * 38], e = [1070, cy + sd * (130 + 20 * Math.sin(wig + sd))], t = [1190, cy + sd * (90 + 30 * Math.sin(wig * 1.3 + sd))]; legPath(g, [b, e, t], [13, 10], '#2a1f1d'); aEll(g, t[0], t[1], 22, 14, 0, '#2a1f1d', 7); }
    if (o.carry) carryDraw(g, o.carry === 'leaf' ? 'leaf' : o.carry, 1060, cy + 10, o);
    aEll(g, 400, cy, 175, 128, 0, antFill(g, 300, cy - 128, 500, cy + 128, o)); for (const kx of [0.4, 0.68]) { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 6; g.beginPath(); g.ellipse(400 + 175 * (1 - kx) * 0.9, cy, 175 * kx * 0.35, 128 * kx * 1.1, 0, -1.3, 1.3); g.stroke(); } gloss(g, 400, cy, 175, 128, 0);
    aEll(g, 578, cy, 32, 28, 0, '#2a1f1d'); aEll(g, 705, cy, 122, 58, 0, antFill(g, 600, cy - 58, 800, cy + 58, o)); gloss(g, 705, cy, 122, 58, 0);
    aEll(g, 905, cy, 98, 88, 0, antFill(g, 820, cy - 88, 990, cy + 88, o)); for (const sd of [-1, 1]) aEll(g, 930, cy + sd * 72, 30, 20, 0, '#0a0708', 5); gloss(g, 905, cy, 98, 88, 0);
    for (const sd of [-1, 1]) { g.save(); g.translate(990, cy + sd * 34); g.rotate(sd * (0.1 + 0.5 * mand)); g.fillStyle = '#3a2a22'; g.beginPath(); g.moveTo(0, -sd * 14); g.quadraticCurveTo(80, -sd * 10, 104, sd * 30); g.quadraticCurveTo(60, sd * 10, 0, sd * 16); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = A_INK; g.stroke(); g.restore(); }
  }
  g.restore(); };

// back view of a modern character: draw the front figure with neutral arms, then cover the face with the back of the head (hair) + hood
export const romanBack = (p, key, opts = {}) => { const O = typeof key === 'string' ? OUTFITS[key] : key; const seed = opts.seed ?? 3;
  romanFront(p, O, { ...opts, expr: 'neutral', blink: 1, tilt: 0, headTilt: 0, look: 0, facing: 0, sweat: false, lines: 0, blush: false, steam: 0 });
  const H = headBlob(seed, 118, 0), HH = 2 * H.b, torsoL = O.stout ? 1.12 : 1.08, crouch = opts.crouch || 0, bob = opts.bob || 0;
  const torsoBot = 975 - 1.38 * HH - bob * HH + crouch * 0.55 * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b;
  const pts = blobPts(300, hc, H); const hair = O.hair || '#3a2418';
  if (O.cap && !O.hair) { p.poly(pts, opts.skin ?? O.skin ?? '#fbf7f2', 5.5 * (2 * H.a / 100)); if (!opts.nocap) { const top = pts.filter(([x, y]) => y < hc + 0.05 * H.b); p.poly(top, O.cap, 5.5 * (2 * H.a / 100)); p.stroke([[300 - H.a * 0.25, hc + 0.02 * H.b], [300 + H.a * 0.25, hc + 0.02 * H.b]], 6, '#f4f1ea'); }
    for (const s of [-1, 1]) p.ell(300 + s * H.a * 0.98, hc + H.b * 0.1, H.a * 0.12, H.b * 0.2, opts.skin ?? O.skin ?? '#fbf7f2', 4); return; }
  p.poly(pts, hair, 5.5 * (2 * H.a / 100));
  const g = p.g; g.save(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 5; g.lineCap = 'round'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(300 + k * 30, hc - H.b * 0.8); g.quadraticCurveTo(300 + k * 36, hc, 300 + k * 26, hc + H.b * 0.7); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(300 - H.a * 0.35, hc - H.b * 0.5, H.a * 0.3, H.b * 0.16, -0.5, 0, 7); g.fill(); g.restore();
  for (const s of [-1, 1]) p.ell(300 + s * H.a * 0.98, hc + H.b * 0.1, H.a * 0.12, H.b * 0.2, opts.skin ?? O.skin ?? '#fbf7f2', 4);
};
