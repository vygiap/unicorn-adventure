// The 3D world for "Unicorn Scouts". It only draws and moves things; the reading, voice and
// buttons live in index.html. The unicorn, trees, grass, sky and materials come from kit3d.js, like in the story. Needs three-2.min.js.
//
// createScoutWorld(holder, opts) -> world
//   opts.mane, opts.horn  lists of colours; opts.acc ['crown','saddle','wings']
//   opts.course           'camp' (day, ends at dusk), 'night', 'creek' (wetland), 'rocky' (red cliffs), 'reef' or 'deep' (under the sea, need sea3d.js)
//   opts.run              how fast, 1 to 4; the game offers 1 (Joeys), 2 (Explorer) and 4 (Star Ranger)
//   opts.seen             kinds of obstacle already explained ('steer','jump','duck','beam')
//   opts.on               {gem(n,total), bump(kind, hearts), hop(), hint(kind), hintDone(kind), tip(kind), faint(), back(), station(i)}
//   world.go()            run on to the next stop
//   on.fork(i, {left, right})  the unicorn waits where the trail splits; left and right name the routes
//   world.choose('left'|'right')  take that turn and run on
//   world.input('left'|'right'|'jump'|'duck')
// Distances: d is metres along the trail, lat is metres to the right of its middle.
function createScoutWorld(holder, opts) {
const T = THREE, on = opts.on || {}, run = Math.min(4, Math.max(1, opts.run || 1));
const NIGHT = opts.course === 'night', WET = opts.course === 'creek', DRY = opts.course === 'rocky', DEEP = opts.course === 'deep', SEA = DEEP || opts.course === 'reef', CAMP = !NIGHT && !WET && !DRY && !SEA, LANE = 2.3, STOPS = NIGHT ? [150, 310, 470, 630] : [130, 380, 510, SEA ? 790 : 752], CREEK = STOPS[1] + 5, END = STOPS[3] + 18;
const SPEED = [0, 8.2, 9.8, 11.4, 12.8][run], VJ = [0, 9, 10.5, 10.5, 10.8][run], GRAV = [0, 21, 28, 28, 31][run];
let seed = opts.seed || Math.floor(Math.random() * 1e6);
const rnd = () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- the trail ----------
const cx = d => 5 * Math.sin(d / 44) + 2.2 * Math.sin(d / 19), bend = d => Math.atan(cx(d + .5) - cx(d - .5));
// Forks (not on the Night Hike): the trail splits at d and joins again at end. way[-1] is the left route and way[1] the right one,
// shuffled every run so the signs have to be read. from and to mark the special part of the route.
const TURN = 50, WIDE = 26;
const FORKS = (NIGHT ? [] : DEEP ? [[196, 366, 'ship', 'jelly'], [566, 736, 'whale', 'race']] : SEA ? [[196, 366, 'coral', 'current'], [566, 736, 'sands', 'kelp']] : [[196, 366, ...(WET ? ['lily', 'falls'] : DRY ? ['canyon', 'tunnel'] : ['tunnel', 'falls'])], [566, 736, ...(WET ? ['swamp', 'ferns'] : DRY ? ['steam', 'bridge'] : ['bridge', 'ferns'])]]).map((f, i) => { const flip = rnd() < .5; return { i, d: f[0], end: f[1], from: f[0] + TURN + 2, to: f[1] - TURN - 2, way: { '-1': f[flip ? 3 : 2], 1: f[flip ? 2 : 3] }, took: 0 }; });
const bulge = d => { for (const f of FORKS) if (d > f.d && d < f.end) return WIDE * (smooth(f.d, f.d + TURN, d) - smooth(f.end - TURN, f.end, d)); return 0; };
// side says which route place() follows: -1 left, 1 right, 0 straight up the middle (used for the land around both)
let side = 0;
const wayAt = d => { const f = side && FORKS.find(q => d > q.d && d < q.end); return f ? f.way[side] : ''; };
// Reef Trail starts on a beach and ends on another one: the sand comes up out of the water, SURF is how high the water is
const SURF = 7.6, shore = d => 8.8 * (1 - smooth(11, 44, d) + (DEEP ? 0 : smooth(738, 776, d) - smooth(832, 868, d)));
// Deep Sea Trail goes down into the dark (gloom, 0 to 1) and ends in a camp inside a big bubble on the sea floor (inBubble, 0 to 1)
const gloom = d => DEEP ? smooth(40, 330, d) : 0, inBubble = d => DEEP ? smooth(STOPS[3] - 16, STOPS[3] - 9, d) : 0, sunny = () => !DEEP && S.d < 400;
const lift = d => { if (SEA) return shore(d); if (wayAt(d) !== 'bridge') return 0; const f = FORKS[1], u = (d - f.from + 2) / (f.to - f.from + 4); return u > 0 && u < 1 ? .12 - 1.5 * Math.sin(Math.PI * u) : 0; };
const middle = (d, k) => { const h = bend(d), l = k * bulge(d); return [cx(d) + l * Math.cos(h), -d + l * Math.sin(h)]; };
const heading = d => { if (!side || !bulge(d)) return bend(d); const a = middle(d - .5, side), b = middle(d + .5, side); return Math.atan2(b[0] - a[0], a[1] - b[1]); };
const place = (d, lat, y, out) => { const h = heading(d), m = middle(d, side); return (out || new T.Vector3()).set(m[0] + lat * Math.cos(h), (y || 0) + lift(d), m[1] + lat * Math.sin(h)); };
const onSide = (k, fn) => { const was = side; side = k; fn(); side = was; };
// how deep the gully under the swinging bridge is, 0 to 1; l is metres from the middle of the land
const gully = (d, l) => { const f = FORKS[1]; if (!f || d < f.from || d > f.to) return 0; const k = f.way[1] === 'bridge' ? 1 : f.way[-1] === 'bridge' ? -1 : 0; if (!k) return 0; return smooth(f.from, f.from + 6, d) * (1 - smooth(f.to - 6, f.to, d)) * smooth(2, 11, k * l); };
const WATERY = ['lily', 'swamp']; // routes over water, with no dirt trail
const creek = d => SEA ? 0 : 1 - smooth(3.2, 6.2, Math.abs(d - CREEK));
const camp = d => STOPS.some(s => Math.abs(d - s) < 13) || d < 14;
const land = (d, l) => { const a = Math.max(0, Math.abs(Math.abs(l) - bulge(d)) - 9), g = gully(d, l); return Math.min(DRY ? 17 : SEA ? 5.2 : 9, a * a * (DRY ? .013 : .006)) * (0.7 + .5 * Math.sin(d / 23 + l / 9)) * (1 - creek(d)) * (1 - g) - 1.9 * creek(d) - 8 * g; };
const groundY = (d, lat) => land(d, lat + side * bulge(d));
// true where rocks, water or the gully of a route leave no room for trees and flowers
const taken = (d, l) => { if (DEEP && Math.hypot(d - STOPS[3] - 7.5, l) < 25) return true; if (SEA && shore(d) + land(d, l) > SURF - 3.2) return true; if (FORKS.some(q => d > q.d - 6 && d < q.from) && Math.abs(l) - bulge(d) < 17) return true; const f = FORKS.find(q => d > q.from - 7 && d < q.to + 7); if (!f || !l) return false; const w = f.way[Math.sign(l)], off = Math.abs(Math.abs(l) - bulge(d)); return w === 'tunnel' || w === 'jelly' || w === 'current' || w === 'sands' ? off < 15 : w === 'coral' || w === 'kelp' || w === 'race' ? off < 12 : w === 'ship' || w === 'whale' ? off < 14 : w === 'falls' || w === 'canyon' ? off < 20 : WATERY.includes(w) || w === 'steam' ? off < 15 : gully(d, l) > .03; };

// ---------- setting up ----------
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let ratio = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NeutralToneMapping;
let kitSeed = 5; const K = createKit3D({ rnd: () => { kitSeed = (kitSeed * 16807 + 11) % 2147483647; return kitSeed / 2147483647; } }); // its own chance, so the trail stays the same for the same seed
holder.appendChild(renderer.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .1, 260);
const tone = (sky, low, sunGlow, hemi, sun, sunC, air) => ({ sky: new T.Color(sky), low: new T.Color(low), sunGlow: new T.Color(sunGlow), hemi, sun, sunC: new T.Color(sunC), air });
const DAY = SEA ? tone('#8fe9ff', '#2fc0d6', '#e8fff4', .95, 2.2, '#f2fff0', .34) : DRY ? tone('#58b4e8', '#ffe2b8', '#ffd08a', 1.2, 3, '#ffe6bd', .4) : WET ? tone('#35b3dd', '#d3fbe6', '#fff0b0', 1.25, 2.9, '#fff0cc', .4) : tone('#3aa6f2', '#d8f6ff', '#fff0b0', 1.25, 3, '#fff0cc', .4);
// Reef Trail: DUSK is what it looks like above the water, sunny at the start and evening at the camp
const SUNNY = tone('#3aa6f2', '#d8f6ff', '#fff0b0', 1.25, 3, '#fff0cc', .4); let DUSK = SEA ? SUNNY : NIGHT ? tone('#141a52', '#3a3f92', '#8fa4ff', .95, .9, '#a9bcff', .22) : tone('#3b2f86', DRY ? '#ff9a5c' : '#ff9f8a', '#ffb457', 1.15, 1.1, '#ffa070', .32);
const EVENING = SEA ? tone('#4a3a9c', '#ffb27a', '#ffc46a', 1.75, 1.7, '#ffb27a', .34) : null;
// what the water looks like at the top and at the bottom of Deep Sea Trail; DAY is mixed from these two
const TOP = DEEP ? tone('#7f8ff0', '#4a63c8', '#ffd0b0', 1, 1.7, '#ffd9c0', .34) : null, LOW = DEEP ? tone('#1c2a7c', '#2b45a6', '#7fd0ff', .82, .75, '#a9c4ff', .24) : null;
const WARM = new T.Color('#ffb27a');
const mist = new T.Color(); scene.fog = SEA ? new T.Fog('#2fc0d6', 16, 92) : NIGHT ? new T.Fog('#2b3080', 14, 86) : new T.Fog('#d8f6ff', 40, 150);
const dome = K.sky('#ffffff', '#ffffff', '#ffffff', SEA ? [.25, .8, -1] : NIGHT ? [.2, .3, -1] : [.45, .42, -1]); scene.add(dome); scene.environment = NIGHT ? K.surroundings(renderer, '#2b3a9c', '#6a6fd0', '#2f5a52') : DEEP ? K.surroundings(renderer, '#a9c0ff', '#5a70d8', '#3a3f86') : SEA ? K.surroundings(renderer, '#c9fbff', '#4fd0e0', '#e8d49a') : K.surroundings(renderer, '#7fcaff', '#fff6e0', DRY ? '#d98a55' : '#6fbf5a');
const hemi = new T.HemisphereLight('#ffffff', DEEP ? '#7f86d8' : SEA ? '#d9cf9a' : DRY ? '#e0a878' : '#7fc46a', DAY.hemi); scene.add(hemi);
const sun = new T.DirectionalLight('#fff3d6', DAY.sun); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 24, bottom: -14, near: 1, far: 70 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .04; scene.add(sun, sun.target);

const std = o => { return new T.MeshStandardMaterial(Object.assign({ roughness: .7 }, o)); };
// one matt material for each colour, with a light edge
const toon = (c, extra) => K.soft(Object.assign({ color: c, rim: NIGHT ? .15 : .3 }, extra));
const mesh = (g, m, x, y, z, shadow) => { const o = new T.Mesh(g, typeof m === 'string' ? toon(m) : m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = shadow !== false; return o; };
const ball = (rx, ry, rz, n) => { const g = new T.SphereGeometry(1, n || 20, (n || 20) * .7 | 0); g.scale(rx, ry, rz); return g; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const label = (text, bg, ink) => canvasTex(512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 74; do { g.font = `700 ${s}px Andika, sans-serif`; s -= 4; } while (g.measureText(text).width > w - 50 && s > 20); g.fillText(text, w / 2, h / 2 + 4); });
const emoji = e => canvasTex(128, 128, (g, w, h) => { g.font = '96px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, w / 2, h / 2 + 8); });
const sprite = (tex, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, alphaTest: .05 })); s.scale.set(size, size, 1); return s; };
let root = scene; // new things go in here; each route has its own group, so it can be hidden when far away
function at(o, d, lat, y, turn) { place(d, lat, y === undefined ? groundY(d, lat) : y, o.position); o.rotation.y = -heading(d) + (turn || 0); root.add(o); return o; }

// ---------- ground, trail, creek ----------
const MOTTLE = K.groundTex(900, true), SL = SEA ? createSea3D(K) : null;
function ribbon(lats, d0, d1, stepD, yOf, colourOf) {
  const pos = [], col = [], uv = [], idx = [], n = lats.length, v = new T.Vector3(), c = new T.Color(); let r = 0;
  const rows = Math.ceil((d1 - d0) / stepD);
  for (let q = 0, d = d0; q <= rows; q++, d = d0 + (d1 - d0) * q / rows, r++) lats.forEach((l, i) => { place(d, l, yOf(d, l), v); pos.push(v.x, v.y, v.z); uv.push(v.x / 5, v.z / 5); colourOf(c, d, l); col.push(c.r, c.g, c.b);
    if (r && i) { const a = (r - 1) * n + i - 1, b = r * n + i - 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const gm = new T.MeshLambertMaterial({ vertexColors: true, map: MOTTLE }); if (SEA) SL.caustics(gm, DEEP ? .16 : .42, SURF); const m = new T.Mesh(g, gm); m.receiveShadow = true; root.add(m); return m;
}
// under the sea: what swims by, shoals, the stream, and how far this trail is built
const swimmers = [], shoals = [], SEAEND = 790, chunks = [], kelpMat = SEA ? K.leafy({}, .045, true) : null, kelpMat2 = c => K.soft({ vertexColors: true, color: c, roughness: .7, side: T.DoubleSide }); let stream = null;
const [G1, G2, G3, D1, D2] = (DEEP ? ['#8f84c4', '#a398d6', '#7a70b0', '#e0cfe8', '#cdbbe0'] : SEA ? ['#d9b56e', '#e8c987', '#c9a866', '#f8dfa0', '#efcf8a'] : DRY ? ['#e2743c', '#f29a52', '#b9582f', '#f7d59a', '#ecbc78'] : WET ? ['#35ad72', '#66cf7c', '#b9a06a', '#ecd094', '#dcb874'] : ['#5cbd44', '#8ad655', '#c9a866', '#ecc583', '#dbab66']).map(c => new T.Color(c));
ribbon([-95, -60, -42, -30, -22, -16, -12, -9, -6, -4, 0, 4, 6, 9, 12, 16, 22, 30, 42, 60, 95], -40, END + 110, 1.6, groundY, (c, d, l) => { c.copy(G1).lerp(G2, .5 + .5 * Math.sin(d * .31 + l * .7) * Math.cos(l * .37 - d * .13)); c.lerp(G3, Math.max(creek(d), gully(d, l)) * .9); });
// where two routes still overlap, the grassy edge of one is painted as trail so it doesn't cross the other
const trail = (a, b, up) => ribbon([-4.1, -3.6, -1.2, 1.2, 3.6, 4.1], a, b, 1.6, (d, l) => groundY(d, 0) + (Math.abs(l) > 3.8 ? .005 : .035) + (up || 0), (c, d, l) => { c.copy(D1).lerp(D2, .5 + .5 * Math.sin(d * 1.7 + l * 2.3)); if (Math.abs(l) > 3.8 && !(side && Math.abs(l + 2 * side * bulge(d)) < 3.9)) c.copy(G1).lerp(G2, .4); });
{ let a = -14; FORKS.forEach(f => { trail(a, f.d); [-1, 1].forEach(k => onSide(k, () => { const up = k > 0 ? .008 : 0; if (f.way[k] === 'bridge' || WATERY.includes(f.way[k])) { trail(f.d, f.from - 1, up); trail(f.to + 1, f.end, up); } else trail(f.d, f.end, up); })); a = f.end; }); trail(a, END - 6); }
const water = new T.Mesh(new T.PlaneGeometry(190, 11.4), new T.MeshStandardMaterial({ color: '#2fa8e6', transparent: true, opacity: .86, roughness: .12 })); water.visible = !SEA; water.rotation.order = 'YXZ'; water.rotation.x = -Math.PI / 2; at(water, CREEK, 0, -.75);
// the sea seen from the beach, with foam where it meets the sand
const sea = SEA ? (() => { const m = new T.Mesh(new T.PlaneGeometry(460, 460), SL.caustics(new T.MeshLambertMaterial({ color: '#25b4d2', transparent: true, opacity: .74, side: T.DoubleSide }), .5)); m.rotation.x = -Math.PI / 2; m.position.y = SURF; m.renderOrder = 1; scene.add(m);
  const edge = (a, b) => { for (let i = 0; i < 30; i++) { const q = (a + b) / 2; (shore(q) > SURF) === (shore(a) > SURF) ? a = q : b = q; } return a; }, foam = (DEEP ? [edge(11, 44)] : [edge(11, 44), edge(738, 776), edge(832, 868)]).map((d, i) => { const w = i === 1 ? -1 : 1, f = ribbon([-60, -40, -28, -18, -10, -5, 0, 5, 10, 18, 28, 40, 60], d - .8, d + 2.6, .8, () => 0, c => c.set('#ffffff')); const p = f.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setY(j, SURF + .04); f.material = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, depthWrite: false }); f.renderOrder = 2; f.receiveShadow = false; f.userData.w = w; return f; }); return { m, foam }; })() : null;

// ---------- trees, tufts and flowers, or the reef (one draw call for each kind) ----------
const dummy = new T.Object3D();
// long lists are cut into pieces of the trail, so what is behind her or far away is not drawn
function scatter(geo, mat, list, shadow) {
  const parts = {}, c = new T.Color(); let m = null; list.forEach(s => { const k = list.length > 150 || SEA && list.length > 40 ? Math.floor(s.d / 40) : 0; (parts[k] = parts[k] || []).push(s); });
  Object.entries(parts).forEach(([k, p]) => { m = new T.InstancedMesh(geo, mat, p.length); p.forEach((s, i) => { place(s.d, s.lat, 0, dummy.position); dummy.position.y = (SEA ? shore(s.d) : 0) + groundY(s.d, s.lat) + (s.y || 0); dummy.position.x += s.dx || 0; dummy.position.z += s.dz || 0; dummy.rotation.set(s.rx || 0, s.r || 0, s.rz || 0); dummy.scale.set(s.s, s.sy || s.s, s.s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); if (s.c) m.setColorAt(i, c.set(s.c)); }); m.castShadow = !!shadow; m.receiveShadow = true; m.computeBoundingSphere(); root.add(m); if (SEA && root === scene && list.length > 40) chunks.push({ m, d: k * 40 }); }); return m; }
if (SEA) reef(); else {
  const trunks = [], leaves = [], tufts = [], flowers = [], stones = [];
  const plant = (d, lat, s, h, lean, r) => {
    trunks.push({ d, lat, y: h / 2, s, r, rz: lean, c: pick(DRY ? ['#fff3e4', '#f1dcc8', '#e6cdb8'] : ['#efe3d0', '#e2d0b8', '#d9c4aa']) });
    const g = pick(DRY ? ['#8fb64a', '#a9c455', '#76a550', '#c4bf4c'] : WET ? ['#33b087', '#4fc58c', '#25997a', '#7bd68f'] : ['#5fc24c', '#7fd253', '#45ab55', '#a0dc58']);
leaves.push({ d, lat, y: h * 1.0, dx: -lean * h * .5, s, r, c: g });
  };
  for (let d = -30; d < END + 60; d += 3.1) for (const sd of [-1, 1]) {
    if (creek(d) > .02) continue;
    const near = camp(d) || d > END - 30 ? 15 : 8.5;
    for (let k = 0; k < 2; k++) { if (rnd() < (DRY ? .62 : .3)) continue; const lat = sd * (bulge(d) + near + (k ? 13 + rnd() * 22 : rnd() * 9)), s = .85 + rnd() * .75, h = 5.2 * s, lean = (rnd() - .5) * .16, r = rnd() * 6;
      if (d > END - 34 && Math.abs(lat) < 17 || taken(d, lat)) continue; plant(d, lat, s, h, lean, r); }
    // the wood between two routes
    if (bulge(d) > 20 && rnd() < .75) { const s = .8 + rnd() * .5, lat = sd * rnd() * (bulge(d) - 10); if (!taken(d, lat)) plant(d, lat, s, 5.2 * s, (rnd() - .5) * .16, rnd() * 6); }
  }
  // thick grass close to the trail, thinner further out, with flowers in small groups
  for (let i = 0; i < (DRY ? 7000 : 15000); i++) { const d = K.rnd() * (END + 40) - 18, w = bulge(d), lat = (K.rnd() < .5 ? -1 : 1) * (w + (w > 6 && K.rnd() < .5 ? -1 : 1) * (4 + K.rnd() * K.rnd() * 17)); if (creek(d) > .05 || Math.abs(Math.abs(lat) - w) < 4 || w < 5 && w > .2 && Math.abs(lat) < w + 4 || taken(d, lat)) continue; const s = .42 + K.rnd() * .34; tufts.push({ d, lat, y: -.03, s: s * 1.25, sy: s, r: K.rnd() * 6, c: K.pick(DRY ? ['#e6bd4e', '#d3a545', '#c2b856'] : WET ? ['#4cc07a', '#68d182', '#38ab70'] : ['#6cc74a', '#86d956', '#57b548', '#9be05c']) }); }
  for (let i = 0; i < (NIGHT ? 260 : DRY ? 260 : 900); i++) { const d0 = K.rnd() * (END + 30) - 14, sd = K.rnd() < .5 ? -1 : 1, l0 = 4.7 + K.rnd() * 8, c = K.pick(['#ff7fbf', '#ffd84d', '#ffffff', '#b58bff', '#7fb6ff']); for (let k = 0; k < 3; k++) { const d = d0 + (K.rnd() - .5) * 1.5, lat = sd * (bulge(d) + l0 + (K.rnd() - .3) * 1.2); if (creek(d) > .05 || taken(d, lat)) continue; flowers.push({ d, lat, y: -.02, s: 1.15 + K.rnd() * .7, r: K.rnd() * 6, c }); } }
  for (let i = 0; i < 46; i++) { const l = (rnd() - .5) * 60; stones.push({ d: CREEK + (rnd() < .5 ? -1 : 1) * (4.6 + rnd() * 1.1), lat: Math.abs(l) < 5 ? l + 9 : l, y: .15, s: .4 + rnd() * .6, sy: .35, r: rnd() * 6, c: pick(DRY ? ['#b85a38', '#cf7347', '#a64e34'] : ['#b8b2c4', '#a39db3', '#cbc6d4']) }); }
  // red rocks all along Rocky Trail, reeds along Creek Trail
  if (DRY) for (let i = 0; i < 150; i++) { const d = rnd() * (END + 40) - 14, sd = rnd() < .5 ? -1 : 1, far = rnd(), lat = sd * (bulge(d) + 8.5 + far * 26), s = .5 + rnd() * 1.1 + far * 2.4; if (camp(d) && far < .3 || creek(d) > .02 || d > END - 34 && Math.abs(lat) < 17 || taken(d, lat)) continue; stones.push({ d, lat, y: s * .3, s, sy: s * (.7 + rnd() * .9), r: rnd() * 6, c: pick(['#c9603a', '#d97a4a', '#b5512f', '#e08f5c']) }); }
  if (WET) for (let i = 0; i < 420; i++) { const d = rnd() * (END + 20) - 8, w = bulge(d), lat = (rnd() < .5 ? -1 : 1) * (w + 5 + rnd() * 9), s = .9 + rnd() * .8; if (creek(d) > .3 || camp(d) || taken(d, lat)) continue; tufts.push({ d, lat, y: -.05, s: s * .8, sy: s * 1.7, r: rnd() * 6, c: pick(['#3f9f6b', '#5bb377', '#8cc067']) }); }
  // round bushes at the foot of the trees
  const bushes = []; for (let i = 0; i < (DRY ? 90 : 240); i++) { const d = K.rnd() * (END + 40) - 14, lat = (K.rnd() < .5 ? -1 : 1) * (bulge(d) + 8.6 + K.rnd() * 9), s = .42 + K.rnd() * .4; if (creek(d) > .02 || camp(d) || d > END - 34 || taken(d, lat)) continue; bushes.push({ d, lat, y: .45 * s, s, r: K.rnd() * 6, c: K.pick(DRY ? ['#b9bd55', '#93ad55'] : WET ? ['#2fae84', '#58cc8c'] : ['#4fb84a', '#7fd052', '#ff9ccb', '#a6e05c']) }); }
  const wood = K.tint(new T.CylinderGeometry(.15, .32, 5.2, 9), '#ffffff'), CROWN = [[0, .1, 0, 1.6], [1.25, -.45, .45, 1.15], [-1.2, -.5, -.4, 1.2], [.1, 1, -.2, 1.05]];
  scatter(wood, K.soft({ vertexColors: true, roughness: .85, rim: .25 }), trunks, true); scatter(K.crown(130, CROWN, .56), K.leafMat, leaves, true);
  scatter(K.crown(70, [[0, 0, 0, 1.1], [.8, -.2, .3, .8], [-.8, -.2, -.1, .8]], .5), K.leafMat, bushes, true);
  scatter(K.tuft(8, .3, .035), K.bladeMat, tufts); scatter(K.bloom(), K.bloomMat, flowers); scatter(K.rock('#ffffff'), toon('#ffffff'), stones, true);
}
const clouds = new T.Group(), PUFF = K.puffTex(); for (let i = 0; i < 13; i++) { const c = new T.Sprite(new T.SpriteMaterial({ map: PUFF, fog: false, transparent: true, depthWrite: false, toneMapped: false })), w = 34 + rnd() * 30; c.scale.set(w, w * .5, 1); c.position.set((i - 6) * 21 + rnd() * 12, 22 + rnd() * 34, -135 - rnd() * 30); clouds.add(c); } clouds.visible = !SEA; scene.add(clouds);
const starGeo = new T.BufferGeometry(); starGeo.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 220 }, () => [(rnd() - .5) * 260, 26 + rnd() * 75, -130 - rnd() * 20]).flat(), 3));
const starMat = new T.PointsMaterial({ color: '#fff6c8', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }); const stars = new T.Points(starGeo, starMat); stars.frustumCulled = false; scene.add(stars);
let flies = null, horn = null, moon = null; const flySeed = [];
if (NIGHT) {
  moon = new T.Group(); moon.add(new T.Mesh(new T.CircleGeometry(9, 40), new T.MeshBasicMaterial({ color: '#fff4c9', fog: false })), new T.Mesh(new T.CircleGeometry(13.5, 40), new T.MeshBasicMaterial({ color: '#fff4c9', fog: false, transparent: true, opacity: .16, depthWrite: false }))); scene.add(moon);
  const caps = [], stems = []; for (let i = 0; i < 230; i++) { const d = rnd() * (END + 20) - 8, lat = (rnd() < .5 ? -1 : 1) * (4.9 + rnd() * rnd() * 14); if (creek(d) > .05) continue; const s = .5 + rnd() * 1.1; stems.push({ d, lat, y: .2 * s, s }); caps.push({ d, lat, y: .42 * s, s, c: pick(['#5ff2e2', '#ff8fe0', '#b7a0ff', '#8dffb0']) }); }
  const cap = new T.SphereGeometry(.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); scatter(cap, new T.MeshBasicMaterial({ color: '#ffffff' }), caps); scatter(new T.CylinderGeometry(.07, .1, .42, 6), new T.MeshBasicMaterial({ color: '#dff7ff' }), stems);
  const n = 60, g = new T.BufferGeometry(); for (let i = 0; i < n; i++) flySeed.push([(rnd() - .5) * 26, .6 + rnd() * 3.6, rnd() * 60, rnd() * 6]); g.setAttribute('position', new T.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
  flies = new T.Points(g, new T.PointsMaterial({ color: '#ffef8a', size: 5, sizeAttenuation: false, transparent: true, opacity: .95, fog: false })); flies.frustumCulled = false; scene.add(flies);
}
horn = new T.PointLight('#ffe9b0', NIGHT ? 34 : 0, 24, 1.25); scene.add(horn);

// ---------- camp things ----------
const WOOD = '#b07a4a', WOOD2 = '#8d5d36';
function tent(c1, c2) {
  const g = new T.Group(), s = new T.Shape(); s.moveTo(-1.9, 0); s.lineTo(0, 2.6); s.lineTo(1.9, 0); s.lineTo(-1.9, 0);
  const b = mesh(new T.ExtrudeGeometry(s, { depth: 3.2, bevelEnabled: false }), c1, 0, 0, -1.6); g.add(b);
  const door = new T.Shape(); door.moveTo(-.85, 0); door.lineTo(0, 1.85); door.lineTo(.85, 0); door.lineTo(-.85, 0); const m = mesh(new T.ShapeGeometry(door), std({ color: '#5b3f86' }), 0, .01, 1.62, false); g.add(m);
  [-1, 1].forEach(k => { const f = mesh(new T.BoxGeometry(.5, 1.75, .06), c2, k * .82, .72, 1.68); f.rotation.z = k * .43; g.add(f); });
  g.add(mesh(new T.CylinderGeometry(.05, .05, 3.7, 6), WOOD2, 0, 2.62, 0)); g.children[g.children.length - 1].rotation.x = Math.PI / 2; return g;
}
function bunting(width, y) { const g = new T.Group(), curve = new T.CatmullRomCurve3([new T.Vector3(-width / 2, y, 0), new T.Vector3(0, y - .35, 0), new T.Vector3(width / 2, y, 0)]); g.add(mesh(new T.TubeGeometry(curve, 16, .035, 5), '#ffffff')); const n = Math.round(width / .8), C = ['#ff8fc8', '#ffd84d', '#7ad0ff', '#a6e07a', '#c79bff'];
  for (let i = 0; i < n; i++) { const p = curve.getPoint((i + .5) / n), f = new T.Shape(); f.moveTo(-.27, 0); f.lineTo(.27, 0); f.lineTo(0, -.55); f.lineTo(-.27, 0); const m = mesh(new T.ShapeGeometry(f), toon(C[i % 5], { side: T.DoubleSide }), p.x, p.y, 0, false); m.userData.flag = i; g.add(m); } return g; }
function log(len, r) { const g = new T.Group(), a = mesh(new T.CylinderGeometry(r, r, len, 12), WOOD); a.rotation.z = Math.PI / 2; g.add(a); [-1, 1].forEach(k => { const e = mesh(new T.CylinderGeometry(r * .8, r * .8, .04, 12), '#f0cf9c', k * (len / 2 + .01), 0, 0, false); e.rotation.z = Math.PI / 2; g.add(e); }); return g; }
function lantern() { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.06, .08, 2.2, 6), WOOD2, 0, 1.1, 0), mesh(new T.BoxGeometry(.36, .46, .36), new T.MeshBasicMaterial({ color: '#ffe27a' }), 0, 2.35, 0), mesh(new T.ConeGeometry(.34, .26, 4), '#7a3fc4', 0, 2.7, 0)); return g; }
const flags = [];
{ // the gate at the start
  const gate = new T.Group(); [-1, 1].forEach(k => gate.add(mesh(new T.CylinderGeometry(.22, .28, 6.4, 8), WOOD, k * 4.9, 3.2, 0)));
  const board = mesh(new T.BoxGeometry(8, 1.35, .22), std({ map: canvasTex(1024, 172, (g, w, h) => { g.fillStyle = '#7a3fc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '700 104px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Unicorn Scouts', w / 2, h / 2 + 6); }) }), 0, 6, 0); gate.add(board); at(gate, 9, 0);
  const b = bunting(9.6, 5.2); at(b, 9, 0); flags.push(b);
}
const S3 = STOPS[2], S4 = STOPS[3];
(SEA ? [[S4 + 13, -13, '#7cc8ff', '#c4e8ff', .9], [S4 + 17, 12, '#ff9ac9', '#ffc4e0', -.9], [2, 10, '#ffcf5c', '#ffe9a8', -.6]] : [[4, -9, '#ff9ac9', '#ffc4e0', .5], [-3, 9.5, '#7cc8ff', '#c4e8ff', -.5], [20, 11, '#ffcf5c', '#ffe9a8', -.7], ...(NIGHT ? [] : [[S3 - 5, -9.5, '#b892ff', '#ddcbff', .6], [S3 + 6, 10.5, '#8fdc8a', '#cdf3c8', -.6], [S3 - 12, 11.5, '#ff9ac9', '#ffc4e0', -.5]]), [S4 + 14, -14, '#7cc8ff', '#c4e8ff', .9], [S4 + 28, -9, '#ffcf5c', '#ffe9a8', .4], [S4 + 30, 8, '#ff9ac9', '#ffc4e0', -.4], [S4 + 16, 14, '#b892ff', '#ddcbff', -.9]]).forEach(t => at(tent(t[2], t[3]), t[0], t[1], undefined, t[4]));
(SEA ? [S4 - 6, S4 - 2] : NIGHT ? [26, 144, 300, 464, 600, 622] : [50, 180, 400, 460, 540, STOPS[3] - 9, STOPS[3] - 5]).forEach((d, i) => at(lantern(), d, (i % 2 ? 1 : -1) * 5.4));

// the friends from the story, in 3D; they always turn to the camera, so she sees their faces
const friends = {};
function friend(id, d, lat, size) { if (!K.FRIENDS[id]) return; const f = K.FRIENDS[id]('happy'); place(d, lat, groundY(d, lat), f.group.position); f.k = size * .52; f.d = d; f.wob = rnd() * 6; f.y = f.group.position.y; f.group.scale.setScalar(f.k); friends[id] = f; scene.add(f.group); if (SEA && d < S4) { const h = f.head.children[0].geometry; h.computeBoundingSphere(); const b = new T.Mesh(new T.SphereGeometry(h.boundingSphere.radius * 1.02, 26, 18), SL.bubbleMat); b.position.copy(h.boundingSphere.center); b.renderOrder = 3; f.head.add(b); } }
let dead = false;

// ---------- the four stops ----------
// 1: sign post and a gate that lifts
const post = new T.Group(); post.add(mesh(new T.CylinderGeometry(.13, .17, 4.6, 8), WOOD2, 0, 2.3, 0)); const boards = [];
[0, 1, 2].forEach(i => { const g = new T.BoxGeometry(2.9, .72, .14), m = mesh(g, std({ color: '#ffffff', map: label('', '#d79a5b', '#ffffff') }), i % 2 ? .35 : -.35, 4 - i * .9, .12); m.rotation.y = i % 2 ? -.12 : .12; boards.push(m); post.add(m); }); if (CAMP) at(post, STOPS[0] + 5, 3.9, undefined, -.2);
const bar = new T.Group(), arm = log(8.4, .2); arm.position.x = 4.2; bar.add(arm); at(bar, STOPS[0] + 7, -4.4, 1.25); const barPost = mesh(new T.CylinderGeometry(.2, .24, 1.7, 8), WOOD2, 0, .8, 0); at(barPost, STOPS[0] + 7, -4.5);
// 2: rope bridge
const bridge = new T.Group(); at(bridge, CREEK, 0, 0); bridge.visible = !SEA; [-1, 1].forEach(k => { [-1, 1].forEach(e => bridge.add(mesh(new T.CylinderGeometry(.16, .18, 2.6, 8), WOOD2, k * 2.3, .5, e * 6.1))); [1.5, .8].forEach(y => { const c = new T.CatmullRomCurve3([new T.Vector3(k * 2.3, y, -6.1), new T.Vector3(k * 2.3, y - .45, 0), new T.Vector3(k * 2.3, y, 6.1)]); bridge.add(mesh(new T.TubeGeometry(c, 14, .05, 5), '#f4e2bd')); }); });
let planks = [];
// 3: backpack
const pack = new T.Group(); pack.add(mesh(ball(.95, 1.1, .7), '#ff7fb6', 0, 1.1, 0), mesh(ball(.98, .42, .74), '#d9559a', 0, 1.8, 0), mesh(ball(.62, .46, .3), '#ffa9d0', 0, .75, .6), mesh(new T.TorusGeometry(.24, .06, 6, 14), '#8f3e78', 0, 2.3, 0), mesh(ball(.12, .12, .08), '#ffd84d', 0, 1.62, .72)); if (CAMP) { at(pack, STOPS[2] + 2.6, 2.9); pack.rotation.y -= .3; }
const chest = new T.Group(), lid = new T.Group(); { chest.add(mesh(new T.BoxGeometry(2, 1, 1.3), '#a8683a', 0, .5, 0), mesh(new T.BoxGeometry(2.06, .16, 1.36), '#ffd84d', 0, .92, 0), mesh(new T.BoxGeometry(.3, .4, .1), '#ffd84d', 0, .8, .68)); const top = mesh(new T.CylinderGeometry(.65, .65, 2, 16, 1, false, 0, Math.PI), '#b9774a', 0, 0, .65); top.rotation.z = Math.PI / 2; lid.add(top); lid.position.set(0, 1, -.65); chest.add(lid); if (!CAMP) { at(chest, STOPS[2] + 2.6, 2.7); chest.rotation.y -= .35; } }
const sub = DEEP ? SL.submarine() : null; if (sub) { sub.group.scale.setScalar(1.35); at(sub.group, STOPS[1] + 4.6, 2.6, 1.7, -.9); sub.at = sub.group.position.clone(); sub.go = 0; }
if (DEEP) { const b = new T.Mesh(new T.SphereGeometry(23, 48, 30, 0, Math.PI * 2, 0, Math.PI * .56), SL.domeMat); b.renderOrder = 4; at(b, STOPS[3] + 7.5, 0, 0); }
const flask = SEA && !DEEP ? SL.bottle() : null; if (flask) { flask.group.scale.setScalar(1.7); at(flask.group, STOPS[1] + 2.4, 2.3, 1.05); flask.y = flask.group.position.y; }
const items = [];
// 4: campfire
const fireAt = STOPS[3] + 7.5, fire = new T.Group(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; fire.add(mesh(new T.IcosahedronGeometry(.36, 0), '#a39db3', Math.cos(a) * 1.35, .15, Math.sin(a) * 1.35)); }
[0, 1, 2].forEach(i => { const l = log(1.9, .15); l.position.y = .3; l.rotation.y = i * 1.05; l.rotation.z = .12; fire.add(l); }); const flames = [['#ff7a3d', .75, 1.7], ['#ffb03a', .52, 1.35], ['#fff0a0', .28, .85]].map((f, i) => { const m = new T.Mesh(new T.ConeGeometry(f[1], f[2], 9), new T.MeshBasicMaterial({ color: f[0], transparent: true, opacity: .92, depthWrite: false, fog: false })); m.renderOrder = 2 + i; m.userData = { h: f[2], i }; fire.add(m); return m; }); at(fire, fireAt, 0);
const glow = new T.PointLight('#ff9a45', 0, 26, 1.4); place(fireAt, 0, 2, glow.position); scene.add(glow); let fireSize = .45, fireWant = .45;
[[-3.6, .9], [3.6, -.9]].forEach(p => { const l = log(3, .33); at(l, fireAt, p[0], .33, p[1] + Math.PI / 2 * .6); });
const CAST = SEA ? ['splash', 'pip', 'clover', 'hoot', 'ember', 'blue'] : WET ? ['splash', 'pip', 'clover', 'hoot', 'ember', 'blue'] : DRY ? ['ember', 'hoot', 'blue', 'pip', 'splash', 'clover'] : NIGHT ? ['hoot', 'pip', 'ember', 'clover', 'splash', 'blue'] : ['pip', 'splash', 'clover', 'hoot', 'ember', 'blue'];
friend(CAST[0], STOPS[0] + 5.2, -3.3, 2.5); friend(CAST[1], STOPS[1] - .4, 4.3, 2.4); friend(CAST[2], STOPS[2] + 3.6, -3.2, 2.4);
[[CAST[3], -4.4, 3.4], [CAST[4], 4.6, 3.2], [CAST[5], .4, 5.8]].forEach(f => friend(f[0], fireAt + f[2], f[1], 2.4));

// ---------- the four routes ----------
const FALL = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#8fdcfb'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = pick(['#ffffff', '#c9f1ff', '#5cc0ee']); g.globalAlpha = .35 + rnd() * .5; const y = rnd() * h, l = 30 + rnd() * 90, x = rnd() * w, k = 2 + rnd() * 5; g.fillRect(x, y, k, l); g.fillRect(x, y - h, k, l); } }); FALL.wrapS = FALL.wrapT = 1000; // 1000 is three's RepeatWrapping
const rough = (d, x, y) => { const n = Math.sin(d * 12.99 + x * 78.2 + y * 37.7) * 43758.5; return n - Math.floor(n) - .5; };
// a long rock: the outline [metres right, metres up, colour] is carried along the route, with both ends closed
function rock(outline, d0, d1, bumpy, endColour) {
  const pos = [], col = [], idx = [], n = outline.length, rows = Math.round((d1 - d0) / 3), v = new T.Vector3(), c = new T.Color();
  const put = (d, x, y, b) => { const k = b ? bumpy : 0; place(d, x + rough(d, x, y) * k, y + rough(d + 9, y, x) * k, v); pos.push(v.x, v.y, v.z + rough(d, y, x) * k * .6); };
  for (let q = 0; q <= rows; q++) outline.forEach((o, i) => { put(mix(d0, d1, q / rows), o[0], o[1], o[3]); c.set(o[2]); c.multiplyScalar(1 + rough(q, i, 3) * .16); col.push(c.r, c.g, c.b); if (q) { const a = (q - 1) * n, b = q * n, j = (i + 1) % n; idx.push(a + i, a + j, b + i, a + j, b + j, b + i); } });
  const shape = new T.Shape(); outline.forEach((o, i) => i ? shape.lineTo(o[0], o[1]) : shape.moveTo(o[0], o[1])); const flat = new T.ShapeGeometry(shape), fp = flat.attributes.position; c.set(endColour);
  [d0, d1].forEach(d => { const s = pos.length / 3; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), y = fp.getY(i), o = outline.find(p => Math.abs(p[0] - x) < 1e-4 && Math.abs(p[1] - y) < 1e-4); put(d, x, y, o && o[3]); col.push(c.r, c.g, c.b); } for (let i = 0; i < flat.index.count; i++) idx.push(s + flat.index.getX(i)); }); flat.dispose();
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })); m.castShadow = true; root.add(m); return m;
}
// falling water: a sheet through the points [d, lat], from the top down to the ground
function sheet(points, top) { const pos = [], uv = [], idx = []; let u = 0, prev = null; points.forEach((p, i) => { [top, -.1].forEach(y => { const v = place(p[0], p[1], y); if (!y || y === top) { if (prev) u += Math.hypot(v.x - prev.x, v.z - prev.z) / 5; prev = v; } pos.push(v.x, v.y, v.z); uv.push(u, y / 8); }); if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: FALL, transparent: true, opacity: .82, side: T.DoubleSide, depthWrite: false })); m.renderOrder = 1; root.add(m); return m; }
function pool(w, len) { const m = new T.Group(), a = mesh(new T.PlaneGeometry(w, len), new T.MeshLambertMaterial({ color: '#4fb7ea' }), 0, .058, 0, false), e = mesh(new T.PlaneGeometry(w + .3, len + .7), new T.MeshLambertMaterial({ color: '#d8f4ff' }), 0, .052, 0, false); a.rotation.x = e.rotation.x = -Math.PI / 2; a.receiveShadow = true; m.add(e, a); return m; }
const fernGeo = (() => { const pos = [], idx = []; for (let f = 0; f < 9; f++) { const a = f / 9 * Math.PI * 2 + (f % 2) * .2, l = 1.25 + (f % 3) * .22, s = pos.length / 3; for (let i = 0; i <= 5; i++) { const t = i / 5, rr = l * t, y = 1.1 * Math.sin(t * 2.3), w = .25 * Math.sin(Math.PI * Math.min(1, t * .9 + .1)); [-1, 1].forEach(k => pos.push(Math.cos(a) * rr - Math.sin(a) * w * k, y - Math.abs(w) * .25, Math.sin(a) * rr + Math.cos(a) * w * k)); if (i) { const b = s + i * 2 - 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
let pads = null; const puffs = []; // the lily pads, and the steam beside the springs
let deck = null; // the moving planks and ropes of the swinging bridge
const rollAt = d => { if (!deck || wayAt(d) !== 'bridge') return 0; const f = FORKS[1], u = (d - f.from + 2) / (f.to - f.from + 4); return u > 0 && u < 1 ? S.tilt * Math.pow(Math.sin(Math.PI * u), .4) : 0; };
const ROUTES = {
  coral(f) { // walls of coral on both sides and arches overhead, with clownfish in their anemones
    const a = f.from, b = f.to, hard = [], soft2 = [], C = ['#ff6fa8', '#ffb03a', '#a97bff', '#ff7a5c', '#ff9ad8', '#4fd6c0', '#ffe04d'];
    for (let d = a - 4; d < b + 4; d += 1.5) [-1, 1].forEach(k => { for (let q = 0; q < 3; q++) { const lat = k * (5.1 + q * 1.9 + rnd() * 1.1), s = .9 + q * .55 + rnd() * .5; (q || rnd() < .6 ? hard : soft2).push({ d: d + rnd(), lat, s: q || rnd() < .6 ? s : 1.1, y: -.05, r: rnd() * 6, c: pick(C), n: Math.floor(rnd() * 4) }); } });
    plantCorals(hard); scatter(SL.corals.anemone, K.bladeMat, soft2);
    for (let i = 0; i < 9; i++) { const d = mix(a + 3, b - 3, (i + rnd() * .5) / 9), k = i % 2 ? 1 : -1, lat = k * (4.9 + rnd() * .3); scatter(SL.corals.anemone, K.bladeMat, [{ d, lat, s: 1.7, sy: 1.5, c: pick(['#ff8fd0', '#b79bff', '#7fe8d0']) }]); swim(SL.clownfish(), d, lat - k * .2, 1.45, .85 + rnd() * .3, { v: 0, peek: true, look: -k * 1.2 }); }
    for (let i = 0; i < 4; i++) { const g = coralArch(C[i], C[i + 2], 5.4, 5.6); at(g, mix(a + 6, b - 6, i / 3), 0, 0); }
    swim(SL.seahorse(), mix(a, b, .3), -4.3, 2.2, .9, { v: 0, look: 2.4 }); swim(SL.seahorse(), mix(a, b, .72), 4.3, 2.1, .9, { v: 0, look: -2.4 });
  },
  current(f) { // a warm stream: ribbons of light rush past and turtles ride along
    const a = f.from - 6, b = f.to + 6, hard = [], n = 46; for (let d = a; d < b; d += 2.6) [-1, 1].forEach(k => hard.push({ d: d + rnd(), lat: k * (7.6 + rnd() * 5), s: 1 + rnd() * 1.1, y: -.05, r: rnd() * 6, c: pick(['#5fb8ff', '#8f9bff', '#4fd6c0', '#c79bff']), n: Math.floor(rnd() * 4) })); plantCorals(hard);
    stream = { k: side, a, b, list: Array.from({ length: n }, () => ({ d: a + rnd() * (b - a), lat: (rnd() - .5) * 12, y: .3 + rnd() * 5, l: 2 + rnd() * 4 })), m: new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial({ color: '#dffcff', transparent: true, opacity: .4, depthWrite: false }), n) }; stream.m.frustumCulled = false; root.add(stream.m);
    [[.1, -5.4, 3, 1.1], [.32, 5.8, 4, 1.4], [.5, -6.4, 2.4, .8], [.62, -5.2, 4.6, 1.2], [.85, 5.4, 2.8, 1]].forEach(q => swim(SL.turtle(), mix(a, b, q[0]), q[1], q[2], q[3], { v: 3.4 }));
  },
  ship(f) { // through the hold of an old ship: ribs, planks with holes in them, and little lamps
    const a = f.from - 1, b = f.to + 1, W2 = ['#8a5f4a', '#9c6f55', '#75503f', '#a87b5e'], ribs = [], planks2 = [], lamps = [], beams = [], fill2 = K.soft({ vertexColors: true, roughness: .85, rim: .3, rimColor: '#a9c4ff' });
    const rib = K.merge([-1, 1].map(k => K.lock([[k * 4.9, -.3, 0], [k * 6.1, 1.8, 0], [k * 6.3, 4, 0], [k * 5.3, 6.4, 0]], .3, () => new T.Color('#ffffff'), 1, 6, null, 9)));
    for (let d = a; d <= b; d += 3.4) { ribs.push({ d, lat: 0, s: 1, r: -heading(d), c: pick(W2) }); if (rnd() < .55) beams.push({ d, lat: 0, y: 6.3, s: 1, r: -heading(d), c: pick(W2) }); }
    for (let d = a + 1.7; d < b; d += 3.4) [-1, 1].forEach(k => { for (let q = 0; q < 7; q++) if (rnd() > (q > 3 ? .42 : .2)) planks2.push({ d, lat: k * [5.3, 5.75, 6.1, 6.3, 6.35, 6.2, 5.75][q], y: .4 + q * .86, s: 1, r: -heading(d) + (rnd() - .5) * .05, rz: -k * [.6, .45, .28, .1, -.1, -.35, -.6][q], c: pick(W2) }); if (rnd() < .5) lamps.push({ d, lat: k * 5.2, y: 3.1, s: .8 + rnd() * .4, c: pick(['#ffe27a', '#9affd8', '#ffb9e6']) }); });
    scatter(rib, fill2, ribs); scatter(K.tint(new T.BoxGeometry(.16, .8, 3.7), '#ffffff'), fill2, planks2); const beam = K.tint(new T.CylinderGeometry(.2, .2, 10.6, 8).rotateZ(Math.PI / 2), '#ffffff'); if (beams.length) scatter(beam, fill2, beams); scatter(new T.SphereGeometry(.24, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), lamps);
    ribbon([-4.6, -2.3, 0, 2.3, 4.6], a, b, 1.1, () => .05, (c, d, l) => { c.set(rough(Math.round(d / 1.1), l > 0 ? 1 : 0, 4) > 0 ? '#a87b5e' : '#8f6650'); });
    // the wheel of the ship at the way in, and a flag on a short mast
    const wheel = new T.Group(); wheel.add(mesh(new T.TorusGeometry(.8, .09, 8, 26), '#c9905a'), mesh(ball(.2, .2, .2, 10), '#ffd84d')); for (let i = 0; i < 4; i++) { const q = mesh(new T.CylinderGeometry(.05, .05, 2.2, 6), '#c9905a'); q.rotation.z = i * Math.PI / 4; wheel.add(q); } at(wheel, a - 1.5, -5.2, 2, .4);
    const flag = new T.Group(); flag.add(mesh(new T.CylinderGeometry(.12, .16, 6.4, 8), WOOD2, 0, 3.2, 0), mesh(new T.BoxGeometry(2, 1.2, .06), '#ff6f8f', 1.05, 5.6, 0)); at(flag, a - 2, 5.9, 0);
    [[.2, -4.3, 2.6], [.55, 4.4, 3], [.86, -4.4, 2.4]].forEach(q => swim(SL.octopus(), mix(a, b, q[0]), q[1], q[2], .6, { v: 0, wave: .3, look: q[1] > 0 ? 2.5 : -2.5 })); swim(SL.seahorse(), mix(a, b, .4), -4.2, 2.6, .8, { v: 0, look: -2.4 });
  },
  jelly(f) { // a cave with shining crystals, and jellyfish under the roof
    const a = f.from, b = f.to, out = [], inn = [], arch = (rx, ry, n, y0) => Array.from({ length: n + 1 }, (_, i) => { const q = Math.PI * (1 - i / n); return [rx * Math.cos(q), Math.max(y0, ry * Math.sin(q))]; });
    arch(12, 11.5, 9, -1).forEach(p => out.push([p[0], p[1], p[1] > 6.5 ? '#6f7fd0' : p[1] > 4 ? '#6470bd' : '#5a5fa6', 1])); arch(6, 7.4, 10, -.3).reverse().forEach(p => inn.push([p[0], p[1], p[1] > 4 ? '#33347f' : '#454a9c', 0]));
    rock(out.concat(inn), a, b, 1.5, '#7f86cf'); const gems2 = [], buds = [];
    for (let d = a + 2; d < b - 1; d += 1.9) [-1, 1].forEach(k => { const s = .5 + rnd() * .9; if (rnd() < .62) gems2.push({ d, lat: k * 5.3, y: .5 * s, s, sy: s * 1.6, rz: k * -.25, c: pick(['#7fe9ff', '#c79bff', '#ff9ad8', '#9affd8']) }); else buds.push({ d, lat: k * 4.9, s: 1 + rnd() * .7, sy: 1 + rnd() * .5, c: pick(['#ff8fe0', '#7fe9ff', '#ffe27a']) }); });
    for (let d = a + 3; d < b - 2; d += 4.2) { const l = (rnd() - .5) * 6; gems2.push({ d, lat: l, y: 6.6 - Math.abs(l) * .35, s: .7, sy: 1.1, rx: Math.PI, c: pick(['#7fe9ff', '#c79bff', '#ff9ad8']) }); }
    scatter(new T.ConeGeometry(.3, 1.1, 5), new T.MeshBasicMaterial({ color: '#ffffff' }), gems2); scatter(SL.corals.anemone, K.bladeMat, buds);
    for (let i = 0; i < 9; i++) { const k = i % 2 ? 1 : -1; swim(SL.jelly(['#ff9ad8', '#7fe9ff', '#c79bff', '#ffd27a'][i % 4]), mix(a + 3, b - 3, i / 8), k * (2.4 + rnd() * 1.5), 5 + rnd() * .5, .5 + rnd() * .3, { v: 0, wave: .35 }); }
  },
  whale(f) { // open blue water beside a humpback and her baby, going the same way
    const a = f.from, b = f.to, out = side || 1, hard = []; for (let d = a - 4; d < b + 4; d += 3) hard.push({ d: d + rnd(), lat: -out * (6.8 + rnd() * 5), s: 1 + rnd(), y: -.05, r: rnd() * 6, c: pick(['#ff7fd0', '#7fe9ff', '#a97bff', '#6fffc8']), n: Math.floor(rnd() * 5) }); plantCorals(hard);
    swim(SL.whale(), a + 6, out * 11, 5, 1.7, { keep: 17, end: b + 14, wave: 1 }); swim(SL.whale(), a + 4, out * 5.6, 2.8, .62, { keep: 10, end: b + 8, wave: .6 }); swim(SL.manta(), mix(a, b, .5), -out * 8, 8, 2, { v: 3, wave: .8 });
  },
  race(f) { // the dolphins stay just in front, and big hoops of light mark the way
    const a = f.from, b = f.to; for (let i = 0; i < 7; i++) { const d = mix(a + 2, b - 2, i / 6), m = new T.Mesh(new T.TorusGeometry(5.4, .16, 8, 44), new T.MeshBasicMaterial({ color: ['#ff9ad8', '#7fe9ff', '#ffe27a'][i % 3] })); at(m, d, 0, 2.2); }
    [[7, -4.6, 3.4], [10, 4.7, 2.6], [14, -4.9, 1.9], [18, 4.6, 4]].forEach(q => swim(SL.dolphin(), a + q[0], q[1], q[2], 1.25, { keep: q[0], end: b + q[0] + 6, wave: 1.3 }));
  },
  sands(f) { // wide and empty: a few starfish, rays asleep in the sand, and giants overhead
    const a = f.from - 4, b = f.to + 4, stars2 = []; for (let i = 0; i < 26; i++) stars2.push({ d: mix(a, b, rnd()), lat: (rnd() < .5 ? -1 : 1) * (4.6 + rnd() * 6), y: .02, s: .5 + rnd() * .6, r: rnd() * 6, c: pick(['#ff8f3d', '#ff6fa8', '#ffd24d', '#c79bff']) }); scatter(SL.corals.star, K.soft({ vertexColors: true, roughness: .7 }), stars2);
    [[.12, -6.5], [.3, 6.8], [.55, -7], [.8, 6.4]].forEach(q => swim(SL.stingray(), mix(a, b, q[0]), q[1], .12, 1.1, { v: 0, wave: .02, look: q[1] > 0 ? .7 : -.7 }));
    swim(SL.whaleShark(), mix(a, b, .3), side * 11, 7, 1.7, { v: 3.4, wave: .5 }); swim(SL.manta(), mix(a, b, .62), side * -4, 7.4, 2.6, { v: 3.2, wave: .8 }); swim(SL.manta(), mix(a, b, .7), side * 7, 9, 1.8, { v: 3.2, wave: .8 });
  },
  kelp(f) { // tall brown kelp like a forest, with seals and sea dragons in it
    const a = f.from - 5, b = f.to + 5, tall = [], low = []; for (let d = a; d < b; d += 1.25) [-1, 1].forEach(k => { for (let q = 0; q < 3; q++) tall.push({ d: d + rnd(), lat: k * (5 + q * 2.3 + rnd() * 1.5), y: -.1, s: 2.4 + rnd() * 1.2, sy: 7 + rnd() * 5, r: rnd() * 6, c: pick(['#7f9a2e', '#a3b23a', '#5f8f3a', '#b89a3a']) }); if (rnd() < .6) low.push({ d, lat: k * (4.6 + rnd()), y: -.05, s: 1 + rnd() * .5, r: rnd() * 6, c: pick(['#5fc98a', '#a6d65c', '#ff9ad8']) }); });
    scatter(SL.corals.kelp, kelpMat, tall); scatter(SL.corals.anemone, K.bladeMat, low);
    [[.12, -4.8, 2.4], [.38, 4.9, 1.9], [.6, -4.9, 2.7], [.86, 4.8, 2.2]].forEach(q => swim(SL.seaDragon(), mix(a, b, q[0]), q[1], q[2], 1.25, { v: .5, wave: .35, look: q[1] > 0 ? 1.1 : -1.1 }));
    [[.24, 5.6, 4.6], [.5, -5.4, 5.2], [.74, 5.2, 4.8]].forEach(q => swim(SL.seal(), mix(a, b, q[0]), q[1], q[2], 1.2, { v: 4.2, wave: 1, roll: true }));
  },
  tunnel(f) {
    const a = f.from, b = f.to, out = [], inn = [], arch = (rx, ry, n, y0) => Array.from({ length: n + 1 }, (_, i) => { const q = Math.PI * (1 - i / n); return [rx * Math.cos(q), Math.max(y0, ry * Math.sin(q))]; });
    arch(12, 10.5, 9, -1).forEach(p => out.push([p[0], p[1], p[1] > 6.5 ? '#7cc864' : p[1] > 4 ? '#8fae7a' : '#9c93b8', 1])); arch(5.6, 6.5, 10, -.3).reverse().forEach(p => inn.push([p[0], p[1], p[1] > 4 ? '#43367a' : '#574894', 0]));
    rock(out.concat(inn), a, b, 1.5, '#a79fc2'); ribbon([-5.6, -3, 0, 3, 5.6], a, b, 2, () => .046, (c, d, l) => { c.set(rough(d, l, 1) > 0 ? '#8473b5' : '#76669f'); });
    const gems = [], caps = [], stems = []; for (let d = a + 2; d < b - 1; d += 2.1) [-1, 1].forEach(k => { const s = .5 + rnd() * .8; if (rnd() < .6) gems.push({ d, lat: k * 5, y: .5 * s, s, sy: s * 1.5, rz: k * -.25, r: 0, c: pick(['#7fe9ff', '#c79bff', '#ff9ad8', '#9affd8']) }); else { caps.push({ d, lat: k * 4.8, y: .42 * s, s, c: pick(['#5ff2e2', '#ff8fe0', '#ffe27a']) }); stems.push({ d, lat: k * 4.8, y: .2 * s, s }); } });
    for (let d = a + 3; d < b - 2; d += 4.2) { const l = (rnd() - .5) * 6; gems.push({ d, lat: l, y: 5.6 - Math.abs(l) * .35, s: .7, sy: 1.1, rx: Math.PI, c: pick(['#7fe9ff', '#c79bff', '#ff9ad8']) }); }
    scatter(new T.ConeGeometry(.3, 1.1, 5), new T.MeshBasicMaterial({ color: '#ffffff' }), gems); scatter(new T.SphereGeometry(.36, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff' }), caps); scatter(new T.CylinderGeometry(.08, .12, .42, 6), new T.MeshBasicMaterial({ color: '#f2ecff' }), stems);
    [-1, 1].forEach(k => at(lantern(), a - 1.6, k * 5.3, 0));
  },
  falls(f) { // a cliff on the outside, a rock roof overhead and a curtain of water on the inside
    const k = side, a = f.from, b = f.to, R = '#8d93b8', L = '#a4aacb', G = '#7cc864', D = '#6f76a3';
    rock([[6, -1, D], [6.2, 4.4, D], [4.4, 6.5, D], [0, 7.3, D], [-5.4, 7, D], [-6.8, 7.8, L, 1], [-6.6, 10.5, L, 1], [-1, 12.6, G, 1], [8, 14, G, 1], [16, 10.5, G, 1], [19, -1, R, 1]].map(p => [p[0] * k, p[1], p[2], p[3]]), a, b, 1.3, L);
    const line = []; for (let d = a - .2; d <= b + .2; d += 3) line.push([d, -7 * k]); f.water = [sheet(line, 8.6), sheet([[a - 1, 6.7 * k], [a - 1.3, 9.5 * k], [a - 1, 12.5 * k]], 13.4), sheet([[b + 1, 6.7 * k], [b + 1.3, 9 * k], [b + 1, 11.5 * k]], 13.2)];
    ribbon(k > 0 ? [-13, -10, -6.4] : [6.4, 10, 13], a - 3, b + 3, 2, (d, l) => groundY(d, l) + .07, c => c.set('#4fb7ea')); [a - 2.6, b + 2.6].forEach(d => { const m = mesh(new T.CircleGeometry(4.2, 24), new T.MeshLambertMaterial({ color: '#4fb7ea' }), 0, 0, 0, false); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; at(m, d, 9.3 * k, .08); });
    const foam = []; for (let d = a; d < b; d += 1.1) foam.push({ d, lat: (-7.1 - rnd() * .7) * k, y: .15, s: .35 + rnd() * .4 }); [a - 1.6, b + 1.6].forEach(d => { for (let i = 0; i < 14; i++) foam.push({ d: d + (rnd() - .5), lat: (6.8 + i * .42) * k, y: .2, s: .35 + rnd() * .5 }); }); scatter(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: '#f4fcff' }), foam);
  },
  bridge(f) {
    const a = f.from - 1.5, b = f.to + 1.5, k = side, n = Math.round((b - a) / .74), rows = []; for (let i = 0; i <= n; i++) [-1, 0, 1].forEach(l => rows.push({ d: a + (b - a) * i / n, l }));
    const posts = []; for (let i = 0; i <= 24; i++) [-1, 1].forEach(q => posts.push({ d: mix(a, b, i / 24), q })); const len = (b - a) / 24;
    const inst = (g, m, c, shadow) => { const o = new T.InstancedMesh(g, m, c); o.frustumCulled = false; o.castShadow = !!shadow; o.receiveShadow = true; root.add(o); return o; };
    deck = { f, k, rows, posts, len, wood: inst(new T.BoxGeometry(2.42, .16, .6), toon('#ffffff'), rows.length, true), post: inst(new T.CylinderGeometry(.09, .1, 1.5, 6), toon('#8d5d36'), posts.length), rope: inst(new T.BoxGeometry(.08, .08, len * 1.02), toon('#f4e2bd'), posts.length * 2), still: false };
    const c = new T.Color(); rows.forEach((p, i) => deck.wood.setColorAt(i, c.set(pick(['#d9a566', '#cf9a5a', '#e2b276']))));
    [a - .4, b + .4].forEach(d => { [-1, 1].forEach(q => { at(mesh(new T.CylinderGeometry(.28, .36, 7, 9), WOOD2, 0, 0, 0), d, q * 4.5, 2.6); }); const bar = mesh(new T.CylinderGeometry(.2, .2, 9.8, 8), WOOD, 0, 0, 0); at(bar, d, 0, 5.8); bar.rotation.order = 'YXZ'; bar.rotation.z = Math.PI / 2; const fl = bunting(8.6, 5.6); at(fl, d, 0, 0); flags.push(fl); });
    [-1, 1].forEach(q => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(place(mix(a - .4, b + .4, u), q * 4.4, 6 - 3.6 * Math.sin(Math.PI * u))); } root.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .07, 6), '#f4e2bd')); });
    side = 0; ribbon([8, 30, 60, 94].map(l => l * k).sort((x, y) => x - y), f.from + 4, f.to - 4, 6, () => -6.9, c2 => c2.set('#4fb7ea')); side = k;
  },
  ferns(f) {
    const low = [], tops = [], stalks = []; for (let i = 0; i < 230; i++) { const d = mix(f.d + 34, f.end - 30, rnd()), lat = (rnd() < .5 ? -1 : 1) * (4.7 + rnd() * rnd() * 11), s = .7 + rnd() * .9; low.push({ d, lat, y: 0, s, r: rnd() * 6, c: pick(['#4fae5b', '#6cc45f', '#3f9a62', '#8bd46a']) }); }
    for (let d = f.from - 6; d < f.to + 8; d += 3.3) [-1, 1].forEach(k => { const lat = k * (5.7 + rnd() * 2), h = 4.6 + rnd() * 1.6; stalks.push({ d, lat, y: h / 2, s: 1, sy: h, c: pick(['#8d6242', '#7a5238']) }); tops.push({ d, lat, y: h - .3, s: 2.5 + rnd() * .7, sy: 1.7, r: rnd() * 6, c: pick(['#4fae5b', '#5dba5a', '#3f9a62']) }); });
    const leaf = toon('#ffffff', { side: T.DoubleSide }); scatter(fernGeo, leaf, low, true); scatter(fernGeo, leaf, tops, true); scatter(new T.CylinderGeometry(.2, .3, 1, 7), toon('#ffffff'), stalks, true);
  },
  lily(f) { // a pond with three rows of giant lily pads to run on
    const a = f.from, b = f.to; lake(a, b, '#46b9d6'); const rows = []; for (let d = a; d <= b; d += 2.35) [-1, 0, 1].forEach(l => rows.push({ d, l, x: (rnd() - .5) * .16, r: rnd() * 6 }));
    const g = new T.CylinderGeometry(1.2, 1.08, .13, 18, 1, false, .22, Math.PI * 2 - .44), leaf = new T.InstancedMesh(g, toon('#ffffff'), rows.length), c = new T.Color(); leaf.frustumCulled = false; leaf.receiveShadow = true; rows.forEach((p, i) => leaf.setColorAt(i, c.set(pick(['#5cc46a', '#74d07a', '#48b264'])))); root.add(leaf); pads = { f, k: side, rows, leaf };
    const small = [], blooms = [], hearts = []; for (let i = 0; i < 130; i++) { const d = mix(a, b, rnd()), lat = (rnd() < .5 ? -1 : 1) * (4.8 + rnd() * 8), s = .5 + rnd() * .8; small.push({ d, lat, y: .09, s, r: rnd() * 6, c: pick(['#3fa05c', '#5cc46a', '#4db072']) }); if (rnd() < .45) { blooms.push({ d, lat, y: .3, s: s * .9, r: rnd() * 6, c: pick(['#ff8fc8', '#ffc4e0', '#ffffff', '#d9a6ff']) }); hearts.push({ d, lat, y: .42, s: s * .9, c: '#ffd84d' }); } }
    scatter(new T.CylinderGeometry(1, .95, .08, 14, 1, false, .3, 5.7), toon('#ffffff'), small); scatter(new T.ConeGeometry(.5, .42, 7, 1, true).rotateX(Math.PI), toon('#ffffff', { side: T.DoubleSide }), blooms); scatter(new T.IcosahedronGeometry(.16, 0), toon('#ffffff'), hearts);
  },
  swamp(f) { // a boardwalk through mangroves
    const a = f.from, b = f.to; lake(a, b, '#43a79b'); const boards2 = [], legs2 = [], roots = [], leaves = []; for (let d = a - .6; d < b + .8; d += .82) boards2.push({ d, lat: 0, y: .06, s: 1, r: -heading(d), c: pick(['#c99763', '#bd8a56', '#d6a673']) });
    for (let d = a; d < b; d += 4) [-1, 1].forEach(k => legs2.push({ d, lat: k * 4, y: .5, s: 1, c: '#7a5238' }));
    for (let d = a - 2; d < b + 3; d += 4.4) [-1, 1].forEach(k => { const lat = k * (7.4 + rnd() * 5), s = .9 + rnd() * .5; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.28; roots.push({ d, lat, y: .8 * s, dx: Math.cos(t) * .7, dz: Math.sin(t) * .7, s, rx: -Math.sin(t) * .55, rz: Math.cos(t) * .55, c: pick(['#8d6b52', '#7a5a44']) }); } roots.push({ d, lat, y: 2.6 * s, s: s * 1.5, sy: s * 1.4, c: '#8d6b52' }); [[0, 4.4, 0, 2.1], [1.4, 3.8, .6, 1.4], [-1.3, 3.9, -.5, 1.5]].forEach(q => leaves.push({ d, lat, y: q[1] * s, dx: q[0], dz: q[2], s: q[3] * s, sy: q[3] * s * .6, r: rnd() * 6, c: pick(['#3b8f63', '#4ba673', '#2f7d58']) })); });
    scatter(new T.BoxGeometry(8.2, .14, .76), toon('#ffffff'), boards2).receiveShadow = true; scatter(new T.CylinderGeometry(.13, .15, 1.5, 6), toon('#ffffff'), legs2, true); scatter(new T.CylinderGeometry(.1, .13, 2.1, 5), toon('#ffffff'), roots, true); scatter(new T.IcosahedronGeometry(1, 1), toon('#ffffff'), leaves, true);
    for (let d = a + 9; d < b - 6; d += 15) { const k = rnd() < .5 ? -1 : 1, m = crocodile(); m.scale.setScalar(.85); at(m, d, k * 6.2, .02, k * .9); }
  },
  canyon(f) { // red walls on both sides, open to the sky
    const a = f.from, b = f.to, R = ['#a8482c', '#c9603a', '#e08a55', '#d9713f', '#f0ac72'];
    [-1, 1].forEach(k => rock([[5.6, -1, R[0]], [5.9, 2.4, R[1], .5], [6.6, 4.4, R[2], .6], [6.3, 6.4, R[3], .8], [7.4, 8.6, R[4], .9], [7.2, 11.2, R[1], 1], [9.4, 13, R[2], 1], [15, 11.5, R[3], 1], [19, -1, R[0], 1]].map(p => [p[0] * k, p[1], p[2], p[3]]), a, b, 1.1, R[1]));
    const bits2 = [], bush = []; for (let d = a + 1; d < b; d += 1.7) { const k = rnd() < .5 ? -1 : 1, s = .2 + rnd() * .4; bits2.push({ d, lat: k * (4.5 + rnd() * .8), y: s * .4, s, r: rnd() * 6, c: pick(R) }); if (rnd() < .3) bush.push({ d, lat: -k * 5.1, y: .3, s: .5 + rnd() * .3, r: rnd() * 6, c: pick(['#b9b060', '#8fa65a']) }); }
    scatter(new T.IcosahedronGeometry(1, 0), toon('#ffffff'), bits2, true); scatter(new T.ConeGeometry(.7, 1, 6), toon('#ffffff'), bush, true);
  },
  steam(f) { // bright hot pools with orange edges, and steam
    const a = f.from, b = f.to; for (let d = a, i = 0; d < b; d += 6.5, i++) { const k = i % 2 ? 1 : -1, r = 2.6 + rnd() * 1.6, lat = k * (5.6 + r + rnd()); [[r + .9, '#e8823f', .05], [r + .45, '#ffd166', .065], [r, '#3cc9d8', .08], [r * .55, '#1f8fc4', .095]].forEach(q => { const m = mesh(new T.CircleGeometry(q[0], 26), new T.MeshLambertMaterial({ color: q[1] }), 0, 0, 0, false); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; at(m, d, lat, q[2]); });
      for (let j = 0; j < 2; j++) { const p = new T.Mesh(ball(1, .8, 1, 10), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .4, depthWrite: false })); p.userData.ph = rnd(); at(p, d + rnd() * 2, lat + (rnd() - .5) * r, .4); puffs.push(p); } }
    const cones = []; for (let d = a; d < b; d += 3.4) { const k = rnd() < .5 ? -1 : 1, s = .5 + rnd() * .7; cones.push({ d, lat: k * (4.8 + rnd() * .5), y: .4 * s, s, c: pick(['#f0c9a0', '#e8a878', '#fff0dc']) }); } scatter(new T.CylinderGeometry(.35, .8, .8, 9), toon('#ffffff'), cones, true);
  }
 };
