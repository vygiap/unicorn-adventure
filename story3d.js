// The living 3D pictures of the story: a place, Anna's unicorn and the friends. One picture is on the screen at a time,
// so there is one world that moves from page to page. index.html puts it over the flat drawing, which stays as the
// fallback for places without a 3D version and for devices that can't draw it. Needs three-2.min.js and kit3d.js.
//
// createStoryWorld({mane, horn, acc, art}) -> world     art(id, mood): svg text for friends without a 3D model
//   world.show(holder, {scene, friends:[{id, mood}], side})   side: true when the unicorn stands left and the friend right
//   world.pose('happy'|'think'|'jump'|'sleep')  world.move('jump'|'hop'|'goR'|'goL'|'peekR'|'peekL')  world.cheer(good)
//   world.look({mane, horn, acc})   world.hide()   world.dispose()   STORY_PLACES lists the places that are ready
const STORY_PLACES = ['forest'];
function createStoryWorld(opts) {
const T = THREE, renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let seed = 11; const rnd = () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };
const K = createKit3D({ rnd }), { mix, smooth, clamp, pick } = K, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let ratio = Math.min(devicePixelRatio || 1, 2); renderer.setPixelRatio(ratio); renderer.toneMapping = T.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
const canvas = renderer.domElement; canvas.className = 'story3d';
const cam = new T.PerspectiveCamera(26, 2, .5, 420), scene = new T.Scene(), dummy = new T.Object3D();
const cast = new T.Group(); scene.add(cast); let place = null, uni = null, friends = [], holder = null, side = false, t = 0, W = 2, H = 1;

const many = (g, m, list, shadow, par) => { const o = new T.InstancedMesh(g, m, list.length), c = new T.Color(); list.forEach((s, i) => { dummy.position.set(s.x, s.y || 0, s.z); dummy.rotation.set(s.rx || 0, s.r || 0, s.rz || 0); dummy.scale.set(s.s, s.sy || s.s, s.s); dummy.updateMatrix(); o.setMatrixAt(i, dummy.matrix); if (s.c) o.setColorAt(i, c.set(s.c)); }); o.castShadow = !!shadow; o.receiveShadow = true; par.add(o); return o; };

