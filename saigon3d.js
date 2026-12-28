// The 3D world for the "Sài Gòn Food Ride" in Unicorn Scouts: a street in Sài Gòn, a motorbike with a girl and her unicorn on
// it, and the food stops. It only draws and moves things; the words, voices and buttons live in index.html (SAIGON in data.js).
// Needs three-2.min.js and kit3d.js. It has the same buttons to press as createScoutWorld in scouts.js.
//
// createSaigonWorld(holder, opts) -> world
//   opts.mane, opts.horn, opts.acc  the unicorn, as in scouts.js      opts.run  1 (Joeys), 2 (Explorer) or 4 (Star Ranger)
//   opts.seen   moves already explained ('steer','jump','duck')       opts.talks  how many things the unicorn tells on the way
//   opts.on     {gem(n,total), bump(kind), hop(), hint(kind, dir), hintDone(kind), talk(i), station(i)}
// A bump only makes the motorbike wobble: there are no hearts to lose on this ride.
// Distances: d is metres along the street, lat is metres to the right of its middle.
function createSaigonWorld(holder, opts) {
const T = THREE, on = opts.on || {}, run = Math.min(4, Math.max(1, opts.run || 1)), LANE = 2.2, ROAD = 6.9, FRONT = 10;
const STOPS = [345, 440], TALKS = [78, 154, 230, 304, 354], END = STOPS[1] + 130;
const SPEED = [0, 8.2, 9.8, 11.4, 12.6][run], VJ = [0, 7.4, 8.4, 9, 9.4][run], GRAV = [0, 19, 24, 27, 29][run];
let seed = opts.seed || 77; const rnd = () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; }, pick = a => a[Math.floor(rnd() * a.length)];
const K = createKit3D({ rnd }), { clamp, mix, smooth, tint, merge, ball, soft, keep } = K;

// ---------- the street ----------
const cx = d => 6 * Math.sin(d / 62), heading = d => Math.atan((cx(d + .5) - cx(d - .5)));
const place = (d, lat, y, out) => { const h = heading(d); return (out || new T.Vector3()).set(cx(d) + lat * Math.cos(h), y || 0, -d + lat * Math.sin(h)); };
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let ratio = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NeutralToneMapping; holder.appendChild(renderer.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .1, 320);
scene.fog = new T.Fog('#ffe9c9', 45, 190);
const dome = K.sky('#4fb4ee', '#ffe9c9', '#ffdf9a', [.5, .4, -1]); scene.add(dome); scene.environment = K.surroundings(renderer, '#8fd0ff', '#fff1d6', '#a89a90'); scene.environmentIntensity = .42;
scene.add(new T.HemisphereLight('#ffffff', '#d8b48c', 1.2));
const sun = new T.DirectionalLight('#ffeac2', 2.8); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 24, bottom: -16, near: 1, far: 75 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
const paintMat = soft({ vertexColors: true, roughness: .8, rim: .12 }), shiny = soft({ vertexColors: true, roughness: .32, rim: .35 });

// shapes in one colour, ready to be merged
const box = (w, h, l, x, y, z, c) => { const g = new T.BoxGeometry(w, h, l); g.translate(x, y, z); return tint(g, c); };
const tube = (r0, r1, h, x, y, z, c, n) => { const g = new T.CylinderGeometry(r0, r1, h, n || 12); g.translate(x, y, z); return tint(g, c); };
// a round bar from a to b
const bar = (a, b, r, c, n) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), g = new T.CylinderGeometry(r, r, A.distanceTo(B), n || 8), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.applyQuaternion(q); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return tint(g, c); };
const mat4 = new T.Matrix4(), quat = new T.Quaternion(), one = new T.Vector3(1, 1, 1), UP = new T.Vector3(0, 1, 0);
// stands a shape at (d, lat), turned towards the street when face is true
const stand = (g, d, lat, y, turn) => g.applyMatrix4(mat4.compose(place(d, lat, y || 0), quat.setFromAxisAngle(UP, -heading(d) + (turn || 0)), one));
const toRoad = lat => lat > 0 ? -Math.PI / 2 : Math.PI / 2;