const NAMES = { ship: 'Sunken ship', jelly: 'Jellyfish cave', whale: 'Whale road', race: 'Dolphin race', sands: 'Stingray sands', kelp: 'Kelp forest', coral: 'Coral garden', current: 'Turtle current', tunnel: 'Dark tunnel', falls: 'Waterfall', bridge: 'Swinging bridge', ferns: 'Fern forest', lily: 'Lily pads', swamp: 'Crocodile swamp', canyon: 'Windy canyon', steam: 'Steamy springs' };
FORKS.forEach(f => {
  f.root = new T.Group(); scene.add(f.root); root = f.root; [-1, 1].forEach(k => onSide(k, () => ROUTES[f.way[k]](f)));
  const p = new T.Group(); p.add(mesh(new T.CylinderGeometry(.17, .22, 5, 8), WOOD2, 0, 2.5, 0)); [-1, 1].forEach(k => { const s = new T.Shape(); s.moveTo(-2, -.5); s.lineTo(2, -.5); s.lineTo(2.6, 0); s.lineTo(2, .5); s.lineTo(-2, .5); s.lineTo(-2, -.5); const b = mesh(new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: false }), k < 0 ? '#ff8fc8' : '#7ad0ff', 0, 0, 0); if (k < 0) { b.rotation.y = Math.PI; b.position.z = .14; } const g = new T.Group(), t = mesh(new T.PlaneGeometry(3.7, .84), new T.MeshBasicMaterial({ map: label(NAMES[f.way[k]], '#fffaf0', '#3b2160') }), 0, 0, .16, false); g.add(b, t); g.position.set(k * 2.1, k < 0 ? 4.3 : 3.1, .2); p.add(g); }); p.scale.setScalar(1.3); at(p, f.d + 21, 0);
  root = scene;
});
const spot = new T.Object3D(); spot.rotation.order = 'YXZ';
function drawRoutes(t) {
  FORKS.forEach(f => { f.root.visible = S.d > f.d - 110 && S.d < f.end + 45; if (f.water && f.root.visible) FALL.offset.y = t * .55 % 1; });
  if (pads && pads.f.root.visible) { onSide(pads.k, () => pads.rows.forEach((p, i) => { place(p.d, p.l * LANE + p.x, .1 + Math.sin(t * 1.6 + p.d + p.l) * .035, spot.position); spot.rotation.set(0, p.r, 0); spot.scale.setScalar(p.hole && !p.hole.gone ? 0 : 1); spot.updateMatrix(); pads.leaf.setMatrixAt(i, spot.matrix); })); pads.leaf.instanceMatrix.needsUpdate = true; }
  puffs.forEach(p => { const u = (t * .35 + p.userData.ph) % 1; p.position.y = .3 + u * 4.5; p.scale.setScalar(.5 + u * 1.5); p.material.opacity = .55 * (1 - u); });
  if (!deck || !deck.f.root.visible) return; const live = side === deck.k && S.d > deck.f.d; if (deck.still && !live) return; deck.still = true;
  onSide(deck.k, () => {
    const pose = (d, lat, y) => { const q = rollAt(d); place(d, lat * Math.cos(q), y - lat * Math.sin(q), spot.position); spot.rotation.set(Math.atan(lift(d + .3) - lift(d - .3)) / .6, -heading(d), -q); spot.scale.setScalar(1); };
    deck.rows.forEach((p, i) => { pose(p.d, p.l * 2.45, -.1); if (p.hole && !p.hole.gone) spot.scale.setScalar(0); spot.updateMatrix(); deck.wood.setMatrixAt(i, spot.matrix); });
    deck.posts.forEach((p, i) => { pose(p.d, p.q * 3.75, .6); spot.updateMatrix(); deck.post.setMatrixAt(i, spot.matrix); [.65, 1.25].forEach((y, j) => { pose(p.d + deck.len / 2, p.q * 3.75, y); if (i > deck.posts.length - 3) spot.scale.setScalar(0); spot.updateMatrix(); deck.rope.setMatrixAt(i * 2 + j, spot.matrix); }); }); });
  [deck.wood, deck.post, deck.rope].forEach(m => { m.instanceMatrix.needsUpdate = true; });
}
function hanging(green) { const m = new T.Group(), c = green ? '#4c9a4f' : '#8a6446', curve = new T.CatmullRomCurve3([[-5, 3.4], [-3, 2.35], [-1, 2.6], [1, 2.3], [3, 2.55], [5, 3.5]].map(p => new T.Vector3(p[0], p[1], 0))); m.add(mesh(new T.TubeGeometry(curve, 24, .17, 7), c)); for (let i = 0; i < 9; i++) { const x = -4 + i, l = .35 + (i * 7 % 5) * .1; m.add(mesh(new T.CylinderGeometry(.05, .02, l, 5), c, x, 2.35 - l / 2 + Math.abs(x) * .08, 0)); if (green) m.add(mesh(ball(.3, .12, .2, 8), i % 2 ? '#6cc45f' : '#8bd46a', x, 2.6 + (i % 3) * .1, .12)); m.add(mesh(new T.CylinderGeometry(.05, .07, 4.5, 5), c, x, 4.7, 0)); } return m; }
function wombat() { const g = new T.Group(), b = '#a07a5c'; g.add(mesh(ball(1, .68, .72), b, 0, .58, 0), mesh(ball(.48, .44, .46), b, .95, .42, .15), mesh(ball(.2, .15, .2), '#5b4238', 1.38, .4, .18)); [-1, 1].forEach(k => g.add(mesh(ball(.14, .17, .08, 8), '#7d5b44', .85, .86, .15 + k * .26), mesh(ball(.02, .03, .1, 6), '#33224d', 1.24, .55, .17 + k * .2, false), mesh(ball(.2, .14, .16, 8), '#7d5b44', .5 * k, .12, .55))); const z = sprite(emoji('💤'), .95); z.position.set(1.2, 1.7, 0); g.add(z); return g; }
function frog() { const g = new T.Group(), b = '#62c462'; g.add(mesh(ball(.62, .48, .55), b, 0, .55, 0), mesh(ball(.45, .28, .45), '#e3f7c4', .18, .42, 0)); [-1, 1].forEach(k => g.add(mesh(ball(.2, .22, .2, 12), b, .3, 1.02, k * .27), mesh(ball(.1, .13, .11, 10), '#ffffff', .44, 1.06, k * .28, false), mesh(ball(.05, .08, .06, 8), '#33224d', .53, 1.06, k * .28, false), mesh(ball(.4, .2, .2, 10), '#4fae55', -.25, .3, k * .52), mesh(ball(.12, .28, .1, 8), '#4fae55', .4, .25, k * .32))); g.scale.setScalar(1.25); return g; }
function flyer(bird) { const g = new T.Group(), b = bird ? '#ffffff' : '#7a5bb5', w = []; g.add(mesh(ball(.42, .46, .42), b, 0, 0, 0)); [-1, 1].forEach(k => { g.add(mesh(ball(.12, .13, .06, 10), '#ffffff', k * .16, .12, .38, false), mesh(ball(.06, .07, .04, 8), '#33224d', k * .16, .12, .43, false)); if (!bird) g.add(mesh(new T.ConeGeometry(.15, .42, 6), b, k * .25, .5, 0), mesh(new T.ConeGeometry(.04, .12, 5), '#ffffff', k * .08, -.16, .4, false)); const a = new T.Group(); a.position.set(k * .32, .05, 0); a.add(mesh(ball(.8, .07, .4, 12), bird ? '#fff3c4' : '#5d4296', k * .72, 0, 0)); if (!bird) [0, 1, 2].forEach(i => a.add(mesh(new T.ConeGeometry(.17, .4, 4), '#5d4296', k * (.35 + i * .4), -.18, .1))); a.userData.k = k; w.push(a); g.add(a); }); if (bird) { [0, 1, 2].forEach(i => { const c = mesh(new T.ConeGeometry(.09, .5, 5), '#ffd84d', 0, .6 - i * .06, .1 - i * .16); c.rotation.x = -.3 - i * .35; g.add(c); }); const q = mesh(new T.ConeGeometry(.11, .26, 6), '#6b6480', 0, 0, .48); q.rotation.x = 2; g.add(q); } g.userData.w = w; return g; }