// ---------- the Whispering Forest ----------
function forest() {
  const g = new T.Group(), sunDir = [-.42, .5, -1];
  scene.fog = new T.Fog('#c9efc4', 20, 74); scene.environment = K.surroundings(renderer, '#9fdcff', '#f2ffe6', '#5da853'); scene.environmentIntensity = .4;
  g.add(K.sky('#5cc3ea', '#e6ffd2', '#fff2b0', sunDir));
  g.add(new T.HemisphereLight('#d8f2ff', '#79b86a', 1.25)); const sun = new T.DirectionalLight('#ffe9b8', 3); sun.position.set(-7, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -8, near: 1, far: 40 }); sun.shadow.normalBias = .04; sun.shadow.bias = -.0006; g.add(sun);
  // the ground: a clearing with a path that winds away between the trees
  const pathX = z => 1.4 * Math.sin(z * .16) * smooth(2, -10, z) + smooth(-6, -46, z) * 5, hill = (x, z) => .05 * Math.sin(x * .8 + z * .5) + smooth(7, 26, Math.abs(x - pathX(z))) * 2.6 * smooth(6, -14, z) + smooth(-14, -60, z) * 1.6, wide = z => 1.25 + smooth(-2, 6, z) * 1.3;
  const geo = new T.PlaneGeometry(110, 92, 110, 92); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -34); const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hill(x, z)); uv.setXY(i, x / 5, z / 5); }
  const G = ['#5cb944', '#86d455', '#3f9a45'].map(K.col), D = [K.col('#e8c27c'), K.col('#d6a660')]; const onPath = (x, z) => smooth(wide(z) + .5, wide(z) - .35, Math.abs(x - pathX(z)) + .18 * Math.sin(z * 2.1 + x));
  K.paint(geo, (v, c) => { c.copy(G[0]).lerp(G[1], .5 + .5 * Math.sin(v.x * .7 + v.z * .4) * Math.cos(v.z * .5 - v.x * .2)); c.lerp(G[2], smooth(6, 16, Math.abs(v.x)) * .6); const k = onPath(v.x, v.z); if (k) c.lerp(D[0].clone().lerp(D[1], .5 + .5 * Math.sin(v.z * 1.3)), k); }); geo.computeVertexNormals();
  const ground = new T.Mesh(K.keep(geo), K.keep(new T.MeshLambertMaterial({ vertexColors: true, map: K.groundTex(900, true) }))); ground.receiveShadow = true; g.add(ground);
  // big old trees at the sides, with roots, then rows of trees that get lost in the light
  const bark = (h, r, lean) => { const b = [{ a: [0, -.2, 0], b: [lean * .4, h * .5, 0], ra: r, rb: r * .72, col: '#8a5a3c', k: .3 }, { a: [lean * .4, h * .5, 0], b: [lean, h, 0], ra: r * .72, rb: r * .55, col: '#a06c46', k: .3 }]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .4; b.push({ a: [Math.cos(a) * r * .5, r * .9, Math.sin(a) * r * .5], b: [Math.cos(a) * r * 2.1, -.08, Math.sin(a) * r * 2.1], ra: r * .42, rb: r * .16, col: '#7c5036', k: .35 }); } b.push({ a: [lean * .8, h * .8, 0], b: [lean + 1.5, h + .7, .3], ra: r * .42, rb: r * .22, col: '#a06c46', k: .3 }, { a: [lean * .8, h * .72, 0], b: [lean - 1.4, h + .6, .2], ra: r * .42, rb: r * .22, col: '#a06c46', k: .3 }, { c: [0, .3, r * .5], r: [r * 1.6, .5, r], col: '#6fae4c', paint: true, soft: .35, most: .75 }); return K.blob(b, [[-2.6, -.5, -1.9], [2.6, h + 1.2, 1.9]], 46); };
  const barkMat = K.soft({ vertexColors: true, roughness: .9, rim: .25, rimColor: '#fff0b0' }), trunk = bark(4.4, .52, .3), big = K.crown(520, [[0, 0, 0, 2.1], [1.7, -.3, .3, 1.5], [-1.7, -.2, .2, 1.5], [.4, 1.3, -.2, 1.5], [-.3, -.4, 1.1, 1.3]], .5);
  [[-7.2, -3.6, .3, 1.02], [7.9, -4.4, 2.6, 1.08], [-11.5, -9, 1.2, 1.15], [12.6, -9.5, 3.9, 1.1]].forEach(q => { const m = new T.Mesh(trunk, barkMat); m.position.set(q[0], hill(q[0], q[1]), q[1]); m.rotation.y = q[2]; m.scale.setScalar(q[3]); m.castShadow = m.receiveShadow = true; g.add(m); });
  many(big, K.leafMat, [[-7.2, -3.6, .3, 1.02], [7.9, -4.4, 2.6, 1.08], [-11.5, -9, 1.2, 1.15], [12.6, -9.5, 3.9, 1.1]].map((q, i) => ({ x: q[0], y: hill(q[0], q[1]) + 5.5 * q[3], z: q[1], r: q[2], s: q[3] * 1.05, c: ['#6fcb4f', '#58b94e', '#8bd650', '#4fae58'][i] })), true, g).frustumCulled = false;
  const small = K.crown(120, [[0, 0, 0, 1.5], [.9, -.3, .4, 1.05], [-.9, -.2, -.2, 1.05], [.1, .95, 0, 1]], .52), stem = K.tint(new T.CylinderGeometry(.13, .27, 4.2, 9), '#ffffff'), tr = [], cr = [];
  for (let z = -8; z > -66; z -= 2.1) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const x = pathX(z) + sd * (4 + k * 4.6 + rnd() * 3.4 + (z > -14 ? 3 : 0)), s = .95 + rnd() * .75; if (Math.abs(x) > 40) continue; const y = hill(x, z); tr.push({ x, y: y + 2 * s, z: z + rnd(), s, c: pick(['#9a6a49', '#85583e', '#a97c58']) }); cr.push({ x, y: y + 4.6 * s, z: z + rnd() * .3, s: s * 1.05, r: rnd() * 6, c: pick(['#5fbf4d', '#7fd052', '#48a955', '#9adb58']) }); }
  many(K.keep(stem), K.soft({ vertexColors: true, roughness: .9, rim: .2 }), tr, true, g); many(small, K.leafMat, cr, true, g);
  // round bushes behind the clearing
  const bush = []; for (let i = 0; i < 24; i++) { const z = -5.5 - rnd() * 12, x = pathX(z) + (i % 2 ? 1 : -1) * (3.4 + rnd() * 9), s = .4 + rnd() * .35; bush.push({ x, y: hill(x, z) + .5 * s, z, s, r: rnd() * 6, c: pick(['#57b94a', '#74cb4f', '#3fa556']) }); } many(small, K.leafMat, bush, true, g);
  // grass, flowers, toadstools, stones
  const tufts = [], blooms = []; for (let i = 0; i < 5200; i++) { const z = 5.5 - rnd() * rnd() * 34, x = (rnd() - .5) * (17 + (5 - z) * 1.1), k = onPath(x, z); if (k > .25) continue; const s = .3 + rnd() * .3; tufts.push({ x, y: hill(x, z) - .02, z, s: s * 1.1, sy: s * (z > 3.4 ? .8 : 1.15), r: rnd() * 6, c: pick(['#6cc74a', '#82d654', '#57b548', '#9be05c']) }); }
  many(K.tuft(9, .32, .035), K.bladeMat, tufts, false, g);
  for (let i = 0; i < 260; i++) { const z = 4.4 - rnd() * 16, x = (rnd() - .5) * 26; if (onPath(x, z) > .05) continue; const n = 1 + (i % 3); for (let k = 0; k < n; k++) { const a = x + (rnd() - .5) * .7, b = z + (rnd() - .5) * .7; if (onPath(a, b) > .05) continue; blooms.push({ x: a, y: hill(a, b) - .02, z: b, s: .55 + rnd() * .4, sy: .7 + rnd() * .4, r: rnd() * 6, c: ['#ff7fbf', '#ffffff', '#b58bff', '#ffd84d', '#7fb6ff'][(i >> 1) % 5] }); } } many(K.bloom(), K.bloomMat, blooms, false, g);
  const red = K.toadstool('#ff3f58'), pink = K.toadstool('#ff7ad0'), shiny = K.soft({ vertexColors: true, roughness: .3, rim: .45 });
  many(red, shiny, [[-5.6, .9, 1.9], [-5, 1.7, 1.15], [-6.4, 1.7, 1.3], [5.9, .4, 2.1], [6.7, 1.1, 1.3], [5.2, 1.2, 1], [-3.3, -3.6, 1.3], [3.9, -3.4, 1.5]].map((q, i) => ({ x: q[0], z: q[1], y: hill(q[0], q[1]) - .03, s: q[2], r: i, rz: (i % 3 - 1) * .08 })), true, g); many(pink, shiny, [[-7.6, .2, 1.2], [7.6, -.4, 1.4], [-4.3, -4.4, 1.1], [4.9, -4.6, 1.2]].map((q, i) => ({ x: q[0], z: q[1], y: hill(q[0], q[1]) - .03, s: q[2], r: i * 2 })), true, g);
  const stone = K.rock('#b9b4c6', '#79c053'); many(stone, K.soft({ vertexColors: true, roughness: .85, rim: .25 }), [[-3.2, -1.9, .9], [3.6, -1.6, .7], [8.6, 1.6, 1.2], [-8.8, 1.9, 1.3], [2.6, -7, .9], [-2.7, -8, 1.1]].map((q, i) => ({ x: q[0], z: q[1], y: hill(q[0], q[1]) - .05, s: q[2], r: i * 1.7 })), true, g);
  // light that falls through the leaves
  const beam = K.canvasTex(64, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.2)'); v.addColorStop(.35, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = v; c.fillRect(0, 0, w, h); });
  const beams = [[-4.6, -7, 1.6], [-1.6, -10, 2.4], [2.6, -8, 1.3], [5.6, -11, 2.2]].map((q, i) => { const m = new T.Mesh(K.keep(new T.PlaneGeometry(q[2], 13)), K.keep(new T.MeshBasicMaterial({ map: beam, color: '#fff3b8', transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, fog: false }))); m.position.set(q[0], 4.6, q[1]); m.rotation.z = -.42; m.userData.i = i; g.add(m); return m; });
  // sparkles in the air and butterflies
  const motes = Array.from({ length: 34 }, (_, i) => { const s = K.halo(pick(['#fff3a0', '#ffd6f2', '#d9ffd0']), .1 + rnd() * .16, .9); s.userData = { x: (rnd() - .5) * 17, y: .5 + rnd() * 4.4, z: 2.5 - rnd() * 10, p: rnd() * 6 }; g.add(s); return s; });
  const wing = new T.Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(.05, .22, .3, .28, .28, .1); wing.bezierCurveTo(.27, .02, .16, 0, .1, -.02); wing.bezierCurveTo(.24, -.06, .2, -.24, .08, -.18); wing.bezierCurveTo(.03, -.14, 0, -.06, 0, 0); const wg = K.keep(new T.ShapeGeometry(wing, 8));
  const flies = ['#ff8fd0', '#7cc4ff', '#ffc94a'].map((c, i) => { const b = new T.Group(), m = K.keep(new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); b.userData = { p: i * 2.1, w: [1, -1].map(k => { const o = new T.Mesh(wg, m); o.scale.x = k; o.rotation.x = -Math.PI / 2; const q = new T.Group(); q.add(o); b.add(q); q.userData.k = k; return q; }) }; b.add(new T.Mesh(K.keep(new T.SphereGeometry(.035, 8, 6).scale(1, 1, 3.4)), K.soft({ color: '#4a2f5e' }))); g.add(b); return b; });
  return { g, y: hill, tick() { beams.forEach(m => { m.material.opacity = .26 + .12 * Math.sin(t * .5 + m.userData.i * 1.9); }); motes.forEach(s => { const u = s.userData; s.position.set(u.x + Math.sin(t * .3 + u.p) * .8, u.y + Math.sin(t * .5 + u.p * 2) * .5, u.z); s.material.opacity = .45 + .45 * Math.sin(t * 1.7 + u.p * 5); });
    flies.forEach(b => { const q = t * .42 + b.userData.p, x = Math.sin(q) * 4.6 + Math.sin(q * 2.7) * .7, z = -1 + Math.cos(q * 1.3) * 2; b.rotation.y = Math.atan2(x - b.position.x, z - b.position.z); b.position.set(x, 1.9 + Math.sin(q * 3) * .5 + b.userData.p * .22, z); b.userData.w.forEach(w => { w.rotation.z = w.userData.k * (.25 + .85 * Math.abs(Math.sin(t * 9 + b.userData.p))); }); }); } };
}
const PLACES = { forest };

