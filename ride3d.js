// The part that all the 3D rides in Unicorn Scouts share: a girl with her unicorn on the back seat, the way they ride, things to go
// round, gems, food carts, people, day and evening. A city file (saigon3d.js, hoian3d.js) draws the streets. It only draws and moves
// things; the words, voices and buttons live in index.html. Needs three-2.min.js, kit3d.js and saigon-places3d.js (painted fronts).
//
// createRide3D(holder, opts, city) -> world, with the same buttons to press as createScoutWorld in scouts.js
//   opts.mane, opts.horn, opts.acc  the unicorn, as in scouts.js      opts.run  1 (Joeys), 2 (Explorer) or 4 (Star Ranger)
//   opts.seen   moves already explained ('steer','jump','duck')
//   opts.on     {gem(n,total), bump(kind), hop(), hint(kind, dir), hintDone(kind), talk(way, i), station(name)}
//               way: 'main', 'left' or 'right';  name: a stop from city.names or city.ROUTE ('left' and 'right' are the ends of the ways)
//   world.choose('left' or 'right')  at the fork, before go();  world.back()  goes back to the fork, to try the other way
//   city        {ROAD, FRONT, J, FIRST, LONG, TALKS, ROUTE, names, out, mid, dashes, dusk, ways(way), places(K, M), build(R), ride(R, lean), other(R)}
//               for a ride that is not on wheels: water (true: no ground is laid and she rocks on the waves), hats ('leaf' instead of helmets),
//               low (a colour for the sky near the ground; dusk.top and dusk.low are the sky in the evening), shop(R, colour) (what a food stall stands on), things(kind, R) (its own 'cart', 'puddle', 'bump' or 'lanterns');
//               ride() may give back a function (t, going) that moves its parts
//               build(R) draws the whole city with the tools in R and gives back {traffic, ring, tick(t, S), hide(r, S)}
// A bump only makes her wobble: there are no hearts to lose on a ride.
// Distances: d is metres along the way, lat is metres to the right of its middle. Both ways share the main street up to J (the fork) and
// then go their own way. way(parts) makes one from [metres, how much it turns]; city.out is the part after which it has left the fork.
function createRide3D(holder, opts, city) {
const T = THREE, on = opts.on || {}, run = Math.min(4, Math.max(1, opts.run || 1)), LANE = 2.2, ROAD = city.ROAD, FRONT = city.FRONT;
const J = city.J, FIRST = city.FIRST, STOPS = [FIRST, J - 4], { TALKS, LONG, ROUTE } = city;
const SPEED = [0, 8.2, 9.8, 11.4, 12.6][run], VJ = [0, 7.4, 8.4, 9, 9.4][run], GRAV = [0, 19, 24, 27, 29][run];
let seed = opts.seed || 77; const rnd = () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; }, pick = a => a[Math.floor(rnd() * a.length)];
const K = createKit3D({ rnd }), { clamp, mix, smooth, tint, merge, ball, soft, keep } = K;

// ---------- the street ----------
const cx = d => 6 * Math.sin(d / 62) * (1 - smooth(J - 100, J - 30, d)), ST = .25, D0 = -130;
// a way is a list of points ST apart: x, z and the heading; parts are [metres, how much it turns]
function way(parts) { const w = { x: [], z: [], h: [] }; for (let d = D0; d <= J + .01; d += ST) { w.x.push(cx(d)); w.z.push(-d); w.h.push(Math.atan(cx(d + .5) - cx(d - .5))); } let x = 0, z = -J, h = 0; parts.forEach(([len, turn], i) => { const n = Math.round(len / ST), s = len / n, a = turn / n; for (let k = 0; k < n; k++) { x += Math.sin(h + a / 2) * s; z -= Math.cos(h + a / 2) * s; h += a; w.x.push(x); w.z.push(z); w.h.push(h); } if (i === city.out) w.e = D0 + (w.x.length - 1) * ST; }); w.max = D0 + (w.x.length - 1) * ST; return w; }
const WAYS = city.ways(way);
let cur = WAYS.left; // the way that place() and heading() follow
const near = (a, d) => { const q = clamp((d - D0) / ST, 0, a.length - 1.001), i = Math.floor(q); return a[i] + (a[i + 1] - a[i]) * (q - i); }, heading = d => near(cur.h, d);
const place = (d, lat, y, out) => { const h = heading(d); return (out || new T.Vector3()).set(near(cur.x, d) + lat * Math.cos(h), y || 0, near(cur.z, d) + lat * Math.sin(h)); };
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let ratio = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NeutralToneMapping; holder.appendChild(renderer.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .1, 320);
const LOW = city.low || '#ffe9c9'; // the colour of the sky near the ground, and of what is far away
scene.fog = new T.Fog(LOW, 55, 235);
const dome = K.sky('#4fb4ee', LOW, '#ffdf9a', [.5, .4, -1]); scene.add(dome); scene.environment = K.surroundings(renderer, '#8fd0ff', '#fff1d6', '#a89a90'); scene.environmentIntensity = .42;
const air = new T.HemisphereLight('#ffffff', '#d8b48c', 1.2); scene.add(air);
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
const P = city.places(K, { box, tube, bar, paintMat }), far = []; // far: things that are only drawn when she is near enough
const lampMat = keep(new T.MeshBasicMaterial({ vertexColors: true })); // always bright: lamps and little lights
const show = (o, r) => { scene.add(o); o.updateMatrixWorld(true); let c = null, big = 0; o.traverse(q => { if (!q.geometry) return; q.geometry.computeBoundingSphere(); const b = q.geometry.boundingSphere; if (b.radius > big) { big = b.radius; c = b.center.clone().applyMatrix4(q.matrixWorld); } }); far.push({ o, c, r: (r || 150) + big }); return o; };
const meshOf = (l, m, shade) => { const o = new T.Mesh(merge(l), m); o.castShadow = shade !== false; o.receiveShadow = true; return o; };
// puts one of the famous places beside the street, looking at it
const site = (o, d, lat, turn, r) => { place(d, lat, .16, o.position); o.rotation.y = -heading(d) + (turn === undefined ? toRoad(lat) : turn); return show(o, r || 190); };
// or straight ahead of somebody at d, so many metres on, looking back at them: the street bends away in front of it
const facing = (o, d, on, lat, r) => { const h = heading(d); place(d, lat, .16, o.position); o.position.x += Math.sin(h) * on; o.position.z -= Math.cos(h) * on; o.rotation.y = -h; return show(o, r || 210); };