function crocodile() { const g = new T.Group(), b = '#5c9a4c', l = '#cfe3a0'; g.add(mesh(ball(1.35, .42, .62), b, -.6, .32, 0)); const tail2 = mesh(new T.ConeGeometry(.42, 2, 8), b, -2.6, .28, 0); tail2.rotation.z = Math.PI / 2; tail2.scale.z = .8; g.add(tail2, mesh(new T.BoxGeometry(1.5, .2, .66), l, 1.25, .2, 0));
  const jaw = new T.Group(); jaw.position.set(.5, .36, 0); jaw.add(mesh(new T.BoxGeometry(1.55, .24, .7), b, .75, .08, 0)); [-1, 1].forEach(k => { jaw.add(mesh(ball(.19, .22, .17, 10), b, .1, .32, k * .24), mesh(ball(.1, .12, .08, 8), '#fff6b0', .22, .38, k * .27, false), mesh(ball(.05, .08, .05, 6), '#33224d', .3, .38, k * .28, false), mesh(ball(.07, .06, .06, 6), '#3f7436', 1.45, .24, k * .15, false)); for (let i = 0; i < 5; i++) { const t = mesh(new T.ConeGeometry(.06, .17, 4), '#ffffff', .4 + i * .26, -.1, k * .29, false); t.rotation.x = Math.PI; jaw.add(t); } }); g.add(jaw);
  for (let i = 0; i < 6; i++) g.add(mesh(new T.ConeGeometry(.13, .26, 4), '#447a38', -1.9 + i * .42, .72 - Math.abs(i - 3) * .06, 0)); g.userData.jaw = jaw; return g; }