function ribbon(lats, d0, d1, step, y, colour) { const pos = [], rgb = [], idx = [], n = lats.length, rows = Math.ceil((d1 - d0) / step), v = new T.Vector3(), c = new T.Color(); for (let r = 0; r <= rows; r++) { const d = d0 + (d1 - d0) * r / rows; lats.forEach((l, i) => { place(d, l, typeof y === 'function' ? y(l) : y, v); pos.push(v.x, v.y, v.z); colour(c, d, l); rgb.push(c.r, c.g, c.b); if (r && i) { const a = (r - 1) * n + i - 1, b = r * n + i - 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, keep(new T.MeshLambertMaterial({ vertexColors: true }))); m.receiveShadow = true; scene.add(m); return m; }
const spot = (d, l) => .5 + .5 * Math.sin(d * .9 + l * 1.7) * Math.cos(l * .8 - d * .37), R1 = new T.Color('#77747f'), R2 = new T.Color('#84818b'), P1 = new T.Color('#e8b98e'), P2 = new T.Color('#d99f78');
ribbon([-ROAD, -4.4, -2, 0, 2, 4.4, ROAD], -130, END, 2, 0, (c, d, l) => c.copy(R1).lerp(R2, spot(d, l)));
[-1, 1].forEach(k => { ribbon(k < 0 ? [-60, -FRONT, -ROAD - .2, -ROAD - .02, -ROAD] : [ROAD, ROAD + .02, ROAD + .2, FRONT, 60], -130, END, 1.5, l => Math.abs(l) <= ROAD ? 0 : .16, (c, d, l) => Math.abs(l) < ROAD + .3 ? c.set('#f3ead9') : c.copy(P1).lerp(P2, Math.floor(d / 1.5) % 2)); });
{ const l = []; for (let d = -126; d < END - 20; d += 6) l.push(stand(box(.16, .02, 2.6, 0, .012, 0, '#fff6dc'), d, -3.6)); for (let q = 0; q < 9; q++) l.push(stand(box(.7, .02, 3, 0, .014, 0, '#ffffff'), STOPS[0] + 19, -5.6 + q * 1.4)); const m = new T.Mesh(merge(l), paintMat); m.receiveShadow = true; scene.add(m); }

// shop signs: all painted on one picture
const SIGNS = [['PHỞ', '#c8322b', '#fff3c9'], ['CÀ PHÊ', '#5b3a24', '#ffe6b0'], ['BÁNH MÌ', '#f2a61f', '#7a1f12'], ['CƠM TẤM', '#1f7a4c', '#fff7cf'], ['TRÁI CÂY', '#ff7f3d', '#ffffff'], ['TIỆM HOA', '#e0559a', '#ffffff'], ['TẠP HÓA', '#2a63b8', '#ffffff'], ['BÚN BÒ HUẾ', '#a3252f', '#ffe27a'], ['NƯỚC MÍA', '#4f9a2f', '#ffffff'], ['BÁNH BAO', '#ffffff', '#c8322b'], ['SÁCH', '#6a49b0', '#ffffff'], ['CHÈ', '#17a39a', '#ffffff']];
const signTex = K.canvasTex(1024, 768, g => SIGNS.forEach((s, i) => { const x = i % 3 * 341, y = Math.floor(i / 3) * 192; g.fillStyle = s[1]; g.fillRect(x, y, 341, 192); g.strokeStyle = s[2]; g.lineWidth = 7; g.strokeRect(x + 12, y + 12, 317, 168); g.fillStyle = s[2]; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 92; do { g.font = `700 ${z}px Andika, sans-serif`; z -= 4; } while (g.measureText(s[0]).width > 285); g.fillText(s[0], x + 170, y + 102); }));
const signMat = keep(new T.MeshLambertMaterial({ map: signTex })), signOf = (name, w, h) => { const i = SIGNS.findIndex(s => s[0] === name), g = new T.PlaneGeometry(w, h), uv = g.attributes.uv, u0 = (i % 3 * 341 + 3) / 1024, u1 = (i % 3 * 341 + 338) / 1024, v1 = 1 - (Math.floor(i / 3) * 192 + 3) / 768, v0 = 1 - (Math.floor(i / 3) * 192 + 189) / 768; for (let q = 0; q < 4; q++) uv.setXY(q, uv.getX(q) ? u1 : u0, uv.getY(q) ? v1 : v0); return tint(g, '#ffffff'); };

// ---------- people ----------
// simple grown-ups, sitting or standing, looking towards -z; hat 'leaf' is the pointed nón lá
const SKIN = ['#e8b48a', '#d99f74', '#f0c39c'];
function person(o) { const s = o.skin || pick(SKIN), l = [], y = o.sit ? 0 : .45; // y lifts the body when the legs are straight
  l.push(ball(.2, .3, .15, 0, .75 + y, 0, o.shirt, 10), ball(.17, .19, .17, 0, 1.24 + y, -.01, s, 12), ball(.18, .15, .16, 0, 1.33 + y, .06, '#2c2024', 10), ball(.024, .034, .016, -.065, 1.25 + y, -.17, '#2a1a18', 5), ball(.024, .034, .016, .065, 1.25 + y, -.17, '#2a1a18', 5));
  [-1, 1].forEach(k => { if (o.sit) l.push(bar([k * .1, .52, 0], [k * .13, .5, -.36], .075, o.legs || '#39406b'), bar([k * .13, .5, -.36], [k * .13, .08, -.34], .06, o.legs || '#39406b')); else l.push(bar([k * .1, .95, 0], [k * .11, .08, 0], .08, o.legs || '#39406b'));
    const hand = o.ride ? [k * .27, .82, -.45] : o.sit ? [k * .16, .68 + y, -.32] : [k * .2, .72 + y, -.34]; l.push(bar([k * .2, .93 + y, 0], hand, .05, o.shirt), ball(.05, .05, .05, ...hand, s, 7)); });
  if (o.hat === 'leaf') { const c = new T.ConeGeometry(.36, .24, 18); c.translate(0, 1.5 + y, 0); l.push(tint(c, '#f1dfae')); }
  if (o.hat === 'helmet') l.push(ball(.205, .15, .21, 0, 1.4 + y, .02, o.lid || '#f05a4f', 12));
  return merge(l); }
// a small motorbike, 1.9 m long; colour c
function moto(c) { const l = []; [-.68, .66].forEach(z => { const w = new T.TorusGeometry(.25, .075, 6, 14); w.rotateY(Math.PI / 2); w.translate(0, .32, z); l.push(tint(w, '#2b2933')); const r = new T.CylinderGeometry(.13, .13, .08, 12); r.rotateZ(Math.PI / 2); r.translate(0, .32, z); l.push(tint(r, '#d5d8e0')); });
  l.push(ball(.17, .23, .5, 0, .56, .42, c, 14), ball(.15, .1, .5, 0, .3, 0, '#4a4854', 12), ball(.24, .36, .13, 0, .68, -.5, c, 14), ball(.13, .1, .3, 0, .62, -.68, c, 12), ball(.18, .08, .52, 0, .8, .34, '#3a2c33', 14), bar([0, .5, -.62], [0, 1.06, -.46], .05, '#c9ccd6'), bar([-.34, 1.07, -.42], [.34, 1.07, -.42], .03, '#2b2933'), ball(.12, .1, .08, 0, .98, -.54, '#fff4c2', 10), ball(.09, .06, .04, 0, .66, .9, '#ff3f3f', 8), bar([.2, .3, .1], [.2, .38, .8], .05, '#c9ccd6'));
  [-1, 1].forEach(k => l.push(bar([k * .2, 1.07, -.44], [k * .3, 1.27, -.5], .013, '#2b2933', 5), ball(.07, .05, .02, k * .31, 1.3, -.5, '#cfe6f2', 8))); return merge(l); }

// ---------- houses: tall, thin and in many colours, with a shop downstairs ----------
const WALLS = ['#ffd97a', '#ffb59a', '#a9e0cf', '#ffe9b8', '#f6a7b8', '#a8d3f2', '#fff0d9', '#c9e59a', '#ffc98a', '#d6c2f2'], CLOTH = ['#e8483f', '#2f9e78', '#2f79c9', '#ff9a2e', '#d7519a'];
function house(l, signs, d, side, w) {
  const lat = side * (FRONT + .05), turn = toRoad(side), floors = 2 + Math.floor(rnd() * 3), H = 3.1, h2 = 2.75, wall = pick(WALLS), trim = pick(['#ffffff', '#fff6e0', '#7fbfae']), top = H + floors * h2, cloth = pick(CLOTH), q = [];
  q.push(box(w, top, 7, 0, top / 2, -3.5, wall), box(w + .1, .22, 7.2, 0, top + .08, -3.5, trim), box(w * .84, 2.35, .08, 0, 1.3, .01, '#6a4638'), box(w * .84, .5, .5, 0, .4, .22, pick(['#c98a4f', '#7fae5b', '#d9604a'])));
  for (let i = 0; i < 4; i++) q.push(ball(.2, .17, .17, -w * .28 + i * w * .19, .75, .25, pick(['#ff9a2e', '#ffd23d', '#e8483f', '#8fce4a', '#fff1d0']), 7));
  { const n = 6, aw = w * .96 / n; for (let i = 0; i < n; i++) { const g = new T.BoxGeometry(aw, .07, 1.5); g.rotateX(.33); g.translate(-w * .48 + aw * (i + .5), 2.72, .72); q.push(tint(g, i % 2 ? '#fff8ea' : cloth)); } }
  for (let f = 0; f < floors; f++) { const y = H + f * h2 + 1.25, wins = w > 4.3 ? 2 : 1; q.push(box(w, .14, .12, 0, H + f * h2 + .06, .05, trim));
    for (let i = 0; i < wins; i++) { const x = wins === 1 ? 0 : (i ? 1 : -1) * w * .24, sh = pick(['#3f9a8a', '#8a5a3a', '#4f86c4', '#ffffff']); q.push(box(1.05, 1.5, .08, x, y, .02, '#6fa7c4'), box(.1, 1.5, .1, x, y, .05, trim)); [-1, 1].forEach(k => q.push(box(.36, 1.55, .07, x + k * .72, y, .06, sh))); }
    if (rnd() < .6) { q.push(box(w * .82, .12, .8, 0, y - 1.02, .42, trim)); for (let i = 0; i < 9; i++) q.push(box(.05, .6, .05, -w * .39 + i * w * .0975, y - .68, .78, '#4a5568')); q.push(box(w * .82, .07, .07, 0, y - .36, .78, '#4a5568')); for (let i = 0; i < 3; i++) if (rnd() < .75) q.push(ball(.26, .24, .2, -w * .26 + i * w * .26, y - .3, .7, pick(['#4fae4a', '#6cc258', '#e85fa0', '#ff8f3d']), 7)); } }
  if (rnd() < .55) q.push(tube(.6, .6, 1, w * .1, top + .75, -2.5, '#cdd6df', 12)); else q.push(ball(.9, .5, .7, 0, top + .4, -1.2, '#5cb552', 8));
  q.forEach(g => l.push(stand(g, d, lat, .16, turn)));
  if (rnd() < .85) { const g = signOf(pick(SIGNS.slice(0, 12).filter(s => s[0] !== 'BÁNH BAO'))[0], w * .8, .95); g.translate(0, 3.32, .16); signs.push(stand(g, d, lat, .16, turn)); }
}
const treeGeo = () => { const h = 9 + rnd() * 3, l = [tube(.2, .34, h, 0, h / 2, 0, '#b59a80', 8)]; for (let i = 0; i < 6; i++) { const a = i * 1.05, r = i ? 1.35 : 0; l.push(ball(1.55 - .08 * i, 1.1, 1.5, Math.cos(a) * r, h + (i % 3) * .7, Math.sin(a) * r, ['#4aa344', '#5fbb4c', '#3f9440'][i % 3], 8)); } return merge(l); };
// tiny tables and stools on the pavement, with people having a snack
const snackers = (l, d, side) => { const lat = side * 8.6; l.push(stand(merge([tube(.38, .38, .06, 0, .55, 0, '#3f7fd0', 14), tube(.05, .05, .52, 0, .28, 0, '#2f5f9f', 6), tube(.13, .09, .09, -.14, .62, .05, '#ffffff', 10), tube(.13, .09, .09, .14, .62, -.04, '#ffffff', 10)]), d, lat, .16)); [-1, 1].forEach(k => { l.push(stand(tube(.17, .2, .34, 0, .17, 0, pick(['#e8483f', '#3f7fd0', '#ffb52e']), 10), d + k * .75, lat, .16)); const p = person({ sit: true, shirt: pick(['#ffd23d', '#ff8fb0', '#8fd3ff', '#ffffff', '#9ad67a']), hat: rnd() < .4 ? 'leaf' : '' }); p.translate(0, -.12, 0); l.push(stand(p, d + k * .75, lat, .16, k > 0 ? Math.PI : 0)); }); };
const chunks = [];
for (let a = -108; a < END; a += 36) { const l = [], signs = [];
  [-1, 1].forEach(side => { let d = a; while (d < a + 35.9) { const left = a + 36 - d, w = left < 8.4 ? (left > 5.6 ? left / 2 : left) : 3.6 + rnd() * 1.6; if (!(side > 0 && Math.abs(d + w / 2 - STOPS[1] - 3) < 3)) house(l, signs, d + w / 2, side, w - .06); d += w; }
    [a + 9, a + 27].forEach((q, i) => { l.push(stand(treeGeo(), q + (side > 0 ? 5 : 0), side * 7.7, .1)); if (i ^ (side > 0)) { if (!STOPS.some(s => Math.abs(q + 9 - s) < 12)) snackers(l, q + 9, side); } }); });
  const m = new T.Mesh(merge(l), paintMat); m.castShadow = m.receiveShadow = true; m.userData.d = a + 18; scene.add(m); chunks.push(m); if (signs.length) { const n = new T.Mesh(merge(signs), signMat); n.userData.d = a + 18; scene.add(n); chunks.push(n); } }
{ // poles and all their wires
  // a wire is a thin strip that hangs down a little, seen from both sides
  const l = [], pts = [], A = new T.Vector3(), B = new T.Vector3(); for (let d = -90; d < END; d += 30) { l.push(stand(merge([tube(.12, .16, 7.6, 0, 3.8, 0, '#a7a2a0', 8), box(1.5, .12, .12, 0, 7, 0, '#8a8584')]), d, 7.25, .1)); for (let w = 0; w < 7; w++) { const la = 6.6 + w * .2, y = 7.1 - (w % 3) * .28, sag = .7 + (w * 37 % 5) * .17, at = (t, v) => place(d + 30 * t, la, y - sag * 4 * t * (1 - t), v); for (let i = 0; i < 8; i++) { at(i / 8, A); at((i + 1) / 8, B); const r = .028; pts.push(A.x, A.y - r, A.z, B.x, B.y - r, B.z, B.x, B.y + r, B.z, A.x, A.y - r, A.z, B.x, B.y + r, B.z, A.x, A.y + r, A.z); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); scene.add(new T.Mesh(g, keep(new T.MeshBasicMaterial({ color: '#3a3540', side: T.DoubleSide }))), new T.Mesh(merge(l), paintMat)); }
// the tall towers of the city, far away
const skyline = new T.Group(); { const l = []; [[-62, 38, 9], [-44, 52, 8], [-30, 34, 10], [26, 44, 9], [40, 60, 8], [58, 36, 11], [74, 48, 9], [-80, 46, 10]].forEach(([x, h, w], i) => l.push(box(w, h, w, x, h / 2, 0, ['#a9c9e0', '#bcd6e4', '#c9dcE6'][i % 3]))); for (let i = 0; i < 9; i++) { const h = 92 - Math.abs(i - 4) * 13; l.push(box(3, h, 5, 6 + (i - 4) * 2.6, h / 2, -6, i % 2 ? '#b9d4ea' : '#cfe2ee')); } const m = new T.Mesh(merge(l), keep(new T.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: .75 }))); m.renderOrder = -5; skyline.add(m); scene.add(skyline); }
const clouds = new T.Group(); for (let i = 0; i < 8; i++) { const s = new T.Sprite(keep(new T.SpriteMaterial({ map: K.cloudTex || (K.cloudTex = K.puffTex()), transparent: true, opacity: .9, fog: false, depthWrite: false }))); s.position.set(-120 + i * 34, 48 + (i * 17 % 28), -150 - (i * 29 % 30)); s.scale.set(46, 20, 1); clouds.add(s); } scene.add(clouds);

// ---------- other riders ----------
const dummy = new T.Object3D(), traffic = [['#e8483f', '#8fd3ff', 'helmet', '#ffffff'], ['#2f79c9', '#ffd23d', 'helmet', '#e8483f'], ['#ffffff', '#ff8fb0', 'helmet', '#ff9ad0'], ['#2f9e78', '#fff1d0', 'helmet', '#ffb52e']].map((c, v) => { const N = 6, p = person({ sit: true, ride: true, shirt: c[1], hat: c[2], lid: c[3] }); p.translate(0, .32, .14); const m = new T.InstancedMesh(merge([moto(c[0]), p]), paintMat, N); m.castShadow = true; m.frustumCulled = false; scene.add(m); return { m, list: Array.from({ length: N }, (_, i) => ({ k: i % 3 ? -1 : 1, d: rnd() * 160, lat: i % 3 ? -4.7 - rnd() * 1.4 : 5.4 + rnd() * .5, v: i % 3 ? 5 + rnd() * 2.5 : 4 + rnd() * 1.2 })) }; });

// ---------- the bánh bao cart ----------
const steam = [], cart = new T.Group(); { const d = STOPS[0] + 3.4, l = [box(2.2, .85, 1, 0, .85, 0, '#e8483f'), box(2.3, .08, 1.1, 0, 1.31, 0, '#e9edf2'), box(2.1, .3, .02, 0, .9, .52, '#ffd84d')];
  [-.75, .75].forEach(x => { const w = new T.TorusGeometry(.3, .06, 8, 18); w.translate(x, .36, .5); l.push(tint(w, '#2b2933')); }); [-1.05, 1.05].forEach(x => [-.45, .45].forEach(z => l.push(bar([x, 1.3, z], [x, 2.75, z], .035, '#8a8584'))));
  for (let i = 0; i < 6; i++) { const g = new T.BoxGeometry(.42, .06, 1.7); g.rotateX(.14); g.translate(-1.05 + i * .42, 2.8, .1); l.push(tint(g, i % 2 ? '#fff8ea' : '#ffb52e')); }
  [[-.55, 3], [.35, 2]].forEach(([x, n]) => { for (let i = 0; i < n; i++) l.push(tube(.4, .4, .2, x, 1.46 + i * .22, 0, i % 2 ? '#e0b878' : '#cfa05e', 20)); const y = 1.46 + n * .22 - .08; for (let i = 0; i < 4; i++) l.push(ball(.15, .115, .15, x + Math.cos(i * 1.57 + .5) * .19, y + .03, Math.sin(i * 1.57 + .5) * .19, '#fffaf0', 12)); });
  const seller = person({ shirt: '#8a5fc9', hat: 'leaf', legs: '#5a4a6a' }); seller.rotateY(Math.PI); seller.translate(1.5, 0, .1); l.push(seller);
  const m = new T.Mesh(merge(l), paintMat); m.castShadow = m.receiveShadow = true; const sg = signOf('BÁNH BAO', 1.9, .62); sg.translate(0, 2.42, .56); cart.add(m, new T.Mesh(sg, signMat)); place(d, 5.3, .02, cart.position); cart.rotation.y = -heading(d) - Math.PI / 2 - .25; cart.scale.setScalar(1.25); scene.add(cart);
  for (let i = 0; i < 9; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: K.glowTex, transparent: true, opacity: .5, depthWrite: false })); s.userData = { t: i / 9, x: i % 3 ? -.55 : .35 }; cart.add(s); steam.push(s); } }