// ---------- the cast ----------
let wear = ''; const A = { pose: 'happy', until: 0, move: '', from: 0, cheer: 0, no: 0 };
function look(o) { const key = JSON.stringify([o.mane, o.horn, o.acc]); if (key === wear) return; wear = key; if (uni) { cast.remove(uni.group); uni.group.traverse(m => m.geometry && m.geometry.dispose()); } uni = K.unicorn(o); cast.add(uni.group); }
const free = o => o.traverse(m => { if (m.geometry) m.geometry.dispose(); });
const shadowTex = K.canvasTex(64, 64, (g, w) => { const q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(40,60,30,.5)'); q.addColorStop(1, 'rgba(40,60,30,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
// every friend is made once and kept, because the same few come back on page after page
const made = {}; function bring(list) { friends.forEach(f => cast.remove(f.group)); friends = list.map(f => { const key = f.id + '|' + f.mood, m = made[key] || (made[key] = make(f)); cast.add(m.group); return m; }); }
function make(f) { if (K.FRIENDS[f.id]) { return K.FRIENDS[f.id](f.mood); }
  // no model yet: the drawing stands in the picture like a paper figure
  const group = new T.Group(), im = new Image(), art = opts.art && opts.art(f.id, f.mood); if (art) { im.onload = () => { const s = new T.Sprite(new T.SpriteMaterial({ map: K.canvasTex(690, 768, (g, w, h) => g.drawImage(im, 0, 0, w, h)), transparent: true, alphaTest: .05, toneMapped: false })); s.center.set(.5, .04); s.scale.set(2.1, 2.34, 1); group.add(s); const d = new T.Mesh(new T.PlaneGeometry(2, .9), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.position.y = .05; group.add(d); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="690" height="768" ')); } return { group, flat: true }; }
// where everybody stands: worked out from the shape of the picture, so nobody is cut off
function stand() {
  const asp = W / H, n = friends.length; cam.aspect = asp; const tall = asp < 1.5 ? 5 : 4.5, dist = tall / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, 2.15, dist); cam.lookAt(0, tall * .5 - .5, 0); cam.updateProjectionMatrix();
  const half = tall / 2 * asp, room = side ? half * 1.24 : Math.min(half * 1.5, 1.9 + n * 1.9), x0 = side ? -half * .66 : n ? -room / 2 : 0;
  uni.home = [x0, .35, side ? -2.45 : n ? -2.5 : -2.62]; friends.forEach((f, i) => { const x = side ? half * .7 : x0 + room * (i + 1) / n; f.home = [x, .3 + (i % 2) * -.5, Math.PI - .6]; const s = n > 2 ? .85 : 1; f.group.scale.setScalar(s); f.group.position.set(x, place.y(x, f.home[1]), f.home[1]); f.group.rotation.y = f.flat ? 0 : f.home[2]; }); }
function size() { if (!holder) return; const w = holder.clientWidth, h = holder.clientHeight; if (!w || !h) return; W = w; H = h; renderer.setSize(w, h, false); if (place) stand(); }
const ro = new ResizeObserver(() => { size(); draw(0); });

function act(dt) {
  t += dt; K.time.value = t; const u = uni, now = t; if (A.until && now > A.until) { A.pose = 'happy'; A.until = 0; }
  let x = 0, y = 0, walk = 0, turn = 0, air = 0, p = now - A.from; const m = A.move;
  if (m === 'jump') { const q = p / .75; if (q < 1) { y = Math.sin(q * Math.PI) * .75; air = 1; } else A.move = ''; }
  else if (m === 'hop') { const q = p / 1.2; if (q < 1) { y = Math.abs(Math.sin(q * Math.PI * 3)) * .5; x = q * .5; air = 1; } else A.move = ''; }
  else if (m === 'goR' || m === 'goL') { x = (m === 'goR' ? 1 : -1) * p * p * 5; walk = 1; turn = m === 'goR' ? .75 : -2.2; }
  else if (m === 'peekR' || m === 'peekL') { const q = p / 2.2; if (q < 1) { x = Math.sin(q * Math.PI) * .7 * (m === 'peekR' ? 1 : -1); walk = .6; turn = m === 'peekL' ? .9 : 0; } else A.move = ''; }
  const g = u.group, w = clamp(dt * 9, 0, 1) || 1; u.vx = m ? x : mix(u.vx || 0, 0, w); g.position.set(u.home[0] + u.vx, 0, u.home[1]); g.position.y = place.y(g.position.x, g.position.z) + y; g.rotation.y = mix(g.rotation.y, u.home[2] + turn, w);
  const br = Math.sin(now * 2.1); u.rig.scale.set(1 + br * .006, 1 + br * .012, 1 + br * .006); u.rig.rotation.x = air ? .12 : 0;
  u.legs.forEach((l, i) => { const to = air ? (i < 2 ? .75 : -.75) : walk ? Math.sin(now * 13 + l.userData.phase) * .7 * walk : 0; l.rotation.x = mix(l.rotation.x, to, clamp(dt * 14, 0, 1) || 1); });
  const think = A.pose === 'think'; u.neck.rotation.x = Math.sin(now * .9) * .025 + (A.pose === 'sleep' ? -.28 : 0); u.head.rotation.z = mix(u.head.rotation.z, think ? .2 : Math.sin(now * .55) * .04, clamp(dt * 5, 0, 1)); u.head.rotation.y = -.2 + Math.sin(now * .43) * .12 + (think ? -.15 : 0);
  u.tail.rotation.y = Math.sin(now * 1.7) * .2; u.tail.rotation.x = Math.sin(now * 1.1) * .05; u.wings.forEach(q => { q.rotation.z = q.userData.k * (air ? Math.sin(now * 20) * .4 + .3 : Math.sin(now * 1.8) * .08); });
  u.face(A.pose === 'jump' ? 'glad' : A.pose === 'sleep' ? 'sleep' : ''); u.blink(now);
  friends.forEach((f, i) => { const c = A.cheer > now ? Math.abs(Math.sin((A.cheer - now) * 8)) * .35 : 0, n = A.no > now ? Math.sin((A.no - now) * 22) * .1 : 0; f.group.position.y = place.y(f.home[0], f.home[1]) + c; f.group.rotation.z = n; if (f.flat) { const q = Math.sin(now * 2.2 + i); f.group.scale.y = f.group.scale.x * (1 + q * .012); return; }
    f.body.scale.set(1, 1 + Math.sin(now * 2.3 + i) * .012, 1); f.head.rotation.z = Math.sin(now * .7 + i) * .07; f.head.rotation.y = .15 + Math.sin(now * .5 + i * 2) * .15; f.tail.rotation.y = Math.sin(now * 2.4 + i) * .22; f.blink(now); if (f.face) f.face(c ? 'glad' : ''); const tear = f.head.getObjectByName('tear'); if (tear) { const q = now * .45 % 1; tear.position.y = -.13 - q * .2; tear.scale.setScalar(q < .85 ? Math.min(1, q * 5) : .001); } });
  place.tick(dt);
}
let raf = 0, last = 0, slow = 0, count = 0, tuned = 0, dead = false;
function draw(dt) { if (!place || !uni || !holder || dead) return; act(dt); renderer.render(scene, cam); }
// if the device can't keep up, lower the sharpness first and then stop drawing new shadows
function frame(n) { raf = 0; if (dead || !holder || !holder.isConnected) { hide(); return; } raf = requestAnimationFrame(frame); const ms = last ? n - last : 16; last = n; if (ms < 250) { count++; if (ms > 26) slow++; if (count > 90) { if (slow > 45 && tuned < 3) { tuned++; if (tuned < 3) { ratio = tuned === 1 ? Math.min(ratio, 1.5) : 1; renderer.setPixelRatio(ratio); size(); } else renderer.shadowMap.autoUpdate = false; } count = slow = 0; } } draw(Math.min(.05, ms / 1000)); }
function hide() { cancelAnimationFrame(raf); raf = 0; last = 0; ro.disconnect(); canvas.remove(); holder = null; }

return { canvas, scene, cam, renderer, get t() { return t; }, places: STORY_PLACES,
  show(el, o) { hide(); holder = el; side = !!o.side; if (!place || place.name !== o.scene) { if (place) scene.remove(place.g); place = PLACES[o.scene](); place.name = o.scene; scene.add(place.g); }
    look(o.look); A.pose = 'happy'; A.move = ''; A.until = A.cheer = A.no = 0; const key = JSON.stringify(o.friends || []); if (key !== bring.key) { bring.key = key; bring(o.friends || []); } if (o.under) o.under.after(canvas); else el.appendChild(canvas); size(); uni.group.rotation.y = uni.home ? uni.home[2] : 0; ro.observe(el); draw(.016); if (!still) raf = requestAnimationFrame(frame); },
  pose(p, ms) { A.pose = p; A.until = ms ? t + ms / 1000 : 0; if (still) draw(0); }, move(m) { A.move = m; A.from = t; }, cheer(good) { if (good) A.cheer = t + .8; else A.no = t + .7; },
  step(dt, n) { for (let i = 1; i < (n || 1); i++) act(dt); draw(dt); }, hide, dispose() { hide(); dead = true; Object.values(made).forEach(f => free(f.group)); if (uni) free(uni.group); K.dispose(); renderer.dispose(); renderer.forceContextLoss(); } };
}