function emuBird() { const g = new T.Group(), b = '#7a5f4c', w = []; g.add(mesh(ball(.72, .52, .5), b, 0, 1.45, 0), mesh(ball(.5, .34, .4), '#8f7159', -.45, 1.38, 0)); const n = mesh(new T.CylinderGeometry(.09, .15, 1.1, 8), '#6fa3c4', .72, 2.1, 0); n.rotation.z = -.3; g.add(n, mesh(ball(.23, .2, .19), '#5a463a', .92, 2.7, 0)); const k2 = mesh(new T.ConeGeometry(.08, .32, 6), '#3a2f3f', 1.22, 2.66, 0); k2.rotation.z = -Math.PI / 2; g.add(k2);
  [-1, 1].forEach(k => { g.add(mesh(ball(.07, .08, .04, 8), '#ffb03a', 1, 2.75, k * .16, false), mesh(ball(.03, .04, .03, 6), '#33224d', 1.04, 2.75, k * .19, false)); const leg = new T.Group(); leg.position.set(0, 1.1, k * .2); leg.add(mesh(new T.CylinderGeometry(.06, .05, 1.1, 6), '#c9a27c', 0, -.52, 0), mesh(ball(.2, .05, .12, 8), '#c9a27c', .1, -1.05, 0)); leg.userData.k = k; w.push(leg); g.add(leg); }); g.userData.legs = w; return g; }
function lake(a, b, colour) { const m = ribbon([-14, -7, 0, 7, 14], a - 1.5, b + 1.5, 2, () => .025, (c, d, l) => { c.set(colour); c.multiplyScalar(.94 + .1 * Math.sin(d * .9 + l)); }); return m; }

// ---------- under the sea ----------
function beach() { // palms, shells and starfish on both beaches, and dolphins that jump in front of the first one
  const palms = [], shells = [], S5 = STOPS[3]; [[-6, -10], [-2, 13], [7, -13.5], [16, 9.5], [17, -8.5], [S5 + 2, -10.5], [S5 + 6, 11], [S5 + 20, -9], [S5 + 25, 9], [S5 + 28, -16], [S5 + 12, 20], [S5 + 33, 17]].filter(p => !DEEP || p[0] < 100).forEach(p => palms.push({ d: p[0], lat: p[1], y: -.1, s: .95 + K.rnd() * .4, r: K.rnd() * 6 }));
  for (let i = 0; i < 70; i++) { const d = i % 2 || DEEP ? K.rnd() * 26 - 6 : S5 - 14 + K.rnd() * 50, lat = (K.rnd() < .5 ? -1 : 1) * (4.6 + K.rnd() * 11); if (shore(d) + land(d, lat) > SURF + .2) shells.push({ d, lat, y: .02, s: .35 + K.rnd() * .4, r: K.rnd() * 6, c: K.pick(['#ff8f3d', '#ff9ac0', '#ffffff', '#ffd24d']) }); }
  const grass = []; for (let i = 0; i < 420; i++) { const d = i % 3 && !DEEP ? S5 - 12 + K.rnd() * 54 : K.rnd() * 26 - 8, lat = (K.rnd() < .5 ? -1 : 1) * (6 + K.rnd() * K.rnd() * 24); if (shore(d) + land(d, lat) > SURF + .4 && Math.sin(d * .5 + lat * .4) > -.2) grass.push({ d, lat, y: -.03, s: .7 + K.rnd() * .5, r: K.rnd() * 6, c: K.pick(['#9ccf5a', '#7fbf58', '#c3d56a']) }); } scatter(K.tuft(7, .3, .035), K.bladeMat, grass);
  scatter(SL.corals.palm, K.soft({ vertexColors: true, roughness: .7, side: T.DoubleSide }), palms, true); scatter(SL.corals.star, K.soft({ vertexColors: true, roughness: .7 }), shells);
}
const leapers = []; if (SEA) { beach(); [[62, -9, 0], [68, -13, 1.1], [74, 12, 3.4]].forEach(q => { const c = SL.dolphin(); c.group.scale.setScalar(2); c.group.rotation.order = 'YXZ'; scene.add(c.group); leapers.push({ c, d: q[0], lat: q[1], ph: q[2] }); }); }
// in the deep the corals give a little light of their own
function coralMat(c) { if (!DEEP) return null; const all = coralMat.all || (coralMat.all = {}); return all[c || ''] || (all[c || ''] = shine(c ? { color: c } : {})); }
function shine(o) { const m = K.keep(new T.MeshLambertMaterial(Object.assign({ vertexColors: true, side: T.DoubleSide }, o))); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * (.12 + .5 * smoothstep(.8, 1., vColor.r + vColor.g + vColor.b > 2.7 ? 1. : max(vColor.r, max(vColor.g, vColor.b))));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'shine'; return m; }
function plantCorals(list) { const geo = [SL.corals.branch, SL.corals.brain, SL.corals.tubes, SL.corals.plate, SL.corals.fan], mat = coralMat() || K.soft({ vertexColors: true, roughness: .75, rim: .45, rimColor: '#c9fbff', side: T.DoubleSide }); geo.forEach((g, i) => { const l = list.filter(q => q.n === i); if (l.length) scatter(g, mat, l); }); }
function reef() {
  const hard = [], plants = [], kelps = [], stars2 = [], stones = [], C = DEEP ? ['#ff6fd0', '#7f6bff', '#3fd0ff', '#4fffc0', '#c77bff', '#ff8fa8'] : ['#ff6fa8', '#ffb03a', '#a97bff', '#ff7a5c', '#ff9ad8', '#4fd6c0', '#ffe04d', '#6fa8ff'];
  // corals grow in groups, bigger ones further out
  for (let i = 0; i < 105; i++) { const d0 = K.rnd() * (SEAEND + 60) - 16, sd = K.rnd() < .5 ? -1 : 1, far = K.rnd(), l0 = 6.3 + far * 22; for (let k = 0; k < 4; k++) { const d = d0 + (K.rnd() - .5) * 5, lat = sd * (bulge(d) + l0 + (K.rnd() - .3) * 4), s = .7 + K.rnd() * .9 + far * 1.5; if (camp(d) && l0 < 11 || taken(d, lat) || Math.abs(Math.abs(lat) - bulge(d)) < 5.6) continue; hard.push({ d, lat, y: -.06, s, r: K.rnd() * 6, c: K.pick(C), n: Math.floor(K.rnd() * 5) }); } }
  for (let i = 0; i < 1700; i++) { const d = K.rnd() * (SEAEND + 40) - 16, w = bulge(d), lat = (K.rnd() < .5 ? -1 : 1) * (w + 4.3 + K.rnd() * K.rnd() * 22); if (taken(d, lat) || Math.sin(d * .21 + lat * .13) < -.1) continue; const s = .5 + K.rnd() * .5; plants.push({ d, lat, y: -.03, s: s * 1.5, sy: s * 1.7, r: K.rnd() * 6, c: K.pick(DEEP ? ['#4f8fd0', '#5a6fd8', '#3fa8b8', '#8f7be0'] : ['#4fbf7a', '#7fd66a', '#38a88c', '#a6d65c']) }); }
  for (let i = 0; i < 90; i++) { const d0 = K.rnd() * (SEAEND + 60) - 16, sd = K.rnd() < .5 ? -1 : 1, l0 = 11 + K.rnd() * 20; for (let k = 0; k < 3; k++) { const d = d0 + K.rnd() * 3, lat = sd * (bulge(d) + l0 + K.rnd() * 3); if (!taken(d, lat)) kelps.push({ d, lat, y: -.1, s: 2.2 + K.rnd(), sy: (d0 < 150 || d0 > 690 ? 3 : 5) + K.rnd() * (d0 < 150 || d0 > 690 ? 2 : 5), r: K.rnd() * 6, c: K.pick(['#7f9a2e', '#a3b23a', '#5f8f3a']) }); } }
  for (let i = 0; i < 60; i++) { const d = K.rnd() * (SEAEND + 30) - 10, lat = (K.rnd() < .5 ? -1 : 1) * (bulge(d) + 4.4 + K.rnd() * 3); if (!taken(d, lat)) stars2.push({ d, lat, y: .02, s: .5 + K.rnd() * .5, r: K.rnd() * 6, c: K.pick(['#ff8f3d', '#ff6fa8', '#ffd24d', '#c79bff']) }); }
  for (let i = 0; i < 90; i++) { const d = K.rnd() * (SEAEND + 60) - 16, far = K.rnd(), lat = (K.rnd() < .5 ? -1 : 1) * (bulge(d) + 9 + far * 26), s = .8 + K.rnd() + far * 3; if (!taken(d, lat)) stones.push({ d, lat, y: s * .2, s, sy: s * (.7 + K.rnd() * .7), r: K.rnd() * 6, c: K.pick(DEEP ? ['#5f6cb0', '#6a62b8', '#4f66a8'] : ['#8fa0c9', '#a59bd0', '#7f93bd']) }); }
  plantCorals(hard); scatter(K.tuft(7, .3, .035), K.bladeMat, plants); scatter(SL.corals.kelp, kelpMat, kelps); scatter(SL.corals.star, K.soft({ vertexColors: true, roughness: .7 }), stars2); scatter(K.rock('#ffffff'), toon('#ffffff'), stones, true);
}
// what swims beside the trail. v: how fast along the trail; it starts to move when she comes near and stays where she can see it
function swim(c, d, lat, y, size, o) { const s = Object.assign({ c, d, d0: d, lat, y, side, ph: rnd() * 9, v: 0, look: 0 }, o); c.group.scale.setScalar(size); c.group.traverse(m => { m.castShadow = false; }); root.add(c.group); swimmers.push(s); return s; }
function coralArch(c1, c2, w, h) { const g = new T.Group(), mat = K.soft({ vertexColors: true, roughness: .75, rim: .45, side: T.DoubleSide }), n = 13; const curve = Array.from({ length: n }, (_, i) => { const q = Math.PI * i / (n - 1); return [-Math.cos(q) * w, Math.sin(q) * h - .2, 0]; }); g.add(mesh(K.lock(curve, .62, t => new T.Color(c1).lerp(new T.Color(c2), Math.abs(t * 2 - 1)), 1, 9), mat));
  curve.forEach((p, i) => { const s = mesh(pick([SL.corals.branch, SL.corals.tubes, SL.corals.plate]), K.soft({ vertexColors: true, color: i % 2 ? c2 : c1, roughness: .75, rim: .45, side: T.DoubleSide }), p[0], p[1] + .25, 0); s.rotation.z = -p[0] / w * 1.1; s.scale.setScalar(.6 + rnd() * .4); g.add(s); }); return g; }