// the end of the first ride: a rice shop that is still shut
{ const g = signOf('CƠM TẤM', 3.6, 1.5); g.translate(0, 3.1, .3); const m = new T.Mesh(stand(g, STOPS[1] + 3, FRONT - .6, 0, toRoad(1)), signMat), p = new T.Mesh(stand(merge([bar([-1.5, 0, .2], [-1.5, 3.8, .2], .07, '#8a5a3a'), bar([1.5, 0, .2], [1.5, 3.8, .2], .07, '#8a5a3a')]), STOPS[1] + 3, FRONT - .6, 0, toRoad(1)), paintMat); scene.add(m, p); }

// ---------- the motorbike, the girl and her unicorn ----------
const bike = new T.Group(), lean = new T.Group(); scene.add(bike); bike.add(lean); lean.scale.setScalar(1.34);
{ const m = K.add(lean, moto('#ff5fa2'), shiny); m.castShadow = true; const l = [box(.42, .05, .5, 0, .8, .72, '#c9ccd6'), ball(.05, .05, .05, 0, .8, -.72, '#ffd84d', 8)]; K.add(lean, merge(l), shiny); }
const NAVY = '#26356e', girl = new T.Group(), girlHead = new T.Group(); lean.add(girl); girl.add(girlHead); { const S0 = '#f2c39d';
  const body = [ball(.235, .33, .185, 0, 1.13, -.1, NAVY, 18), ball(.25, .13, .19, 0, 1.33, -.1, '#d8322f', 18)], hands = [];
  [-1, 1].forEach(k => { body.push(bar([k * .22, 1.36, -.1], [k * .32, 1.17, -.24], .085, '#d8322f', 12), bar([k * .32, 1.17, -.24], [k * .29, 1.12, -.42], .062, S0, 10), ball(.072, .066, .072, k * .29, 1.11, -.43, S0, 10), bar([k * .12, .88, -.04], [k * .2, .84, -.4], .1, '#7d8cc4', 12), bar([k * .2, .84, -.4], [k * .19, .42, -.34], .078, '#7d8cc4', 12), ball(.085, .07, .14, k * .19, .37, -.39, '#ffffff', 10)); });
  const sc = new T.TorusGeometry(.15, .055, 10, 22); sc.rotateX(Math.PI / 2 - .15); sc.translate(0, 1.44, -.1); body.push(tint(sc, '#ffd23d')); const flap = new T.ConeGeometry(.24, .36, 3); flap.scale(1, 1, .22); flap.rotateX(Math.PI); flap.translate(0, 1.28, .1); body.push(tint(flap, '#ffd23d')); K.add(girl, merge(body), paintMat);
  girlHead.position.set(0, 1.72, -.12); const skin = K.blob([{ c: [0, 0, 0], r: [.3, .29, .28], col: S0 }, { c: [0, -.05, -.27], r: [.04, .035, .04], col: '#eeb48c', k: .05 }, ...[-1, 1].map(k => ({ c: [k * .18, -.09, -.22], r: [.075, .05, .08], col: '#ff9f94', paint: true, soft: .05, most: .7 }))], [[-.4, -.4, -.4], [.4, .4, .4]], 34); K.add(girlHead, skin, soft({ vertexColors: true, roughness: .65, rim: .3 }));
  const E = K.eyes(girlHead, skin.userData.f, .115, .0, -.25, .052, .075, .38, '#2a1a18', '#7a4a30', false); girlHead.userData.E = E;
  { const a = []; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1, p = K.onSkin(skin, t * .075, -.125 + t * t * .035, .006); a.push(p); } K.add(girlHead, new T.TubeGeometry(new T.CatmullRomCurve3(a), 12, .012, 6), soft({ color: '#b8434a', rim: 0 }), false); }
  const hair = [ball(.315, .27, .27, 0, -.02, .07, '#2a1d22', 18)]; [-1, 1].forEach(k => hair.push(K.lock([[k * .24, -.08, .08], [k * .34, -.22, .12], [k * .36, -.42, .12], [k * .32, -.58, .1]], .085, () => K.col('#2a1d22'), .8), ball(.05, .05, .05, k * .31, -.18, .11, '#ffd23d', 8))); K.add(girlHead, merge(hair), paintMat);
  const lid = new T.SphereGeometry(.355, 26, 14, 0, Math.PI * 2, 0, Math.PI * .5); lid.scale(1, .95, 1.02); lid.translate(0, .06, .01); const rim = new T.TorusGeometry(.352, .02, 8, 28); rim.rotateX(Math.PI / 2); rim.translate(0, .065, .01); const stripe = new T.TorusGeometry(.35, .035, 8, 24, Math.PI); stripe.rotateY(Math.PI / 2); stripe.scale(1, .96, 1); stripe.translate(0, .06, .01); K.add(girlHead, merge([tint(lid, NAVY), tint(rim, '#ffd23d'), tint(stripe, '#d8322f')]), shiny); }