function ribbon(lats, d0, d1, step, y, colour, m, size) { const pos = [], rgb = [], uv = [], idx = [], n = lats.length, rows = Math.ceil((d1 - d0) / step), v = new T.Vector3(), c = new T.Color(); for (let r = 0; r <= rows; r++) { const d = d0 + (d1 - d0) * r / rows; lats.forEach((l, i) => { place(d, l, typeof y === 'function' ? y(l) : y, v); pos.push(v.x, v.y, v.z); uv.push(l / size, d / size); colour(c, d, l); rgb.push(c.r, c.g, c.b); if (r && i) { const a = (r - 1) * n + i - 1, b = r * n + i - 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const o = new T.Mesh(g, m); o.receiveShadow = true; scene.add(o); return o; }
const roadMat = keep(new T.MeshLambertMaterial({ map: P.road, vertexColors: true })), paveMat = keep(new T.MeshLambertMaterial({ map: P.paving, vertexColors: true })), plazaMat = keep(new T.MeshLambertMaterial({ map: P.plaza, vertexColors: true }));
const spot = (d, l) => .5 + .5 * Math.sin(d * .9 + l * 1.7) * Math.cos(l * .8 - d * .37), R1 = new T.Color('#ffffff'), R2 = new T.Color('#e2dfe6');
// the road and the pavement on both sides of the way that is being built, from d0 to d1
function street(d0, d1, wide) { ribbon([-ROAD, -4.4, -2, 0, 2, 4.4, ROAD], d0, d1, 2, 0, (c, d, l) => c.copy(R1).lerp(R2, spot(d, l)), roadMat, 7);
  [-1, 1].forEach(k => { ribbon(k < 0 ? [-ROAD - .28, -ROAD - .02, -ROAD] : [ROAD, ROAD + .02, ROAD + .28], d0, d1, 2, l => Math.abs(l) <= ROAD ? 0 : .165, c => c.set('#e9e4dc'), plazaMat, 2); ribbon(k < 0 ? [-wide, -FRONT, -ROAD - .28] : [ROAD + .28, FRONT, wide], d0, d1, 2, .16, c => c.set('#ffffff'), paveMat, 4); });
  if (city.dashes === false) return; const l = []; for (let d = d0 + 4; d < d1 - 6; d += 6) l.push(stand(box(.16, .02, 2.6, 0, .012, 0, '#fff6dc'), d, -3.6)); scene.add(meshOf(l, paintMat, false)); }
const zebra = d => { const l = []; for (let q = 0; q < 9; q++) l.push(stand(box(.7, .02, 3, 0, .014, 0, '#ffffff'), d, -5.6 + q * 1.4)); scene.add(meshOf(l, paintMat, false)); };
if (!city.water) { const g = new T.PlaneGeometry(1400, 1400); g.rotateX(-Math.PI / 2); g.translate(0, -.12, -J - city.mid); { const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 230, u.getY(i) * 230); } const m = new T.Mesh(tint(g, '#8fcb62'), keep(new T.MeshLambertMaterial({ map: K.groundTex(500, true), vertexColors: true }))); m.receiveShadow = true; scene.add(m); }

// shop signs: all painted on one picture; each is [words, colour, colour of the letters]
let signMat, signOf; function signs(SIGNS) { const signTex = K.canvasTex(1024, 960, g => SIGNS.forEach((s, i) => { const x = i % 3 * 341, y = Math.floor(i / 3) * 192; g.fillStyle = s[1]; g.fillRect(x, y, 341, 192); g.strokeStyle = s[2]; g.lineWidth = 7; g.strokeRect(x + 12, y + 12, 317, 168); g.fillStyle = s[2]; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 92; do { g.font = `700 ${z}px Andika, sans-serif`; z -= 4; } while (g.measureText(s[0]).width > 285); g.fillText(s[0], x + 170, y + 102); }));
signMat = keep(new T.MeshLambertMaterial({ map: signTex })); signOf = (name, w, h) => { const i = SIGNS.findIndex(s => s[0] === name), g = new T.PlaneGeometry(w, h), uv = g.attributes.uv, u0 = (i % 3 * 341 + 3) / 1024, u1 = (i % 3 * 341 + 338) / 1024, v1 = 1 - (Math.floor(i / 3) * 192 + 3) / 960, v0 = 1 - (Math.floor(i / 3) * 192 + 189) / 960; for (let q = 0; q < 4; q++) uv.setXY(q, uv.getX(q) ? u1 : u0, uv.getY(q) ? v1 : v0); return tint(g, '#ffffff'); }; signs.mat = signMat; signs.of = signOf; return { signMat, signOf }; }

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

// a simpler motorbike for the ones that are parked
const parked = c => merge([box(.34, .3, 1.1, 0, .55, .1, c), box(.3, .1, .9, 0, .78, .25, '#3a2c33'), box(.4, .6, .16, 0, .72, -.52, c), box(.7, .05, .05, 0, 1.06, -.45, '#2b2933'), ball(.1, .08, .06, 0, .96, -.6, '#fff4c2', 6), ...[-.64, .66].map(z => { const g = new T.CylinderGeometry(.31, .31, .12, 12); g.rotateZ(Math.PI / 2); g.translate(0, .32, z); return tint(g, '#2b2933'); })]);
// somebody who carries fruit on a pole over the shoulder
const seller = () => { const l = [person({ shirt: pick(['#8a5fc9', '#d7519a', '#4f8fd0', '#ffffff']), hat: 'leaf', legs: '#4a4258' }), bar([-.2, 1.46, -1.15], [-.2, 1.46, 1.15], .03, '#b98a4a')]; [-1, 1].forEach(k => { l.push(tube(.36, .26, .2, -.2, .5, k * 1.1, '#d8ad66', 12)); [[-.15, 0], [.15, 0], [0, .16], [0, -.15]].forEach(([x, z]) => { l.push(ball(.13, .12, .13, -.2 + x, .66, k * 1.1 + z, k > 0 ? '#ff9a2e' : '#8fce4a', 7)); l.push(bar([-.2 + x * 2, .6, k * 1.1 + z * 2], [-.2, 1.46, k * 1.1], .008, '#8a6a3a', 3)); }); }); return merge(l); };

const trees = [], tree = (d, lat, h, s) => trees.push({ p: place(d, lat, .1).clone(), h, s, a: rnd() * 6 });
// draws the plants of a list as copies of two shapes, all in one go, or in patches of size metres that are only drawn when they are
// near and in the picture: that is quicker where there are very many. fill(list, a, b) puts the copies of one patch in their places
function patches(list, size, ga, gb, ma, mb, fill) { const sets = new Map(), out = []; list.forEach(t => { const k = size ? Math.round(t.p.x / size) + ' ' + Math.round(t.p.z / size) : ''; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(t); });
  sets.forEach(l => { const a = new T.InstancedMesh(ga, ma, l.length), b = new T.InstancedMesh(gb, mb, l.length); fill(l, a, b); [a, b].forEach(m => { m.castShadow = true; m.frustumCulled = !!size; scene.add(m); out.push(m); if (size) { m.computeBoundingSphere(); far.push({ o: m, c: m.boundingSphere.center, r: 125 + m.boundingSphere.radius }); } }); }); return out; }
// all the trees of the city share two shapes
function growTrees(size) { const wood = tint(new T.CylinderGeometry(.13, .24, 1, 8), '#ffffff'), top = K.crown(96, [[0, .1, 0, 1.6], [1.25, -.45, .45, 1.15], [-1.2, -.5, -.4, 1.2], [.1, 1, -.2, 1.05]], .62), o = new T.Object3D(), c = new T.Color(); patches(trees, size, wood, top, paintMat, K.leafMat, (list, a, b) => list.forEach((t, i) => { o.position.copy(t.p); o.position.y += t.h / 2; o.rotation.set(0, t.a, 0); o.scale.set(t.s, t.h, t.s); o.updateMatrix(); a.setMatrixAt(i, o.matrix); a.setColorAt(i, c.set(pick(['#b59a80', '#a88c74', '#c2ab92']))); o.position.y = t.p.y + t.h + .5 * t.s; o.scale.setScalar(t.s); o.updateMatrix(); b.setMatrixAt(i, o.matrix); b.setColorAt(i, c.set(pick(['#6cc24a', '#57b045', '#82cf52', '#4fa548']))); })); }
// coconut palms: list is [{p, h, s, a}], h how high, s how wide, a which way they lean
function growPalms(list, size) { const wood2 = [], top = []; let a = [0, 0, 0]; for (let i = 1; i <= 6; i++) { const t = i / 6, b = [t * t * .13, t, 0]; const g = new T.CylinderGeometry(.13 - t * .05, .16 - t * .05, 1 / 6 + .01, 7); g.translate((a[0] + b[0]) / 2 * 6, (a[1] + b[1]) / 2, 0); wood2.push(tint(g, i % 2 ? '#c2a583' : '#a98c6c')); a = b; }
  for (let k = 0; k < 11; k++) { const w = k / 11 * 6.283, up = k % 2 ? .5 : .15; let q = [0, 0], an = up + .35; for (let i = 0; i < (size ? 4 : 6); i++) { const len = size ? .78 : .52, n = [q[0] + Math.cos(an) * len, q[1] + Math.sin(an) * len], wd = (size ? [.65, .95, .8, .35] : [.5, .85, .95, .8, .5, .2])[i]; [-1, 1].forEach(sd => { const g = new T.BoxGeometry(len + .06, .03, wd * .5); g.translate(0, 0, sd * wd * .24); g.rotateX(sd * .5); g.rotateZ(an); g.translate((q[0] + n[0]) / 2, (q[1] + n[1]) / 2, 0); g.rotateY(w); top.push(tint(g, i % 2 ? '#ffffff' : '#e3f2c0')); }); q = n; an -= size ? .48 : .33; } } for (let i = 0; i < 5; i++) top.push(ball(.19, .2, .19, Math.cos(i * 1.257) * .24, -.18, Math.sin(i * 1.257) * .24, i % 2 ? '#d9e07a' : '#c9b05a', 8));
  return patches(list, size, merge(wood2), merge(top), paintMat, paintMat, (list, A, B) => { const o = new T.Object3D(), c = new T.Color(), v = new T.Vector3(); list.forEach((t, i) => { o.position.copy(t.p); o.rotation.set(0, t.a, 0); o.scale.set(t.s, t.h, t.s); o.updateMatrix(); A.setMatrixAt(i, o.matrix); v.set(.78 * t.s, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), t.a); o.position.set(t.p.x + v.x, t.p.y + t.h, t.p.z + v.z); o.scale.setScalar(1.15 * t.s); o.updateMatrix(); B.setMatrixAt(i, o.matrix); B.setColorAt(i, c.set(pick(['#5cb53f', '#6cc24a', '#4fa53a']))); }); }); }
// a picture of water that can be repeated: one colour with long marks on it
function water(base, marks) { const t = K.canvasTex(256, 256, (g, q) => { g.fillStyle = base; g.fillRect(0, 0, q, q); for (let i = 0; i < 240; i++) { const x = rnd() * q, y = rnd() * q, a = 10 + rnd() * 36; g.fillStyle = pick(marks); for (const o of [0, -q]) { g.beginPath(); g.ellipse(x + o, y, a, 1.4 + rnd() * 1.6, 0, 0, 6.3); g.fill(); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
// the body of a boat along z, the bow at -z: L long, W wide, D from the water to the edge
function hull(L, W, D, c, rim, eyes) { const N = 16, at = i => { const t = i / N * 2 - 1, a = Math.abs(t), w = W / 2 * (.03 + .97 * (1 - Math.pow(a, 2.6))), top = D * (1 + .7 * Math.pow(a, 2.6)); return { z: t * L / 2, w, top, low: D * (-.4 + .6 * Math.pow(a, 3)), deck: D * (.3 + .75 * Math.pow(a, 3)) }; };
  const skin = (f, turn) => { const pos = [], idx = []; let n = 0; for (let i = 0; i <= N; i++) { const q = f(at(i)); n = q.length; q.forEach(p => pos.push(...p)); if (i) for (let k = 1; k < n; k++) { const a = (i - 1) * n + k - 1, b = i * n + k - 1; idx.push(...(turn ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const l = [tint(skin(s => [[-s.w, s.top, s.z], [-s.w * .82, (s.top + s.low) / 2, s.z], [0, s.low, s.z], [s.w * .82, (s.top + s.low) / 2, s.z], [s.w, s.top, s.z]], true), c), tint(skin(s => [[-s.w * .94, s.top, s.z * .96], [-s.w * .8, s.deck, s.z * .96], [s.w * .8, s.deck, s.z * .96], [s.w * .94, s.top, s.z * .96]]), '#b98a5a')];
  for (let i = 1; i <= N; i++) { const a = at(i - 1), b = at(i); [-1, 1].forEach(k => l.push(bar([k * a.w, a.top, a.z], [k * b.w, b.top, b.z], .035 + D * .035, rim, 6))); }
  if (eyes !== false) { const s = at(2.5), s2 = at(1.5), y = (s.top * 1.5 + s.low * .5) / 2, r = .1 + D * .13, a = Math.atan2(s.w - s2.w, s.z - s2.z); [-1, 1].forEach(k => [[r * 1.5, r * .95, '#ffffff', 0], [r * .75, r * .75, '#1d1518', .035]].forEach(([x, h, col, o]) => { const g = ball(.05, h, x, 0, 0, 0, col, 12); g.rotateY(k * a); g.translate(k * (s.w * .95 + o), y, s.z); l.push(g); })); }
  return l; }
// what is far away, all around her: the shapes in l, and the clouds
const skyline = new T.Group(), hazeMat = keep(new T.MeshBasicMaterial({ vertexColors: true, fog: false, depthWrite: false })), clouds = new T.Group();
function faraway(l) { const m = new T.Mesh(merge(l), hazeMat); m.renderOrder = -5; skyline.add(m); scene.add(skyline);
  for (let i = 0; i < 14; i++) { const s = new T.Sprite(keep(new T.SpriteMaterial({ map: K.cloudTex || (K.cloudTex = K.puffTex()), transparent: true, opacity: .9, fog: false, depthWrite: false }))), a = i / 14 * 6.283; s.position.set(Math.cos(a) * 165, 50 + (i * 17 % 30), Math.sin(a) * 165); s.scale.set(50, 21, 1); clouds.add(s); } scene.add(clouds); }

// ---------- food carts ----------
const steam = [], stalls = [];
// a food cart beside the street at d, on the way that is cur; fill(l) adds what stands on it (the top is at y = 1.35), steams: [x, y] where it steams
function stall(d, name, colour, cloth, fill, steams, part) { const cart = new T.Group(), l = city.shop ? city.shop(R, colour) : [box(2.2, .85, 1, 0, .85, 0, colour), box(2.3, .08, 1.1, 0, 1.31, 0, '#e9edf2'), box(2.1, .3, .02, 0, .9, .52, '#ffd84d')];
  if (!city.shop) [-.75, .75].forEach(x => { const w = new T.TorusGeometry(.3, .06, 8, 18); w.translate(x, .36, .5); l.push(tint(w, '#2b2933')); });
  [-1.05, 1.05].forEach(x => [-.45, .45].forEach(z => l.push(bar([x, 1.3, z], [x, 2.75, z], .035, '#8a8584'))));
  for (let i = 0; i < 6; i++) { const g = new T.BoxGeometry(.42, .06, 1.7); g.rotateX(.14); g.translate(-1.05 + i * .42, 2.8, .1); l.push(tint(g, i % 2 ? '#fff8ea' : cloth)); } fill(l);
  const p = person({ shirt: pick(['#8a5fc9', '#d7519a', '#2f9e78']), hat: 'leaf', legs: '#5a4a6a' }); p.rotateY(Math.PI); p.translate(1.5, 0, .1); l.push(p);
  const m = meshOf(l, paintMat), sg = signOf(name, 1.9, .62); sg.translate(0, 2.42, .56); cart.add(m, new T.Mesh(sg, signMat)); place(d + 3.4, 5.3, .02, cart.position); cart.rotation.y = -heading(d + 3.4) - Math.PI / 2 - .25; cart.scale.setScalar(1.25); scene.add(cart); stalls.push({ cart, d, part });
  steams.forEach(([x, y], k) => { for (let i = 0; i < 5; i++) { const s = new T.Sprite(keep(new T.SpriteMaterial({ map: K.glowTex, transparent: true, opacity: .5, depthWrite: false }))); s.userData = { t: i / 5 + k * .1, x, y }; cart.add(s); steam.push(s); } }); }

// ---------- the city ----------
const lamps = [], glowAt = (p, size, c) => { const s = new T.Sprite(keep(new T.SpriteMaterial({ map: K.glowTex, color: c || '#ffca70', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: T.AdditiveBlending }))); s.position.copy(p); s.scale.setScalar(size); scene.add(s); lamps.push(s); return s; };
const R = { T, K, P, clamp, mix, smooth, tint, merge, ball, soft, keep, rnd, pick, box, tube, bar, place, heading, stand, toRoad, show, meshOf, site, facing, ribbon, street, zebra, roadMat, paveMat, plazaMat, paintMat, shiny, lampMat, scene, far, WAYS, signs, person, moto, parked, seller, trees, tree, growTrees, growPalms, water, hull, faraway, stall, steam, glowAt, lamps, D0, use(w) { cur = w; }, get cur() { return cur; } };
const town = city.build(R), { traffic, ring } = town, dummy = new T.Object3D(); cur = WAYS.left;

// ---------- what she rides on, the girl and her unicorn ----------
const bike = new T.Group(), lean = new T.Group(); scene.add(bike); bike.add(lean); lean.scale.setScalar(1.34);
const moves = city.ride(R, lean), leafHat = (r, h, y, z) => { const c = new T.ConeGeometry(r, h, 30, 1, true), e = new T.TorusGeometry(r, .018, 6, 30); c.translate(0, y + h / 2, z); e.rotateX(Math.PI / 2); e.translate(0, y, z); const u = c.clone(); u.scale(-.985, 1, 1); return merge([tint(c, '#f6e3b0'), tint(u, '#d9bd84'), tint(e, '#c9a45e')]); };
const NAVY = '#26356e', girl = new T.Group(), girlHead = new T.Group(); lean.add(girl); girl.add(girlHead); { const S0 = '#f2c39d';
  const body = [ball(.235, .33, .185, 0, 1.13, -.1, NAVY, 18), ball(.25, .13, .19, 0, 1.33, -.1, '#d8322f', 18)], hands = [];
  [-1, 1].forEach(k => { body.push(bar([k * .22, 1.36, -.1], [k * .32, 1.17, -.24], .085, '#d8322f', 12), bar([k * .32, 1.17, -.24], [k * .29, 1.12, -.42], .062, S0, 10), ball(.072, .066, .072, k * .29, 1.11, -.43, S0, 10), bar([k * .12, .88, -.04], [k * .2, .84, -.4], .1, '#7d8cc4', 12), bar([k * .2, .84, -.4], [k * .19, .42, -.34], .078, '#7d8cc4', 12), ball(.085, .07, .14, k * .19, .37, -.39, '#ffffff', 10)); });
  const sc = new T.TorusGeometry(.15, .055, 10, 22); sc.rotateX(Math.PI / 2 - .15); sc.translate(0, 1.44, -.1); body.push(tint(sc, '#ffd23d')); const flap = new T.ConeGeometry(.24, .36, 3); flap.scale(1, 1, .22); flap.rotateX(Math.PI); flap.translate(0, 1.28, .1); body.push(tint(flap, '#ffd23d')); K.add(girl, merge(body), paintMat);
  girlHead.position.set(0, 1.72, -.12); const skin = K.blob([{ c: [0, 0, 0], r: [.3, .29, .28], col: S0 }, { c: [0, -.05, -.27], r: [.04, .035, .04], col: '#eeb48c', k: .05 }, ...[-1, 1].map(k => ({ c: [k * .18, -.09, -.22], r: [.075, .05, .08], col: '#ff9f94', paint: true, soft: .05, most: .7 }))], [[-.4, -.4, -.4], [.4, .4, .4]], 34); K.add(girlHead, skin, soft({ vertexColors: true, roughness: .65, rim: .3 }));
  const E = K.eyes(girlHead, skin.userData.f, .115, .0, -.25, .052, .075, .38, '#2a1a18', '#7a4a30', false); girlHead.userData.E = E;
  { const a = []; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1, p = K.onSkin(skin, t * .075, -.125 + t * t * .035, .006); a.push(p); } K.add(girlHead, new T.TubeGeometry(new T.CatmullRomCurve3(a), 12, .012, 6), soft({ color: '#b8434a', rim: 0 }), false); }
  const hair = [ball(.315, .27, .27, 0, -.02, .07, '#2a1d22', 18)]; [-1, 1].forEach(k => hair.push(K.lock([[k * .24, -.08, .08], [k * .34, -.22, .12], [k * .36, -.42, .12], [k * .32, -.58, .1]], .085, () => K.col('#2a1d22'), .8), ball(.05, .05, .05, k * .31, -.18, .11, '#ffd23d', 8))); K.add(girlHead, merge(hair), paintMat);
  if (city.hats === 'leaf') K.add(girlHead, leafHat(.56, .4, .07, .02), paintMat); else {
  const lid = new T.SphereGeometry(.355, 26, 14, 0, Math.PI * 2, 0, Math.PI * .5); lid.scale(1, .95, 1.02); lid.translate(0, .06, .01); const rim = new T.TorusGeometry(.352, .02, 8, 28); rim.rotateX(Math.PI / 2); rim.translate(0, .065, .01); const stripe = new T.TorusGeometry(.35, .035, 8, 24, Math.PI); stripe.rotateY(Math.PI / 2); stripe.scale(1, .96, 1); stripe.translate(0, .06, .01); K.add(girlHead, merge([tint(lid, NAVY), tint(rim, '#ffd23d'), tint(stripe, '#d8322f')]), shiny); } }
const U = K.unicorn({ mane: opts.mane, horn: opts.horn, acc: (opts.acc || []).filter(a => a === 'wings'), scarf: true }), uni = U.group; uni.scale.setScalar(.52); uni.position.set(0, .58, .7); lean.add(uni);
if (city.hats !== 'leaf') { // a helmet with room for the horn and the ears
  const lid = new T.SphereGeometry(.66, 28, 12, 0, Math.PI * 2, 0, Math.PI * .42); lid.scale(.95, .78, .95); lid.translate(0, .2, .1); const rim = new T.TorusGeometry(.608, .035, 8, 30); rim.rotateX(Math.PI / 2); rim.translate(0, .325, .1); K.add(U.head, merge([tint(lid, '#ffd23d'), tint(rim, '#ffffff')]), shiny); }

// ---------- things on the road ----------
let part = ''; // which way the next things belong to: '' is the main street
const obs = [], gems = [], GEMC = ['#ff6fb8', '#a66bff', '#35c9d6', '#ffb52e', '#6fd36a'];
const add = (kind, d, lane) => { const need = kind === 'bump' ? 'jump' : kind === 'lanterns' ? 'duck' : 'steer'; let g = city.things && city.things(kind, R); const lat = need === 'steer' ? lane * LANE : 0;
  if (g) {} else if (kind === 'bump') { const l = []; for (let i = 0; i < 12; i++) { const q = new T.CylinderGeometry(.42, .42, .56, 16); q.rotateZ(Math.PI / 2); q.scale(1, .62, 1); q.translate(-3.08 + i * .56, 0, 0); l.push(tint(q, i % 2 ? '#2f2c36' : '#ffd23d')); } g = merge(l); }
  else if (kind === 'lanterns') { const l = [bar([-3.9, 0, 0], [-3.9, 4, 0], .09, '#8a5a3a'), bar([3.9, 0, 0], [3.9, 4, 0], .09, '#8a5a3a'), bar([-3.9, 3.75, 0], [3.9, 3.75, 0], .04, '#5a3a2a')]; for (let i = 0; i < 7; i++) { const x = -3 + i, c = ['#e8483f', '#ffb52e', '#d7519a', '#2f9e78'][i % 4]; l.push(ball(.38, .46, .38, x, 2.92, 0, c, 12), tube(.16, .16, .1, x, 3.4, 0, '#ffd84d', 8), tube(.02, .1, .3, x, 2.32, 0, '#ffd84d', 6), bar([x, 3.4, 0], [x, 3.75, 0], .015, '#5a3a2a', 4)); } g = merge(l); }
  else if (kind === 'cart') { const l = [box(1.5, .12, 1.1, 0, .62, 0, '#c98a4f'), box(1.5, .3, .08, 0, .8, .52, '#a86f3a'), box(1.5, .3, .08, 0, .8, -.52, '#a86f3a')]; [-.6, .6].forEach(x => { const w = new T.TorusGeometry(.3, .06, 8, 16); w.rotateY(Math.PI / 2); w.translate(x * 1.35, .34, 0); l.push(tint(w, '#2b2933')); }); const C = pick([['#ff9a2e', '#ffb84d'], ['#8fce4a', '#6cb83a'], ['#ffd23d', '#ffe27a']]); for (let i = 0; i < 14; i++) l.push(ball(.19, .17, .19, -.55 + (i % 5) * .27, .84 + Math.floor(i / 5) * .19, -.24 + (i * 7 % 3) * .24, C[i % 2], 8)); g = merge(l); }
  else if (kind === 'puddle') { const q = new T.CircleGeometry(1.05, 26); q.rotateX(-Math.PI / 2); q.scale(1, 1, 1.3); q.translate(0, .025, 0); g = tint(q, '#8fd0f0'); }
  else g = city.other(R);
  const m = new T.Mesh(g, kind === 'puddle' && !city.things ? shiny : paintMat); m.castShadow = m.receiveShadow = kind !== 'puddle'; scene.add(m); const o = { kind, need, part, d, d0: d, lane, lat, m, done: false, hit: false }; place(d, lat, 0, m.position); m.rotation.y = -heading(d); obs.push(o); return o; };
const gem = (d, lat, y) => gems.push({ part, d, lat, y: y || .95, on: true, c: GEMC[gems.length % 5] }), row = (d, lane, n) => { for (let i = 0; i < n; i++) gem(d + i * 1.7, lane * LANE); }, arc = d => [-1.7, 0, 1.7].forEach((q, i) => gem(d + q, 0, i === 1 ? 2.2 : 1.6));
{ const steer = ['cart', 'puddle', 'bike'], first = run > 1 ? 1 : 0; let n = 0; const one = (d, kind) => { if (part && ROUTE[part].some(q => d > cur.e + q[1] - 9 && d < cur.e + q[1] + 15)) return; if (kind === 'steer') { const lane = [0, 1, 0, -1][n % 4], k = steer[n++ % 3]; add(k, d, lane); if (run > 2) add('cart', d, lane === 0 ? 1 : 0); const free = run > 2 ? -1 : lane === 0 ? (n % 2 ? 1 : -1) : 0; row(d - 2, free === lane ? -lane : free, 4); } else { add(kind, d, 0); if (kind === 'bump') arc(d); else row(d - 2, 0, 4); } };
  [[34, 'steer'], [66, 'bump'], [86, 'lanterns'], [130, 'steer'], [146, 'bump'], [190, 'steer'], [250, 'bump']].forEach(q => one(...q)); if (first) [[52, 'steer'], [112, 'steer'], [264, 'steer']].forEach(q => one(...q)); [[20, 0, 4], [74, 1, 4], [98, 0, 4], [158, -1, 5], [174, 0, 4], [226, 1, 5], [240, 0, 3], [270, 0, 5]].forEach(q => row(...q));
  Object.keys(WAYS).forEach((k, i) => { part = k; cur = WAYS[k]; const e = cur.e; for (let q = J + 6; q < e - 4; q += 5) gem(q, 0); [[24, 'steer'], [42, 'bump'], [72, 'steer'], [104, 'lanterns'], [134, 'steer'], [170, 'bump'], [190, 'steer']].forEach(q => one(e + q[0], i && q[1] !== 'steer' ? (q[1] === 'bump' ? 'lanterns' : 'bump') : q[1])); if (first) [[56, 'steer'], [120, 'steer'], [206, 'steer']].forEach(q => one(e + q[0], q[1])); [[10, 0, 4], [84, 1, 5], [94, 0, 3], [146, -1, 5], [158, 0, 4], [214, 0, 6]].forEach(q => row(e + q[0], q[1], q[2])); }); part = ''; cur = WAYS.left; obs.sort((a, b) => a.d - b.d); }
const gemMesh = new T.InstancedMesh((() => { const g = new T.OctahedronGeometry(.34, 0); g.scale(1, 1.25, 1); return g; })(), soft({ color: '#ffffff', roughness: .12, metalness: .1, rim: 1.1, rimColor: '#ffffff', emissive: '#7a3fa0', emissiveIntensity: .35, flatShading: true }), gems.length); gemMesh.frustumCulled = false; { const c = new T.Color(); gems.forEach((g, i) => gemMesh.setColorAt(i, c.set(g.c))); } scene.add(gemMesh);
const bits = Array.from({ length: 36 }, () => { const m = new T.Mesh(new T.OctahedronGeometry(.12, 0), new T.MeshBasicMaterial({ color: '#ffd84d' })); m.visible = false; m.userData = { t: 9, v: new T.Vector3() }; scene.add(m); return m; }); let bitN = 0;
function burst(p, colours, n, up) { for (let i = 0; i < n; i++) { const m = bits[bitN++ % bits.length]; m.visible = true; m.position.copy(p); m.material.color.set(colours[i % colours.length]); m.userData.t = 0; const a = Math.random() * 6.3, s = 1.5 + Math.random() * 2.5; m.userData.v.set(Math.cos(a) * s, (up || 3) + Math.random() * 2.5, Math.sin(a) * s); } }

// ---------- playing ----------
const S = { d: 0, lat: 0, lane: 0, y: 0, vy: 0, duck: 0, v: 0, slow: 0, mode: 'wait', next: 0, gems: 0, bumps: 0, lost: 0, hearts: 3, t: 0, stopK: 0, joy: 0, think: 0, hint: null, wobble: 0, talk: 0, squat: 0, side: '', dusk: 0, ahead: false };
const live = q => !q.part || q.part === S.side, leg = () => S.side ? ROUTE[S.side][S.next - 2] : undefined, stopAt = () => S.next < 2 ? STOPS[S.next] : leg() && cur.e + leg()[1];
const seen = new Set(opts.seen || []), clear = { steer: 11, jump: SPEED * VJ / GRAV + 1, duck: SPEED * .45 }, ways = { left: 'steer', right: 'steer', jump: 'jump', duck: 'duck' };
const shut = o => obs.filter(q => q.need === 'steer' && live(q) && Math.abs(q.d - o.d) < 1.5).map(q => q.lane), open = o => [-1, 0, 1].filter(l => !shut(o).includes(l)).sort((a, b) => Math.abs(a - S.lane) - Math.abs(b - S.lane));
function endHint() { const k = S.hint.need; S.hint = null; seen.add(k); on.hintDone && on.hintDone(k); }
function input(a) { if (S.mode !== 'run' || !ways[a]) return;
  if (S.hint) { if (ways[a] !== S.hint.need) return; const w = S.hint; if (w.need === 'steer') { const l = clamp(S.lane + (a === 'left' ? -1 : 1), -1, 1); if (!open(w).includes(l)) { on.hint && on.hint('steer', Math.sign(open(w)[0] - S.lane) || 1); return; } } endHint(); }
  if (a === 'left' || a === 'right') { S.lane = clamp(S.lane + (a === 'left' ? -1 : 1), -1, 1); on.hop && on.hop('steer'); } else if (a === 'jump') { if (S.y <= .01) { S.vy = VJ; S.duck = 0; on.hop && on.hop('jump'); } } else { S.duck = 1; if (S.y > .1) S.vy = Math.min(S.vy, -VJ); on.hop && on.hop('duck'); } }
// from day to evening: the sky, the light, and everything that shines
const mixC = (a, b) => { const A = new T.Color(a), B = new T.Color(b); return (c, k) => c.copy(A).lerp(B, k); }, tone = { top: mixC('#4fb4ee', city.dusk.top || '#454a96'), low: mixC(LOW, city.dusk.low || '#ff9d72'), glow: mixC('#ffdf9a', '#ff8a4a'), air: mixC('#ffffff', '#c3b4ff'), sun: mixC('#ffeac2', '#ff9a62'), haze: mixC('#ffffff', '#ffae9c'), cloud: mixC('#ffffff', '#ffb7a6') };
function evening(k) { const u = dome.userData.u; tone.top(u.top.value, k); tone.low(u.low.value, k); tone.low(scene.fog.color, k); tone.glow(u.glow.value, k); u.sun.value.set(.5, .4, -1).normalize().lerp(new T.Vector3(1, .12, -.25).normalize(), k).normalize(); tone.air(air.color, k); air.intensity = 1.2 - .45 * k; tone.sun(sun.color, k); sun.intensity = 2.8 - 1.9 * k; scene.environmentIntensity = .42 - .16 * k; tone.haze(hazeMat.color, k); clouds.children.forEach(c => tone.cloud(c.material.color, k)); P.glow(k); lamps.forEach(s => { s.material.opacity = .5 * k; }); }
function update(dt) {
  S.t += dt; S.joy = Math.max(0, S.joy - dt); S.wobble = Math.max(0, S.wobble - dt); S.stopK += ((S.mode === 'run' ? 0 : 1) - S.stopK) * Math.min(1, dt * 2.6); S.lat += (S.lane * LANE - S.lat) * Math.min(1, dt * 8);
  ring.forEach(q => q.list.forEach(r => { r.a += dt * 5.6 / r.r; }));
  traffic.forEach(q => q.list.forEach(r => { r.d += r.k * r.v * dt; if (r.d < S.d - 24) r.d += 160; if (r.d > S.d + 136) r.d -= 160; }));
  { const q = city.dusk, k = S.side === q.side ? smooth(cur.e + q.from, cur.e + q.to, S.d) : 0; if (k !== S.dusk) { S.dusk = k; evening(k); } }
  if (S.mode !== 'run') return; const target = stopAt(); if (target === undefined) return;
  const left = target - S.d; let want = left < 9 ? Math.max(1.6, SPEED * left / 9) : SPEED; S.slow = Math.max(0, S.slow - dt / 1.1); want *= 1 - .6 * S.slow; S.v += (want - S.v) * Math.min(1, dt * 4);
  // the first time she meets each kind of thing, time nearly stops until she does the right move
  if (S.hint && S.hint.done) endHint();
  if (!S.hint) { const o = obs.find(q => live(q) && !q.done && q.d > S.d && q.d - S.d < clear[q.need] + .4); if (o && !seen.has(o.need) && (o.need !== 'steer' || shut(o).includes(S.lane))) { S.hint = o; on.hint && on.hint(o.need, o.need === 'steer' ? Math.sign(open(o)[0] - S.lane) || 1 : 1); } }
  const f = S.hint ? .04 : 1, before = S.d; S.d += S.v * dt * f;
  obs.forEach(o => { if (live(o) && o.kind === 'bike' && !o.done && o.d - S.d < 34) { o.d += 2.6 * dt * f; place(o.d, o.lat, 0, o.m.position); o.m.rotation.y = -heading(o.d); } });
  if (S.y > 0 || S.vy > 0) { S.y += S.vy * dt; S.vy -= GRAV * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; } } S.duck = Math.max(0, S.duck - dt);
  for (const o of obs) { if (!live(o) || o.done || S.d < o.d - .3) continue; o.done = true; const hit = o.need === 'jump' ? S.y < .3 : o.need === 'duck' ? S.duck <= 0 : Math.abs(S.lat - o.lat) < 1.2 && S.y < (o.kind === 'puddle' ? .25 : 1.3); if (hit) { o.hit = true; S.bumps++; S.slow = 1; S.wobble = .8; burst(place(S.d + .8, S.lat, .7), o.kind === 'puddle' || city.water ? ['#8fd0f0', '#ffffff'] : ['#ffd84d', '#ffffff'], 10, 2.5); on.bump && on.bump(o.kind); } }
  gems.forEach(g => { if (live(g) && g.on && g.d > before - 1 && g.d < S.d + .9 && Math.abs(g.lat - S.lat) < 1.15 && Math.abs(g.y - (S.y + .95)) < 1.2) { g.on = false; S.gems++; burst(place(g.d, g.lat, g.y), [g.c, '#ffffff'], 4, 1.5); on.gem && on.gem(S.gems, world.total); } });
  { const w = S.side || 'main', a = TALKS[w]; if (S.talk < a.length && S.d >= a[S.talk] + (S.side ? cur.e : 0)) on.talk && on.talk(w, S.talk++); }
  if (S.d >= target - .05) { S.d = target; S.mode = 'stop'; S.ahead = S.next === 1 || S.next > 1 && leg()[0] === S.side; S.v = 0; S.y = 0; S.lane = 0; if (S.hint) endHint(); on.station && on.station(S.next < 2 ? city.names[S.next] : leg()[0]); }
}
const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), camAt = new T.Vector3(), look = new T.Vector3(); let fresh = true, viewK = 0;
function draw(dt) {
  const t = S.t, h = heading(S.d), going = S.mode === 'run' ? clamp(S.v / 5, 0, 1) : 0, hop = S.joy > 0 ? Math.abs(Math.sin(S.joy * 6)) * .25 : 0, steer = clamp(S.lane * LANE - S.lat, -1.4, 1.4) * going; K.time.value = t;
  place(S.d, S.lat, S.y + hop, bike.position); bike.rotation.y = -h - steer * .16 - (S.ahead ? 2.3 : .62) * smooth(0, 1, S.stopK); lean.rotation.z = -steer * .2 + (S.wobble > 0 ? Math.sin(S.wobble * 26) * .13 * S.wobble : 0); lean.rotation.x = S.y > .02 ? clamp(S.vy * .035, -.22, .28) : 0; lean.position.y = going * Math.abs(Math.sin(t * 19)) * .012;
  if (city.water) { lean.position.y = Math.sin(t * 1.7) * .05; lean.rotation.z = lean.rotation.z * .7 + Math.sin(t * 1.25) * .03; lean.rotation.x += Math.sin(t * 1.5 + 1) * .022; stalls.forEach((q, i) => { q.cart.position.y = .02 + Math.sin(t * 1.4 + i * 2) * .05; q.cart.rotation.z = Math.sin(t * 1.1 + i) * .012; }); } if (moves) moves(t, going);
  S.squat += ((S.duck > 0 ? 1 : 0) - S.squat) * Math.min(1, dt * 13); girl.scale.y = 1 - .24 * S.squat; girl.position.y = .2 * S.squat; girl.rotation.x = 0; girlHead.rotation.x = -.05 + .35 * S.squat; girlHead.rotation.y = S.mode === 'run' ? 0 : Math.sin(t * .8) * .16; girlHead.rotation.z = S.think ? .14 : 0; uni.scale.y = .52 * (1 - .3 * S.squat);
  // the unicorn sits up behind her and holds on
  U.rig.rotation.x = .5; U.neck.rotation.x = -.42 + .3 * S.squat + going * Math.sin(t * 5) * .03; U.head.rotation.y = S.mode === 'run' ? Math.sin(t * .9) * .28 : .2 * Math.sin(t * .7); U.legs.forEach((l, i) => { l.rotation.x = i < 2 ? .75 : 1.05; l.rotation.z = (i % 2 ? 1 : -1) * (i < 2 ? .25 : .5); }); U.tail.rotation.x = -.5 - .3 * going; U.tail.rotation.y = Math.sin(t * 6) * .16; U.wings.forEach(w => { w.rotation.z = w.userData.k * (S.y > .05 ? Math.sin(t * 22) * .45 + .25 : Math.sin(t * 3) * .08); }); U.blink(t); girlHead.userData.E.blink(t + 1.3); { const m = S.joy > 0 ? 'glad' : ''; U.face(m); girlHead.userData.E.face(m); }
  far.forEach(q => { q.o.visible = Math.hypot(q.c.x - bike.position.x, q.c.z - bike.position.z) < q.r; }); town.tick(t, S);
  const clearView = d => S.stopK > .5 && !S.ahead && S.mode === 'stop' && d > S.d - 6 && d < S.d + 16; // nothing stands in front of a food stop
  obs.forEach(o => { o.m.visible = live(o) && !clearView(o.d) && o.d - S.d > -9 && o.d - S.d < 130; });
  gems.forEach((g, i) => { if (!live(g) || clearView(g.d) || Math.abs(g.d - S.d) > 80 && g.on) { dummy.scale.setScalar(0); } else { place(g.d, g.lat, g.y + Math.sin(t * 2.4 + g.d) * .09, dummy.position); dummy.rotation.set(0, t * 2 + g.d, 0); dummy.scale.setScalar(g.on ? 1 : 0); } dummy.updateMatrix(); gemMesh.setMatrixAt(i, dummy.matrix); }); gemMesh.instanceMatrix.needsUpdate = true;
  traffic.forEach(q => { q.list.forEach((r, i) => { place(r.d, r.lat, 0, dummy.position); dummy.rotation.set(0, -heading(r.d) + (r.k < 0 ? Math.PI : 0), 0); dummy.scale.setScalar(S.stopK > .5 && r.k > 0 && Math.abs(r.d - S.d) < 13 || S.stopK > .5 && S.ahead && r.d < S.d && r.d > S.d - 14 || r.d > J - 3 && (!S.side || r.d < cur.e + 4) || town.hide(r, S) || S.side && r.d > cur.max - 4 ? 0 : 1.15); dummy.updateMatrix(); q.m.setMatrixAt(i, dummy.matrix); }); q.m.instanceMatrix.needsUpdate = true; });
  ring.forEach(q => { q.list.forEach((r, i) => { dummy.position.set(Math.cos(r.a) * r.r, 0, -J - city.mid - Math.sin(r.a) * r.r); const b = bike.position; dummy.rotation.set(0, r.a, 0); dummy.scale.setScalar(Math.hypot(b.x - dummy.position.x, b.z - dummy.position.z) < 4.2 ? 0 : 1.15); dummy.updateMatrix(); q.m.setMatrixAt(i, dummy.matrix); }); q.m.instanceMatrix.needsUpdate = true; q.m.visible = Math.abs(S.d - J - 20) < 170; });
  stalls.forEach(q => { q.cart.visible = (!q.part || q.part === S.side) && Math.abs(S.d - q.d) < 120; }); steam.forEach(s => { const u = s.userData, k = (u.t + t * .28) % 1; s.position.set(u.x + Math.sin(k * 5 + u.t * 9) * .12, u.y + k * 1.5, 0); s.scale.setScalar(.35 + k * .8); s.material.opacity = .55 * Math.sin(k * Math.PI); });
  bits.forEach(m => { const u = m.userData; if (!m.visible) return; u.t += dt; u.v.y -= 9 * dt; m.position.addScaledVector(u.v, dt); m.scale.setScalar(Math.max(.01, 1 - u.t / .9)); if (u.t > .9) m.visible = false; });
  // behind her and a little to the side while riding, in front when she stops
  const k = smooth(0, 1, S.stopK), s = S.mode === 'stop' ? stopAt() : S.d; place(S.d - 6.3, S.lat * .55 + 2.3, 4.2 + S.y * .2, v1); place(S.d + 7, S.lat * .4 - .3, 1.2, v2);
  if (k > .01) { const q = S.mode === 'wait' ? [5.6, -3, 2.7, -.4, .2, 1.6] : S.ahead ? [-8.4, 3.2, 3.3, 12, -1.2, 5] : [9, -2.4, 3.4, 1.6, 2.6, 1.3]; v1.lerp(place(s + q[0], q[1], q[2], v3), k); v2.lerp(place(s + q[3], q[4], q[5], v3), k); }
  const e = fresh ? 1 : Math.min(1, dt * 6); camAt.lerp(v1, e); look.lerp(v2, e); fresh = false; cam.position.copy(camAt); cam.lookAt(look);
  viewK += ((world.panel && S.mode !== 'run' ? 1 : 0) - viewK) * Math.min(1, dt * 4); if (viewK > .004) cam.setViewOffset(W, Hh, 0, Hh * world.panelShift * viewK, W, Hh); else if (cam.view) cam.clearViewOffset();
  dome.position.copy(cam.position); skyline.position.set(cam.position.x, -4, cam.position.z); clouds.position.set(cam.position.x, 0, cam.position.z);
  sun.position.set(bike.position.x + 12, 26, bike.position.z + 11); sun.target.position.set(bike.position.x, 0, bike.position.z - 6); renderer.render(scene, cam);
}
let W = 1, Hh = 1; function size() { W = holder.clientWidth || 1; Hh = holder.clientHeight || 1; renderer.setSize(W, Hh); cam.aspect = W / Hh; cam.fov = W < Hh ? 66 : 52; cam.updateProjectionMatrix(); }
const ro = new ResizeObserver(size); ro.observe(holder); size();
// if the device can't keep up, lower the sharpness first and the shadows last
let raf = 0, last = 0, slowN = 0, frames = 0, tuned = 0;
function tune(ms) { frames++; if (ms > 26) slowN++; if (frames < 90) return; if (slowN > 45 && tuned < 3) { tuned++; if (tuned === 1) ratio = Math.min(ratio, 1.4); if (tuned === 2) ratio = 1; if (tuned === 3) { renderer.shadowMap.enabled = false; sun.castShadow = false; } renderer.setPixelRatio(ratio); size(); } frames = slowN = 0; }
function frame(now) { raf = requestAnimationFrame(frame); const ms = last ? now - last : 16; last = now; if (ms < 250) tune(ms); const dt = Math.min(.05, ms / 1000); update(dt); draw(dt); }
const world = {
  S, STOPS, WAYS, LONG, scene, obs, gems, upd: update, drawOnly: draw, get total() { return gems.filter(live).length; }, input, step(dt, n) { for (let i = 0; i < (n || 1); i++) update(dt); draw(dt); }, panel: false, panelShift: .2,
  go() { if (S.mode === 'stop') S.next++; S.mode = 'run'; world.panel = false; S.think = 0; }, think(v) { S.think = v ? 1 : 0; },
  choose(k) { S.side = k; cur = WAYS[k]; S.talk = 0; },
  back() { obs.forEach(o => { if (o.part) { o.done = o.hit = false; if (o.d !== o.d0) { const c = cur; cur = WAYS[o.part]; o.d = o.d0; place(o.d, o.lat, 0, o.m.position); o.m.rotation.y = -heading(o.d); cur = c; } } }); gems.forEach(g => { if (g.part) g.on = true; }); S.side = ''; S.next = 1; S.d = STOPS[1]; S.lat = S.lane = 0; S.mode = 'stop'; S.ahead = true; S.stopK = 1; fresh = true; on.station && on.station('fork'); },
  joy() { S.joy = 1.6; burst(v1.copy(bike.position).setY(2.6), ['#ffd84d', '#ff8fc8', '#a66bff', '#6be0a0'], 18, 4); }, extra(n) { S.gems += n; on.gem && on.gem(S.gems, world.total); }, heart: () => S.hearts, info: () => renderer.info.render,
  start() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { cancelAnimationFrame(raf); raf = 0; last = 0; },
  dispose() { world.stop(); ro.disconnect(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); sun.shadow.map && sun.shadow.map.dispose(); K.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
};
return world;
}
if (typeof module !== 'undefined') module.exports = createRide3D;