function seaThing(kind, d, lat, lane) {
  const C = ['#ff6fa8', '#ffb03a', '#a97bff', '#ff7a5c', '#4fd6c0'], tone2 = c => coralMat(c) || K.soft({ vertexColors: true, color: c, roughness: .75, rim: .45, rimColor: '#c9fbff', side: T.DoubleSide }), m = new T.Group();
  if (kind === 'coral') { m.add(mesh(SL.corals.brain, tone2(pick(C)), 0, .1, 0)); const b = mesh(pick([SL.corals.branch, SL.corals.tubes]), tone2(pick(C)), .1, .9, .1); b.scale.setScalar(1.05); const s = mesh(SL.corals.plate, tone2(pick(C)), -.7, 0, .5); s.scale.setScalar(.8); m.add(b, s); return at(m, d, lat, 0, rnd() * .6); }
  if (kind === 'reef') { for (let i = -4; i <= 4; i++) { const b = mesh(i % 2 ? SL.corals.brain : SL.corals.plate, tone2(C[(i + 5) % 5]), i * 1.02, i % 2 ? -.12 : 0, rnd() * .3); b.scale.set(.72, i % 2 ? .72 : .85, .72); b.rotation.y = i; m.add(b); } return at(m, d, 0, 0); }
  if (kind === 'garland') { [-1, 1].forEach(k => { const b = mesh(SL.corals.branch, tone2(C[k + 1]), k * 4.7, 0, 0); b.scale.set(1.5, 2, 1.5); m.add(b); }); const p = Array.from({ length: 9 }, (_, i) => [-4.9 + i * 1.225, 2.75 - .45 * Math.sin(Math.PI * i / 8) + (i % 2) * .08, 0]); m.add(mesh(K.lock([[-4.95, 2.4, 0], ...p, [4.95, 2.4, 0]], .24, t => new T.Color('#ff8f7a').lerp(new T.Color('#ff6fc0'), t), 1, 8), tone2('#ffffff'))); p.forEach((q, i) => { const w = mesh(SL.corals.kelp, kelpMat2(['#5fc98a', '#a6d65c', '#4fd6c0'][i % 3]), q[0], q[1] + .1, 0, false); w.scale.set(1.1, -.8, 1.1); m.add(w); }); return at(m, d, 0, 0); }
  if (kind === 'canopy') { const p = Array.from({ length: 11 }, (_, i) => [-5 + i, 2.9 - .35 * Math.sin(Math.PI * i / 10) + (i % 3) * .08, 0]); [-1, 1].forEach(k => { const w = mesh(SL.corals.kelp, kelpMat2('#7f9a2e'), k * 5, 0, 0); w.scale.set(2.6, 3.4, 2.6); m.add(w); }); m.add(mesh(K.lock(p, .3, t => new T.Color('#6f8a2a').lerp(new T.Color('#b3bf45'), .5 + .5 * Math.sin(t * 20)), 1, 8), tone2('#ffffff'))); p.forEach((q, i) => { const w = mesh(SL.corals.kelp, kelpMat2(['#8aa832', '#b3bf45', '#5f8f3a'][i % 3]), q[0], q[1] + .1, 0, false); w.scale.set(1.5, -1, 1.5); w.rotation.y = i; m.add(w); }); return at(m, d, 0, 0); }
  if (kind === 'stalk') { [[-.45, 0, 1], [.4, .25, .86], [0, -.35, 1.1]].forEach((q, i) => { const w = mesh(SL.corals.kelp, kelpMat2(['#8aa832', '#b3bf45', '#6f9a35'][i]), q[0], -.1, q[1]); w.scale.set(3, 4.2 * q[2], 3); w.rotation.y = i * 2; m.add(w); }); const r = mesh(SL.corals.brain, tone2('#8f7bd6'), 0, -.1, 0); r.scale.set(.85, .6, .85); m.add(r); return at(m, d, lat, 0, rnd() * .6); }
  if (kind === 'mast') { const l = log(9.6, .3); l.position.y = 2.7; l.rotation.z = .05; m.add(l); [-1, 1].forEach(k => m.add(mesh(new T.CylinderGeometry(.24, .3, 3.2, 8), WOOD2, k * 4.7, 1.5, 0))); for (let i = 0; i < 6; i++) { const w = mesh(SL.corals.kelp, kelpMat2(['#5fc98a', '#4fd6c0', '#8f9bff'][i % 3]), -3.8 + i * 1.5, 2.7, 0, false); w.scale.set(1, -.7, 1); m.add(w); } return at(m, d, 0, 0); }
  if (kind === 'cask') { m.add(mesh(new T.CylinderGeometry(.62, .62, 1.6, 16), '#a8683a', 0, .8, 0), mesh(ball(.74, .62, .74, 16), '#b9774a', 0, .8, 0)); [.3, 1.3].forEach(y => { const h = mesh(new T.TorusGeometry(.68, .06, 6, 20), '#ffd84d', 0, y, 0, false); h.rotation.x = Math.PI / 2; m.add(h); }); const s = mesh(SL.corals.star, K.soft({ vertexColors: true, color: '#ff8f3d' }), .1, 1.6, 0); s.scale.setScalar(.6); m.add(s); return at(m, d, lat, 0, rnd() * 6); }
  if (kind === 'door') { [-1, 1].forEach(k => m.add(mesh(new T.BoxGeometry(.2, 3.4, .24), '#6f4a38', k * 1.12, 1.7, 0))); m.add(mesh(new T.BoxGeometry(2.44, .24, .3), '#6f4a38', 0, 3.45, 0)); const g = new T.Group(); g.position.set(-1, 0, 0); g.add(mesh(new T.BoxGeometry(2, 3.1, .14), '#c9824f', 1, 1.65, 0), mesh(new T.BoxGeometry(1.7, .2, .2), '#ffd84d', 1, 2.5, 0), mesh(new T.BoxGeometry(1.7, .2, .2), '#ffd84d', 1, .8, 0), mesh(ball(.13, .13, .13, 10), '#ffd84d', 1.75, 1.6, .16)); m.add(g); m.userData.door = g; return at(m, d, lat, 0); }
  if (kind === 'jrow') { const l = [-2, -1, 0, 1, 2].map(i => { const c = SL.jelly(['#7fe9ff', '#c79bff', '#ff9ad8', '#c79bff', '#7fe9ff'][i + 2]); c.group.position.set(i * 1.75, .95, 0); c.group.scale.setScalar(.8); m.add(c.group); return c; }); m.userData.c = { anim(t) { l.forEach((c, i) => { c.anim(t + i); c.group.position.y = .95 + Math.sin(t * 2 + i * 1.1) * .12; }); } }; return at(m, d, 0, 0); }
  if (kind === 'ring') { const t = mesh(new T.TorusGeometry(1.05, .15, 10, 32), SL.ringMat, 0, 0, 0, false); m.add(t); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, b = mesh(ball(.13 + .05 * (i % 3), .13 + .05 * (i % 3), .13 + .05 * (i % 3), 10), SL.bubbleMat, Math.cos(a) * 1.3, Math.sin(a) * 1.3, .1, false); m.add(b); } return at(m, d, lat, 1.75); }
  if (kind === 'push') { const n = 26, i0 = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial({ color: '#e8fdff', transparent: true, opacity: .75, depthWrite: false }), n); i0.frustumCulled = false; m.add(i0); m.userData.flow = { m: i0, list: Array.from({ length: n }, () => ({ x: rnd() * 12, y: .3 + rnd() * 3.2, z: rnd() * 11 - 7, l: .5 + rnd() * .8 })) }; return at(m, d, 0, 0); }
  const c = SL[kind === 'sandray' ? 'stingray' : kind === 'octo' ? 'octopus' : kind](kind === 'jelly' ? pick(['#ff9ad8', '#c79bff', '#ffd27a']) : undefined), big = { octo: 1.25, jelly: 1.35, sandray: 1.9, seal: 1.15, puffer: 1.05, turtle: 1.2, clam: 1.25, crab: 1.05, stingray: 1.9, dolphin: 1.5 }[kind]; c.group.scale.setScalar(big); m.add(c.group); m.userData.c = c; if (['octo', 'puffer', 'crab', 'stingray', 'sandray', 'clam'].includes(kind)) c.group.rotation.y = Math.PI; return at(m, d, ['stingray', 'sandray', 'crab', 'seal', 'octo'].includes(kind) ? 0 : lat, { puffer: 1.15, turtle: 1.2, stingray: .7, dolphin: 1.2 }[kind] || 0);
}
// bubbles all around, and shafts of light from the surface
const seaBits = SEA ? (() => { const n = 130, g = new T.BufferGeometry(), seed2 = Array.from({ length: n }, () => [(rnd() - .5) * 34, rnd() * 15, rnd() * 62, rnd() * 6, .5 + rnd()]); g.setAttribute('position', new T.Float32BufferAttribute(new Array(n * 3).fill(0), 3)); const p = new T.Points(g, new T.PointsMaterial({ map: SL.bubbleTex, size: .34, transparent: true, opacity: .8, depthWrite: false })); p.frustumCulled = false; scene.add(p);
  const beam = K.canvasTex(64, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const s = c.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(.5, 'rgba(0,0,0,1)'); s.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h); });
  const rays = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(5 + rnd() * 6, 46), new T.MeshBasicMaterial({ map: beam, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide })); m.userData = { x: (i - 4) * 11 + rnd() * 6, z: -26 - rnd() * 34, ph: rnd() * 6 }; m.rotation.z = -.32; scene.add(m); return m; });
  return { p, seed2, rays }; })() : null;
if (SEA) { // the big ones, and shoals of little fish
  if (DEEP) {
    [[58, 9, 5], [64, -10, 6.5], [70, 12, 7]].forEach(q => swim(SL.turtle(), q[0], q[1], q[2], 1.4, { v: 2.4 })); swim(SL.whaleShark(), 92, -19, 9, 1.8, { v: 3, wave: .5 }); swim(SL.manta(), 168, 12, 8, 2.4, { v: 3, wave: .8 }); swim(SL.whale(), 420, 26, 12, 2.1, { v: 3, wave: 1.2 }); swim(SL.octopus(), 372, -7, 1.4, 1.1, { look: 2.4 }); swim(SL.octopus(), 502, 7, 1.4, 1.1, { look: -2.4 }); swim(SL.manta(), 470, -11, 7, 2.2, { v: 3, wave: .8 });
    [[104, -8], [112, 9], [150, 9.5], [172, -8.5], [392, -8], [408, 8.5], [436, -9.5], [452, 8], [488, -8], [524, 9], [540, -9], [552, 8]].forEach((q, i) => swim(SL.jelly(['#ff9ad8', '#7fe9ff', '#c79bff', '#ffd27a'][i % 4]), q[0], q[1], 3 + (i % 3) * 1.3, 1.2 + (i % 4) * .3, { v: 0, wave: .8 }));
  } else {
  swim(SL.whale(), 74, -24, 11, 2.1, { v: 3.2, wave: 1.2 }); swim(SL.whale(), 92, -33, 14, 1.15, { v: 3.2, wave: 1.6 });
  [[60, 9, 5.5], [64, 12, 6.4], [67, 7.5, 6]].forEach(q => swim(SL.dolphin(), q[0], q[1], q[2], 1.35, { v: 6.5, wave: 1.7 }));
  [[60, -9, 4.5, 1.2], [104, 9.5, 4, 1.4], [168, -8.5, 5, 1.2], [388, 9, 4.6, 1.5]].forEach(q => swim(SL.turtle(), q[0], q[1], q[2], q[3], { v: 2.4 })); swim(SL.stingray(), 176, 11, 7.5, 2.6, { v: 3, wave: .5 }); swim(SL.whale(), 400, 26, 12, 2.1, { v: 3, wave: 1.2 }); swim(SL.manta(), 432, -9, 7, 2.4, { v: 3, wave: .8 }); swim(SL.whaleShark(), 470, 17, 8, 1.6, { v: 3, wave: .5 }); swim(SL.seal(), 540, -8, 4.5, 1.3, { v: 4, wave: 1, roll: true }); swim(SL.seaDragon(), 522, 6, 2.2, 1.3, { v: .4, look: 1.1 });
  }
  [[56, 5.6], [118, -5.6], [186, 6], [418, 5.8], [500, -5.6]].forEach(q => { scatter(SL.corals.anemone, K.bladeMat, [{ d: q[0], lat: q[1], s: 1.7, sy: 1.5, c: pick(['#ff8fd0', '#b79bff']) }]); swim(SL.clownfish(), q[0], q[1] * .94, 1.5, 1, { peek: true, look: -Math.sign(q[1]) * 1.2 }); });
  [[52, 10, 5, '#ffd23d'], [88, 8, 3.4, '#ff8fc0'], [146, -10, 5, '#6fc8ff'], [190, 9, 4, '#ffb03a'], [260, 0, 6, '#c79bff'], [330, 0, 5, '#ffd23d'], [380, -9, 4, '#ff8fc0'], [444, 9, 4, '#ffb03a'], [486, -9, 5, '#6fc8ff'], [548, 9, 4, '#ffd23d'], [650, 0, 6, '#ff8fc0'], [738, -9, 4, '#c79bff']].forEach(q => { const n = 22, m = new T.InstancedMesh(SL.corals.smallFish, K.soft({ vertexColors: true, color: q[3], roughness: .4, rim: .5 }), n); m.frustumCulled = false; root.add(m); shoals.push({ m, d: q[0], lat: q[1], y: q[2], list: Array.from({ length: n }, () => [rnd() * 6.28, .8 + rnd() * 2.2, (rnd() - .5) * 2.2, .8 + rnd() * .5]) }); });
}
function drawSea(t, dt) {
  chunks.forEach(c => { c.m.visible = c.d + 40 > S.d - 12 && c.d < S.d + 98; }); const wet = 1 - over; DUSK = sunny() ? SUNNY : EVENING;
  // the sea from above; from below only the shine close to where she goes in or comes out
  sea.m.visible = cam.position.y > SURF - 3; sea.m.position.x = cam.position.x; sea.m.position.z = cam.position.z; if (DEEP) sea.m.position.y = 34 * smooth(70, 260, S.d); sea.m.material.color.set(sunny() ? '#25b4d2' : '#6a86d8'); sea.m.material.emissive.set(cam.position.y > SURF ? '#000000' : sunny() ? '#4fc3d8' : '#8f86c8'); sea.m.material.opacity = cam.position.y > SURF ? .74 : clamp(1 - (SURF - cam.position.y) / 3, 0, 1) * .7; sea.foam.forEach((f, i) => { f.visible = over > .02; f.position.y = -.02 + Math.sin(t * 1.3 + i) * .03; f.position.z = Math.sin(t * 1.3 + i) * .7 * f.userData.w; f.material.opacity = (.5 + .25 * Math.sin(t * 1.3 + i)) * over; });
  if (sub) { sub.anim(t, sub.go > 0); const g = sub.group; if (sub.go > 0) sub.go += dt; const u = sub.go > 0 ? sub.go : 0; g.position.set(sub.at.x + u * u * .7, sub.at.y + Math.sin(t * 1.3) * .16 - Math.min(.5, u * .3), sub.at.z - u * u * 1.5); g.visible = u < 6 && Math.abs(STOPS[1] - S.d) < 90; }
  leapers.forEach(q => { const u = (t * .42 + q.ph) % 3.4 / 1.1; q.c.group.visible = over > .3 && S.d < 40 && u < 1; if (!q.c.group.visible) return; q.c.anim(t); place(q.d, q.lat + (q.lat < 0 ? 1 : -1) * u * 13, 0, q.c.group.position); q.c.group.position.y = SURF - 1.6 + Math.sin(u * Math.PI) * 6.2; q.c.group.rotation.set(Math.cos(u * Math.PI) * 1, -heading(q.d) + (q.lat < 0 ? -1 : 1) * Math.PI / 2, 0); });
  if (flask) { flask.group.position.y = flask.y + Math.sin(t * 1.5) * .12; flask.group.rotation.z = .3 + Math.sin(t * 1.1) * .12; if (flask.pop) { flask.pop += dt; flask.cork.position.set(-flask.pop * .5, .96 + flask.pop * 2.6 - flask.pop * flask.pop * .5, 0); flask.cork.visible = flask.pop < 2.6; } }

  swimmers.forEach(s => { const g = s.c.group, near = s.d0 - S.d; if (s.keep !== undefined) s.d = Math.max(s.d0, Math.min(S.d + s.keep + Math.sin(t * .5 + s.ph) * 1.2, s.end)); if (near > 95 || s.d - S.d < -16 || over > .5) { g.visible = false; return; } g.visible = true; if (near < 52 && s.v) s.d += s.v * dt; onSide(s.side, () => { const peek = s.peek ? Math.max(0, Math.sin(t * 1.1 + s.ph)) : 0; place(s.d, s.lat, s.y + Math.sin(t * .8 + s.ph) * (s.wave || .18) - (s.peek ? .5 * (1 - peek) : 0), g.position); g.rotation.y = -heading(s.d) + s.look; }); s.c.anim(t + s.ph); if (s.wave) g.rotation.x += Math.cos(t * .8 + s.ph) * .16; if (s.roll) g.rotation.z = Math.sin(t * .7 + s.ph) * 1.1; });
  shoals.forEach(s => { s.m.visible = Math.abs(s.d - S.d) < 85 && over < .5; if (!s.m.visible) return; const turn = t * .55 + s.d; s.list.forEach((f, i) => { const a = turn + f[0]; onSide(0, () => place(s.d + Math.sin(a) * f[1] * 1.6, s.lat + Math.cos(a) * f[1] * 1.6, s.y + f[2] + Math.sin(t * 1.5 + i) * .15, dummy.position)); dummy.rotation.set(0, a + Math.PI + Math.sin(t * 9 + i) * .12, 0); dummy.scale.setScalar(f[3] * 1.25); dummy.updateMatrix(); s.m.setMatrixAt(i, dummy.matrix); }); s.m.instanceMatrix.needsUpdate = true; });
  if (stream) { const on2 = S.d > stream.a - 90 && S.d < stream.b + 20; if (on2) onSide(stream.k, () => { stream.list.forEach((f, i) => { f.d += dt * 19; if (f.d > stream.b) f.d = stream.a; place(f.d, f.lat, f.y, dummy.position); dummy.rotation.set(0, -heading(f.d), 0); dummy.scale.set(.035, .035, f.l * .5); dummy.updateMatrix(); stream.m.setMatrixAt(i, dummy.matrix); }); stream.m.instanceMatrix.needsUpdate = true; }); }
  const p = seaBits.p.geometry.attributes.position; seaBits.seed2.forEach((f, i) => { const z = ((f[2] - S.d) % 62 + 62) % 62; place(S.d - 6 + z, f[0] + Math.sin(t * .9 + f[3]) * .4, (f[1] + t * f[4]) % 15, v3); p.setXYZ(i, v3.x, v3.y, v3.z); }); p.needsUpdate = true; seaBits.p.visible = over < .5 && inBubble(S.d) < .5;
  seaBits.rays.forEach(m => { m.visible = over < .5 && gloom(S.d) < .95; const u = m.userData; m.position.set(cam.position.x + u.x, 17, cam.position.z + u.z); m.material.opacity = (.13 + .09 * Math.sin(t * .5 + u.ph)) * (1 - gloom(S.d)); });
}