const U = K.unicorn({ mane: opts.mane, horn: opts.horn, acc: (opts.acc || []).filter(a => a === 'wings'), scarf: true }), uni = U.group; uni.scale.setScalar(.52); uni.position.set(0, .58, .7); lean.add(uni);
{ // a helmet with room for the horn and the ears
  const lid = new T.SphereGeometry(.66, 28, 12, 0, Math.PI * 2, 0, Math.PI * .42); lid.scale(.95, .78, .95); lid.translate(0, .2, .1); const rim = new T.TorusGeometry(.608, .035, 8, 30); rim.rotateX(Math.PI / 2); rim.translate(0, .325, .1); K.add(U.head, merge([tint(lid, '#ffd23d'), tint(rim, '#ffffff')]), shiny); }

// ---------- things on the road ----------
const obs = [], gems = [], GEMC = ['#ff6fb8', '#a66bff', '#35c9d6', '#ffb52e', '#6fd36a'];
const add = (kind, d, lane) => { const need = kind === 'bump' ? 'jump' : kind === 'lanterns' ? 'duck' : 'steer'; let g; const lat = need === 'steer' ? lane * LANE : 0;
  if (kind === 'bump') { const l = []; for (let i = 0; i < 12; i++) { const q = new T.CylinderGeometry(.42, .42, .56, 16); q.rotateZ(Math.PI / 2); q.scale(1, .62, 1); q.translate(-3.08 + i * .56, 0, 0); l.push(tint(q, i % 2 ? '#2f2c36' : '#ffd23d')); } g = merge(l); }
  else if (kind === 'lanterns') { const l = [bar([-3.9, 0, 0], [-3.9, 4, 0], .09, '#8a5a3a'), bar([3.9, 0, 0], [3.9, 4, 0], .09, '#8a5a3a'), bar([-3.9, 3.75, 0], [3.9, 3.75, 0], .04, '#5a3a2a')]; for (let i = 0; i < 7; i++) { const x = -3 + i, c = ['#e8483f', '#ffb52e', '#d7519a', '#2f9e78'][i % 4]; l.push(ball(.38, .46, .38, x, 2.92, 0, c, 12), tube(.16, .16, .1, x, 3.4, 0, '#ffd84d', 8), tube(.02, .1, .3, x, 2.32, 0, '#ffd84d', 6), bar([x, 3.4, 0], [x, 3.75, 0], .015, '#5a3a2a', 4)); } g = merge(l); }
  else if (kind === 'cart') { const l = [box(1.5, .12, 1.1, 0, .62, 0, '#c98a4f'), box(1.5, .3, .08, 0, .8, .52, '#a86f3a'), box(1.5, .3, .08, 0, .8, -.52, '#a86f3a')]; [-.6, .6].forEach(x => { const w = new T.TorusGeometry(.3, .06, 8, 16); w.rotateY(Math.PI / 2); w.translate(x * 1.35, .34, 0); l.push(tint(w, '#2b2933')); }); const C = pick([['#ff9a2e', '#ffb84d'], ['#8fce4a', '#6cb83a'], ['#ffd23d', '#ffe27a']]); for (let i = 0; i < 14; i++) l.push(ball(.19, .17, .19, -.55 + (i % 5) * .27, .84 + Math.floor(i / 5) * .19, -.24 + (i * 7 % 3) * .24, C[i % 2], 8)); g = merge(l); }
  else if (kind === 'puddle') { const q = new T.CircleGeometry(1.05, 26); q.rotateX(-Math.PI / 2); q.scale(1, 1, 1.3); q.translate(0, .025, 0); g = tint(q, '#8fd0f0'); }
  else { const p = person({ sit: true, ride: true, shirt: '#ffffff', hat: 'helmet', lid: '#35c9d6' }); p.translate(0, .32, .14); g = merge([moto('#35a9d6'), p, box(.62, .5, .5, 0, 1.08, .72, '#ff9a2e')]); g.scale(1.15, 1.15, 1.15); }
  const m = new T.Mesh(g, kind === 'puddle' ? shiny : paintMat); m.castShadow = m.receiveShadow = kind !== 'puddle'; scene.add(m); const o = { kind, need, d, d0: d, lane, lat, m, done: false, hit: false }; place(d, lat, 0, m.position); m.rotation.y = -heading(d); obs.push(o); return o; };
