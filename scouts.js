// The 3D world for "Unicorn Scouts". It only draws and moves things; the reading, voice and
// buttons live in index.html. Needs three.min.js.
//
// createScoutWorld(holder, opts) -> world
//   opts.mane, opts.horn  lists of colours; opts.acc ['crown','saddle','wings']
//   opts.course           'camp' (day, ends at dusk) or 'night'
//   opts.run              1 to 3: Joey, Explorer or Super Scout
//   opts.friends          {id: svg text} for the friends who wait at the stops
//   opts.seen             kinds of obstacle already explained ('steer','jump','duck','beam')
//   opts.on               {gem(n,total), bump(kind, hearts), hop(), hint(kind), hintDone(kind), tip(kind), faint(), back(), station(i)}
//   world.go()            run on to the next stop
//   world.input('left'|'right'|'jump'|'duck')
// Distances: d is metres along the trail, lat is metres to the right of its middle.
function createScoutWorld(holder, opts) {
const T = THREE, on = opts.on || {}, run = Math.min(3, Math.max(1, opts.run || 1));
const NIGHT = opts.course === 'night', LANE = 2.3, STOPS = [150, 310, 470, 630], CREEK = 315, END = 648;
const SPEED = [0, 8.2, 9.8, 11.4][run], VJ = [0, 9, 10.5, 10.5][run], GRAV = [0, 21, 28, 28][run];
let seed = opts.seed || Math.floor(Math.random() * 1e6);
const rnd = () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- the trail ----------
const cx = d => 5 * Math.sin(d / 44) + 2.2 * Math.sin(d / 19);
const heading = d => Math.atan((cx(d + .5) - cx(d - .5)));
const place = (d, lat, y, out) => { const h = heading(d); return (out || new T.Vector3()).set(cx(d) + lat * Math.cos(h), y || 0, -d + lat * Math.sin(h)); };
const creek = d => 1 - smooth(3.2, 6.2, Math.abs(d - CREEK));
const camp = d => STOPS.some(s => Math.abs(d - s) < 13) || d < 14;
const groundY = (d, lat) => { const a = Math.max(0, Math.abs(lat) - 9); return Math.min(9, a * a * .006) * (0.7 + .5 * Math.sin(d / 23 + lat / 9)) * (1 - creek(d)) - 1.9 * creek(d); };

// ---------- setting up ----------
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let ratio = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
holder.appendChild(renderer.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .1, 260);
const DAY = { sky: new T.Color('#aee3fb'), hemi: 1.75, sun: 2.1, sunC: new T.Color('#fff3d6') }, DUSK = NIGHT ? { sky: new T.Color('#1b2354'), hemi: 1.05, sun: .75, sunC: new T.Color('#a9bcff') } : { sky: new T.Color('#40357f'), hemi: 1.55, sun: .6, sunC: new T.Color('#ff9f7a') };
scene.background = DAY.sky.clone(); scene.fog = NIGHT ? new T.Fog(DUSK.sky.clone(), 16, 74) : new T.Fog(DAY.sky.clone(), 45, 135);
const hemi = new T.HemisphereLight('#ffffff', '#9fcf8a', DAY.hemi); scene.add(hemi);
const sun = new T.DirectionalLight('#fff3d6', DAY.sun); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 24, bottom: -14, near: 1, far: 70 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .04; scene.add(sun, sun.target);

const steps = new T.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, T.RedFormat); steps.minFilter = steps.magFilter = T.NearestFilter; steps.needsUpdate = true;
const mats = {}, toon = (c, extra) => { const k = c + JSON.stringify(extra || 0); return mats[k] || (mats[k] = new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: steps }, extra))); };
const mesh = (g, m, x, y, z, shadow) => { const o = new T.Mesh(g, typeof m === 'string' ? toon(m) : m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = shadow !== false; return o; };
const ball = (rx, ry, rz, n) => { const g = new T.SphereGeometry(1, n || 20, (n || 20) * .7 | 0); g.scale(rx, ry, rz); return g; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const label = (text, bg, ink) => canvasTex(512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 74; do { g.font = `700 ${s}px Andika, sans-serif`; s -= 4; } while (g.measureText(text).width > w - 50 && s > 20); g.fillText(text, w / 2, h / 2 + 4); });
const emoji = e => canvasTex(128, 128, (g, w, h) => { g.font = '96px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, w / 2, h / 2 + 8); });
const sprite = (tex, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, alphaTest: .05 })); s.scale.set(size, size, 1); return s; };
function at(o, d, lat, y, turn) { place(d, lat, y === undefined ? groundY(d, lat) : y, o.position); o.rotation.y = -heading(d) + (turn || 0); scene.add(o); return o; }