// ---------- obstacles and gems ----------
const obs = [], gems = [];
function addOb(kind, d, lane) {
  let m; const lat = lane * LANE;
  if (kind === 'log') { m = log(2.1, .36); at(m, d, lat, .36); }
  else if (kind === 'long') { m = log(8, .38); at(m, d, 0, .38); }
  else if (kind === 'rope') { m = bunting(8.6, 2.25); [-1, 1].forEach(k => m.add(mesh(new T.CylinderGeometry(.13, .16, 2.7, 7), WOOD2, k * 4.3, 1.35, 0))); at(m, d, 0, 0); flags.push(m); }
  else if (kind === 'barrel') { m = new T.Group(); m.add(mesh(new T.CylinderGeometry(.72, .72, 1.5, 14), '#62b6e8', 0, .75, 0), mesh(new T.CylinderGeometry(.76, .76, .16, 14), '#ffffff', 0, .4, 0), mesh(new T.CylinderGeometry(.76, .76, .16, 14), '#ffffff', 0, 1.1, 0)); at(m, d, lat, 0); }
  else if (kind === 'shroom') { m = new T.Group(); m.add(mesh(new T.CylinderGeometry(.35, .45, 1.1, 10), '#e9f6ff', 0, .55, 0), mesh(new T.SphereGeometry(.95, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#ff7fd0', emissive: '#c02f9a', emissiveIntensity: .75 }), 0, .95, 0)); [[.5, .4, .55], [-.4, .55, .5], [.1, .8, .45]].forEach(q => m.add(mesh(ball(.13, .13, .13, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), q[0], .95 + q[1], q[2], false))); at(m, d, lat, 0); }
  else if (kind === 'puddle') { m = mesh(new T.CircleGeometry(1.05, 20), new T.MeshLambertMaterial({ color: '#7cc6ea' }), 0, 0, 0, false); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; at(m, d, lat, .06); }
  else if (kind === 'beam') { m = new T.Group(); const mud = mesh(new T.PlaneGeometry(7.6, 8), new T.MeshLambertMaterial({ color: '#8a5f3c' }), 0, .055, 0, false); mud.rotation.x = -Math.PI / 2; mud.receiveShadow = true; const b = mesh(new T.BoxGeometry(1.5, .28, 9.4), '#ffd27a', lat, .16, 0); b.receiveShadow = true; m.add(mud, b); [-1, 1].forEach(e => m.add(mesh(new T.BoxGeometry(1.52, .3, .3), '#ff8fc8', lat, .16, e * 4.4))); at(m, d, 0, 0); }
  else if (kind === 'gap') { m = new T.Group(); const mud = mesh(new T.PlaneGeometry(7.6, 11), new T.MeshLambertMaterial({ color: '#8a5f3c' }), 0, .055, 0, false); mud.rotation.x = -Math.PI / 2; m.add(mud); [-1, 1].forEach(e => { m.add(mesh(new T.BoxGeometry(1.5, .28, 4.1), '#ffd27a', lat, .16, e * 3.6), mesh(new T.BoxGeometry(1.52, .3, .3), '#ff8fc8', lat, .16, e * 1.7)); }); at(m, d, 0, 0); }
  else if (kind === 'roll') { m = new T.Group(); const l = log(7.6, .55); m.add(l); [-1, 0, 1].forEach(q => { const b = mesh(new T.TorusGeometry(.565, .05, 6, 16), '#ffd84d', q * 2.3, 0, 0, false); b.rotation.y = Math.PI / 2; m.add(b); const k = mesh(new T.BoxGeometry(.5, .14, .14), '#7a4a2a', q * 2.3 + .8, .55, 0, false); m.add(k); }); at(m, d, 0, .55); }
  else if (kind === 'tyre') { m = new T.Group(); [-1, 1].forEach(k => m.add(mesh(new T.CylinderGeometry(.15, .2, 5.4, 7), WOOD2, k * 4.5, 2.7, 0))); const beam = mesh(new T.CylinderGeometry(.14, .14, 9.4, 7), WOOD2, 0, 5.3, 0); beam.rotation.z = Math.PI / 2; const arm = new T.Group(); arm.position.y = 5.2; [-1, 1].forEach(k => arm.add(mesh(new T.CylinderGeometry(.04, .04, 3.4, 5), '#f4e2bd', k * .3, -1.7, 0))); const ty = mesh(new T.TorusGeometry(.72, .28, 10, 22), '#4a4458', 0, -4, 0); arm.add(ty, mesh(new T.TorusGeometry(.72, .1, 8, 22), '#ff8fc8', 0, -4, .24, false)); m.add(beam, arm); m.userData.arm = arm; at(m, d, 0, 0); }
  else if (kind === 'roo') { m = kangaroo(); at(m, d, 0, 0); }
  else if (kind === 'possum') { m = possum(); at(m, d, 0, 0); }
  else if (kind === 'owl') { m = owl(); at(m, d, lat, 2.1); }
  else if (kind === 'nut') { m = new T.Group(); const nut = new T.Group(); nut.add(mesh(ball(.8, .85, .8, 14), '#9c7b4d', 0, 0, 0), mesh(new T.CylinderGeometry(.5, .62, .4, 12), '#7c5f3a', 0, .72, 0), mesh(new T.CylinderGeometry(.09, .12, .5, 6), '#5f8f4f', 0, 1.1, 0)); nut.position.y = 11; const ring = mesh(new T.CircleGeometry(1.05, 22), new T.MeshBasicMaterial({ color: NIGHT ? '#ff8f6b' : '#8f3b52', transparent: true, opacity: .5 }), 0, .07, 0, false); ring.rotation.x = -Math.PI / 2; m.add(nut, ring); m.userData.nut = nut; at(m, d, lat, 0); }
  else if (kind === 'root' || kind === 'vine') { m = hanging(kind === 'vine'); at(m, d, 0, 0); }
  else if (kind === 'crystal') { m = new T.Group(); [[0, 0, 1.9, .5, 0], [.5, .2, 1.3, .36, -.35], [-.5, .1, 1.45, .38, .35], [.1, .5, 1, .32, .1]].forEach((q, i) => { const s = mesh(new T.ConeGeometry(q[3], q[2], 5), std({ color: ['#7fe9ff', '#c79bff', '#ff9ad8', '#9affd8'][i], emissive: ['#1f8fb0', '#6a36c0', '#b0307f', '#1f9f74'][i], emissiveIntensity: .7 }), q[0], q[2] / 2, q[1]); s.rotation.z = q[4]; m.add(s); }); at(m, d, lat, 0); }
  else if (kind === 'rock') { m = new T.Group(); m.add(mesh(new T.IcosahedronGeometry(.95, 1), '#8d93b8', 0, .6, 0), mesh(new T.IcosahedronGeometry(.5, 1), '#a4aacb', .7, .3, .4), mesh(ball(.7, .2, .6), '#74b56c', 0, 1.42, 0)); at(m, d, lat, 0); }
  else if (kind === 'wombat') { m = wombat(); at(m, d, lat, 0, lane > 0 ? .5 : -.5); }
  else if (kind === 'frog') { m = frog(); at(m, d, 0, 0); }
  else if (kind === 'bat' || kind === 'bird') { m = flyer(kind === 'bird'); at(m, d, lat, 2.1); }
  else if (kind === 'stream') { m = pool(8.8, 2.3); at(m, d, 0, 0); }
  else if (kind === 'stones' || kind === 'rocks') { m = pool(8.8, kind === 'stones' ? 11.4 : 9); (kind === 'stones' ? [-5, -3.6, -2.2, 2.2, 3.6, 5] : [-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9]).forEach((z, i) => m.add(mesh(new T.CylinderGeometry(.82, .95, .34, 9), i % 2 ? '#c5c9de' : '#b4b9d4', lat + (i % 2 ? .12 : -.12), .14, z))); at(m, d, 0, 0); }
  else if (kind === 'hole' || kind === 'chasm' || kind === 'tip') { m = new T.Group(); at(m, d, 0, 0); } // drawn by the bridge itself
  else if (kind === 'croc') { m = pool(8.8, 2.9); const c = crocodile(); c.position.set(.4, 0, 0); if (rnd() < .5) { c.rotation.y = Math.PI; c.position.x = -.4; } m.add(c); m.userData.jaw = c.userData.jaw; at(m, d, 0, WATERY.includes(wayAt(d)) ? .1 : 0); }
  else if (kind === 'raft') { m = pool(8.8, 9.4); const r = new T.Group(); for (let i = 0; i < 5; i++) { const l = mesh(new T.CylinderGeometry(.24, .24, 8.8, 8), i % 2 ? '#d9a566' : '#c98f52', -.88 + i * .44, .12, 0); l.rotation.x = Math.PI / 2; r.add(l); } [-3.2, 3.2].forEach(z => r.add(mesh(new T.BoxGeometry(2.3, .1, .26), '#f4e2bd', 0, .36, z))); [-1, 1].forEach(e => r.add(mesh(new T.BoxGeometry(2.3, .16, .22), '#ff8fc8', 0, .3, e * 4.3))); r.position.x = lat; m.add(r); m.userData.raft = r; at(m, d, 0, WATERY.includes(wayAt(d)) ? .1 : 0); }
  else if (kind === 'pad' || kind === 'padj') { m = new T.Group(); at(m, d, 0, 0); } // missing pads, drawn by the pond itself
  else if (kind === 'boulder') { m = new T.Group(); const b = mesh(new T.IcosahedronGeometry(.98, 1), std({ color: '#b5512f' }), 0, 0, 0); m.add(b); [[.6, .5, .5], [-.5, .6, -.5], [.1, -.7, .6], [-.6, -.3, .6]].forEach(q => m.add(mesh(ball(.3, .3, .3, 8), '#8f3f28', q[0], q[1], q[2], false))); at(m, d, lat, .95); }
  else if (kind === 'stone') { m = new T.Group(); const nut = new T.Group(); nut.add(mesh(new T.IcosahedronGeometry(.85, 0), '#c9603a', 0, 0, 0), mesh(new T.IcosahedronGeometry(.4, 0), '#e08a55', .55, .4, .2)); nut.position.y = 11; const ring = mesh(new T.CircleGeometry(1.05, 22), new T.MeshBasicMaterial({ color: '#7d1f3a', transparent: true, opacity: .5 }), 0, .07, 0, false); ring.rotation.x = -Math.PI / 2; m.add(nut, ring); m.userData.nut = nut; at(m, d, lat, 0); }
  else if (kind === 'emu') { m = emuBird(); at(m, d, 0, 0); }
  else if (kind === 'geyser') { m = new T.Group(); const jet = new T.Group(); [[.5, 4.4, .55], [.8, 3.2, .4], [.3, 5, .8]].forEach(q => { const c = new T.Mesh(new T.CylinderGeometry(q[0] * 1.5, q[0] * .7, q[1], 10, 1, true), new T.MeshBasicMaterial({ color: q[2] > .7 ? '#ffffff' : '#d3f6ff', transparent: true, opacity: q[2], side: T.DoubleSide, depthWrite: false })); c.position.y = q[1] / 2; jet.add(c); }); const cloud = new T.Mesh(ball(1.4, .7, 1.4, 12), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75, depthWrite: false })); cloud.position.y = 4.6; jet.add(cloud); m.add(mesh(new T.CylinderGeometry(.75, 1.15, .22, 14), '#e8823f', 0, .1, 0), mesh(new T.CylinderGeometry(.6, .6, .06, 14), '#3cc9d8', 0, .23, 0, false), jet); m.userData.jet = jet; at(m, d, lat, 0); }
  else if (kind === 'wind') { m = new T.Group(); const bush = new T.Group(); for (let i = 0; i < 9; i++) { const c = mesh(new T.ConeGeometry(.09, 1, 5), i % 2 ? '#b9b060' : '#8fa65a', 0, .45, 0); c.rotation.set(Math.sin(i * .7) * .9, 0, Math.cos(i * .7) * .9); bush.add(c); } bush.position.set(lane * 3.9, 0, 0); bush.scale.setScalar(1.5); m.add(bush); const gust = new T.Group(); for (let i = 0; i < 16; i++) { const q = i % 3 ? mesh(new T.BoxGeometry(1.9, .07, .07), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 }), 0, 0, 0, false) : mesh(ball(.2, .05, .12, 6), pick(['#e0632f', '#ffd166', '#8fa65a']), 0, 0, 0, false); q.userData = { x: i * .61, y: .5 + (i * 7 % 10) * .27, z: (i * 5 % 16) * .6 - 9 }; gust.add(q); } m.add(gust); m.userData.gust = gust; at(m, d, 0, 0); }
  else if (kind === 'arch') { m = new T.Group(); [-1, 1].forEach(k => { m.add(mesh(new T.IcosahedronGeometry(1.15, 0), '#c9603a', k * 4.7, .6, 0), mesh(new T.IcosahedronGeometry(.95, 0), '#d9713f', k * 4.7, 2, 0)); }); const top = mesh(new T.BoxGeometry(10.4, 1.05, 1.5, 6, 1, 1), new T.MeshLambertMaterial({ color: '#e08a55', flatShading: true }), 0, 2.72, 0); const q = top.geometry.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) > 0) q.setY(i, q.getY(i) + rough(q.getX(i), 1, 2) * .5 + .15); top.geometry.computeVertexNormals(); m.add(top); at(m, d, 0, 0); }
  else if (SEA) m = seaThing(kind, d, lat, lane);
  const need = { octo: 'dodge', jelly: 'dodge', door: 'dodge', mast: 'duck', jrow: 'jump', cask: 'steer', sandray: 'jump', canopy: 'duck', stalk: 'steer', seal: 'dodge', coral: 'steer', puffer: 'steer', turtle: 'dodge', clam: 'dodge', crab: 'dodge', stingray: 'jump', reef: 'jump', garland: 'duck', push: 'dodge', ring: 'gift', dolphin: 'gift', croc: 'jump', padj: 'jump', raft: 'beam', pad: 'steer', boulder: 'dodge', stone: 'dodge', emu: 'dodge', geyser: 'dodge', wind: 'dodge', arch: 'duck', root: 'duck', vine: 'duck', bat: 'duck', bird: 'duck', stream: 'jump', chasm: 'jump', hole: 'jump', stones: 'beam', rocks: 'beam', frog: 'dodge', tip: 'dodge', log: 'jump', long: 'jump', roll: 'jump', rope: 'duck', owl: 'duck', beam: 'beam', gap: 'beam', tyre: 'dodge', roo: 'dodge', possum: 'dodge', nut: 'dodge' }[kind] || 'steer';
  obs.push({ kind, d, d0: d, lane, lat, m, need, ph: rnd() * 6, half: kind === 'raft' ? 4.2 : kind === 'beam' || kind === 'rocks' ? 4 : kind === 'gap' || kind === 'stones' ? 5.5 : .4, gap: kind === 'gap' || kind === 'stones', fly: ['owl', 'bat', 'bird'].includes(kind), wide: ['mast', 'jrow', 'sandray', 'canopy', 'stingray', 'reef', 'garland', 'croc', 'padj', 'arch', 'long', 'rope', 'roll', 'root', 'vine', 'stream', 'chasm'].includes(kind), p0: m.position.clone(), r0: m.rotation.clone() });
}
function kangaroo() { const g = new T.Group(), b = '#c98a55', l = '#f0d3ab'; const body = mesh(ball(.48, .72, .5), b, 0, 1.15, 0); body.rotation.z = -.25; g.add(body, mesh(ball(.32, .5, .4), l, .2, 1.1, 0), mesh(ball(.34, .3, .28), b, .42, 2, 0), mesh(ball(.2, .16, .17), l, .72, 1.92, 0), mesh(ball(.07, .06, .07, 8), '#33224d', .9, 1.96, 0)); [-1, 1].forEach(k => { const e = mesh(ball(.1, .3, .07, 10), b, .3, 2.42, k * .16); e.rotation.x = k * .25; g.add(e, mesh(ball(.05, .07, .04, 8), '#33224d', .62, 2.08, k * .19, false), mesh(ball(.42, .17, .14, 12), b, .12, .2, k * .28), mesh(ball(.25, .34, .16, 12), b, -.1, .6, k * .32), mesh(ball(.09, .25, .08, 8), b, .5, 1.25, k * .24)); }); const t = mesh(new T.ConeGeometry(.2, 1.5, 8), b, -.85, .55, 0); t.rotation.z = 2.0; g.add(t); return g; }
function possum() { const g = new T.Group(), b = '#a8a0b8', l = '#f3e6ee'; g.add(mesh(ball(.7, .42, .42), b, 0, .5, 0), mesh(ball(.36, .34, .34), b, .75, .75, 0), mesh(ball(.17, .13, .15), l, 1.08, .68, 0), mesh(ball(.06, .06, .06, 8), '#ff8fb0', 1.24, .7, 0)); [-1, 1].forEach(k => { g.add(mesh(ball(.13, .2, .07, 10), '#ffc2d4', .68, 1.12, k * .22), mesh(ball(.08, .1, .06, 8), new T.MeshBasicMaterial({ color: '#fff3a0' }), .98, .86, k * .2, false), mesh(ball(.03, .06, .03, 6), '#33224d', 1.05, .86, k * .22, false)); [-.35, .4].forEach(x => g.add(mesh(ball(.12, .22, .11, 8), b, x, .2, k * .24))); }); const c2 = new T.CatmullRomCurve3([new T.Vector3(-.6, .5, 0), new T.Vector3(-1.1, .8, 0), new T.Vector3(-1.4, 1.3, 0), new T.Vector3(-1.15, 1.6, 0)]); g.add(mesh(new T.TubeGeometry(c2, 12, .1, 7), '#6f6784')); return g; }
function owl() { const g = new T.Group(), b = '#8d79c9', w = []; g.add(mesh(ball(.5, .55, .5), b, 0, 0, 0), mesh(ball(.34, .36, .2), '#f4e6d2', 0, -.08, .38)); [-1, 1].forEach(k => { g.add(mesh(ball(.17, .17, .08, 12), new T.MeshBasicMaterial({ color: '#fff3a0' }), k * .19, .2, .46, false), mesh(ball(.08, .09, .05, 8), '#33224d', k * .19, .2, .54, false)); const e = mesh(new T.ConeGeometry(.12, .3, 6), b, k * .3, .58, .1); g.add(e); const a = new T.Group(); a.position.set(k * .4, .1, 0); a.add(mesh(ball(.85, .09, .36, 14), '#7563b3', k * .75, 0, 0)); a.userData.k = k; w.push(a); g.add(a); }); const beak = mesh(new T.ConeGeometry(.08, .2, 6), '#ffb03a', 0, .06, .56); beak.rotation.x = 2.2; g.add(beak); g.userData.w = w; return g; }
const addGem = (d, lat, y) => gems.push({ d, lat, y: y || .95, on: true, c: pick(['#ff6fb8', '#a66bff', '#35c9d6']) });
// What can turn up between the stops, for each level and section. Every run is shuffled.
// log2/dbl leave one or two lanes free, zig is a slalom, jd is jump then duck, dj the other way round, jj two jumps
{
  const wild = SEA ? ['clam', 'crab'] : WET ? ['croc', 'frog'] : DRY ? ['boulder', 'emu'] : NIGHT ? ['owl', 'possum'] : ['tyre', 'roo'], [A1, B1] = wild;
  // one list for each part of the trail between two stops; speeds 1, 2 and 4 are played. Joeys (1) has no jump-then-duck pairs
  const LATE = ['turtle', 'stingray', 'rings', 'clam', 'crab', 'puffers', 'rg'], SEALIST = [0, [['coral', 'reef', 'garland', 'puffer', 'rings'], ['stingray', 'clam', 'coral', 'crab', 'rings'], ['turtle', 'stingray', 'rings', 'clam', 'crab', 'puffer', 'garland'], ['clam']], [['corals', 'reef', 'garland', 'puffer', 'rings'], ['stingray', 'clam', 'corals', 'crab', 'rings'], LATE, ['clam']], [['corals', 'stingray', 'garland', 'puffers', 'clam', 'rings'], ['stingray', 'clam', 'corals', 'crab', 'rg', 'rings'], LATE, ['clam']], [['corals', 'stingray', 'clam', 'puffers', 'rg', 'rings'], ['rays', 'clam', 'puffers', 'crab', 'rg', 'gr'], ['turtle', 'rays', 'clam', 'crab', 'puffers', 'gr', 'rg'], ['clam', 'rg']]];
  if (DEEP) SEALIST.splice(1, 4, ...[1, 2, 3, 4].map(q => q < 2 ? [['coral', 'octo', 'garland', 'jelly', 'rings'], ['jrow', 'clam', 'crys', 'octo', 'rings'], ['turtle', 'jelly', 'rings', 'puffer', 'crab', 'jrow', 'garland'], ['jelly']] : q < 3 ? [['corals', 'octo', 'garland', 'jelly', 'rings'], ['jrow', 'clam', 'crys', 'octo', 'rings'], ['turtle', 'jelly', 'rings', 'puffers', 'crab', 'jrow', 'rg'], ['jelly']] : [['corals', 'octo', 'jrow', 'jelly', 'rg', 'rings'], ['rays', 'jelly', 'cryz', 'octo', 'jrow', 'gr'], ['turtle', 'jelly', 'rays', 'clam', 'puffers', 'octo', 'rg'], ['jelly', 'rg']]));
  const POOL = {
    1: [['long', 'dbl', 'rope', 'log2'], ['long', 'dbl', 'rope', 'roll', 'beam', A1], ['roll', A1, 'zig', 'rope', 'log2', B1], ['roll', 'nut', B1, 'beam', 'zig', A1, 'long']],
    2: [['long', 'zig', 'rope', 'roll', A1], ['jd', A1, 'gap', 'roll', 'dbl', B1], ['nut', 'jj', B1, 'zig', A1, 'dj'], ['gap', 'jd', 'nut', B1, 'roll', 'zig', A1, 'jj']],
    3: [['zig', 'jd', 'roll', A1, 'nut'], ['gap', 'jj', B1, 'dj', 'zig', A1], ['nut', 'jd', B1, 'zig', 'roll', 'gap', A1], ['zig', 'jj', B1, 'dj', 'nut', 'gap', 'jd', A1, 'roll']],
    4: [['zig', 'jd', A1, 'nut', 'jj'], ['gap', 'jj', B1, 'dj', 'zig', A1, 'roll'], ['nut', 'jd', B1, 'zig', 'roll', 'gap', A1, 'jj'], ['zig', 'jj', B1, 'dj', 'nut', 'gap', 'jd', A1, 'roll']] }[run]
    // the harder trails: what belongs to the place takes over from some of the camp things
    .map((list, i) => WET ? list.map(k => k === 'nut' ? 'raft' : k === 'beam' ? 'rocks' : k === 'gap' ? 'stones' : k).concat(i % 2 ? 'raft' : run > 2 ? 'ss' : []) : DRY ? list.map(k => k === 'nut' ? 'stone' : k === 'rope' ? 'arch' : k === 'roll' ? 'wind' : k).concat(i ? 'stone' : []) : SEA ? SEALIST[run][i] : list);
  const GAP = [0, 14, 13.5, 13, 13.5][run], ZIG = [0, 12, 10.5, 10, 10.6][run], COMBO = [0, 10.5, 9.5, 9.5, 10.4][run], others = l => [-1, 0, 1].filter(x => x !== l);
  const shuffled = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const line = (d, lane, n) => { for (let i = 0; i < n; i++) addGem(d + i * 1.7, lane * LANE); }, arc = (d, lane) => [-1.6, 0, 1.6].forEach(o => addGem(d + o, lane * LANE, o ? 1.9 : 2.4));
  let free = 0;
  const wall = (d, open, kind) => others(open).forEach(l => addOb(kind || (SEA ? 'coral' : NIGHT && rnd() < .5 ? 'shroom' : DRY ? 'rock' : 'barrel'), d, l));
  const turns = (d, kind) => { const o = pick([-1, 0, 1]), at0 = obs.length; others(o).forEach(l => addOb(kind, d, l)); obs[at0 + 1].ph = obs[at0].ph + Math.PI; free = o; line(d - 1, o, 2); return 1; };
  const make = {
    long: d => { addOb('long', d, 0); arc(d, free); return 0; }, rope: d => { addOb('rope', d, 0); line(d + 1.6, free, 2); return 0; },
    log2: d => { const o = pick([-1, 0, 1]); others(o).forEach(l => addOb('log', d, l)); free = o; line(d - .8, o, 3); return 0; },
    dbl: (d, kind) => { free = pick(others(free)); wall(d, free, kind); line(d - .8, free, 3); return 0; },
    zig: (d, kind) => { const n = run === 1 ? 2 : run < 4 ? 3 : 4; for (let i = 0; i < n; i++) { free = free === 0 ? pick([-1, 1]) : i && rnd() < .3 && run > 1 ? free : 0; wall(d + i * ZIG, free, kind); line(d + i * ZIG - .8, free, 2); } return (n - 1) * ZIG; },
    beam: d => { free = pick([-1, 0, 1]); addOb('beam', d + 4, free); [-3, -1, 1, 3].forEach(o => addGem(d + 4 + o, free * LANE, 1.25)); return 9; },
    gap: d => { free = pick([-1, 0, 1]); addOb('gap', d + 5, free); arc(d + 5, free); return 11; },
    roll: d => { addOb('roll', d, 0); return 1; }, tyre: d => { addOb('tyre', d, 0); line(d + 2, pick([-1, 0, 1]), 2); return 1; }, owl: d => { addOb('owl', d, free); line(d - 1, free, 2); return 1; },
    roo: d => { addOb('roo', d, 0); return 1; }, possum: d => { addOb('possum', d, 0); return 1; },
    nut: d => { const o = pick([-1, 0, 1]); (run === 1 ? [pick(others(o))] : others(o)).forEach(l => addOb('nut', d, l)); free = o; line(d - .5, o, 2); return 1; },
    jd: d => { addOb('long', d, 0); arc(d, free); addOb(DRY ? 'arch' : 'rope', d + COMBO, 0); return COMBO; }, dj: d => { addOb(DRY ? 'arch' : 'rope', d, 0); addOb('long', d + COMBO, 0); arc(d + COMBO, free); return COMBO; },
    jj: d => { [0, 1].forEach(i => { addOb('long', d + i * (COMBO + .8), 0); arc(d + i * (COMBO + .8), free); }); return COMBO + .8; },
    // under the sea. rings are a gift for keeping to a line; a dolphin carries her over 45 metres with nothing in the way
    coral: d => make.dbl(d, 'coral'), corals: d => make.zig(d, 'coral'), puffer: d => make.dbl(d, 'puffer'), puffers: d => make.zig(d, 'puffer'), reef: d => { addOb('reef', d, 0); arc(d, free); return 0; }, garland: d => { addOb('garland', d, 0); line(d + 1.6, free, 2); return 0; },
    stingray: d => { addOb('stingray', d, 0); return 1; }, rays: d => { [0, 1].forEach(i => addOb('stingray', d + i * (COMBO + 3), 0)); return COMBO + 4; }, crab: d => { addOb('crab', d, 0); return 1; }, push: d => { addOb('push', d + 3, pick([-1, 1])); return 5; }, turtle: d => { free = pick(others(free)); others(free).forEach((l, i) => addOb('turtle', d + (i && run < 3 ? 3 : 0), l)); line(d - .8, free, 3); return 3; },
    clam: d => { const o = pick([-1, 0, 1]), at0 = obs.length; others(o).forEach(l => addOb('clam', d, l)); obs[at0 + 1].ph = obs[at0].ph + Math.PI; free = o; line(d - 1, o, 2); return 1; },
    rings: d => { let l = pick([-1, 0, 1]); for (let i = 0; i < 5; i++) { addOb('ring', d + i * 5.2, l); if (i % 2) l = clamp(l + pick([-1, 1]), -1, 1); } free = l; return 21; },
    rg: d => { addOb('reef', d, 0); arc(d, free); addOb('garland', d + COMBO, 0); return COMBO; }, gr: d => { addOb('garland', d, 0); addOb('reef', d + COMBO, 0); arc(d + COMBO, free); return COMBO; },
    // the deep: a door or a jellyfish that is in the way half of the time, two of them taking turns
    octo: d => { addOb('octo', d, 0); return 1; }, jrow: d => { addOb('jrow', d, 0); arc(d, free); return 0; }, mast: d => { addOb('mast', d, 0); line(d + 1.6, free, 2); return 0; }, cask: d => make.dbl(d, 'cask'), casks: d => make.zig(d, 'cask'),
    jelly: d => turns(d, 'jelly'), door: d => turns(d, 'door'),
    ride: d => { addOb('dolphin', d, free); for (let i = 0; i < 9; i++) { const l = Math.round(Math.sin(i * .9) * 1.2); addOb('ring', d + 8 + i * 4.2, clamp(l, -1, 1)); } return 45; },
    sandray: d => { addOb('sandray', d, 0); arc(d, free); return 0; }, sandrays: d => { [0, 1].forEach(i => { addOb('sandray', d + i * (COMBO + .8), 0); arc(d + i * (COMBO + .8), free); }); return COMBO + .8; }, canopy: d => { addOb('canopy', d, 0); line(d + 1.6, free, 2); return 0; }, stalk: d => make.dbl(d, 'stalk'), stalks: d => make.zig(d, 'stalk'), seal: d => { addOb('seal', d, 0); return 1; }, cc: d => { addOb('canopy', d, 0); addOb('canopy', d + COMBO, 0); return COMBO; }, sc: d => { addOb('reef', d, 0); arc(d, free); addOb('canopy', d + COMBO, 0); return COMBO; },
    // tunnel
    bat: d => { addOb('bat', d, free); line(d - 1, free, 2); return 1; }, root: d => { addOb('root', d, 0); line(d + 1.6, free, 2); return 0; }, crys: d => make.dbl(d, 'crystal'), cryz: d => make.zig(d, 'crystal'), jr: d => { addOb('long', d, 0); arc(d, free); addOb('root', d + COMBO, 0); return COMBO; },
    // waterfall
    stream: d => { addOb('stream', d, 0); arc(d, free); return 0; }, rock: d => make.dbl(d, 'rock'), rockz: d => make.zig(d, 'rock'), frog: d => { addOb('frog', d, 0); return 1; }, ss: d => { [0, 1].forEach(i => { addOb('stream', d + i * (COMBO + .8), 0); arc(d + i * (COMBO + .8), free); }); return COMBO + .8; },
    rocks: d => { free = pick([-1, 0, 1]); addOb('rocks', d + 4, free); [-3, -1, 1, 3].forEach(o => addGem(d + 4 + o, free * LANE, 1.25)); return 9; }, stones: d => { free = pick([-1, 0, 1]); addOb('stones', d + 5, free); arc(d + 5, free); return 11; },
    // swinging bridge: a tip slides her one lane towards the low side
    tip: d => { addOb('tip', d + 5, pick([-1, 1])); return 8; }, hole: d => make.dbl(d, 'hole'), holez: d => make.zig(d, 'hole'), chasm: d => { addOb('chasm', d, 0); arc(d, free); return 0; }, bird: d => { addOb('bird', d, free); return 1; },
    // Creek Trail. A raft drifts between the lanes and stays put once she is close
    croc: d => { addOb('croc', d, 0); arc(d, free); return 0; }, crocs: d => { [0, 1].forEach(i => { addOb('croc', d + i * (COMBO + .8), 0); arc(d + i * (COMBO + .8), free); }); return COMBO + .8; }, raft: d => { addOb('raft', d + 4.5, pick([-1, 0, 1])); free = 0; return 10; },
    pad: d => make.dbl(d, 'pad'), padz: d => make.zig(d, 'pad'), padj: d => { addOb('padj', d, 0); arc(d, free); return 0; }, padjj: d => { [0, 1].forEach(i => { addOb('padj', d + i * (COMBO + .8), 0); arc(d + i * (COMBO + .8), free); }); return COMBO + .8; },
    // Rocky Trail. Boulders roll towards her, so they start further on; the wind works like a tip of the bridge
    boulder: d => { const o = pick([-1, 0, 1]); (run === 1 ? [pick(others(o))] : others(o)).forEach(l => addOb('boulder', d + 8, l)); free = o; line(d - 1, o, 2); return 8; }, emu: d => { addOb('emu', d, 0); return 1; }, arch: d => { addOb('arch', d, 0); line(d + 1.6, free, 2); return 0; },
    stone: d => { const o = pick([-1, 0, 1]); (run === 1 ? [pick(others(o))] : others(o)).forEach(l => addOb('stone', d, l)); free = o; line(d - .5, o, 2); return 1; }, wind: d => { addOb('wind', d + 5, pick([-1, 1])); return 8; },
    // two hot springs take turns, so one of them is always shooting
    geyser: d => { const o = pick([-1, 0, 1]), at0 = obs.length; others(o).forEach(l => addOb('geyser', d, l)); obs[at0 + 1].ph = obs[at0].ph + Math.PI; free = o; line(d - 1, pick([-1, 0, 1]), 3); return 1; },
    // fern forest
    wom: d => make.dbl(d, 'wombat'), womz: d => make.zig(d, 'wombat'), vine: d => { addOb('vine', d, 0); line(d + 1.6, free, 2); return 0; }, jv: d => { addOb('long', d, 0); arc(d, free); addOb('vine', d + COMBO, 0); return COMBO; } };
  const ROUTE = {
    ship: [0, ['cask', 'door', 'mast', 'octo'], ['cask', 'door', 'mast', 'octo', 'casks'], ['casks', 'door', 'mast', 'octo', 'door'], ['casks', 'door', 'mast', 'octo', 'door']], jelly: [0, ['jelly', 'crys', 'jrow', 'jelly'], ['jelly', 'cryz', 'jrow', 'jelly', 'crys'], ['cryz', 'jelly', 'jrow', 'jelly', 'crys'], ['cryz', 'jelly', 'jrow', 'jelly', 'cryz']],
    whale: [0, ['rings', 'push', 'stingray', 'rings'], ['rings', 'push', 'stingray', 'corals', 'rings'], ['rings', 'push', 'rays', 'corals', 'garland'], ['rings', 'push', 'rays', 'corals', 'garland']], race: [0, ['ride', 'rings', 'turtle', 'rings'], ['ride', 'rings', 'turtle', 'puffer', 'garland'], ['ride', 'rings', 'puffers', 'rg', 'turtle'], ['ride', 'rings', 'puffers', 'rg', 'turtle']],
    sands: [0, ['sandray', 'crab', 'clam', 'sandray'], ['sandray', 'crab', 'clam', 'sandrays', 'rings'], ['sandrays', 'crab', 'clam', 'sandray', 'rays'], ['sandrays', 'crab', 'clam', 'rays', 'sandray']], kelp: [0, ['canopy', 'stalk', 'seal', 'canopy'], ['canopy', 'stalks', 'seal', 'sc', 'stalk'], ['stalks', 'cc', 'seal', 'sc', 'stalk'], ['stalks', 'cc', 'seal', 'sc', 'stalks']],
    coral: [0, ['garland', 'coral', 'crab', 'coral'], ['garland', 'corals', 'crab', 'rg', 'puffer'], ['corals', 'rg', 'crab', 'puffers', 'garland'], ['corals', 'rg', 'crab', 'puffers', 'gr']], current: [0, ['turtle', 'push', 'turtle', 'ride'], ['ride', 'turtle', 'push', 'turtle', 'push'], ['ride', 'turtle', 'push', 'turtle', 'stingray'], ['ride', 'turtle', 'push', 'turtle', 'rays']],
    tunnel: [0, ['bat', 'crys', 'root', 'crys'], ['bat', 'cryz', 'root', 'crys', 'jr'], ['cryz', 'bat', 'jr', 'root', 'cryz'], ['cryz', 'bat', 'jr', 'root', 'cryz', 'crys']], falls: [0, ['stream', 'rocks', 'rock', 'frog'], ['stones', 'stream', 'rockz', 'frog', 'ss'], ['stones', 'ss', 'rockz', 'frog', 'stream'], ['stones', 'ss', 'rockz', 'frog', 'ss']],
    bridge: [0, ['hole', 'tip', 'chasm', 'hole'], ['tip', 'holez', 'chasm', 'bird', 'hole', 'tip'], ['holez', 'tip', 'chasm', 'bird', 'tip', 'holez'], ['holez', 'tip', 'chasm', 'bird', 'tip', 'holez']], ferns: [0, ['wom', 'vine', 'long', 'roo'], ['womz', 'vine', 'roo', 'jv', 'wom'], ['womz', 'jv', 'roo', 'vine', 'jj'], ['womz', 'jv', 'roo', 'jj', 'jv']],
    lily: [0, ['pad', 'frog', 'padj', 'pad'], ['padz', 'frog', 'padj', 'pad', 'bird'], ['padz', 'padjj', 'frog', 'bird', 'padz'], ['padz', 'padjj', 'bird', 'frog', 'padz', 'padj']],
    swamp: [0, ['croc', 'raft', 'root', 'dbl'], ['croc', 'raft', 'jr', 'raft', 'zig'], ['raft', 'crocs', 'root', 'zig', 'raft'], ['raft', 'crocs', 'zig', 'jr', 'raft', 'croc']],
    canyon: [0, ['boulder', 'arch', 'wind', 'rock'], ['boulder', 'wind', 'stone', 'arch', 'rockz'], ['boulder', 'stone', 'wind', 'jd', 'rockz'], ['boulder', 'wind', 'stone', 'rockz', 'jd', 'boulder']],
    steam: [0, ['geyser', 'stream', 'rock', 'emu'], ['geyser', 'ss', 'emu', 'rockz', 'geyser'], ['geyser', 'emu', 'ss', 'geyser', 'rockz'], ['geyser', 'ss', 'emu', 'rockz', 'geyser', 'jj']] };
  const BENDS = [0, ['dbl', 'long', 'rope'], ['dbl', 'roll', 'rope', 'log2'], ['dbl', 'roll', 'jd', 'rope'], ['zig', 'roll', 'jd', 'dj']][run].map(k => SEA ? { dbl: 'coral', long: 'reef', rope: 'garland', roll: 'stingray', log2: 'coral', jd: 'rg', dj: 'gr', zig: 'corals' }[k] : DRY && k === 'rope' ? 'arch' : k);
  // fills the trail from a to b; what doesn't fit is taken out again
  const fill = (a, b, list) => { let bag = [], prev = '', d = a, misses = 0; free = 0;
    while (d < b && misses < 4) { if (!bag.length) { bag = shuffled(list); if (misses < 1 && bag.includes('ride') && d < a + 1) { bag = ['ride', ...bag.filter(q => q !== 'ride')]; } else bag = bag.filter(q => q !== 'ride'); if (bag[0] === prev) bag.push(bag.shift()); } const k = bag.shift(), before = obs.length, had = gems.length, len = make[k](d); prev = k;
      if (d + len > b + 3) { obs.splice(before).forEach(o => o.m.removeFromParent()); gems.length = had; misses++; continue; } d += len + GAP; } };
  [[SEA ? 47 : 25, STOPS[0] - 14], [STOPS[0] + 20, STOPS[1] - 14], [CREEK + 19, STOPS[2] - 14], [STOPS[2] + 20, STOPS[3] - 14]].forEach((s, si) => {
    const f = FORKS.find(q => q.d > s[0] && q.d < s[1]); fill(s[0], f ? f.d - 11 : s[1], POOL[si]); if (!f) return;
    // both routes get their own obstacles and gems, kept aside until she has turned
    [-1, 1].forEach(k => onSide(k, () => { const o0 = obs.length, g0 = gems.length; fill(f.d + 32, f.from - 8, BENDS); fill(f.from + 7, f.to - 7, ROUTE[f.way[k]][run]); fill(f.to + 8, f.end - 5, BENDS);
      f['obs' + k] = obs.splice(o0); f['obs' + k].forEach(o => { o.m.visible = false; }); f['gems' + k] = gems.slice(g0); f['gems' + k].forEach(g => { g.on = false; g.route = f.i + ':' + k; }); if (deck && f === deck.f && k === deck.k) f['obs' + k].forEach(o => { if (o.kind === 'hole' || o.kind === 'chasm') deck.rows.forEach(p => { if (Math.abs(p.d - o.d) < 1.2 && (o.kind === 'chasm' || p.l === o.lane)) p.hole = o; }); });
      if (pads && f === pads.f && k === pads.k) f['obs' + k].forEach(o => { if (o.kind === 'pad' || o.kind === 'padj') pads.rows.forEach(p => { if (Math.abs(p.d - o.d) < 1.65 && (o.kind === 'padj' || p.l === o.lane)) p.hole = o; }); }); })); });
  for (let i = gems.length - 1; i >= 0; i--) if (STOPS.some(q => gems[i].d > q - 9 && gems[i].d < q + 2)) gems.splice(i, 1);
}
const gemMesh = new T.InstancedMesh((() => { const g = new T.OctahedronGeometry(.36, 0); g.scale(1, 1.25, 1); return g; })(), K.soft({ color: '#ffffff', roughness: .12, metalness: .1, rim: 1.1, rimColor: '#ffffff', emissive: '#7a3fa0', emissiveIntensity: .35, flatShading: true }), gems.length); gemMesh.frustumCulled = false; { const c = new T.Color(); gems.forEach((g, i) => gemMesh.setColorAt(i, c.set(g.c))); } scene.add(gemMesh);
const bits = Array.from({ length: 36 }, () => { const m = new T.Mesh(new T.OctahedronGeometry(.12, 0), new T.MeshBasicMaterial({ color: '#ffd84d' })); m.visible = false; m.userData = { t: 9, v: new T.Vector3() }; scene.add(m); return m; }); let bitN = 0;
let bonus = 0;
const count = () => gems.filter(g => !g.route || FORKS.some(f => g.route === f.i + ':' + f.took)).length;
function burst(p, colours, n, up) { for (let i = 0; i < n; i++) { const m = bits[bitN++ % bits.length]; m.visible = true; m.position.copy(p); m.material.color.set(colours[i % colours.length]); m.userData.t = 0; const a = Math.random() * 6.3, s = 1.5 + Math.random() * 2.5; m.userData.v.set(Math.cos(a) * s, (up || 3) + Math.random() * 2.5, Math.sin(a) * s); } }