const gem = (d, lat, y) => gems.push({ d, lat, y: y || .95, on: true, c: GEMC[gems.length % 5] }), row = (d, lane, n) => { for (let i = 0; i < n; i++) gem(d + i * 1.7, lane * LANE); }, arc = d => [-1.7, 0, 1.7].forEach((q, i) => gem(d + q, 0, i === 1 ? 2.2 : 1.6));
{ const steer = ['cart', 'puddle', 'bike'], first = run > 1 ? 1 : 0; let n = 0; const one = (d, kind) => { if (kind === 'steer') { const lane = [0, 1, 0, -1][n % 4], k = steer[n++ % 3]; add(k, d, lane); if (run > 2) add('cart', d, lane === 0 ? 1 : 0); const free = run > 2 ? -1 : lane === 0 ? (n % 2 ? 1 : -1) : 0; row(d - 2, free === lane ? -lane : free, 4); } else { add(kind, d, 0); if (kind === 'bump') arc(d); else row(d - 2, 0, 4); } };
  [[34, 'steer'], [51, 'bump'], [68, 'lanterns'], [132, 'steer'], [146, 'bump'], [208, 'steer'], [222, 'lanterns'], [284, 'bump'], [296, 'steer'], [400, 'bump'], [414, 'steer']].forEach(q => one(...q)); if (first) [[112, 'steer'], [188, 'bump'], [264, 'steer'], [386, 'steer']].forEach(q => one(...q)); [[20, 0, 4], [92, 1, 5], [104, 0, 4], [168, -1, 5], [180, 0, 4], [244, 1, 5], [256, 0, 4], [316, 0, 6], [366, -1, 5]].forEach(q => row(...q)); obs.sort((a, b) => a.d - b.d); }