// ---------- ground, trail, creek ----------
function ribbon(lats, d0, d1, stepD, yOf, colourOf) {
  const pos = [], col = [], idx = [], n = lats.length, v = new T.Vector3(), c = new T.Color(); let r = 0;
  for (let d = d0; d <= d1; d += stepD, r++) lats.forEach((l, i) => { place(d, l, yOf(d, l), v); pos.push(v.x, v.y, v.z); colourOf(c, d, l); col.push(c.r, c.g, c.b);
    if (r && i) { const a = (r - 1) * n + i - 1, b = r * n + i - 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; scene.add(m); return m;
}
const G1 = new T.Color('#86cf6b'), G2 = new T.Color('#a5dc7c'), G3 = new T.Color('#c9b27c'), D1 = new T.Color('#e6c48d'), D2 = new T.Color('#d9b47a');
ribbon([-95, -60, -42, -30, -22, -16, -12, -9, -6, -4, 0, 4, 6, 9, 12, 16, 22, 30, 42, 60, 95], -40, END + 110, 1.6, groundY, (c, d, l) => { c.copy(G1).lerp(G2, .5 + .5 * Math.sin(d * .31 + l * .7) * Math.cos(l * .37 - d * .13)); c.lerp(G3, creek(d) * .9); });
ribbon([-4.1, -3.6, -1.2, 1.2, 3.6, 4.1], -14, END - 6, 1.6, (d, l) => groundY(d, 0) + (Math.abs(l) > 3.8 ? .005 : .035), (c, d, l) => { c.copy(D1).lerp(D2, .5 + .5 * Math.sin(d * 1.7 + l * 2.3)); if (Math.abs(l) > 3.8) c.copy(G1).lerp(G2, .4); });
const water = new T.Mesh(new T.PlaneGeometry(190, 11.4), new T.MeshLambertMaterial({ color: '#58bdec', transparent: true, opacity: .88 })); water.rotation.order = 'YXZ'; water.rotation.x = -Math.PI / 2; at(water, CREEK, 0, -.75);

// ---------- trees, tufts and flowers (one draw call for each kind) ----------
const dummy = new T.Object3D();
function scatter(geo, mat, list, shadow) { const m = new T.InstancedMesh(geo, mat, list.length), c = new T.Color(); list.forEach((s, i) => { place(s.d, s.lat, 0, dummy.position); dummy.position.y = groundY(s.d, s.lat) + (s.y || 0); dummy.position.x += s.dx || 0; dummy.position.z += s.dz || 0; dummy.rotation.set(s.rx || 0, s.r || 0, s.rz || 0); dummy.scale.set(s.s, s.sy || s.s, s.s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); if (s.c) m.setColorAt(i, c.set(s.c)); }); m.castShadow = !!shadow; m.frustumCulled = false; scene.add(m); return m; }
{
  const trunks = [], leaves = [], tufts = [], flowers = [], stones = [];
  for (let d = -30; d < END + 60; d += 3.1) for (const side of [-1, 1]) {
    if (creek(d) > .02) continue;
    const near = camp(d) || d > END - 30 ? 15 : 8.5;
    for (let k = 0; k < 2; k++) { if (rnd() < .3) continue; const lat = side * (near + (k ? 13 + rnd() * 22 : rnd() * 9)), s = .85 + rnd() * .75, h = 5.2 * s, lean = (rnd() - .5) * .16, r = rnd() * 6;
      if (d > END - 34 && Math.abs(lat) < 17) continue;
      trunks.push({ d, lat, y: h / 2, s, r, rz: lean, c: pick(['#efe3d0', '#e2d0b8', '#d9c4aa']) });
      const g = pick(['#5fa467', '#74b56c', '#4f9668', '#8cc276']);
      [[0, 1.02, 0, 1.75], [1.2, .86, .5, 1.25], [-1.1, .82, -.5, 1.3]].forEach(b => leaves.push({ d, lat, y: h * b[1], dx: b[0] * s - lean * h * .5, dz: b[2] * s, s: b[3] * s, sy: b[3] * s * .78, r, c: g })); }
  }
  for (let i = 0; i < 620; i++) { const d = rnd() * (END + 30) - 14, lat = (rnd() < .5 ? -1 : 1) * (4.6 + rnd() * 15); if (creek(d) > .05) continue; const s = .6 + rnd() * .7; if (i % 4) tufts.push({ d, lat, y: .16 * s, s, r: rnd() * 6, c: pick(['#6dbb58', '#7cc864', '#5cab52']) }); else flowers.push({ d, lat, y: .22, s: .8 + rnd() * .6, r: rnd() * 6, c: pick(['#ff8fc8', '#ffd84d', '#ffffff', '#b98cff']) }); }
  for (let i = 0; i < 46; i++) { const l = (rnd() - .5) * 60; stones.push({ d: CREEK + (rnd() < .5 ? -1 : 1) * (4.6 + rnd() * 1.1), lat: Math.abs(l) < 5 ? l + 9 : l, y: .15, s: .4 + rnd() * .6, sy: .35, r: rnd() * 6, c: pick(['#b8b2c4', '#a39db3', '#cbc6d4']) }); }
  scatter(new T.CylinderGeometry(.16, .3, 5.2, 7), toon('#ffffff'), trunks, true); scatter(new T.IcosahedronGeometry(1, 1), toon('#ffffff'), leaves, true);
  scatter(new T.ConeGeometry(.16, .45, 4), toon('#ffffff'), tufts); scatter(new T.IcosahedronGeometry(.13, 0), toon('#ffffff'), flowers); scatter(new T.IcosahedronGeometry(1, 0), toon('#ffffff'), stones, true);
}
const clouds = new T.Group(); for (let i = 0; i < 9; i++) { const c = new T.Group(); [[0, 0, 5], [4.5, -.6, 3.6], [-4.4, -.8, 3.4]].forEach(b => { const m = new T.Mesh(ball(b[2] * 1.3, b[2] * .55, b[2] * .8, 12), new T.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: .9 })); m.position.set(b[0], b[1], 0); c.add(m); }); c.position.set((i - 4) * 27 + rnd() * 12, 34 + rnd() * 16, -120 - rnd() * 40); clouds.add(c); } scene.add(clouds);
const starGeo = new T.BufferGeometry(); starGeo.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 220 }, () => [(rnd() - .5) * 260, 26 + rnd() * 75, -130 - rnd() * 20]).flat(), 3));
const starMat = new T.PointsMaterial({ color: '#fff6c8', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }); const stars = new T.Points(starGeo, starMat); stars.frustumCulled = false; scene.add(stars);
let flies = null, horn = null, moon = null; const flySeed = [];
if (NIGHT) {
  moon = new T.Group(); moon.add(new T.Mesh(new T.CircleGeometry(9, 40), new T.MeshBasicMaterial({ color: '#fff4c9', fog: false })), new T.Mesh(new T.CircleGeometry(13.5, 40), new T.MeshBasicMaterial({ color: '#fff4c9', fog: false, transparent: true, opacity: .16, depthWrite: false }))); scene.add(moon);
  const caps = [], stems = []; for (let i = 0; i < 230; i++) { const d = rnd() * (END + 20) - 8, lat = (rnd() < .5 ? -1 : 1) * (4.9 + rnd() * rnd() * 14); if (creek(d) > .05) continue; const s = .5 + rnd() * 1.1; stems.push({ d, lat, y: .2 * s, s }); caps.push({ d, lat, y: .42 * s, s, c: pick(['#5ff2e2', '#ff8fe0', '#b7a0ff', '#8dffb0']) }); }
  const cap = new T.SphereGeometry(.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); scatter(cap, new T.MeshBasicMaterial({ color: '#ffffff' }), caps); scatter(new T.CylinderGeometry(.07, .1, .42, 6), new T.MeshBasicMaterial({ color: '#dff7ff' }), stems);
  const n = 60, g = new T.BufferGeometry(); for (let i = 0; i < n; i++) flySeed.push([(rnd() - .5) * 26, .6 + rnd() * 3.6, rnd() * 60, rnd() * 6]); g.setAttribute('position', new T.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
  flies = new T.Points(g, new T.PointsMaterial({ color: '#ffef8a', size: 5, sizeAttenuation: false, transparent: true, opacity: .95, fog: false })); flies.frustumCulled = false; scene.add(flies);
  horn = new T.PointLight('#ffe9b0', 34, 24, 1.25); scene.add(horn);
}

// ---------- camp things ----------
const WOOD = '#b07a4a', WOOD2 = '#8d5d36';
function tent(c1, c2) {
  const g = new T.Group(), s = new T.Shape(); s.moveTo(-1.9, 0); s.lineTo(0, 2.6); s.lineTo(1.9, 0); s.lineTo(-1.9, 0);
  const b = mesh(new T.ExtrudeGeometry(s, { depth: 3.2, bevelEnabled: false }), c1, 0, 0, -1.6); g.add(b);
  const door = new T.Shape(); door.moveTo(-.85, 0); door.lineTo(0, 1.85); door.lineTo(.85, 0); door.lineTo(-.85, 0); const m = mesh(new T.ShapeGeometry(door), new T.MeshToonMaterial({ color: '#5b3f86', gradientMap: steps }), 0, .01, 1.62, false); g.add(m);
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
  const board = mesh(new T.BoxGeometry(8, 1.35, .22), new T.MeshToonMaterial({ map: canvasTex(1024, 172, (g, w, h) => { g.fillStyle = '#7a3fc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '700 104px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Unicorn Scouts', w / 2, h / 2 + 6); }), gradientMap: steps }), 0, 6, 0); gate.add(board); at(gate, 9, 0);
  const b = bunting(9.6, 5.2); at(b, 9, 0); flags.push(b);
}
const S3 = STOPS[2], S4 = STOPS[3];
[[4, -9, '#ff9ac9', '#ffc4e0', .5], [-3, 9.5, '#7cc8ff', '#c4e8ff', -.5], [20, 11, '#ffcf5c', '#ffe9a8', -.7], ...(NIGHT ? [] : [[S3 - 5, -9.5, '#b892ff', '#ddcbff', .6], [S3 + 6, 10.5, '#8fdc8a', '#cdf3c8', -.6], [S3 - 12, 11.5, '#ff9ac9', '#ffc4e0', -.5]]), [S4 + 14, -14, '#7cc8ff', '#c4e8ff', .9], [S4 + 28, -9, '#ffcf5c', '#ffe9a8', .4], [S4 + 30, 8, '#ff9ac9', '#ffc4e0', -.4], [S4 + 16, 14, '#b892ff', '#ddcbff', -.9]].forEach(t => at(tent(t[2], t[3]), t[0], t[1], undefined, t[4]));
(NIGHT ? [26, 144, 300, 464, 600, 622] : [60, 210, 390, 460, 540, 614, 624]).forEach((d, i) => at(lantern(), d, (i % 2 ? 1 : -1) * 5.4));

// friends are the flat drawings from the story, standing up in the 3D world
const friends = {};
function friend(id, d, lat, size) { const svg = opts.friends && opts.friends[id]; if (!svg) return; const im = new Image(); im.onload = () => { if (dead) return; const s = sprite(canvasTex(345, 384, (g, w, h) => g.drawImage(im, 0, 0, w, h)), 1); s.scale.set(size * .9, size, 1); s.center.set(.5, .06); place(d, lat, groundY(d, lat), s.position); s.userData = { size, wob: rnd() * 6 }; friends[id] = s; scene.add(s); };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="345" height="384" ')); }
let dead = false;

// ---------- the four stops ----------
// 1: sign post and a gate that lifts
const post = new T.Group(); post.add(mesh(new T.CylinderGeometry(.13, .17, 4.6, 8), WOOD2, 0, 2.3, 0)); const boards = [];
[0, 1, 2].forEach(i => { const g = new T.BoxGeometry(2.9, .72, .14), m = mesh(g, new T.MeshToonMaterial({ color: '#ffffff', map: label('', '#d79a5b', '#ffffff'), gradientMap: steps }), i % 2 ? .35 : -.35, 4 - i * .9, .12); m.rotation.y = i % 2 ? -.12 : .12; boards.push(m); post.add(m); }); if (!NIGHT) at(post, STOPS[0] + 5, 3.9, undefined, -.2);
const bar = new T.Group(), arm = log(8.4, .2); arm.position.x = 4.2; bar.add(arm); at(bar, STOPS[0] + 7, -4.4, 1.25); const barPost = mesh(new T.CylinderGeometry(.2, .24, 1.7, 8), WOOD2, 0, .8, 0); at(barPost, STOPS[0] + 7, -4.5);
// 2: rope bridge
const bridge = new T.Group(); at(bridge, CREEK, 0, 0); [-1, 1].forEach(k => { [-1, 1].forEach(e => bridge.add(mesh(new T.CylinderGeometry(.16, .18, 2.6, 8), WOOD2, k * 2.3, .5, e * 6.1))); [1.5, .8].forEach(y => { const c = new T.CatmullRomCurve3([new T.Vector3(k * 2.3, y, -6.1), new T.Vector3(k * 2.3, y - .45, 0), new T.Vector3(k * 2.3, y, 6.1)]); bridge.add(mesh(new T.TubeGeometry(c, 14, .05, 5), '#f4e2bd')); }); });
let planks = [];
// 3: backpack
const pack = new T.Group(); pack.add(mesh(ball(.95, 1.1, .7), '#ff7fb6', 0, 1.1, 0), mesh(ball(.98, .42, .74), '#d9559a', 0, 1.8, 0), mesh(ball(.62, .46, .3), '#ffa9d0', 0, .75, .6), mesh(new T.TorusGeometry(.24, .06, 6, 14), '#8f3e78', 0, 2.3, 0), mesh(ball(.12, .12, .08), '#ffd84d', 0, 1.62, .72)); if (!NIGHT) { at(pack, STOPS[2] + 2.6, 2.9); pack.rotation.y -= .3; }
const chest = new T.Group(), lid = new T.Group(); { chest.add(mesh(new T.BoxGeometry(2, 1, 1.3), '#a8683a', 0, .5, 0), mesh(new T.BoxGeometry(2.06, .16, 1.36), '#ffd84d', 0, .92, 0), mesh(new T.BoxGeometry(.3, .4, .1), '#ffd84d', 0, .8, .68)); const top = mesh(new T.CylinderGeometry(.65, .65, 2, 16, 1, false, 0, Math.PI), '#b9774a', 0, 0, .65); top.rotation.z = Math.PI / 2; lid.add(top); lid.position.set(0, 1, -.65); chest.add(lid); if (NIGHT) { at(chest, STOPS[2] + 2.6, 2.7); chest.rotation.y -= .35; } }
const items = [];
// 4: campfire
const fireAt = STOPS[3] + 7.5, fire = new T.Group(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; fire.add(mesh(new T.IcosahedronGeometry(.36, 0), '#a39db3', Math.cos(a) * 1.35, .15, Math.sin(a) * 1.35)); }
[0, 1, 2].forEach(i => { const l = log(1.9, .15); l.position.y = .3; l.rotation.y = i * 1.05; l.rotation.z = .12; fire.add(l); }); const flames = [['#ff7a3d', .75, 1.7], ['#ffb03a', .52, 1.35], ['#fff0a0', .28, .85]].map((f, i) => { const m = new T.Mesh(new T.ConeGeometry(f[1], f[2], 9), new T.MeshBasicMaterial({ color: f[0], transparent: true, opacity: .92, depthWrite: false, fog: false })); m.renderOrder = 2 + i; m.userData = { h: f[2], i }; fire.add(m); return m; }); at(fire, fireAt, 0);
const glow = new T.PointLight('#ff9a45', 0, 26, 1.4); place(fireAt, 0, 2, glow.position); scene.add(glow); let fireSize = .45, fireWant = .45;
[[-3.6, .9], [3.6, -.9]].forEach(p => { const l = log(3, .33); at(l, fireAt, p[0], .33, p[1] + Math.PI / 2 * .6); });
const CAST = NIGHT ? ['hoot', 'pip', 'ember', 'clover', 'splash', 'blue'] : ['pip', 'splash', 'clover', 'hoot', 'ember', 'blue'];
friend(CAST[0], STOPS[0] + 5.2, -3.3, 2.5); friend(CAST[1], STOPS[1] - .4, 4.3, 2.4); friend(CAST[2], STOPS[2] + 3.6, -3.2, 2.4);
[[CAST[3], -4.4, 3.4], [CAST[4], 4.6, 3.2], [CAST[5], .4, 5.8]].forEach(f => friend(f[0], fireAt + f[2], f[1], 2.4));

// ---------- obstacles and gems ----------
const obs = [], gems = [];
function addOb(kind, d, lane) {
  let m; const lat = lane * LANE;
  if (kind === 'log') { m = log(2.1, .36); at(m, d, lat, .36); }
  else if (kind === 'long') { m = log(8, .38); at(m, d, 0, .38); }
  else if (kind === 'rope') { m = bunting(8.6, 2.25); [-1, 1].forEach(k => m.add(mesh(new T.CylinderGeometry(.13, .16, 2.7, 7), WOOD2, k * 4.3, 1.35, 0))); at(m, d, 0, 0); flags.push(m); }
  else if (kind === 'barrel') { m = new T.Group(); m.add(mesh(new T.CylinderGeometry(.72, .72, 1.5, 14), '#62b6e8', 0, .75, 0), mesh(new T.CylinderGeometry(.76, .76, .16, 14), '#ffffff', 0, .4, 0), mesh(new T.CylinderGeometry(.76, .76, .16, 14), '#ffffff', 0, 1.1, 0)); at(m, d, lat, 0); }
  else if (kind === 'shroom') { m = new T.Group(); m.add(mesh(new T.CylinderGeometry(.35, .45, 1.1, 10), '#e9f6ff', 0, .55, 0), mesh(new T.SphereGeometry(.95, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshToonMaterial({ color: '#ff7fd0', gradientMap: steps, emissive: '#c02f9a', emissiveIntensity: .75 }), 0, .95, 0)); [[.5, .4, .55], [-.4, .55, .5], [.1, .8, .45]].forEach(q => m.add(mesh(ball(.13, .13, .13, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), q[0], .95 + q[1], q[2], false))); at(m, d, lat, 0); }
  else if (kind === 'puddle') { m = mesh(new T.CircleGeometry(1.05, 20), new T.MeshLambertMaterial({ color: '#7cc6ea' }), 0, 0, 0, false); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; at(m, d, lat, .06); }
  else if (kind === 'beam') { m = new T.Group(); const mud = mesh(new T.PlaneGeometry(7.6, 8), new T.MeshLambertMaterial({ color: '#8a5f3c' }), 0, .055, 0, false); mud.rotation.x = -Math.PI / 2; mud.receiveShadow = true; const b = mesh(new T.BoxGeometry(1.5, .28, 9.4), '#ffd27a', lat, .16, 0); b.receiveShadow = true; m.add(mud, b); [-1, 1].forEach(e => m.add(mesh(new T.BoxGeometry(1.52, .3, .3), '#ff8fc8', lat, .16, e * 4.4))); at(m, d, 0, 0); }
  else if (kind === 'gap') { m = new T.Group(); const mud = mesh(new T.PlaneGeometry(7.6, 11), new T.MeshLambertMaterial({ color: '#8a5f3c' }), 0, .055, 0, false); mud.rotation.x = -Math.PI / 2; m.add(mud); [-1, 1].forEach(e => { m.add(mesh(new T.BoxGeometry(1.5, .28, 4.1), '#ffd27a', lat, .16, e * 3.6), mesh(new T.BoxGeometry(1.52, .3, .3), '#ff8fc8', lat, .16, e * 1.7)); }); at(m, d, 0, 0); }
  else if (kind === 'roll') { m = new T.Group(); const l = log(7.6, .55); m.add(l); [-1, 0, 1].forEach(q => { const b = mesh(new T.TorusGeometry(.565, .05, 6, 16), '#ffd84d', q * 2.3, 0, 0, false); b.rotation.y = Math.PI / 2; m.add(b); const k = mesh(new T.BoxGeometry(.5, .14, .14), '#7a4a2a', q * 2.3 + .8, .55, 0, false); m.add(k); }); at(m, d, 0, .55); }
  else if (kind === 'tyre') { m = new T.Group(); [-1, 1].forEach(k => m.add(mesh(new T.CylinderGeometry(.15, .2, 5.4, 7), WOOD2, k * 4.5, 2.7, 0))); const beam = mesh(new T.CylinderGeometry(.14, .14, 9.4, 7), WOOD2, 0, 5.3, 0); beam.rotation.z = Math.PI / 2; const arm = new T.Group(); arm.position.y = 5.2; [-1, 1].forEach(k => arm.add(mesh(new T.CylinderGeometry(.04, .04, 3.4, 5), '#f4e2bd', k * .3, -1.7, 0))); const ty = mesh(new T.TorusGeometry(.72, .28, 10, 22), '#4a4458', 0, -4, 0); arm.add(ty, mesh(new T.TorusGeometry(.72, .1, 8, 22), '#ff8fc8', 0, -4, .24, false)); m.add(beam, arm); m.userData.arm = arm; at(m, d, 0, 0); }
  else if (kind === 'roo') { m = kangaroo(); at(m, d, 0, 0); }
  else if (kind === 'possum') { m = possum(); at(m, d, 0, 0); }
  else if (kind === 'owl') { m = owl(); at(m, d, lat, 2.1); }
  else if (kind === 'nut') { m = new T.Group(); const nut = new T.Group(); nut.add(mesh(ball(.8, .85, .8, 14), '#9c7b4d', 0, 0, 0), mesh(new T.CylinderGeometry(.5, .62, .4, 12), '#7c5f3a', 0, .72, 0), mesh(new T.CylinderGeometry(.09, .12, .5, 6), '#5f8f4f', 0, 1.1, 0)); nut.position.y = 11; const ring = mesh(new T.CircleGeometry(1.05, 22), new T.MeshBasicMaterial({ color: NIGHT ? '#ff8f6b' : '#8f3b52', transparent: true, opacity: .5 }), 0, .07, 0, false); ring.rotation.x = -Math.PI / 2; m.add(nut, ring); m.userData.nut = nut; at(m, d, lat, 0); }
  const need = { log: 'jump', long: 'jump', roll: 'jump', rope: 'duck', owl: 'duck', beam: 'beam', gap: 'beam', tyre: 'dodge', roo: 'dodge', possum: 'dodge', nut: 'dodge' }[kind] || 'steer';
  obs.push({ kind, d, d0: d, lane, lat, m, need, ph: rnd() * 6, half: kind === 'beam' ? 4 : kind === 'gap' ? 5.5 : .4, p0: m.position.clone(), r0: m.rotation.clone() });
}
function kangaroo() { const g = new T.Group(), b = '#c98a55', l = '#f0d3ab'; const body = mesh(ball(.48, .72, .5), b, 0, 1.15, 0); body.rotation.z = -.25; g.add(body, mesh(ball(.32, .5, .4), l, .2, 1.1, 0), mesh(ball(.34, .3, .28), b, .42, 2, 0), mesh(ball(.2, .16, .17), l, .72, 1.92, 0), mesh(ball(.07, .06, .07, 8), '#33224d', .9, 1.96, 0)); [-1, 1].forEach(k => { const e = mesh(ball(.1, .3, .07, 10), b, .3, 2.42, k * .16); e.rotation.x = k * .25; g.add(e, mesh(ball(.05, .07, .04, 8), '#33224d', .62, 2.08, k * .19, false), mesh(ball(.42, .17, .14, 12), b, .12, .2, k * .28), mesh(ball(.25, .34, .16, 12), b, -.1, .6, k * .32), mesh(ball(.09, .25, .08, 8), b, .5, 1.25, k * .24)); }); const t = mesh(new T.ConeGeometry(.2, 1.5, 8), b, -.85, .55, 0); t.rotation.z = 2.0; g.add(t); return g; }
function possum() { const g = new T.Group(), b = '#a8a0b8', l = '#f3e6ee'; g.add(mesh(ball(.7, .42, .42), b, 0, .5, 0), mesh(ball(.36, .34, .34), b, .75, .75, 0), mesh(ball(.17, .13, .15), l, 1.08, .68, 0), mesh(ball(.06, .06, .06, 8), '#ff8fb0', 1.24, .7, 0)); [-1, 1].forEach(k => { g.add(mesh(ball(.13, .2, .07, 10), '#ffc2d4', .68, 1.12, k * .22), mesh(ball(.08, .1, .06, 8), new T.MeshBasicMaterial({ color: '#fff3a0' }), .98, .86, k * .2, false), mesh(ball(.03, .06, .03, 6), '#33224d', 1.05, .86, k * .22, false)); [-.35, .4].forEach(x => g.add(mesh(ball(.12, .22, .11, 8), b, x, .2, k * .24))); }); const c2 = new T.CatmullRomCurve3([new T.Vector3(-.6, .5, 0), new T.Vector3(-1.1, .8, 0), new T.Vector3(-1.4, 1.3, 0), new T.Vector3(-1.15, 1.6, 0)]); g.add(mesh(new T.TubeGeometry(c2, 12, .1, 7), '#6f6784')); return g; }
function owl() { const g = new T.Group(), b = '#8d79c9', w = []; g.add(mesh(ball(.5, .55, .5), b, 0, 0, 0), mesh(ball(.34, .36, .2), '#f4e6d2', 0, -.08, .38)); [-1, 1].forEach(k => { g.add(mesh(ball(.17, .17, .08, 12), new T.MeshBasicMaterial({ color: '#fff3a0' }), k * .19, .2, .46, false), mesh(ball(.08, .09, .05, 8), '#33224d', k * .19, .2, .54, false)); const e = mesh(new T.ConeGeometry(.12, .3, 6), b, k * .3, .58, .1); g.add(e); const a = new T.Group(); a.position.set(k * .4, .1, 0); a.add(mesh(ball(.85, .09, .36, 14), '#7563b3', k * .75, 0, 0)); a.userData.k = k; w.push(a); g.add(a); }); const beak = mesh(new T.ConeGeometry(.08, .2, 6), '#ffb03a', 0, .06, .56); beak.rotation.x = 2.2; g.add(beak); g.userData.w = w; return g; }
const addGem = (d, lat, y) => gems.push({ d, lat, y: y || .95, on: true, c: pick(['#ff6fb8', '#a66bff', '#35c9d6']) });
// What can turn up between the stops, for each level and section. Every run is shuffled.
// log2/dbl leave one or two lanes free, zig is a slalom, jd is jump then duck, dj the other way round, jj two jumps
{
  const wild = NIGHT ? ['owl', 'possum'] : ['tyre', 'roo'], [A1, B1] = wild;
  const POOL = {
    1: [['long', 'dbl', 'rope', 'log2'], ['long', 'dbl', 'rope', 'roll', 'beam', A1], ['roll', A1, 'zig', 'rope', 'log2', B1], ['roll', 'nut', B1, 'beam', 'zig', A1, 'long']],
    2: [['long', 'zig', 'rope', 'roll', A1], ['jd', A1, 'gap', 'roll', 'dbl', B1], ['nut', 'jj', B1, 'zig', A1, 'dj'], ['gap', 'jd', 'nut', B1, 'roll', 'zig', A1, 'jj']],
    3: [['zig', 'jd', 'roll', A1, 'nut'], ['gap', 'jj', B1, 'dj', 'zig', A1], ['nut', 'jd', B1, 'zig', 'roll', 'gap', A1], ['zig', 'jj', B1, 'dj', 'nut', 'gap', 'jd', A1, 'roll']] }[run];
  const GAP = [0, 14, 13.5, 13][run], ZIG = [0, 12, 10.5, 10][run], COMBO = [0, 10.5, 9.5, 9.5][run], others = l => [-1, 0, 1].filter(x => x !== l);
  const shuffled = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const line = (d, lane, n) => { for (let i = 0; i < n; i++) addGem(d + i * 1.7, lane * LANE); }, arc = (d, lane) => [-1.6, 0, 1.6].forEach(o => addGem(d + o, lane * LANE, o ? 1.9 : 2.4));
  let free = 0;
  const wall = (d, open) => others(open).forEach(l => addOb(NIGHT && rnd() < .5 ? 'shroom' : 'barrel', d, l));
  const make = {
    long: d => { addOb('long', d, 0); arc(d, free); return 0; }, rope: d => { addOb('rope', d, 0); line(d + 1.6, free, 2); return 0; },
    log2: d => { const o = pick([-1, 0, 1]); others(o).forEach(l => addOb('log', d, l)); free = o; line(d - .8, o, 3); return 0; },
    dbl: d => { free = pick(others(free)); wall(d, free); line(d - .8, free, 3); return 0; },
    zig: d => { const n = run === 1 ? 2 : 3; for (let i = 0; i < n; i++) { free = free === 0 ? pick([-1, 1]) : i && rnd() < .3 && run > 1 ? free : 0; wall(d + i * ZIG, free); line(d + i * ZIG - .8, free, 2); } return (n - 1) * ZIG; },
    beam: d => { free = pick([-1, 0, 1]); addOb('beam', d + 4, free); [-3, -1, 1, 3].forEach(o => addGem(d + 4 + o, free * LANE, 1.25)); return 9; },
    gap: d => { free = pick([-1, 0, 1]); addOb('gap', d + 5, free); arc(d + 5, free); return 11; },
    roll: d => { addOb('roll', d, 0); return 1; }, tyre: d => { addOb('tyre', d, 0); line(d + 2, pick([-1, 0, 1]), 2); return 1; }, owl: d => { addOb('owl', d, free); line(d - 1, free, 2); return 1; },
    roo: d => { addOb('roo', d, 0); return 1; }, possum: d => { addOb('possum', d, 0); return 1; },
    nut: d => { const o = pick([-1, 0, 1]); (run === 1 ? [pick(others(o))] : others(o)).forEach(l => addOb('nut', d, l)); free = o; line(d - .5, o, 2); return 1; },
    jd: d => { addOb('long', d, 0); arc(d, free); addOb('rope', d + COMBO, 0); return COMBO; }, dj: d => { addOb('rope', d, 0); addOb('long', d + COMBO, 0); arc(d + COMBO, free); return COMBO; },
    jj: d => { [0, 1].forEach(i => { addOb('long', d + i * (COMBO + .8), 0); arc(d + i * (COMBO + .8), free); }); return COMBO + .8; } };
  [[25, STOPS[0] - 14], [STOPS[0] + 20, STOPS[1] - 14], [CREEK + 19, STOPS[2] - 14], [STOPS[2] + 20, STOPS[3] - 14]].forEach((s, si) => { let bag = [], prev = '', d = s[0]; free = 0;
    while (d < s[1]) { if (!bag.length) { bag = shuffled(POOL[si]); if (bag[0] === prev) bag.push(bag.shift()); } const k = bag.shift(), before = obs.length, len = make[k](d); prev = k;
      if (d + len > s[1] + 3) { obs.splice(before).forEach(o => { scene.remove(o.m); }); break; } d += len + GAP; } });
  for (let i = gems.length - 1; i >= 0; i--) if (STOPS.some(q => gems[i].d > q - 9 && gems[i].d < q + 2)) gems.splice(i, 1);
}
const gemMesh = new T.InstancedMesh((() => { const g = new T.OctahedronGeometry(.36, 0); g.scale(1, 1.25, 1); return g; })(), new T.MeshToonMaterial({ color: '#ffffff', gradientMap: steps, emissive: '#553366', emissiveIntensity: .35 }), gems.length); gemMesh.frustumCulled = false; { const c = new T.Color(); gems.forEach((g, i) => gemMesh.setColorAt(i, c.set(g.c))); } scene.add(gemMesh);
const bits = Array.from({ length: 36 }, () => { const m = new T.Mesh(new T.OctahedronGeometry(.12, 0), new T.MeshBasicMaterial({ color: '#ffd84d' })); m.visible = false; m.userData = { t: 9, v: new T.Vector3() }; scene.add(m); return m; }); let bitN = 0;
function burst(p, colours, n, up) { for (let i = 0; i < n; i++) { const m = bits[bitN++ % bits.length]; m.visible = true; m.position.copy(p); m.material.color.set(colours[i % colours.length]); m.userData.t = 0; const a = Math.random() * 6.3, s = 1.5 + Math.random() * 2.5; m.userData.v.set(Math.cos(a) * s, (up || 3) + Math.random() * 2.5, Math.sin(a) * s); } }

// ---------- Anna's unicorn ----------
const uni = new T.Group(), rig = new T.Group(), neck = new T.Group(), tail = new T.Group(); uni.add(rig); scene.add(uni);
const INK = new T.MeshBasicMaterial({ color: '#6a4a9c', side: T.BackSide }); INK.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.032;'); };
const part = (par, g, c, x, y, z, line) => { const m = mesh(g, c, x, y, z); if (line !== false) m.add(new T.Mesh(g, INK)); par.add(m); return m; };
const grad = (list, t) => { const p = clamp(t, 0, 1) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(p)); return list.length < 2 ? new T.Color(list[0]) : new T.Color(list[i]).lerp(new T.Color(list[i + 1]), p - i); };
const hex = c => '#' + c.getHexString(), has = k => (opts.acc || []).includes(k), mane = t => hex(grad(opts.mane, t));
part(rig, ball(.54, .53, .82, 26), '#ffffff', 0, 1.12, .1);
const legs = [[-.27, -.42, 0], [.27, -.42, 1], [-.27, .58, 1], [.27, .58, 0]].map(l => { const g = new T.Group(); g.position.set(l[0], .85, l[1]); part(g, new T.CylinderGeometry(.17, .19, .62, 14), '#ffffff', 0, -.3, 0); part(g, new T.CylinderGeometry(.2, .22, .2, 14), '#c79bf0', 0, -.7, 0); g.userData.phase = l[2] * Math.PI; rig.add(g); return g; });
neck.position.set(0, 1.35, -.5); rig.add(neck); { const n = part(neck, new T.CylinderGeometry(.27, .4, .7, 16), '#ffffff', 0, .15, -.08); n.rotation.x = -.35; }
const head = new T.Group(); head.position.set(0, .82, -.32); neck.add(head);
part(head, ball(.56, .53, .55, 28), '#ffffff', 0, 0, 0); part(head, ball(.34, .25, .26, 22), '#ffe6f1', 0, -.17, -.4);
[-1, 1].forEach(k => { part(head, ball(.1, .145, .05, 14), '#33224d', k * .27, .06, -.49, false); part(head, ball(.04, .05, .03, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), k * .25, .115, -.545, false); part(head, ball(.1, .06, .04, 10), '#ffb3d3', k * .42, -.13, -.38, false); part(head, ball(.022, .022, .02, 6), '#6a4a9c', k * .1, -.13, -.655, false);
  const e = part(head, new T.ConeGeometry(.15, .38, 12), '#ffffff', k * .33, .56, .02); e.rotation.z = -k * .28; });
{ const m = mesh(new T.TorusGeometry(.09, .02, 6, 12, Math.PI), '#b8436f', 0, -.24, -.645, false); m.rotation.z = Math.PI; m.rotation.x = .2; head.add(m); }
{ const h = part(head, new T.ConeGeometry(.13, .72, 14), hex(grad(opts.horn, .5)), 0, .78, -.2); h.rotation.x = -.22; for (let i = 0; i < 3; i++) { const r = mesh(new T.TorusGeometry(.115 - i * .032, .017, 6, 14), opts.horn.length > 1 ? hex(grad(opts.horn, i / 2)) : '#ffffff', 0, -.2 + i * .2, 0, false); r.rotation.x = 1.4; h.add(r); } }
[[0, .5, -.26, .24], [-.2, .47, -.2, .2], [.18, .5, -.12, .2], [0, .47, .12, .29], [-.1, .3, .38, .32], [.12, .12, .45, .31], [-.1, -.12, .46, .31], [.1, -.36, .42, .3], [-.06, -.6, .42, .27], [.05, -.82, .48, .22]].forEach((b, i) => part(head, ball(b[3], b[3] * .95, b[3], 14), mane(i / 9), b[0], b[1], b[2]));
tail.position.set(0, 1.3, .86); rig.add(tail); const tailBits = [[0, .05, .1, .19], [0, .06, .32, .25], [.03, -.06, .54, .28], [-.02, -.27, .7, .27], [.03, -.5, .78, .23], [0, -.7, .88, .16], [0, -.82, 1.0, .1]].map((b, i) => part(tail, ball(b[3], b[3], b[3], 14), mane(i / 6), b[0], b[1], b[2]));
{ const s = part(neck, new T.TorusGeometry(.36, .1, 10, 22), '#7a3fc4', 0, .02, -.04); s.rotation.x = Math.PI / 2 - .3; const k = part(neck, ball(.1, .1, .1, 10), '#ffd84d', 0, -.08, -.44); k.name = 'woggle'; [-1, 1].forEach(q => { const t = part(neck, new T.ConeGeometry(.13, .42, 4), '#7a3fc4', q * .11, -.32, -.45); t.rotation.set(-.15, 0, Math.PI + q * .3); }); const back = part(neck, new T.ConeGeometry(.33, .5, 3), '#9a5fe0', 0, -.1, .38); back.rotation.set(2.4, Math.PI, 0); back.scale.z = .35; }
if (has('saddle')) { part(rig, ball(.565, .3, .4, 20), '#c86bff', 0, 1.42, .22); part(rig, ball(.3, .13, .3, 16), '#a64be0', 0, 1.72, .22); }
if (has('crown')) ['#ffd84d', '#ff6fae', '#ffffff', '#7ab8ff', '#ffb84d', '#ff6fae', '#ffd84d'].forEach((c, i) => { const a = Math.PI * (i / 6) - Math.PI / 2; part(head, ball(.1, .09, .1, 10), c, Math.sin(a) * .5, .43 + Math.cos(a) * .13, -Math.cos(a) * .14 - .08); });
const wings = has('wings') ? [-1, 1].map(k => { const g = new T.Group(); g.position.set(k * .42, 1.5, .1); [[.45, .28, 0, .5, .2], [.75, .42, .14, .46, .18], [.62, .14, .3, .42, .16], [.4, 0, .42, .34, .14]].forEach(f => { const m = part(g, ball(f[3], .07, f[4] + .05, 14), '#f4ecff', k * f[0], f[1], f[2]); m.rotation.z = k * .45; }); rig.add(g); g.userData.k = k; return g; }) : [];

// ---------- playing ----------
const S = { d: 0, lat: 0, lane: 0, y: 0, vy: 0, duck: 0, v: 0, slow: 0, mode: 'wait', next: 0, gems: 0, bumps: 0, t: 0, walk: 0, stopK: 0, joy: 0, think: 0, hint: null, tumble: 0, face: 0, hearts: 3, lost: 0, safe: 0, mt: 0, wait: 0, fails: [0, 0, 0, 0] };
const seen = new Set(opts.seen || []), clear = { jump: SPEED * VJ / GRAV + .1, duck: SPEED * .42, steer: 11, beam: 14, dodge: 0 };
const ends = { left: ['steer', 'beam'], right: ['steer', 'beam'], jump: ['jump'], duck: ['duck'] };
function input(a) {
  if (S.mode !== 'run' || !ends[a]) return;
  if (S.hint) { if (!ends[a].includes(S.hint.need)) return; const w = S.hint; if (a === 'left' || a === 'right') { const lane = clamp(S.lane + (a === 'left' ? -1 : 1), -1, 1); if (w.need === 'beam' && Math.abs(lane - w.lane) > Math.abs(S.lane - w.lane)) return; S.lane = lane; if (w.need === 'beam' ? lane !== w.lane : lane === w.lane) return; } endHint(); if (a === 'left' || a === 'right') { on.hop && on.hop('steer'); return; } }
  if (a === 'left') S.lane = Math.max(-1, S.lane - 1); else if (a === 'right') S.lane = Math.min(1, S.lane + 1);
  else if (a === 'jump') { if (S.y <= .01) { S.vy = VJ; S.duck = 0; on.hop && on.hop('jump'); } } else if (a === 'duck') { S.duck = .95; if (S.y > .1) S.vy = Math.min(S.vy, -VJ); on.hop && on.hop('duck'); }
}
function endHint() { const k = S.hint.need; S.hint = null; seen.add(k); on.hintDone && on.hintDone(k); }
function bump(o) {
  o.hit = true; if (S.safe > 0) return; S.bumps++; S.lost++; S.hearts--; S.safe = 1.5; S.slow = .75; S.tumble = .5; burst(place(S.d + .8, S.lat, 1), ['#ffd84d', '#ffffff'], 8);
  if (['log', 'long', 'barrel', 'shroom', 'roll', 'nut'].includes(o.kind)) o.kick = .001; on.bump && on.bump(o.kind, S.hearts);
  if (S.hearts <= 0) { S.mode = 'faint'; S.wait = 1.5; S.fails[S.next]++; if (S.hint) endHint(); on.faint && on.faint(); }
}
// out of hearts: back to the last reading stop, with full hearts, the same gems and the same obstacles
function again() {
  const from = S.next === 0 ? 4 : S.next === 2 ? CREEK + 8 : STOPS[S.next - 1] + 6; Object.assign(S, { d: from, lat: 0, lane: 0, y: 0, vy: 0, v: 3, duck: 0, slow: 0, hearts: 3, safe: 1.5, mode: 'run' }); fresh = true;
  // each extra try in the same part has fewer obstacles, so nobody gets stuck
  const n = S.fails[S.next], to = STOPS[S.next]; let i = 0;
  obs.forEach(o => { if (o.d0 < from) return; const skip = o.d0 < to && i++ % 4 < n - 1; Object.assign(o, { done: false, hit: false, d: o.d0, kick: 0, gone: false, thud: false, fall: 0, told: true }); if (o.kind === 'owl') o.lat = o.lane * LANE; o.m.visible = true; o.m.position.copy(o.p0); o.m.rotation.copy(o.r0); if (o.m.userData.nut) o.m.userData.nut.position.y = 11; if (skip) { o.done = o.gone = true; o.m.visible = false; } }); on.back && on.back(S.hearts);
}
// where a crossing animal or the tyre will be at moment t
const sway = (o, t) => o.kind === 'tyre' ? Math.sin(o.ph + t * [0, 1.7, 2, 2.3][run]) * 2.5 : (() => { const w = 4.7, v = (o.kind === 'possum' ? [0, 3.6, 4.6, 5.4] : [0, 2.8, 3.6, 4.2])[run], q = (o.ph * 3 + t * v) % (4 * w); return q < 2 * w ? q - w : 3 * w - q; })();
function moveObs(dt) {
  S.mt += dt; const t = S.mt;
  for (const o of obs) { const gone = o.d - S.d; if (gone < -14 || gone > 60 || o.kick) continue; const h = -heading(o.d);
    if (o.kind === 'roll' && !o.done && gone < 30) { o.d -= [0, 2.6, 3.4, 4.2][run] * dt; place(o.d, 0, .55, o.m.position); o.m.rotation.set(0, -heading(o.d), 0); o.spin = (o.spin || 0) + dt * 6; o.m.rotateX(o.spin); }
    else if (o.kind === 'tyre') { o.lat = sway(o, t); o.m.userData.arm.rotation.z = Math.asin(clamp(o.lat / 4, -1, 1)); }
    else if (o.kind === 'roo' || o.kind === 'possum') { const x = sway(o, t), right = sway(o, t + .02) > x; o.lat = x; const hop = o.kind === 'roo' ? Math.abs(Math.sin(t * 5 + o.ph)) * .75 : Math.abs(Math.sin(t * 14)) * .08; place(o.d, x, hop, o.m.position); o.m.rotation.set(0, h + (right ? 0 : Math.PI), o.kind === 'roo' ? (Math.cos(t * 10) * .1) : 0); }
    else if (o.kind === 'owl') { if (!o.done && gone < 32) o.d -= [0, 2.6, 3.6, 4.6][run] * dt; if (gone > 9) o.lat += (S.lat - o.lat) * Math.min(1, dt * 1.5); if (o.done) o.fall = (o.fall || 0) + dt * 13; place(o.d, o.lat, 2.15 + Math.sin(t * 3) * .1 + (o.fall || 0), o.m.position); o.m.rotation.set(0, h, Math.sin(t * 2) * .1); o.m.userData.w.forEach(w => { w.rotation.z = w.userData.k * Math.sin(t * 11) * .55; }); }
    else if (o.kind === 'nut') { const n = o.m.userData.nut; n.visible = !!o.fall; if (gone < SPEED * 1.75) { o.fall = (o.fall || 0) + dt; n.position.y = Math.max(.8, 11 - 16 * o.fall * o.fall); if (n.position.y <= .8 && !o.thud) { o.thud = true; if (Math.abs(gone) < 30) on.hop && on.hop('thud'); } n.rotation.z = n.position.y > .8 ? o.fall * 3 : 0; } }
    if (!o.told && gone < SPEED * 2.6 && gone > 0 && (o.need === 'dodge' || o.kind === 'owl' || o.kind === 'roll' || o.kind === 'gap') && !seen.has('tip-' + o.kind)) { seen.add('tip-' + o.kind); on.tip && on.tip(o.kind); }
  }
}
function update(dt) {
  S.t += dt;
  const target = STOPS[Math.min(3, S.next)];
  if (S.mode === 'faint') { S.wait -= dt; S.v *= .9; if (S.wait <= 0) again(); }
  S.safe = Math.max(0, S.safe - dt); if (S.mode !== 'run') moveObs(dt);
  if (S.mode === 'run') {
    const pace = SPEED * (1 - .1 * Math.min(2, S.fails[S.next]));
    let want = pace; const left = target - S.d; if (left < 8) want = Math.max(1.6, pace * left / 8); if (S.next === 2 && S.d < CREEK + 9) { want = Math.min(want, 5); S.lane = 0; }
    S.slow = Math.max(0, S.slow - dt / 1.3); want *= 1 - .72 * S.slow; S.v += (want - S.v) * Math.min(1, dt * 5);
    // the first time she meets each kind of obstacle, time nearly stops until she does the right move
    if (!S.hint) { const o = obs.find(q => q.need !== 'dodge' && !q.done && q.d - q.half > S.d && q.d - q.half - S.d < clear[q.need] + .4); if (o && !seen.has(o.need) && (o.need === 'steer' ? o.lane === S.lane : o.need === 'beam' ? o.lane !== S.lane : ['long', 'rope', 'roll'].includes(o.kind) || Math.abs(o.lat - S.lat) < 1.4)) { S.hint = o; on.hint && on.hint(o.need, o.need === 'beam' ? Math.sign(o.lane - S.lane) : S.lane > 0 ? -1 : 1); } }
    const f = S.hint ? .04 : 1, before = S.d; moveObs(dt * f); S.d += S.v * dt * f; S.walk += S.v * dt * (S.hint ? .25 : 1) * 1.55;
    if (S.y > 0 || S.vy > 0) { S.y += S.vy * dt; S.vy -= GRAV * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; } } S.duck = Math.max(0, S.duck - dt);
    for (const o of obs) { if (S.mode !== 'run') break; if (o.done || S.d < o.d - o.half) continue;
      if (o.need === 'beam') { if (!o.hit && S.d < o.d + o.half && ((Math.abs(S.lat - o.lat) > 1.15 && S.y < .3) || (o.kind === 'gap' && Math.abs(S.d - o.d) < .9 && S.y < .15))) bump(o); if (S.d > o.d + o.half) o.done = true; continue; }
      o.done = true; const near = Math.abs(S.lat - o.lat), inLane = ['long', 'rope', 'roll'].includes(o.kind) || near < (o.kind === 'owl' ? 1.7 : 1.25); if (!inLane) continue;
      if (o.need === 'jump' ? S.y < .45 : o.need === 'duck' ? S.duck <= 0 : o.kind === 'puddle' ? S.y < .3 : o.kind === 'possum' ? S.y < .55 : o.kind === 'nut' ? S.y < 1.1 : S.y < 1.45) bump(o); }
    gems.forEach(g => { if (g.on && g.d > before - 1 && g.d < S.d + .9 && Math.abs(g.lat - S.lat) < 1.2 && Math.abs(g.y - (S.y + .95)) < 1.25) { g.on = false; S.gems++; burst(place(g.d, g.lat, g.y), [g.c, '#ffffff'], 4, 1.5); on.gem && on.gem(S.gems, gems.length); } });
    if (S.mode === 'run' && S.d >= target - .05) { S.d = target; S.mode = 'stop'; S.v = 0; S.y = 0; S.lane = [0, -1, 0, -1][S.next]; if (S.hint) endHint(); on.station && on.station(S.next); }
  }
  S.lat += (S.lane * LANE - S.lat) * Math.min(1, dt * 9); S.stopK += ((S.mode === 'run' || S.mode === 'faint' ? 0 : 1) - S.stopK) * Math.min(1, dt * 2.6);
  S.face += ((S.mode === 'stop' ? [2.45, -2.5, 2.5, -2.4][S.next] : 0) - S.face) * Math.min(1, dt * 5); S.joy = Math.max(0, S.joy - dt); S.tumble = Math.max(0, S.tumble - dt);
  for (const o of obs) if (o.kick) { o.kick += dt; o.m.position.y += (5 - 14 * o.kick) * dt; o.m.rotation.x += 6 * dt; if (o.kick > 1.3) { o.m.visible = false; o.kick = 0; o.gone = true; } }
}
const v3 = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3(), look = new T.Vector3(), camAt = new T.Vector3(); let fresh = true, viewK = 0;
function draw(dt) {
  const t = S.t, h = heading(S.d), going = S.mode === 'run' ? clamp(S.v / 5, 0, 1) : 0, air = S.y > .05, dk = S.duck > 0 ? 1 : 0;
  const onBridge = Math.abs(S.d - CREEK) < 6 ? .12 : 0, beam = obs.find(o => o.need === 'beam' && Math.abs(S.d - o.d) < o.half + .6 && Math.abs(S.lat - o.lat) < 1.1), base = beam ? .3 : onBridge;
  const hop = S.joy > 0 ? Math.abs(Math.sin(S.joy * 6)) * .8 : 0;
  place(S.d, S.lat, S.y + base + hop, uni.position); uni.rotation.y = -h - clamp(S.lane * LANE - S.lat, -1, 1) * .35 * going + S.face;
  rig.position.y = going * Math.abs(Math.sin(S.walk)) * .12 + (1 - going) * Math.sin(t * 2.2) * .015; rig.rotation.x = air ? clamp(-S.vy * .045, -.4, .4) * -1 : 0; rig.rotation.z = S.mode === 'faint' ? Math.min(1.35, (1.5 - S.wait) * 3) : S.tumble > 0 ? Math.sin(S.tumble * 30) * .16 : 0;
  rig.scale.y += ((dk ? .62 : 1) - rig.scale.y) * Math.min(1, dt * 14);
  legs.forEach((l, i) => { l.rotation.x = air ? (i < 2 ? -.9 : .9) : Math.sin(S.walk * 1.6 + l.userData.phase) * .75 * going; });
  neck.rotation.x = going * Math.sin(S.walk * 1.6) * .06 + (dk ? .35 : 0); head.rotation.z = S.think ? Math.sin(t * 1.4) * .1 + .12 : 0; head.rotation.y = S.mode === 'stop' ? Math.sin(t * .7) * .15 : 0;
  tail.rotation.y = Math.sin(t * (going ? 7 : 2.4)) * (going ? .16 : .22); tail.rotation.x = -.25 * going; wings.forEach(w => { w.rotation.z = w.userData.k * (air ? Math.sin(t * 22) * .45 + .25 : Math.sin(t * 3) * .08); });
  // gems, flags, friends, fire
  flags[0].visible = S.d < 11.5; uni.visible = !(S.safe > 0 && S.mode === 'run' && Math.sin(t * 34) > .35); obs.forEach(o => { if (!o.kick) o.m.visible = o.d - S.d > (o.kind === 'rope' || o.kind === 'tyre' ? -2.5 : -14) && o.d - S.d < (NIGHT ? 76 : 130) && !(o.gone); });
  gems.forEach((g, i) => { if (g.on && Math.abs(g.d - S.d) > 70) return; place(g.d, g.lat, g.y + Math.sin(t * 2.4 + g.d) * .09, dummy.position); dummy.rotation.set(0, t * 2 + g.d, 0); dummy.scale.setScalar(g.on ? 1 : 0); dummy.updateMatrix(); gemMesh.setMatrixAt(i, dummy.matrix); }); gemMesh.instanceMatrix.needsUpdate = true;
  flags.forEach(b => b.children.forEach(c => { if (c.userData.flag !== undefined) c.rotation.x = Math.sin(t * 3 + c.userData.flag) * .3; }));
  Object.values(friends).forEach(s => { const q = Math.sin(t * 2.6 + s.userData.wob), j = S.joy > 0 ? Math.abs(Math.sin(S.joy * 7 + s.userData.wob)) * .5 : 0; s.scale.set(s.userData.size * .9 * (1 - q * .012), s.userData.size * (1 + q * .018 + j * .12), 1); });
  fireSize += (fireWant - fireSize) * Math.min(1, dt * 2); flames.forEach((m, i) => { const w = fireSize * (1 + Math.sin(t * (9 + i * 3) + i) * .12); m.scale.set(w, w * (1 + Math.sin(t * 13 + i * 2) * .1), w); m.position.y = .25 + m.userData.h * w / 2; });
  planks.forEach(p => { p.t += dt; if (p.fall) { p.m.position.y -= p.fall * dt; p.fall += 14 * dt; p.m.rotation.x += 3 * dt; } else { const k = smooth(0, .35, p.t); p.m.position.y = mix(3.2, .02, k); } }); planks = planks.filter(p => { if (p.fall > 14) { bridge.remove(p.m); drop(p.m); return false; } return true; });
  items.forEach(p => { p.t += dt; const k = clamp(p.t / .7, 0, 1); p.m.position.lerpVectors(p.a, p.b, k); p.m.position.y += Math.sin(k * Math.PI) * 1.4; const s = 1.15 * (1 - k * .55); p.m.scale.set(s, s, 1); if (k >= 1) p.m.visible = false; }); pack.scale.setScalar(1 + (items.some(p => p.t > .6 && p.t < .85) ? .12 : 0));
  if (bar.userData.open) bar.rotation.z += (1.25 - bar.rotation.z) * Math.min(1, dt * 4);
  bits.forEach(m => { const u = m.userData; if (!m.visible) return; u.t += dt; u.v.y -= 9 * dt; m.position.addScaledVector(u.v, dt); m.scale.setScalar(Math.max(.01, 1 - u.t / .9)); if (u.t > .9) m.visible = false; });
  // evening comes as she nears the campfire
  const e = NIGHT ? 1 : smooth(STOPS[2] + 10, STOPS[3] - 8, S.d); scene.background.lerpColors(DAY.sky, DUSK.sky, e); scene.fog.color.copy(scene.background); hemi.intensity = mix(DAY.hemi, DUSK.hemi, e); if (NIGHT) hemi.color.setRGB(.62, .7, 1); else hemi.color.setRGB(1 - .22 * e, 1 - .3 * e, 1); sun.intensity = mix(DAY.sun, DUSK.sun, e); sun.color.lerpColors(DAY.sunC, DUSK.sunC, e); starMat.opacity = e; clouds.children.forEach(c => c.children.forEach(m => { m.material.opacity = .9 * (1 - e * .85); })); glow.intensity = (S.d > STOPS[2] ? e : 0) * (7 + 9 * fireSize) * (1 + Math.sin(t * 11) * .06);
  // camera: behind while running, to the front and side at a stop
  const s = STOPS[Math.min(3, S.next)], k = smooth(0, 1, S.stopK), end = S.next === 3;
  place(S.d - 7.4, S.lat * .55, 4.9 + S.y * .25, v1); place(S.d + 6.5, S.lat * .35, 1.1, v2);
  if ((S.mode !== 'run' && S.mode !== 'faint') || k > .01) { const q = S.mode === 'wait' ? [-7.2, .4, 3.4, 5, 0, 1.6] : end ? [-7.6, 2.7, 4.2, 4.5, 0, 1.1] : S.next === 1 ? [-7.6, 3.2, 4.6, 4.5, 0, .4] : [-7, .5, 3.5, 4.4, .7, 1.5]; const dd = S.mode === 'stop' ? s : S.d; v1.lerp(place(dd + q[0], q[1], q[2], new T.Vector3()), k); v2.lerp(place(dd + q[3], q[4], q[5], new T.Vector3()), k); }
  const ease = fresh ? 1 : Math.min(1, dt * 7); camAt.lerp(v1, ease); look.lerp(v2, ease); fresh = false; cam.position.copy(camAt); cam.lookAt(look);
  viewK += ((S.mode === 'stop' && world.panel ? 1 : 0) - viewK) * Math.min(1, dt * 4); if (viewK > .004) cam.setViewOffset(W, Hh, 0, Hh * world.panelShift * viewK, W, Hh); else if (cam.view) cam.clearViewOffset();
  if (NIGHT) { place(S.d + 3.4, S.lat, 3.4 + S.y, horn.position); moon.position.set(cam.position.x + 27, 37, cam.position.z - 140); moon.lookAt(cam.position); const p = flies.geometry.attributes.position; flySeed.forEach((f, i) => { const z = ((f[2] - S.d) % 60 + 60) % 60; place(S.d - 4 + z, f[0] + Math.sin(t * .7 + f[3]) * 1.2, f[1] + Math.sin(t * 1.1 + f[3] * 2) * .5, v3); p.setXYZ(i, v3.x, v3.y, v3.z); }); p.needsUpdate = true; if (chest.userData.open) lid.rotation.x += (-1.9 - lid.rotation.x) * Math.min(1, dt * 4); }
  clouds.position.set(cam.position.x * .6, 0, cam.position.z + 0); stars.position.set(cam.position.x * .8, 0, cam.position.z);
  sun.position.set(uni.position.x + 13, 26, uni.position.z + 9); sun.target.position.set(uni.position.x, 0, uni.position.z - 7);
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
  S, STOPS, obs, gems, total: gems.length + (NIGHT ? 5 : 0), speed: SPEED, input, step, upd: update, dr: draw, panel: false, panelShift: .2,
  go() { if (S.mode === 'stop') { S.next++; } S.mode = 'run'; world.panel = false; S.think = 0; },
  think(v) { S.think = v ? 1 : 0; }, joy() { S.joy = 1.6; burst(v1.copy(uni.position).setY(2.4), ['#ffd84d', '#ff8fc8', '#a66bff', '#6be0a0'], 18, 4); },
  info: () => renderer.info.render, sign(texts) { texts.forEach((x, i) => { const m = boards[i].material; m.map.dispose(); m.map = label(x, '#d79a5b', '#ffffff'); m.needsUpdate = true; }); }, openGate() { bar.userData.open = true; },
  plank(text, i, n) { const w = 11.6 / n, m = mesh(new T.BoxGeometry(4.2, .18, w - .16), '#d9a566', 0, 3.2, 5.8 - w * (i + .5)); m.receiveShadow = true; const top = new T.Mesh(new T.PlaneGeometry(3.6, Math.min(.95, w - .3)), new T.MeshBasicMaterial({ map: label(text, '#ffe9c4', '#3b2160') })); top.rotation.x = -Math.PI / 2; top.position.y = .1; m.add(top); bridge.add(m); planks.push({ m, t: 0, fall: 0 }); },
  dropPlanks() { planks.forEach((p, i) => { p.fall = 1 + i * .4; }); },
  packItem(e) { const d = STOPS[2] + 2.6, m = sprite(emoji(e), 1.15); scene.add(m); items.push({ m, t: 0, a: place(d - 2.4, .6, 2.6), b: place(d, 2.9, 1.9) }); },
  heart() { S.hearts = Math.min(3, S.hearts + 1); return S.hearts; }, sway, openChest() { chest.userData.open = true; burst(v1.copy(chest.position).setY(1.4), ['#ff6fb8', '#a66bff', '#35c9d6', '#ffd84d'], 24, 5); S.gems += 5; on.gem && on.gem(S.gems, gems.length); },
  glowPlanks(n) { for (let i = 0; i < n; i++) { const w = 11.6 / n, m = mesh(new T.BoxGeometry(4.2, .18, w - .16), new T.MeshToonMaterial({ color: '#7ff0e4', gradientMap: steps, emissive: '#2aa79c', emissiveIntensity: .7 }), 0, 3.2, 5.8 - w * (i + .5)); bridge.add(m); planks.push({ m, t: -i * .14, fall: 0 }); } },
  lightFire() { fireWant = 1.25; burst(v1.copy(fire.position).setY(1.2), ['#ffb03a', '#ff7a3d', '#fff0a0'], 18, 5); },
  start() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { cancelAnimationFrame(raf); raf = 0; last = 0; },
  dispose() { dead = true; world.stop(); ro.disconnect(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); steps.dispose(); sun.shadow.map && sun.shadow.map.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
};
return world;
}
if (typeof module !== 'undefined') module.exports = createScoutWorld;