// ---------- Anna's unicorn ----------
const U = K.unicorn({ mane: opts.mane, horn: opts.horn, acc: opts.acc, scarf: true }), { group: uni, rig, neck, head, tail, legs, wings } = U; scene.add(uni);
const rider = SEA ? SL.dolphin() : null; if (rider) { rider.group.scale.setScalar(1.7); rider.group.visible = false; scene.add(rider.group); }
const hornGlow = K.halo('#ffe9a0', 1.5, 0); hornGlow.position.set(0, 1, -.42); head.add(hornGlow);
let helmet = null, over = SEA ? 1 : 0; // over: 1 when the camera is above the water
if (SEA) { helmet = new T.Mesh(new T.SphereGeometry(.98, 30, 22), SL.bubbleMat); helmet.position.set(0, .06, 0); helmet.renderOrder = 3; head.add(helmet); hornGlow.visible = DEEP; }

// ---------- playing ----------
const S = { d: 0, lat: 0, lane: 0, y: 0, vy: 0, duck: 0, v: 0, slow: 0, mode: 'wait', next: 0, gems: 0, bumps: 0, t: 0, walk: 0, stopK: 0, atFork: false, tilt: 0, joy: 0, think: 0, hint: null, tumble: 0, face: 0, hearts: 3, lost: 0, safe: 0, mt: 0, wait: 0, fails: [0, 0, 0, 0], ride: -1, dive: 0 };
const seen = new Set(opts.seen || []), clear = { jump: SPEED * VJ / GRAV + .1, duck: SPEED * .42, steer: 11, beam: 14, dodge: 0 };
const ends = { left: ['steer', 'beam'], right: ['steer', 'beam'], jump: ['jump'], duck: ['duck'] };
function input(a) {
  if (S.mode === 'fork') { if ((a === 'left' || a === 'right') && S.wait <= 0 && on.turn) on.turn(a); return; }
  if (S.mode !== 'run' || !ends[a]) return;
  // while a hint shows, only a move that helps counts; anything else shows the way again
  if (S.hint) { if (!ends[a].includes(S.hint.need)) return; const w = S.hint; if (a === 'left' || a === 'right') { const lane = clamp(S.lane + (a === 'left' ? -1 : 1), -1, 1), open = openLanes(w); if (open.length && !open.includes(lane)) { if (Math.abs(lane - open[0]) < Math.abs(S.lane - open[0])) S.lane = lane; on.hint && on.hint(w.need, Math.sign(open[0] - S.lane) || 1); return; } S.lane = lane; } endHint(); if (a === 'left' || a === 'right') { on.hop && on.hop('steer'); return; } }
  if (a === 'left') S.lane = Math.max(-1, S.lane - 1); else if (a === 'right') S.lane = Math.min(1, S.lane + 1);
  else if (a === 'jump') { if (S.y <= .01) { S.vy = VJ; S.duck = 0; on.hop && on.hop('jump'); } } else if (a === 'duck') { S.duck = .95; if (S.y > .1) S.vy = Math.min(S.vy, -VJ); on.hop && on.hop('duck'); }
}
// the lanes that get her past this obstacle, nearest first
const openLanes = o => (o.need === 'beam' ? [o.lane] : [-1, 0, 1].filter(l => !obs.some(q => q.need === 'steer' && !q.gone && Math.abs(q.d - o.d) < 1 && q.lane === l))).sort((a, b) => Math.abs(a - S.lane) - Math.abs(b - S.lane));
function endHint() { const k = S.hint.need; S.hint = null; seen.add(k); on.hintDone && on.hintDone(k); }
function bump(o) {
  o.hit = true; if (S.safe > 0) return; S.bumps++; S.lost++; S.hearts--; S.safe = 1.5; S.slow = .75; S.tumble = .5; burst(place(S.d + .8, S.lat, 1), ['#ffd84d', '#ffffff'], 8);
  if (['log', 'long', 'barrel', 'shroom', 'roll', 'nut', 'stone', 'boulder'].includes(o.kind)) o.kick = .001; on.bump && on.bump(o.kind, S.hearts);
  if (S.hearts <= 0) { S.mode = 'faint'; S.wait = 1.5; S.fails[S.next]++; if (S.hint) endHint(); on.faint && on.faint(); }
}
// out of hearts: back to the last reading stop or the last turn, with full hearts, the same gems and the same obstacles
function again() {
  const f = FORKS.find(q => q.took && q.d < STOPS[S.next] && q.d > (STOPS[S.next - 1] || 0)), from = f ? f.d + 5 : S.next === 0 ? 4 : S.next === 2 ? CREEK + 8 : STOPS[S.next - 1] + 6; Object.assign(S, { d: from, lat: 0, lane: 0, y: 0, vy: 0, v: 3, duck: 0, slow: 0, hearts: 3, safe: 1.5, mode: 'run' }); fresh = true;
  // each extra try in the same part has fewer obstacles, so nobody gets stuck
  const n = S.fails[S.next], to = STOPS[S.next]; let i = 0;
  obs.forEach(o => { if (o.d0 < from || o.kind === 'ring' && o.hit) return; const skip = o.d0 < to && i++ % 4 < n - 1; Object.assign(o, { done: false, hit: false, d: o.d0, kick: 0, gone: false, thud: false, fall: 0, told: true }); if (o.fly) o.lat = o.lane * LANE; o.m.visible = true; o.m.position.copy(o.p0); o.m.rotation.copy(o.r0); if (o.m.userData.nut) o.m.userData.nut.position.y = 11; if (skip) { o.done = o.gone = true; o.m.visible = false; } }); on.back && on.back(S.hearts);
}
// where a crossing animal or the tyre will be at moment t
const sway = (o, t) => o.kind === 'tyre' ? Math.sin(o.ph + t * [0, 1.7, 2, 2.3, 2.5][run]) * 2.5 : (() => { const w = 4.7, v = (o.kind === 'seal' ? [0, 3, 3.8, 4.4, 4.8] : o.kind === 'possum' ? [0, 3.6, 4.6, 5.4, 6] : o.kind === 'emu' ? [0, 4, 5.2, 6.2, 6.8] : o.kind === 'frog' ? [0, 2.6, 3.4, 4, 4.4] : [0, 2.8, 3.6, 4.2, 4.6])[run], q = (o.ph * 3 + t * v) % (4 * w); return q < 2 * w ? q - w : 3 * w - q; })();
const TOLD = ['sandray', 'stingray', 'puffer', 'ring', 'dolphin', 'croc', 'raft', 'pad', 'padj', 'owl', 'roll', 'gap', 'bat', 'bird', 'stream', 'hole', 'chasm', 'stones', 'rocks', 'wombat', 'crystal'];
// still: she is waiting or reading, so nothing comes closer, falls or gives a tip until she runs again
function moveObs(dt, still) {
  S.mt += dt; const t = S.mt;
  for (const o of obs) { const gone = o.d - S.d; if (gone < -14 || gone > 60 || o.kick) continue; const h = -heading(o.d);
    if (SEA && moveSea(o, dt, still, t, gone, h)) continue;
    if (o.kind === 'roll' && !still && !o.done && gone < 30) { o.d -= [0, 2.6, 3.4, 4.2, 4.6][run] * dt; place(o.d, 0, .55, o.m.position); o.m.rotation.set(0, -heading(o.d), 0); o.spin = (o.spin || 0) + dt * 6; o.m.rotateX(o.spin); }
    else if (o.kind === 'tyre') { o.lat = sway(o, t); o.m.userData.arm.rotation.z = Math.asin(clamp(o.lat / 4, -1, 1)); }
    else if (o.kind === 'roo' || o.kind === 'possum' || o.kind === 'frog' || o.kind === 'emu') { const x = sway(o, t), right = sway(o, t + .02) > x; o.lat = x; const hop = o.kind !== 'possum' ? Math.abs(Math.sin(t * 5 + o.ph)) * .75 : Math.abs(Math.sin(t * 14)) * .08; place(o.d, x, hop, o.m.position); o.m.rotation.set(0, h + (right ? 0 : Math.PI), o.kind === 'roo' ? (Math.cos(t * 10) * .1) : 0); if (o.kind === 'emu') { o.m.position.y *= .25; o.m.userData.legs.forEach(l => { l.rotation.z = Math.sin(t * 15) * .7 * l.userData.k; }); } }
    else if (o.fly) { if (!still && !o.done && gone < 32) o.d -= [0, 2.6, 3.6, 4.6, 5][run] * dt; if (gone > 9) o.lat += (S.lat - o.lat) * Math.min(1, dt * 1.5); if (o.done) o.fall = (o.fall || 0) + dt * 13; place(o.d, o.lat, 2.15 + Math.sin(t * 3) * .1 + (o.fall || 0), o.m.position); o.m.rotation.set(0, h, Math.sin(t * 2) * .1); o.m.userData.w.forEach(w => { w.rotation.z = w.userData.k * Math.sin(t * 11) * .55; }); }
    else if (o.kind === 'boulder') { if (!still && gone < 34 && gone > -10) { o.d -= [0, 2.4, 3.2, 3.9, 4.3][run] * dt; o.spin = (o.spin || 0) + dt * 5; } place(o.d, o.lat, .95, o.m.position); o.m.rotation.set(0, -heading(o.d), 0); o.m.rotateX(o.spin || 0); }
    else if (o.kind === 'croc') o.m.userData.jaw.rotation.z = .12 + Math.abs(Math.sin(t * 3 + o.ph)) * .55;
    else if (o.kind === 'raft') { if (gone > o.half + SPEED * 1.15) { const q = (t * [0, .55, .7, .85, .95][run] + o.ph) % 4; o.lane = [-1, 0, 1, 0][Math.floor(q)]; o.aim = o.lane * LANE; } if (o.aim === undefined) o.aim = o.lat; o.lat += (o.aim - o.lat) * Math.min(1, dt * 7); o.m.userData.raft.position.x = o.lat; }
    else if (o.kind === 'geyser') { const q = Math.sin(o.ph + t * [0, 1.5, 1.9, 2.3, 2.6][run]); o.hot = q > -.1; o.m.userData.jet.scale.set(1, clamp(q * 2.5 + .35, .04, 1), 1); o.m.userData.jet.position.y = .2; }
    else if (o.kind === 'wind') { o.m.userData.gust.visible = gone > -4 && gone < 26; o.m.userData.gust.children.forEach(c => { const u = c.userData; c.position.set((((u.x + t * 9) % 11) - 5.5) * o.lane, u.y, u.z); }); }
    else if (o.kind === 'nut' || o.kind === 'stone') { const n = o.m.userData.nut; n.visible = !!o.fall; if (!still && gone < SPEED * 1.75) { o.fall = (o.fall || 0) + dt; n.position.y = Math.max(.8, 11 - 16 * o.fall * o.fall); if (n.position.y <= .8 && !o.thud) { o.thud = true; if (Math.abs(gone) < 30) on.hop && on.hop('thud'); } n.rotation.z = n.position.y > .8 ? o.fall * 3 : 0; } }
    if (!still && !o.told && gone < SPEED * 2.6 && gone > 0 && (o.need === 'dodge' || TOLD.includes(o.kind)) && !seen.has('tip-' + o.kind)) { seen.add('tip-' + o.kind); on.tip && on.tip(o.kind); }
  }
}
// the sea creatures on the trail; true when nothing else has to move it
function moveSea(o, dt, still, t, gone, h) {
  const c = o.m.userData.c, k = o.kind; if (c && c.anim) c.anim(t + o.ph);
  const tell = () => { if (!still && !o.told && gone < SPEED * 2.6 && gone > 0 && !seen.has('tip-' + k)) { seen.add('tip-' + k); on.tip && on.tip(k); } };
  if (k === 'stingray') { if (!still && !o.done && gone < 32) o.d -= [0, 1.8, 2.6, 3.4, 3.8][run] * dt; place(o.d, 0, .7 + Math.sin(t * 1.6 + o.ph) * .12, o.m.position); o.m.rotation.y = -heading(o.d); }
  else if (k === 'sandray') { const u = smooth(15, 6.5, gone); place(o.d, 0, mix(.02, .8, u) + Math.sin(t * 1.6 + o.ph) * .1 * u, o.m.position); o.m.rotation.y = -heading(o.d); o.m.scale.y = mix(.3, 1, u); if (u > .05 && !o.puff) { o.puff = true; burst(place(o.d, 0, .3), ['#f3d99a', '#ffe9b8'], 8, 1.6); } }
  else if (k === 'octo') { o.lat = sway(o, t); place(o.d, o.lat, 1.15 + Math.sin(t * 2 + o.ph) * .2, o.m.position); o.m.rotation.y = h; }
  else if (k === 'jelly') { const q = Math.sin(o.ph + t * [0, 1.3, 1.6, 2, 2.2][run]); o.hot = q < .15; place(o.d, o.lat, 2.6 + q * 1.5, o.m.position); }
  else if (k === 'door') { const q = Math.sin(o.ph + t * [0, 1.3, 1.6, 2, 2.2][run]); o.hot = q < .1; o.m.userData.door.rotation.y = 1.75 * clamp(q * 3 + .35, 0, 1); }
  else if (k === 'seal') { const x = sway(o, t), right = sway(o, t + .02) > x; o.lat = x; place(o.d, x, 1.05 + Math.sin(t * 2.2 + o.ph) * .25, o.m.position); o.turn = (o.turn === undefined ? 0 : o.turn) + ((right ? -1 : 1) - (o.turn || 0)) * Math.min(1, dt * 6); o.m.rotation.y = h + o.turn * Math.PI / 2; }
  else if (k === 'turtle') { if (!still && gone < 20) o.d += [0, 1, 1.2, 1.4, 1.5][run] * dt; place(o.d, o.lat, 1.2 + Math.sin(t * 2 + o.ph) * .15, o.m.position); o.m.rotation.y = -heading(o.d); }
  else if (k === 'puffer') { const p = smooth(24, 9, gone); c.group.scale.setScalar(.6 + .55 * p); o.m.position.y = 1.15 + Math.sin(t * 2 + o.ph) * .12; }
  else if (k === 'crab') { o.lat = sway(o, t); place(o.d, o.lat, 0, o.m.position); o.m.rotation.y = h; }
  else if (k === 'clam') { const q = Math.sin(o.ph + t * [0, 1.4, 1.8, 2.2, 2.5][run]); o.hot = q > -.1; c.open(clamp(q * 2.2 + .3, 0, 1)); }
  else if (k === 'push') { const f = o.m.userData.flow; f.m.visible = gone > -4 && gone < 28; f.list.forEach((q, i) => { dummy.position.set((((q.x + t * 8) % 12) - 6) * o.lane, q.y + Math.sin(t * 3 + i) * .1, q.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(q.l, .05, .05); dummy.updateMatrix(); f.m.setMatrixAt(i, dummy.matrix); }); f.m.instanceMatrix.needsUpdate = true; }
  else if (k === 'ring') { if (!o.hit) { o.m.scale.setScalar(1 + Math.sin(t * 3 + o.ph) * .05); o.m.children[0].rotation.z = t; } else { o.pop = (o.pop || 0) + dt * 3; o.m.scale.setScalar(1 + o.pop); if (o.pop > .8) o.gone = true; } }
  else if (k === 'dolphin') { if (S.ride <= 0 && !o.gone) { o.m.position.y = 1.2 + Math.sin(t * 2.4) * .25; } }
  else if (k === 'mast' || k === 'jrow') { /* only a tip */ }
  else return !['roll'].includes(k) && ['cask', 'coral', 'reef', 'garland', 'canopy', 'stalk'].includes(k);
  tell(); return true;
}
function update(dt) {
  S.t += dt;
  const fork = FORKS.find(f => !f.took && f.d < STOPS[Math.min(3, S.next)]), target = fork ? fork.d : STOPS[Math.min(3, S.next)];
  if (S.mode === 'fork') S.wait -= dt;
  if (S.mode === 'faint') { S.wait -= dt; S.v *= .9; if (S.wait <= 0) again(); }
  S.safe = Math.max(0, S.safe - dt); if (S.mode !== 'run') moveObs(dt, true);
  if (S.mode === 'run') {
    const pace = SPEED * (1 - .1 * Math.min(2, S.fails[S.next]));
    let want = pace; const left = target - S.d; if (left < 8) want = Math.max(1.6, pace * left / 8); if (S.ride > 0) { S.ride -= dt; want *= 1.75; } else if (wayAt(S.d) === 'race') want *= 1.08; if (!SEA && S.next === 2 && S.d < CREEK + 9) { want = Math.min(want, 5); S.lane = 0; }
    S.slow = Math.max(0, S.slow - dt / 1.3); want *= 1 - .72 * S.slow; S.v += (want - S.v) * Math.min(1, dt * 5);
    // the first time she meets each kind of obstacle, time nearly stops until she does the right move
    if (S.hint && S.hint.done) endHint(); // she waited until it was behind her
    if (!S.hint) { const o = obs.find(q => q.need !== 'dodge' && q.need !== 'gift' && !q.done && q.d - q.half > S.d && q.d - q.half - S.d < clear[q.need] + .4); if (o && !seen.has(o.need) && (o.need === 'steer' ? o.lane === S.lane : o.need === 'beam' ? o.lane !== S.lane : o.wide || Math.abs(o.lat - S.lat) < 1.4)) { S.hint = o; on.hint && on.hint(o.need, ['steer', 'beam'].includes(o.need) ? Math.sign((openLanes(o)[0] || 0) - S.lane) || 1 : 1); } }
    const f = S.hint ? .04 : 1, before = S.d; moveObs(dt * f); S.d += S.v * dt * f; S.walk += S.v * dt * (S.hint ? .25 : 1) * 1.55;
    if (S.y > 0 || S.vy > 0) { S.y += S.vy * dt; S.vy -= GRAV * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; } } S.duck = Math.max(0, S.duck - dt);
    for (const o of obs) { if (S.mode !== 'run') break; if (o.done || S.d < o.d - o.half) continue;
      if (o.need === 'beam') { if (!o.hit && S.d < o.d + o.half && ((Math.abs(S.lat - o.lat) > 1.15 && S.y < .3) || (o.gap && Math.abs(S.d - o.d) < .9 && S.y < .15))) bump(o); if (S.d > o.d + o.half) o.done = true; continue; }
      if (o.need === 'gift') { o.done = true; if (Math.abs(S.lat - o.lat) > 1.45) continue; o.hit = true; if (o.kind === 'ring') { world.extra(1); burst(place(o.d, o.lat, 1.7), ['#ffffff', '#bff6ff', '#ff9ad8'], 7, 1.5); } else { S.ride = 45 / (SPEED * 1.75) + .2; o.gone = true; S.lane = 0; on.hop && on.hop('steer'); burst(place(o.d, o.lat, 1.4), ['#ffffff', '#bff6ff', '#ffd84d'], 14, 3); } continue; }
      if (o.kind === 'tip' || o.kind === 'wind' || o.kind === 'push') { o.done = true; if (S.lane === o.lane) bump(o); else { S.lane += o.lane; on.hop && on.hop('steer'); } continue; }
      o.done = true; const near = Math.abs(S.lat - o.lat), inLane = ['geyser', 'clam', 'jelly', 'door'].includes(o.kind) ? near < 1.25 && o.hot : o.wide || near < (o.fly ? 1.7 : 1.25); if (!inLane) continue;
      if (o.need === 'jump' ? S.y < .45 : o.need === 'duck' ? S.duck <= 0 : o.kind === 'puddle' ? S.y < .3 : o.kind === 'crab' ? S.y < .7 : o.kind === 'possum' ? S.y < .55 : o.kind === 'nut' || o.kind === 'stone' ? S.y < 1.1 : S.y < 1.45) bump(o); }
    gems.forEach(g => { if (g.on && g.d > before - 1 && g.d < S.d + .9 && Math.abs(g.lat - S.lat) < 1.2 && Math.abs(g.y - (S.y + .95)) < 1.25) { g.on = false; S.gems++; burst(place(g.d, g.lat, g.y), [g.c, '#ffffff'], 4, 1.5); on.gem && on.gem(S.gems, world.total); } });
    if (fork && S.mode === 'run' && S.d >= target - .05) { S.d = target; S.mode = 'fork'; S.atFork = true; S.v = 0; S.y = 0; S.lane = 0; S.wait = 1.2; if (S.hint) endHint(); on.fork && on.fork(fork.i, { left: fork.way[-1], right: fork.way[1] }); }
    else if (S.mode === 'run' && S.d >= target - .05) { S.atFork = false; S.d = target; S.mode = 'stop'; S.v = 0; S.y = 0; S.lane = [0, -1, 0, -1][S.next]; if (S.hint) endHint(); on.station && on.station(S.next); }
  }
  const tip = obs.find(o => o.kind === 'tip' && o.d - S.d < SPEED * 1.15 && o.d - S.d > -SPEED * .6 && !o.gone); S.tilt += ((tip ? tip.lane * .24 : 0) + Math.sin(S.t * 1.4) * .04 - S.tilt) * Math.min(1, dt * 4);
  S.lat += (S.lane * LANE - S.lat) * Math.min(1, dt * 9); S.stopK += ((S.mode === 'run' || S.mode === 'faint' ? 0 : 1) - S.stopK) * Math.min(1, dt * 2.6);
  S.face += ((S.mode === 'stop' ? [2.45, -2.5, 2.5, -2.4][S.next] : 0) - S.face) * Math.min(1, dt * 5); S.joy = Math.max(0, S.joy - dt); S.tumble = Math.max(0, S.tumble - dt);
  for (const o of obs) if (o.kick) { o.kick += dt; o.m.position.y += (5 - 14 * o.kick) * dt; o.m.rotation.x += 6 * dt; if (o.kick > 1.3) { o.m.visible = false; o.kick = 0; o.gone = true; } }
}
const v3 = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3(), look = new T.Vector3(), camAt = new T.Vector3(); let fresh = true, viewK = 0;
function draw(dt) {
  const t = S.t, h = heading(S.d), going = S.mode === 'run' ? clamp(S.v / 5, 0, 1) : 0, air = S.y > .05, dk = S.duck > 0 ? 1 : 0;
  const onBridge = !SEA && Math.abs(S.d - CREEK) < 6 ? .12 : 0, beam = obs.find(o => o.need === 'beam' && Math.abs(S.d - o.d) < o.half + .6 && Math.abs(S.lat - o.lat) < 1.1), base = beam ? .3 : WATERY.includes(wayAt(S.d)) && S.d > FORKS.find(f => S.d < f.end).from - 1 && S.d < FORKS.find(f => S.d < f.end).to + 1 ? .16 : onBridge;
  const hop = S.joy > 0 ? Math.abs(Math.sin(S.joy * 6)) * .8 : 0;
  const roll = rollAt(S.d); place(S.d, S.lat, S.y + base + hop - S.lat * roll, uni.position); uni.rotation.z = -roll; uni.rotation.y = -h - clamp(S.lane * LANE - S.lat, -1, 1) * .35 * going + S.face;
  rig.position.y = going * Math.abs(Math.sin(S.walk)) * .12 + (1 - going) * Math.sin(t * 2.2) * .015; rig.rotation.x = air ? clamp(-S.vy * .045, -.4, .4) * -1 : 0; rig.rotation.z = S.mode === 'faint' ? Math.min(1.35, (1.5 - S.wait) * 3) : S.tumble > 0 ? Math.sin(S.tumble * 30) * .16 : 0;
  rig.scale.y += ((dk ? .62 : 1) - rig.scale.y) * Math.min(1, dt * 14);
  legs.forEach((l, i) => { l.rotation.x = air ? (i < 2 ? -.9 : .9) : Math.sin(S.walk * 1.6 + l.userData.phase) * .75 * going; });
  const afloat = SEA ? smooth(5.6, 3.6, shore(S.d)) * (1 - inBubble(S.d)) : 0; if (SEA) helmet.visible = DEEP ? inBubble(S.d) < .5 : S.d < 400 || afloat > 0;
  if (afloat > 0) { // she swims: a little above the sand, nose up or down as she rises or dives, legs paddling
    S.dive += (dk - S.dive) * Math.min(1, dt * 11); const ride = S.ride > 0, up = clamp(S.vy * .05, -.4, .5) * (air ? 1 : 0); uni.position.y += afloat * (.72 + Math.sin(t * 2.1) * .1 - S.dive * .95 + (ride ? .55 : 0)); rig.position.y *= 1 - afloat; rig.scale.y += ((1 - .2 * S.dive) - rig.scale.y) * Math.min(1, dt * 14); rig.rotation.x = (up - S.dive * .16 - going * .1) * afloat;
    if (afloat > .5) legs.forEach((l, i) => { l.rotation.x = ride ? (i < 2 ? -.7 : .6) : Math.sin(t * (going ? 8 : 2.6) + l.userData.phase) * (going ? .6 : .25) + (i < 2 ? -.25 : .35) * going; });
    if (rider) { rider.group.visible = ride || S.ride > -.6; if (rider.group.visible) { rider.anim(t * 1.4); rider.group.position.copy(uni.position); rider.group.position.y -= .1 + (ride ? 0 : (-S.ride) * 3); rider.group.rotation.y = uni.rotation.y; } if (S.ride <= 0 && S.ride > -.6) S.ride -= dt; }
  }
  neck.rotation.x = (SEA ? -S.dive * 1.05 : 0) + going * Math.sin(S.walk * 1.6) * .06 + (dk ? .35 : 0); head.rotation.z = S.think ? Math.sin(t * 1.4) * .1 + .12 : 0; head.rotation.y = S.mode === 'stop' ? Math.sin(t * .7) * .15 : 0;
  tail.rotation.y = Math.sin(t * (going ? 7 : 2.4)) * (going ? .16 : .22); tail.rotation.x = -.25 * going; wings.forEach(w => { w.rotation.z = w.userData.k * (air ? Math.sin(t * 22) * .45 + .25 : Math.sin(t * 3) * .08); });
  // gems, flags, friends, fire
  flags[0].visible = S.d < 11.5; uni.visible = !(S.safe > 0 && S.mode === 'run' && Math.sin(t * 34) > .35); obs.forEach(o => { if (!o.kick) o.m.visible = o.d - S.d > (['rope', 'tyre', 'root', 'vine', 'arch', 'garland', 'canopy', 'mast', 'door'].includes(o.kind) ? -2.5 : -14) && o.d - S.d < (NIGHT ? 76 : SEA ? 92 : 130) && !(o.gone); });
  gems.forEach((g, i) => { if (g.on && Math.abs(g.d - S.d) > 70) return; place(g.d, g.lat, g.y + Math.sin(t * 2.4 + g.d) * .09 - g.lat * rollAt(g.d), dummy.position); dummy.rotation.set(0, t * 2 + g.d, 0); dummy.scale.setScalar(g.on ? 1 : 0); dummy.updateMatrix(); gemMesh.setMatrixAt(i, dummy.matrix); }); gemMesh.instanceMatrix.needsUpdate = true;
  flags.forEach(b => b.children.forEach(c => { if (c.userData.flag !== undefined) c.rotation.x = Math.sin(t * 3 + c.userData.flag) * .3; }));
  Object.values(friends).forEach(f => { f.group.visible = Math.abs(f.d - S.d) < 110; if (!f.group.visible) return; const q = Math.sin(t * 2.6 + f.wob), j = S.joy > 0 ? Math.abs(Math.sin(S.joy * 7 + f.wob)) * .5 : 0, p = f.group.position; p.y = f.y + j; f.group.rotation.y = Math.atan2(p.x - cam.position.x, p.z - cam.position.z); f.body.scale.y = 1 + q * .014; f.head.rotation.z = Math.sin(t * .8 + f.wob) * .07; f.tail.rotation.y = Math.sin(t * 2.4 + f.wob) * .22; f.wings.forEach(w => { w.rotation.z = w.userData.k * (j ? .5 + Math.sin(t * 24) * .4 : .05 + q * .04); }); f.blink(t + f.wob); f.face(S.joy > 0 ? 'glad' : ''); });
  fireSize += (fireWant - fireSize) * Math.min(1, dt * 2); flames.forEach((m, i) => { const w = fireSize * (1 + Math.sin(t * (9 + i * 3) + i) * .12); m.scale.set(w, w * (1 + Math.sin(t * 13 + i * 2) * .1), w); m.position.y = .25 + m.userData.h * w / 2; });
  planks.forEach(p => { p.t += dt; if (p.fall) { p.m.position.y -= p.fall * dt; p.fall += 14 * dt; p.m.rotation.x += 3 * dt; } else { const k = smooth(0, .35, p.t); p.m.position.y = mix(3.2, .02, k); } }); planks = planks.filter(p => { if (p.fall > 14) { bridge.remove(p.m); drop(p.m); return false; } return true; });
  items.forEach(p => { p.t += dt; const k = clamp(p.t / .7, 0, 1); p.m.position.lerpVectors(p.a, p.b, k); p.m.position.y += Math.sin(k * Math.PI) * 1.4; const s = 1.15 * (1 - k * .55); p.m.scale.set(s, s, 1); if (k >= 1) p.m.visible = false; }); pack.scale.setScalar(1 + (items.some(p => p.t > .6 && p.t < .85) ? .12 : 0));
  if (bar.userData.open) bar.rotation.z += (1.25 - bar.rotation.z) * Math.min(1, dt * 4);
  bits.forEach(m => { const u = m.userData; if (!m.visible) return; u.t += dt; u.v.y -= 9 * dt; m.position.addScaledVector(u.v, dt); m.scale.setScalar(Math.max(.01, 1 - u.t / .9)); if (u.t > .9) m.visible = false; });
  drawRoutes(t, dt); if (SEA) { over = smooth(SURF - .35, SURF + .35, cam.position.y); drawSea(t, dt); }
  if (DEEP) { const k = gloom(S.d), b = inBubble(S.d); ['sky', 'low', 'sunGlow', 'sunC'].forEach(q => DAY[q].lerpColors(TOP[q], LOW[q], k)); ['hemi', 'sun', 'air'].forEach(q => { DAY[q] = mix(TOP[q], LOW[q], k) * (1 + .3 * b); }); DAY.hemi *= 1 + .5 * b; DAY.sunC.lerp(WARM, .75 * b); DAY.sun *= 1 + .5 * b; }
  // evening comes as she nears the campfire
  const e = SEA ? over : NIGHT ? 1 : smooth(STOPS[2] + 10, STOPS[3] - 8, S.d); { const u = dome.userData.u; u.top.value.lerpColors(DAY.sky, DUSK.sky, e); u.low.value.lerpColors(DAY.low, DUSK.low, e); u.glow.value.lerpColors(DAY.sunGlow, DUSK.sunGlow, e); scene.fog.color.copy(mist.copy(u.low.value).lerp(u.top.value, NIGHT ? .35 : .12)); if (SEA) { scene.fog.near = mix(16, 45, e); scene.fog.far = mix(92 - 14 * gloom(S.d), 170, e); } dome.position.copy(cam.position); scene.environmentIntensity = mix(DAY.air, DUSK.air, e); K.time.value = t; U.blink(t); U.face(S.joy > 0 ? 'glad' : ''); hornGlow.material.opacity = (NIGHT ? .75 : .15 + .5 * e) + .1 * Math.sin(t * 3); } hemi.intensity = mix(DAY.hemi, DUSK.hemi, e); if (NIGHT) hemi.color.setRGB(.62, .7, 1); else { const q = SEA && sunny() ? 0 : e; hemi.color.setRGB(1 - .22 * q, 1 - .3 * q, 1); } sun.intensity = mix(DAY.sun, DUSK.sun, e); sun.color.lerpColors(DAY.sunC, DUSK.sunC, e); starMat.opacity = SEA && sunny() ? 0 : e; if (SEA) clouds.visible = e > .3; clouds.children.forEach(c => { c.material.opacity = NIGHT ? .1 : .92 - e * .3; const q = SEA && sunny() ? 0 : e; c.material.color.setRGB(1, 1 - .3 * q, 1 - .22 * q); }); { const f = wayAt(S.d) === 'tunnel' && FORKS[0], k = f ? smooth(f.from - 3, f.from + 9, S.d) * (1 - smooth(f.to - 12, f.to, S.d)) : 0; if (!NIGHT) { hemi.intensity *= 1 - .55 * k; sun.intensity *= 1 - .9 * k; scene.environmentIntensity *= 1 - .6 * k; horn.intensity = 30 * k; } } if (DEEP) { const k = gloom(S.d) * (1 - inBubble(S.d)); horn.intensity = 26 * k; hornGlow.material.opacity = .75 * k + .1 * Math.sin(t * 3) * k; } glow.intensity = (S.d > STOPS[2] ? DEEP ? 2.4 * inBubble(S.d) : e : 0) * (7 + 9 * fireSize) * (1 + Math.sin(t * 11) * .06);
  // camera: behind while running, to the front and side at a stop
  const s = STOPS[Math.min(3, S.next)], k = smooth(0, 1, S.stopK), end = S.next === 3;
  const roof = ['tunnel', 'falls', 'jelly', 'ship'].includes(wayAt(S.d)) ? (f => smooth(f.from - 6, f.from + 5, S.d) * (1 - smooth(f.to + 2, f.to + 10, S.d)))(FORKS[0]) : 0;
  place(S.d - 7.4, S.lat * mix(.55, .4, roof), mix(4.9, 3.7, roof) + S.y * .25, v1); place(S.d + 6.5, S.lat * .35, 1.1, v2);
  if ((S.mode !== 'run' && S.mode !== 'faint') || k > .01) { const q = S.atFork ? [-9.5, 0, 6.4, 17, 0, .2] : S.mode === 'wait' ? [-7.2, .4, 3.4, 5, 0, 1.6] : end ? [-7.6, 2.7, 4.2, 4.5, 0, 1.1] : S.next === 1 ? [-7.6, 3.2, 4.6, 4.5, 0, .4] : [-7, .5, 3.5, 4.4, .7, 1.5]; const dd = S.mode === 'stop' ? s : S.d; v1.lerp(place(dd + q[0], q[1], q[2], new T.Vector3()), k); v2.lerp(place(dd + q[3], q[4], q[5], new T.Vector3()), k); }
  const ease = fresh ? 1 : Math.min(1, dt * 7); camAt.lerp(v1, ease); look.lerp(v2, ease); fresh = false; cam.position.copy(camAt); cam.lookAt(look);
  viewK += (((S.mode === 'stop' || S.mode === 'fork') && world.panel ? 1 : 0) - viewK) * Math.min(1, dt * 4); if (viewK > .004) cam.setViewOffset(W, Hh, 0, Hh * world.panelShift * viewK, W, Hh); else if (cam.view) cam.clearViewOffset();
  place(S.d + 3.4, S.lat, 3.4 + S.y, horn.position);
  if (NIGHT) { moon.position.set(cam.position.x + 27, 37, cam.position.z - 140); moon.lookAt(cam.position); const p = flies.geometry.attributes.position; flySeed.forEach((f, i) => { const z = ((f[2] - S.d) % 60 + 60) % 60; place(S.d - 4 + z, f[0] + Math.sin(t * .7 + f[3]) * 1.2, f[1] + Math.sin(t * 1.1 + f[3] * 2) * .5, v3); p.setXYZ(i, v3.x, v3.y, v3.z); }); p.needsUpdate = true; }
  if (chest.userData.open) lid.rotation.x += (-1.9 - lid.rotation.x) * Math.min(1, dt * 4);
  clouds.position.set(cam.position.x * .6, 0, cam.position.z + 0); stars.position.set(cam.position.x * .8, 0, cam.position.z);
  const up = SEA ? shore(S.d) : 0; sun.position.set(uni.position.x + 13, 26 + up, uni.position.z + 9); sun.target.position.set(uni.position.x, up, uni.position.z - 7);
  renderer.render(scene, cam);
}
const drop = o => o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map) { m.material.map.dispose(); m.material.dispose(); } });
let W = 1, Hh = 1; function size() { W = holder.clientWidth || 1; Hh = holder.clientHeight || 1; renderer.setSize(W, Hh); cam.aspect = W / Hh; cam.fov = W < Hh ? 66 : 52; cam.updateProjectionMatrix(); }
const ro = new ResizeObserver(size); ro.observe(holder); size();
// if the device can't keep up, lower the sharpness first and the shadows last
let raf = 0, last = 0, slowN = 0, frames = 0, tuned = 0;
function tune(ms) { frames++; if (ms > 26) slowN++; if (frames < 90) return; if (slowN > 45 && tuned < 3) { tuned++; if (tuned === 1) ratio = Math.min(ratio, 1.4); if (tuned === 2) ratio = 1; if (tuned === 3) { renderer.shadowMap.enabled = false; sun.castShadow = false; } renderer.setPixelRatio(ratio); size(); } frames = slowN = 0; }
function frame(now) { raf = requestAnimationFrame(frame); const ms = last ? now - last : 16; last = now; if (ms < 250) tune(ms); const dt = Math.min(.05, ms / 1000); update(dt); draw(dt); }
function step(dt, n) { for (let i = 0; i < (n || 1); i++) update(dt); draw(dt); }