const gemMesh = new T.InstancedMesh((() => { const g = new T.OctahedronGeometry(.34, 0); g.scale(1, 1.25, 1); return g; })(), soft({ color: '#ffffff', roughness: .12, metalness: .1, rim: 1.1, rimColor: '#ffffff', emissive: '#7a3fa0', emissiveIntensity: .35, flatShading: true }), gems.length); gemMesh.frustumCulled = false; { const c = new T.Color(); gems.forEach((g, i) => gemMesh.setColorAt(i, c.set(g.c))); } scene.add(gemMesh);
const bits = Array.from({ length: 36 }, () => { const m = new T.Mesh(new T.OctahedronGeometry(.12, 0), new T.MeshBasicMaterial({ color: '#ffd84d' })); m.visible = false; m.userData = { t: 9, v: new T.Vector3() }; scene.add(m); return m; }); let bitN = 0;
function burst(p, colours, n, up) { for (let i = 0; i < n; i++) { const m = bits[bitN++ % bits.length]; m.visible = true; m.position.copy(p); m.material.color.set(colours[i % colours.length]); m.userData.t = 0; const a = Math.random() * 6.3, s = 1.5 + Math.random() * 2.5; m.userData.v.set(Math.cos(a) * s, (up || 3) + Math.random() * 2.5, Math.sin(a) * s); } }

// ---------- playing ----------
const S = { d: 0, lat: 0, lane: 0, y: 0, vy: 0, duck: 0, v: 0, slow: 0, mode: 'wait', next: 0, gems: 0, bumps: 0, lost: 0, hearts: 3, t: 0, stopK: 0, joy: 0, think: 0, hint: null, wobble: 0, talk: 0, squat: 0 };
const seen = new Set(opts.seen || []), clear = { steer: 11, jump: SPEED * VJ / GRAV + 1, duck: SPEED * .45 }, ways = { left: 'steer', right: 'steer', jump: 'jump', duck: 'duck' };
const shut = o => obs.filter(q => q.need === 'steer' && Math.abs(q.d - o.d) < 1.5).map(q => q.lane), open = o => [-1, 0, 1].filter(l => !shut(o).includes(l)).sort((a, b) => Math.abs(a - S.lane) - Math.abs(b - S.lane));
function endHint() { const k = S.hint.need; S.hint = null; seen.add(k); on.hintDone && on.hintDone(k); }
function input(a) { if (S.mode !== 'run' || !ways[a]) return;
  if (S.hint) { if (ways[a] !== S.hint.need) return; const w = S.hint; if (w.need === 'steer') { const l = clamp(S.lane + (a === 'left' ? -1 : 1), -1, 1); if (!open(w).includes(l)) { on.hint && on.hint('steer', Math.sign(open(w)[0] - S.lane) || 1); return; } } endHint(); }
  if (a === 'left' || a === 'right') { S.lane = clamp(S.lane + (a === 'left' ? -1 : 1), -1, 1); on.hop && on.hop('steer'); } else if (a === 'jump') { if (S.y <= .01) { S.vy = VJ; S.duck = 0; on.hop && on.hop('jump'); } } else { S.duck = 1; if (S.y > .1) S.vy = Math.min(S.vy, -VJ); on.hop && on.hop('duck'); } }