const world = {
  S, STOPS, scene, obs, gems, forks: FORKS, get total() { return count() + bonus; }, speed: SPEED, input, step, upd: update, dr: draw, panel: false, panelShift: .2,
  go() { if (S.mode === 'stop') { S.next++; } S.mode = 'run'; world.panel = false; S.think = 0; },
  choose(a) { const f = FORKS.find(q => !q.took); if (S.mode !== 'fork' || !f) return ''; const k = a === 'left' ? -1 : 1; f.took = side = k; obs.push(...f['obs' + k]); obs.sort((x, y) => x.d0 - y.d0); f['gems' + k].forEach(g => { g.on = true; }); S.mode = 'run'; world.panel = false; return f.way[k]; },
  think(v) { S.think = v ? 1 : 0; }, joy() { S.joy = 1.6; burst(v1.copy(uni.position).setY(2.4 + (SEA ? shore(S.d) : 0)), ['#ffd84d', '#ff8fc8', '#a66bff', '#6be0a0'], 18, 4); },
  info: () => renderer.info.render, sign(texts) { texts.forEach((x, i) => { const m = boards[i].material; m.map.dispose(); m.map = label(x, '#d79a5b', '#ffffff'); m.needsUpdate = true; }); }, openGate() { bar.userData.open = true; }, subGo() { if (sub) { sub.go = .01; burst(v1.copy(sub.group.position), ['#ffffff', '#bff6ff', '#ffe27a'], 16, 3); } }, popBottle() { if (flask) { flask.pop = .001; burst(v1.copy(flask.group.position).setY(flask.y + 1.6), ['#ffffff', '#bff6ff', '#fff0c4'], 16, 3); } },
  plank(text, i, n) { const w = 11.6 / n, m = mesh(new T.BoxGeometry(4.2, .18, w - .16), '#d9a566', 0, 3.2, 5.8 - w * (i + .5)); m.receiveShadow = true; const top = new T.Mesh(new T.PlaneGeometry(3.6, Math.min(.95, w - .3)), new T.MeshBasicMaterial({ map: label(text, '#ffe9c4', '#3b2160') })); top.rotation.x = -Math.PI / 2; top.position.y = .1; m.add(top); bridge.add(m); planks.push({ m, t: 0, fall: 0 }); },
  dropPlanks() { planks.forEach((p, i) => { p.fall = 1 + i * .4; }); },
  packItem(e) { const d = STOPS[2] + 2.6, m = sprite(emoji(e), 1.15); scene.add(m); items.push({ m, t: 0, a: place(d - 2.4, .6, 2.6), b: place(d, 2.9, 1.9) }); },
  heart() { S.hearts = Math.min(3, S.hearts + 1); return S.hearts; }, sway, openChest() { chest.userData.open = true; burst(v1.copy(chest.position).setY(1.4), ['#ff6fb8', '#a66bff', '#35c9d6', '#ffd84d'], 24, 5); world.extra(5); },
  // gems won by reading, not by running
  extra(n) { bonus += n; S.gems += n; on.gem && on.gem(S.gems, world.total); },
  glowPlanks(n) { for (let i = 0; i < n; i++) { const w = 11.6 / n, m = mesh(new T.BoxGeometry(4.2, .18, w - .16), std({ color: '#7ff0e4', emissive: '#2aa79c', emissiveIntensity: .7 }), 0, 3.2, 5.8 - w * (i + .5)); bridge.add(m); planks.push({ m, t: -i * .14, fall: 0 }); } },
  lightFire() { fireWant = 1.25; burst(v1.copy(fire.position).setY(fire.position.y + 1.2), ['#ffb03a', '#ff7a3d', '#fff0a0'], 18, 5); },
  start() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { cancelAnimationFrame(raf); raf = 0; last = 0; },
  dispose() { dead = true; world.stop(); ro.disconnect(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); sun.shadow.map && sun.shadow.map.dispose(); K.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
};
return world;
}
if (typeof module !== 'undefined') module.exports = createScoutWorld;