function update(dt) {
  S.t += dt; S.joy = Math.max(0, S.joy - dt); S.wobble = Math.max(0, S.wobble - dt); S.stopK += ((S.mode === 'run' ? 0 : 1) - S.stopK) * Math.min(1, dt * 2.6); S.lat += (S.lane * LANE - S.lat) * Math.min(1, dt * 8);
  traffic.forEach(q => q.list.forEach(r => { r.d += r.k * r.v * dt; if (r.d < S.d - 24) r.d += 160; if (r.d > S.d + 136) r.d -= 160; }));
  if (S.mode !== 'run') return; const target = STOPS[S.next]; if (target === undefined) return;
  const left = target - S.d; let want = left < 9 ? Math.max(1.6, SPEED * left / 9) : SPEED; S.slow = Math.max(0, S.slow - dt / 1.1); want *= 1 - .6 * S.slow; S.v += (want - S.v) * Math.min(1, dt * 4);
  // the first time she meets each kind of thing, time nearly stops until she does the right move
  if (S.hint && S.hint.done) endHint();
  if (!S.hint) { const o = obs.find(q => !q.done && q.d > S.d && q.d - S.d < clear[q.need] + .4); if (o && !seen.has(o.need) && (o.need !== 'steer' || shut(o).includes(S.lane))) { S.hint = o; on.hint && on.hint(o.need, o.need === 'steer' ? Math.sign(open(o)[0] - S.lane) || 1 : 1); } }
  const f = S.hint ? .04 : 1, before = S.d; S.d += S.v * dt * f;
  obs.forEach(o => { if (o.kind === 'bike' && !o.done && o.d - S.d < 34) { o.d += 2.6 * dt * f; place(o.d, o.lat, 0, o.m.position); o.m.rotation.y = -heading(o.d); } });
  if (S.y > 0 || S.vy > 0) { S.y += S.vy * dt; S.vy -= GRAV * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; } } S.duck = Math.max(0, S.duck - dt);
  for (const o of obs) { if (o.done || S.d < o.d - .3) continue; o.done = true; const hit = o.need === 'jump' ? S.y < .3 : o.need === 'duck' ? S.duck <= 0 : Math.abs(S.lat - o.lat) < 1.2 && S.y < (o.kind === 'puddle' ? .25 : 1.3); if (hit) { o.hit = true; S.bumps++; S.slow = 1; S.wobble = .8; burst(place(S.d + .8, S.lat, .7), o.kind === 'puddle' ? ['#8fd0f0', '#ffffff'] : ['#ffd84d', '#ffffff'], 10, 2.5); on.bump && on.bump(o.kind); } }
  gems.forEach(g => { if (g.on && g.d > before - 1 && g.d < S.d + .9 && Math.abs(g.lat - S.lat) < 1.15 && Math.abs(g.y - (S.y + .95)) < 1.2) { g.on = false; S.gems++; burst(place(g.d, g.lat, g.y), [g.c, '#ffffff'], 4, 1.5); on.gem && on.gem(S.gems, gems.length); } });
  if (S.talk < TALKS.length && S.d >= TALKS[S.talk]) on.talk && on.talk(S.talk++);
  if (S.d >= target - .05) { S.d = target; S.mode = 'stop'; S.v = 0; S.y = 0; S.lane = S.next ? 0 : 0; if (S.hint) endHint(); on.station && on.station(S.next); }
}
const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), camAt = new T.Vector3(), look = new T.Vector3(); let fresh = true, viewK = 0;
function draw(dt) {
  const t = S.t, h = heading(S.d), going = S.mode === 'run' ? clamp(S.v / 5, 0, 1) : 0, hop = S.joy > 0 ? Math.abs(Math.sin(S.joy * 6)) * .25 : 0, steer = clamp(S.lane * LANE - S.lat, -1.4, 1.4) * going; K.time.value = t;
  place(S.d, S.lat, S.y + hop, bike.position); bike.rotation.y = -h - steer * .16 - .62 * smooth(0, 1, S.stopK); lean.rotation.z = -steer * .2 + (S.wobble > 0 ? Math.sin(S.wobble * 26) * .13 * S.wobble : 0); lean.rotation.x = S.y > .02 ? clamp(S.vy * .035, -.22, .28) : 0; lean.position.y = going * Math.abs(Math.sin(t * 19)) * .012;
  S.squat += ((S.duck > 0 ? 1 : 0) - S.squat) * Math.min(1, dt * 13); girl.scale.y = 1 - .24 * S.squat; girl.position.y = .2 * S.squat; girl.rotation.x = 0; girlHead.rotation.x = -.05 + .35 * S.squat; girlHead.rotation.y = S.mode === 'run' ? 0 : Math.sin(t * .8) * .16; girlHead.rotation.z = S.think ? .14 : 0; uni.scale.y = .52 * (1 - .3 * S.squat);
  // the unicorn sits up behind her and holds on
  U.rig.rotation.x = .5; U.neck.rotation.x = -.42 + .3 * S.squat + going * Math.sin(t * 5) * .03; U.head.rotation.y = S.mode === 'run' ? Math.sin(t * .9) * .28 : .2 * Math.sin(t * .7); U.legs.forEach((l, i) => { l.rotation.x = i < 2 ? .75 : 1.05; l.rotation.z = (i % 2 ? 1 : -1) * (i < 2 ? .25 : .5); }); U.tail.rotation.x = -.5 - .3 * going; U.tail.rotation.y = Math.sin(t * 6) * .16; U.wings.forEach(w => { w.rotation.z = w.userData.k * (S.y > .05 ? Math.sin(t * 22) * .45 + .25 : Math.sin(t * 3) * .08); }); U.blink(t); girlHead.userData.E.blink(t + 1.3); { const m = S.joy > 0 ? 'glad' : ''; U.face(m); girlHead.userData.E.face(m); }
  chunks.forEach(c => { c.visible = c.userData.d - S.d > (S.stopK > .02 ? -135 : -26) && c.userData.d - S.d < (S.stopK > .9 ? 40 : 200); }); obs.forEach(o => { o.m.visible = o.d - S.d > -9 && o.d - S.d < 130; });
  gems.forEach((g, i) => { if (Math.abs(g.d - S.d) > 80 && g.on) { dummy.scale.setScalar(0); } else { place(g.d, g.lat, g.y + Math.sin(t * 2.4 + g.d) * .09, dummy.position); dummy.rotation.set(0, t * 2 + g.d, 0); dummy.scale.setScalar(g.on ? 1 : 0); } dummy.updateMatrix(); gemMesh.setMatrixAt(i, dummy.matrix); }); gemMesh.instanceMatrix.needsUpdate = true;
  traffic.forEach(q => { q.list.forEach((r, i) => { place(r.d, r.lat, 0, dummy.position); dummy.rotation.set(0, -heading(r.d) + (r.k < 0 ? Math.PI : 0), 0); dummy.scale.setScalar(S.stopK > .5 && r.k > 0 && Math.abs(r.d - S.d) < 13 ? 0 : 1.15); dummy.updateMatrix(); q.m.setMatrixAt(i, dummy.matrix); }); q.m.instanceMatrix.needsUpdate = true; });
  cart.visible = Math.abs(S.d - STOPS[0]) < 120; steam.forEach(s => { const u = s.userData, k = (u.t + t * .28) % 1; s.position.set(u.x + Math.sin(k * 5 + u.t * 9) * .12, 2 + k * 1.5, 0); s.scale.setScalar(.35 + k * .8); s.material.opacity = .55 * Math.sin(k * Math.PI); });
  bits.forEach(m => { const u = m.userData; if (!m.visible) return; u.t += dt; u.v.y -= 9 * dt; m.position.addScaledVector(u.v, dt); m.scale.setScalar(Math.max(.01, 1 - u.t / .9)); if (u.t > .9) m.visible = false; });
  // behind her and a little to the side while riding, in front when she stops
  const k = smooth(0, 1, S.stopK), s = S.mode === 'stop' ? STOPS[S.next] : S.d; place(S.d - 6.3, S.lat * .55 + 2.3, 4.2 + S.y * .2, v1); place(S.d + 7, S.lat * .4 - .3, 1.2, v2);
  if (k > .01) { const q = S.mode === 'wait' ? [5.6, -3, 2.7, -.4, .2, 1.6] : [9, -2.4, 3.4, 1.6, 2.6, 1.3]; v1.lerp(place(s + q[0], q[1], q[2], v3), k); v2.lerp(place(s + q[3], q[4], q[5], v3), k); }
  const e = fresh ? 1 : Math.min(1, dt * 6); camAt.lerp(v1, e); look.lerp(v2, e); fresh = false; cam.position.copy(camAt); cam.lookAt(look);
  viewK += ((world.panel && S.mode !== 'run' ? 1 : 0) - viewK) * Math.min(1, dt * 4); if (viewK > .004) cam.setViewOffset(W, Hh, 0, Hh * world.panelShift * viewK, W, Hh); else if (cam.view) cam.clearViewOffset();
  dome.position.copy(cam.position); skyline.position.set(cam.position.x, -6, cam.position.z - 185); clouds.position.set(cam.position.x, 0, cam.position.z);
  sun.position.set(bike.position.x + 12, 26, bike.position.z + 11); sun.target.position.set(bike.position.x, 0, bike.position.z - 6); renderer.render(scene, cam);
}
let W = 1, Hh = 1; function size() { W = holder.clientWidth || 1; Hh = holder.clientHeight || 1; renderer.setSize(W, Hh); cam.aspect = W / Hh; cam.fov = W < Hh ? 66 : 52; cam.updateProjectionMatrix(); }
const ro = new ResizeObserver(size); ro.observe(holder); size();
// if the device can't keep up, lower the sharpness first and the shadows last
let raf = 0, last = 0, slowN = 0, frames = 0, tuned = 0;
function tune(ms) { frames++; if (ms > 26) slowN++; if (frames < 90) return; if (slowN > 45 && tuned < 3) { tuned++; if (tuned === 1) ratio = Math.min(ratio, 1.4); if (tuned === 2) ratio = 1; if (tuned === 3) { renderer.shadowMap.enabled = false; sun.castShadow = false; } renderer.setPixelRatio(ratio); size(); } frames = slowN = 0; }
function frame(now) { raf = requestAnimationFrame(frame); const ms = last ? now - last : 16; last = now; if (ms < 250) tune(ms); const dt = Math.min(.05, ms / 1000); update(dt); draw(dt); }
const world = {
  S, STOPS, scene, obs, gems, upd: update, drawOnly: draw, get total() { return gems.length; }, input, step(dt, n) { for (let i = 0; i < (n || 1); i++) update(dt); draw(dt); }, panel: false, panelShift: .2,
  go() { if (S.mode === 'stop') S.next++; S.mode = 'run'; world.panel = false; S.think = 0; }, think(v) { S.think = v ? 1 : 0; },
  joy() { S.joy = 1.6; burst(v1.copy(bike.position).setY(2.6), ['#ffd84d', '#ff8fc8', '#a66bff', '#6be0a0'], 18, 4); }, extra(n) { S.gems += n; on.gem && on.gem(S.gems, gems.length); }, heart: () => S.hearts, info: () => renderer.info.render,
  start() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { cancelAnimationFrame(raf); raf = 0; last = 0; },
  dispose() { world.stop(); ro.disconnect(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); sun.shadow.map && sun.shadow.map.dispose(); K.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
};
return world;
}
if (typeof module !== 'undefined') module.exports = createSaigonWorld;
