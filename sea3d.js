// Sea creatures, corals and water for the undersea Scouts trails. Needs three-2.min.js and kit3d.js; scouts.js loads it for a sea trail.
//
// createSea3D(kit) -> sea
//   sea.clownfish(), turtle(), stingray(), manta(), dolphin(), whale(), whaleShark(), seal(), seaDragon(), puffer(), crab(), clam(), seahorse()
//                       -> {group, anim(t)}; each looks towards -z, like the unicorn, with the middle of its body at y = 0
//   sea.octopus(), jelly(colour), submarine()   for the deep sea; a jellyfish and the lamp of the submarine shine
//   sea.corals          shapes for scatter(): [geometry, how high it is]; white, so every copy can have its own colour
//   sea.bubbleMat, sea.caustics(material)   the skin of a bubble, and light that dances over a material
function createSea3D(K) {
const T = K.T, { soft, blob, lock, ball, tint, paint, merge, add, col, mix, smooth, keep, rnd, time } = K, TAU = Math.PI * 2, INK = '#26204d';
const skin = soft({ vertexColors: true, roughness: .5, rim: .55, rimColor: '#c9fbff' }), flat = soft({ vertexColors: true, roughness: .55, rim: .3, rimColor: '#c9fbff', side: T.DoubleSide });
// a fin is a flat lock along a few points; thin says in which direction it is flat
const fin = (pts, r, c, thin, c2) => lock(pts, r, t => col(c).lerp(col(c2 || c), t), .16, 10, thin);
const group = (par, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if (par) par.add(g); return g; };
const smile = (par, body, y, z, w, c) => { const a = [], f = body.userData.f; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1, p = new T.Vector3(u * w, y + u * u * w * .45, z - 2); for (let q = 0; q < 60; q++) { const d = f(p.x, p.y, p.z); if (d < .002 || p.z > z + 1) break; p.z += Math.max(.004, d * .8); } a.push([p.x, p.y, p.z - .006]); } add(par, lock(a, w * .11, () => col(c || INK), 1, 6), soft({ vertexColors: true, rim: 0 }), false); };

// ---------- the creatures ----------
function clownfish() {
  const g = new T.Group(), O = '#ff7a1c', W = '#ffffff', band = (z, w) => [{ c: [0, 0, z], r: [1, 1, w + .035], col: INK, paint: true, soft: .012 }, { c: [0, 0, z], r: [1, 1, w], col: W, paint: true, soft: .012 }];
  const b = blob([{ c: [0, 0, 0], r: [.25, .36, .5], col: O }, { c: [0, -.02, -.32], r: [.2, .25, .25], col: O, k: .15 }, { c: [0, .02, .42], r: [.1, .19, .2], col: O, k: .15 }, ...band(-.2, .055), ...band(.14, .06), ...band(.46, .035)], [[-.4, -.5, -.72], [.4, .5, .78]], 40); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .15, .08, -.42, .085, .1, .95, INK, '#6b5bd6'); smile(g, b, -.09, -.5, .085);
  add(g, merge([fin([[0, .3, -.15], [0, .5, 0], [0, .46, .25], [0, .3, .4]], .13, O, [1, 0, 0], '#ffb03a'), fin([[0, -.28, .05], [0, -.45, .15], [0, -.36, .34]], .1, O, [1, 0, 0], '#ffb03a')]), flat);
  const tail = group(g, 0, .02, .55); add(tail, merge([fin([[0, 0, -.05], [0, .16, .16], [0, .27, .32]], .12, O, [1, 0, 0], '#ffb03a'), fin([[0, 0, -.05], [0, -.16, .16], [0, -.27, .32]], .12, O, [1, 0, 0], '#ffb03a')]), flat);
  const side = [-1, 1].map(k => { const w = group(g, k * .22, -.06, -.02); w.userData.k = k; add(w, fin([[0, 0, 0], [k * .16, -.03, .1], [k * .24, -.08, .24]], .11, O, [0, 1, .3], '#ffb03a'), flat, false); return w; });
  return { group: g, anim(t) { tail.rotation.y = Math.sin(t * 9) * .5; g.rotation.z = Math.sin(t * 2.3) * .06; side.forEach(w => { w.rotation.y = w.userData.k * Math.sin(t * 8) * .4; }); E.blink(t); } };
}
function turtle() {
  const g = new T.Group(), S = '#7ccf6a', D = '#3f8f58', spots = [];
  [[0, -.1, .26], [0, .45, .2], [0, -.55, .18], [.42, .2, .19], [-.42, .2, .19], [.4, -.35, .18], [-.4, -.35, .18], [.28, .72, .12], [-.28, .72, .12]].forEach(p => spots.push({ c: [p[0], .45, p[1]], r: [p[2], .5, p[2]], col: '#a7d86a', paint: true, soft: .03 }));
  const shell = blob([{ c: [0, .02, .05], r: [.8, .42, 1], col: D }, { c: [0, -.12, .05], r: [.92, .12, 1.1], col: '#c9a35a', k: .06 }, { c: [0, -.22, .05], r: [.7, .16, .86], col: '#ffe9b0', k: .06 }, ...spots], [[-1.05, -.5, -1.25], [1.05, .6, 1.3]], 34); add(g, shell, skin);
  const head = group(g, 0, .05, -1), hb = blob([{ c: [0, .06, -.22], r: [.31, .29, .36], col: S }, { a: [0, -.05, .25], b: [0, .02, -.1], ra: .2, rb: .2, col: S, k: .1 }, { c: [0, .3, -.2], r: [.2, .1, .22], col: '#5fb357', paint: true, soft: .06 }], [[-.42, -.36, -.68], [.42, .46, .5]], 32); add(head, hb, skin);
  const E = K.eyes(head, hb.userData.f, .19, .12, -.42, .09, .12, .75, INK, '#5a8f3a'); smile(head, hb, -.06, -.5, .12);
  const arms = [[-1, -.62, 1.15], [1, -.62, 1.15], [-1, .85, .6], [1, .85, .6]].map(([k, z, l], i) => { const a = group(g, k * .68, -.12, z); a.userData = { k, front: i < 2 }; add(a, fin([[0, 0, 0], [k * .45 * l, 0, -.04 * l], [k * .9 * l, 0, .32 * l], [k * 1.05 * l, -.02, .7 * l]], .24 * Math.sqrt(l), S, [0, 1, 0], '#5fb357'), flat); return a; });
  return { group: g, anim(t) { const s = Math.sin(t * 2.4); arms.forEach(a => { const { k, front } = a.userData; a.rotation.z = k * (front ? s * .55 : -s * .25); a.rotation.y = k * (front ? Math.cos(t * 2.4) * .3 : 0); }); g.rotation.x = s * .04; head.rotation.x = -s * .05; E.blink(t); } };
}
// a stingray is one soft sheet, and a wave runs through its wings
function stingray(C) {
  C = C || { back: '#7c8fd9', edge: '#a99df0', spot: '#e9f3ff', head: '#8c9ce2', tail: '#6b7ccb' };
  const g = new T.Group(), A = 26, B = 14, top = [], bot = [], shape = (u, v, up) => { const a = Math.abs(u), front = -.95 * Math.pow(1 - Math.pow(a, 1.7), .8), back = .85 * Math.pow(1 - Math.pow(a, 1.25), .9) + .05 * a, z = mix(front, back, v) + a * a * .12, th = .3 * Math.pow(Math.max(0, 1 - Math.pow(a, 1.25)), 1.2) * Math.pow(Math.sin(Math.PI * mix(.06, .97, v)), .6); return [u * 1.75, up ? th : -th * .55, z]; };
  const make = up => { const pos = [], rgb = [], idx = [], c = new T.Color(); for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const u = i / A * 2 - 1, v = j / B, p = shape(u, v, up); pos.push(...p); if (up) { c.set(C.back).lerp(col(C.edge), Math.abs(u)); [[.35, .35, .1], [-.35, .35, .1], [.2, .62, .08], [-.2, .62, .08], [.55, .5, .07], [-.55, .5, .07], [0, .45, .09], [.72, .42, .05], [-.72, .42, .05], [.42, .72, .05], [-.42, .72, .05]].forEach(s => { const q = Math.hypot(u - s[0], (v - s[1]) * .75); c.lerp(col(C.spot), .85 * smooth(s[2], s[2] * .45, q)); }); } else c.set(C.under || '#fdf4ff'); rgb.push(c.r, c.g, c.b); if (i && j) { const a = (i - 1) * (B + 1) + j, b = i * (B + 1) + j; up ? idx.push(a - 1, a, b - 1, a, b, b - 1) : idx.push(a - 1, b - 1, a, a, b - 1, b); } }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); q.setIndex(idx); q.computeVertexNormals(); const m = add(g, q, flat); m.userData.rest = pos; return m; };
  const skins = [make(true), make(false)];
  const head = group(g, 0, .1, -.55), hb = blob([{ c: [0, .02, 0], r: [.36, .2, .36], col: C.back }, ...[-1, 1].map(k => ({ c: [k * .2, .16, -.06], r: [.14, .14, .15], col: C.head, k: .06 }))], [[-.5, -.3, -.5], [.5, .42, .5]], 26); add(head, hb, skin);
  const E = K.eyes(head, hb.userData.f, .2, .17, -.17, .085, .1, .25, INK, '#5a6be0'); smile(head, hb, -.02, -.3, .14);
  const tail = group(g, 0, .02, .8); add(tail, lock([[0, 0, -.1], [0, .02, .7], [0, .06, 1.5], [0, .16, 2.3]], .075, () => col(C.tail), 1, 8), skin);
  return { group: g, anim(t) { skins.forEach(m => { const p = m.geometry.attributes.position, r = m.userData.rest; for (let i = 0; i < p.count; i++) { const x = r[i * 3], a = Math.abs(x) / 1.75, k = Math.pow(a, 1.6); p.setY(i, r[i * 3 + 1] + k * .62 * Math.sin(t * 4 - a * 1.1 - r[i * 3 + 2] * .7)); } p.needsUpdate = true; m.geometry.computeVertexNormals(); }); tail.rotation.y = Math.sin(t * 2) * .2; E.blink(t); } };
}
// a manta ray is the stingray's big, dark cousin
const manta = () => stingray({ back: '#3d4f8f', edge: '#5a74bd', spot: '#9fb8ee', head: '#4a5fa3', tail: '#33437c', under: '#8fd4ff' });
function dolphin() {
  const g = new T.Group(), B = '#5fa8e6', L = '#eaf7ff';
  const b = blob([{ c: [0, 0, 0], r: [.44, .45, 1.05], col: B }, { c: [0, .06, -.8], r: [.35, .35, .42], col: B, k: .2 }, { a: [0, -.06, -1.05], b: [0, -.09, -1.5], ra: .16, rb: .09, col: B, k: .12 }, { a: [0, 0, .7], b: [0, .06, 1.35], ra: .28, rb: .13, col: B, k: .25 }, { c: [0, -.42, -.2], r: [.36, .3, 1.15], col: L, paint: true, soft: .07 }, { c: [0, -.2, -1.35], r: [.2, .1, .3], col: L, paint: true, soft: .04 }], [[-.6, -.6, -1.7], [.6, .6, 1.6]], 40); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .27, .06, -.92, .07, .095, 1.05, INK, '#3b6fd6');
  [-1, 1].forEach(k => { const a = []; for (let i = 0; i <= 6; i++) { const u = i / 6; a.push([k * (.03 + .23 * u * u + .06 * u), -.13 + .09 * u * u, -1.55 + .6 * u]); } add(g, lock(a, .014, () => col(INK), 1, 6), skin, false); });
  add(g, fin([[0, .34, -.15], [0, .62, .08], [0, .8, .34]], .2, B, [1, 0, 0], '#4a8fd0'), flat);
  const arms = [-1, 1].map(k => { const a = group(g, k * .36, -.2, -.45); a.userData.k = k; add(a, fin([[0, 0, 0], [k * .28, -.12, .16], [k * .42, -.24, .46]], .14, B, [0, 1, .2], '#4a8fd0'), flat); return a; });
  const tail = group(g, 0, .06, 1.3); add(tail, merge([-1, 1].map(k => fin([[0, 0, -.06], [k * .3, 0, .16], [k * .58, 0, .42]], .17, B, [0, 1, 0], '#4a8fd0'))), flat);
  return { group: g, anim(t) { const s = Math.sin(t * 7); tail.rotation.x = s * .45; g.rotation.x = Math.sin(t * 7 - 1.2) * .07; arms.forEach(a => { a.rotation.z = a.userData.k * Math.sin(t * 3.5) * .2; }); E.blink(t); } };
}
// a humpback whale, about eight metres long before it is made bigger
function whale() {
  const g = new T.Group(), B = '#4a6fc0', L = '#eef4ff', lines = [];
  for (let i = -3; i <= 3; i++) lines.push({ c: [i * .2, -.9, -2], r: [.022, .75, 1.5], col: '#b9c9ec', paint: true, soft: .02 });
  const b = blob([{ c: [0, 0, -.9], r: [1.15, 1.05, 2.3], col: B }, { c: [0, -.12, -2.1], r: [.95, .8, 1.35], col: B, k: .5 }, { a: [0, .02, .8], b: [0, .16, 3.2], ra: .85, rb: .27, col: B, k: .7 }, { c: [0, -1.1, -1.7], r: [1.05, .85, 2.2], col: L, paint: true, soft: .12 }, ...lines], [[-1.4, -1.3, -3.7], [1.4, 1.3, 3.7]], 46); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .86, -.12, -2.35, .13, .17, 1.2, INK, '#3b5fd0');
  [-1, 1].forEach(k => { const a = [], f = b.userData.f; for (let i = 0; i <= 10; i++) { const u = i / 10, y = -.42 + .22 * u * u, z = -3.3 + 1.25 * u, p = new T.Vector3(k * 1.6, y, z); for (let q = 0; q < 50; q++) { const d = f(p.x, p.y, p.z); if (d < .004 || k * p.x < 0) break; p.x -= k * Math.max(.005, d * .7); } a.push([p.x + k * .01, y, z]); } add(g, lock(a, .03, () => col(INK), 1, 6), skin, false); });
  add(g, merge([fin([[0, .9, .5], [0, 1.18, .85], [0, 1.2, 1.2]], .26, B, [1, 0, 0]), ...[[-.3, .72, -2.7], [.3, .72, -2.7], [0, .85, -2.4], [-.45, .75, -2.1], [.45, .75, -2.1]].map(p => ball(.07, .06, .07, p[0], p[1], p[2], '#6d90d8', 8))]), flat);
  const arms = [-1, 1].map(k => { const a = group(g, k * .95, -.45, -1.3); a.userData.k = k; add(a, fin([[0, 0, 0], [k * .8, -.15, .3], [k * 1.55, -.25, 1], [k * 1.9, -.25, 1.8]], .36, '#7f9fe0', [0, 1, 0], L), flat); return a; });
  const tail = group(g, 0, .16, 3.1); add(tail, merge([-1, 1].map(k => fin([[0, 0, -.15], [k * .75, .03, .25], [k * 1.5, .1, 1]], .42, B, [0, 1, 0], '#6d90d8'))), flat);
  return { group: g, anim(t) { const s = Math.sin(t * 1.1); tail.rotation.x = s * .35; g.rotation.x = Math.sin(t * 1.1 - 1) * .05; arms.forEach(a => { a.rotation.z = a.userData.k * (Math.sin(t * .9) * .3 - .1); }); E.blink(t); } };
}
// the biggest fish of all, with a wide mouth and white dots in rows
function whaleShark() {
  const g = new T.Group(), B = '#4f86a8', L = '#eef8ff', dots = [];
  for (let i = 0; i < 9; i++) [-.62, -.3, 0, .3, .62].forEach((x, j) => dots.push({ c: [x + (i % 2 ? .1 : -.06), .66 - x * x * .5, -2.4 + i * .52], r: [.09, .5, .09], col: '#dff3ff', paint: true, soft: .03 }));
  const b = blob([{ c: [0, 0, -.7], r: [.98, .78, 2.1], col: B }, { c: [0, .02, -2.2], r: [1.02, .5, .85], col: B, k: .4 }, { a: [0, .05, .7], b: [0, .16, 3.1], ra: .62, rb: .17, col: B, k: .6 }, { c: [0, -.95, -1.3], r: [1, .72, 2.4], col: L, paint: true, soft: .12 }, ...dots], [[-1.25, -1, -3.2], [1.25, 1, 3.5]], 44); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .88, 0, -2.4, .09, .11, 1.25, INK, '#2f6d8f'); smile(g, b, -.12, -3.05, .62);
  add(g, merge([fin([[0, .6, .3], [0, 1.05, .65], [0, 1.3, 1.15]], .34, B, [1, 0, 0]), fin([[0, .32, 1.9], [0, .55, 2.1], [0, .62, 2.35]], .14, B, [1, 0, 0])]), flat);
  const arms = [-1, 1].map(k => { const a = group(g, k * .8, -.3, -1); a.userData.k = k; add(a, fin([[0, 0, 0], [k * .7, -.12, .25], [k * 1.25, -.25, .8]], .34, B, [0, 1, 0], '#7fb0cc'), flat); return a; });
  const tail = group(g, 0, .16, 3); add(tail, merge([fin([[0, 0, -.1], [0, .7, .4], [0, 1.35, 1]], .3, B, [1, 0, 0]), fin([[0, 0, -.1], [0, -.4, .3], [0, -.7, .6]], .22, B, [1, 0, 0])]), flat);
  return { group: g, anim(t) { tail.rotation.y = Math.sin(t * 1.5) * .4; g.rotation.y += Math.sin(t * 1.5 - 1) * .05; arms.forEach(a => { a.rotation.z = a.userData.k * Math.sin(t * .8) * .12; }); E.blink(t); } };
}
function seal() {
  const g = new T.Group(), B = '#8f86a8', L = '#e6def2';
  const b = blob([{ c: [0, 0, 0], r: [.44, .42, .85], col: B }, { c: [0, .16, -.92], r: [.36, .35, .36], col: B, k: .25 }, { c: [0, .06, -1.24], r: [.19, .14, .14], col: L, k: .08 }, { a: [0, -.02, .6], b: [0, 0, 1.2], ra: .27, rb: .12, col: B, k: .25 }, { c: [0, -.42, -.15], r: [.36, .28, .9], col: L, paint: true, soft: .08 }, ...[[.2, .36, .1], [-.25, .33, .3], [.1, .4, .45], [-.1, .42, -.2]].map(p => ({ c: p, r: [.08, .1, .1], col: '#746b90', paint: true, soft: .04 }))], [[-.6, -.55, -1.5], [.6, .65, 1.4]], 38); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .17, .24, -1.2, .1, .125, .4, INK, '#6a5a8c'); add(g, ball(.06, .045, .04, 0, .15, -1.375, INK, 10), skin, false); smile(g, b, .01, -1.3, .085);
  add(g, merge([-1, 1].flatMap(k => [0, 1, 2].map(i => lock([[k * .1, .08 - i * .025, -1.34], [k * .26, .1 - i * .05, -1.32], [k * .4, .07 - i * .07, -1.24]], .008, () => col('#ffffff'), 1, 4, null, 5)))), skin, false);
  const arms = [-1, 1].map(k => { const a = group(g, k * .36, -.16, -.4); a.userData.k = k; add(a, fin([[0, 0, 0], [k * .26, -.1, .14], [k * .44, -.16, .42]], .17, B, [0, 1, .2], '#746b90'), flat); return a; });
  const tail = group(g, 0, 0, 1.15); add(tail, merge([-1, 1].map(k => fin([[0, 0, -.06], [k * .15, 0, .2], [k * .3, .02, .5]], .15, B, [0, 1, 0], '#746b90'))), flat);
  return { group: g, anim(t) { const s = Math.sin(t * 5); tail.rotation.x = s * .4; g.rotation.x = Math.sin(t * 5 - 1.2) * .06; arms.forEach(a => { a.rotation.z = a.userData.k * (Math.sin(t * 2.5) * .35 - .1); }); E.blink(t); } };
}
// the weedy sea dragon, Victoria's own sea animal: long and thin, with purple stripes and leaves growing on it
function seaDragon() {
  const g = new T.Group(), O = '#ff9d4a', V = '#8a4fd0', stripes = []; for (let i = 0; i < 6; i++) stripes.push({ c: [0, .1, -.42 + i * .15], r: [.4, .5, .03], col: V, paint: true, soft: .02 });
  const b = blob([{ c: [0, 0, -.1], r: [.17, .27, .5], col: O }, { a: [0, .12, -.5], b: [0, .4, -.82], ra: .13, rb: .11, col: O, k: .12 }, { c: [0, .45, -.95], r: [.12, .13, .17], col: O, k: .08 }, { a: [0, .42, -1.05], b: [0, .3, -1.55], ra: .055, rb: .05, col: O, k: .05 }, { a: [0, -.02, .35], b: [0, -.12, .95], ra: .12, rb: .07, col: O, k: .15 }, { a: [0, -.12, .95], b: [0, -.02, 1.6], ra: .07, rb: .035, col: O, k: .05 }, { c: [0, -.22, -.1], r: [.13, .12, .45], col: '#ffe08a', paint: true, soft: .05 }, ...stripes], [[-.35, -.45, -1.75], [.35, .7, 1.75]], 48); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .1, .48, -.98, .055, .07, 1.25, INK, '#7a3fc4'), leaf = (x, y, z, dx, dy, dz, l) => fin([[x, y, z], [x + dx * l * .5, y + dy * l * .5, z + dz * l * .5 + .03], [x + dx * l, y + dy * l, z + dz * l]], .085, '#b06ad8', [.6, .3, .7], '#6fcf7a');
  const back = group(g, 0, 0, 0), under = group(g, 0, 0, 0); add(back, merge([leaf(0, .56, -.9, 0, .9, .3, .34), leaf(0, .26, -.2, 0, .9, .4, .42), leaf(0, .2, .25, 0, .8, .6, .38), leaf(0, 0, .85, 0, .9, .3, .32), leaf(0, .02, 1.35, 0, .8, .5, .28)]), flat); add(under, merge([leaf(0, -.24, -.2, 0, -.9, .3, .38), leaf(0, -.2, .2, 0, -.9, .4, .36), leaf(0, -.18, .8, 0, -.8, .5, .3), leaf(0, .25, -.6, 0, -.8, .1, .26)]), flat);
  return { group: g, anim(t) { back.rotation.z = Math.sin(t * 1.8) * .12; under.rotation.z = Math.sin(t * 1.8 + 1) * .14; g.rotation.x = Math.sin(t * 1.1) * .07; E.blink(t); } };
}
function puffer() {
  const g = new T.Group(), Y = '#ffd23d', b = blob([{ c: [0, 0, 0], r: [.72, .68, .72], col: Y }, { c: [0, -.45, -.05], r: [.7, .45, .7], col: '#fffbe6', paint: true, soft: .1 }, { c: [0, -.08, -.62], r: [.2, .15, .2], col: '#ffe27a', k: .1 }, ...[[.3, .55, 0], [-.35, .5, .2], [0, .6, .35], [.4, .4, .4], [-.1, .62, -.2]].map(p => ({ c: p, r: [.13, .13, .13], col: '#e08a2e', paint: true, soft: .04 }))], [[-.85, -.8, -.95], [.85, .8, .85]], 38); add(g, b, skin);
  const s = []; for (let i = 0; i < 46; i++) { const y = 1 - (i + .5) / 23, r = Math.sqrt(1 - y * y), a = i * 2.4; if (Math.sin(a) * r < -.72) continue; const c = new T.ConeGeometry(.045, .24, 6), q = new T.Object3D(); q.up.set(0, 0, 1); c.translate(0, .1, 0); c.rotateX(Math.PI / 2); q.position.set(Math.cos(a) * r * .69, y * .65, Math.sin(a) * r * .69); q.lookAt(q.position.x * 3, q.position.y * 3, q.position.z * 3); q.updateMatrix(); c.applyMatrix4(q.matrix); s.push(tint(c, '#fff3b0')); } add(g, merge(s), skin);
  const E = K.eyes(g, b.userData.f, .34, .2, -.55, .14, .17, .55, INK, '#3f8fd0'), m = add(g, new T.TorusGeometry(.075, .03, 8, 16), soft({ color: '#e0705a', rim: 0 }), false); m.position.set(0, -.08, -.8);
  const fins = [-1, 1].map(k => { const w = group(g, k * .66, -.02, .05); w.userData.k = k; add(w, fin([[0, 0, 0], [k * .2, .02, .08], [k * .34, .04, .2]], .16, '#ffb03a', [.2, 0, 1], '#ffe27a'), flat, false); return w; });
  const tail = group(g, 0, 0, .68); add(tail, fin([[0, 0, -.05], [0, .02, .2], [0, .02, .42]], .2, '#ffb03a', [1, 0, 0], '#ffe27a'), flat);
  return { group: g, anim(t) { fins.forEach(w => { w.rotation.y = w.userData.k * Math.sin(t * 14) * .5; }); tail.rotation.y = Math.sin(t * 8) * .4; E.blink(t); } };
}
function crab() { // walks sideways and stands on y = 0
  const g = new T.Group(), R = '#ff5e4d', b = blob([{ c: [0, .5, 0], r: [.68, .36, .46], col: R }, { c: [0, .32, -.05], r: [.6, .2, .42], col: '#ffc9a8', paint: true, soft: .06 }, ...[-1, 1].map(k => ({ a: [k * .2, .7, -.22], b: [k * .24, 1.05, -.28], ra: .06, rb: .05, col: R, k: .06 })), ...[-1, 1].map(k => ({ c: [k * .24, 1.12, -.28], r: [.15, .16, .15], col: '#ffffff', k: .02, sharp: 60 }))], [[-.85, .05, -.7], [.85, 1.4, .65]], 40); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .24, 1.13, -.4, .075, .1, .05, INK, '#7a3fc4'); smile(g, b, .47, -.4, .15);
  const claws = [-1, 1].map(k => { const c = group(g, k * .62, .52, -.22); c.userData.k = k; add(c, merge([lock([[0, 0, 0], [k * .26, .06, -.12], [k * .34, .34, -.2]], .1, () => col(R), 1, 8), tint(new T.SphereGeometry(.22, 14, 10).translate(k * .34, .5, -.22), R), fin([[k * .26, .58, -.22], [k * .18, .82, -.24], [k * .28, .98, -.24]], .12, R, [0, 0, 1], '#ffb09a'), fin([[k * .44, .58, -.22], [k * .54, .8, -.24], [k * .42, .98, -.24]], .1, R, [0, 0, 1], '#ffb09a')]), skin); return c; });
  const legs = []; [-1, 1].forEach(k => [-.18, .08, .32].forEach((z, i) => { const l = group(g, k * .55, .42, z); l.userData = { k, ph: i * 2 + k }; add(l, lock([[0, 0, 0], [k * .3, .12, 0], [k * .48, -.4, 0]], .07, () => col('#e8483a'), 1, 7), skin); legs.push(l); }));
  return { group: g, anim(t) { legs.forEach(l => { l.rotation.z = Math.sin(t * 13 + l.userData.ph) * .28; }); claws.forEach(c => { c.rotation.z = c.userData.k * (Math.sin(t * 5 + c.userData.k) * .16 - .05); }); E.blink(t); } };
}
// a giant clam: open(0 to 1). It stands on y = 0 and opens towards her
function clam() {
  const g = new T.Group(), half = up => { const N = 40, M = 12, pos = [], rgb = [], idx = [], c = new T.Color(), layer = (off, inside) => { const s = pos.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = (i / N - .5) * 2.7, r = j / M, rib = Math.cos(a * 9), R = r * (1.12 + .1 * rib * r), h = .42 * Math.sin(Math.PI * Math.pow(r, .8)) * .95 + .08 * rib * r; pos.push(Math.sin(a) * R, up * (h * (inside ? .72 : 1) + off), -Math.cos(a) * R + .55); inside ? c.set('#ff9ad0').lerp(col('#8f6bff'), smooth(.55, .95, r)) : c.set('#8b7be0').lerp(col('#d9ccff'), .5 + .5 * rib).lerp(col('#ffffff'), .25 * r); rgb.push(c.r, c.g, c.b); if (i && j) { const p = s + (i - 1) * (M + 1) + j, q = s + i * (M + 1) + j; idx.push(p - 1, q - 1, p, p, q - 1, q); } } }; layer(.02, false); layer(0, true);
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); q.setIndex(idx); q.computeVertexNormals(); return q; };
  const low = group(g, 0, .42, 0), lid = group(g, 0, .42, .55); add(low, half(-1), flat); const u = add(lid, half(1), flat); u.position.z = -.55;
  const pearl = add(g, new T.SphereGeometry(.24, 18, 14), soft({ color: '#fff6ff', roughness: .12, rim: 1.1, rimColor: '#ffc9f0', emissive: '#ffd0f0', emissiveIntensity: .25 }), false); pearl.position.set(0, .42, -.12);
  return { group: g, open(k) { lid.rotation.x = .04 + k * 1.05; pearl.scale.setScalar(.35 + .65 * k); } };
}
function seahorse() {
  const g = new T.Group(), Y = '#ffb347', b = blob([{ c: [0, .1, 0], r: [.26, .4, .3], col: Y }, { a: [0, .4, .05], b: [0, .78, .02], ra: .17, rb: .15, col: Y, k: .15 }, { c: [0, .95, -.06], r: [.2, .21, .26], col: Y, k: .1 }, { a: [0, .88, -.25], b: [0, .84, -.55], ra: .08, rb: .075, col: Y, k: .08 }, { a: [0, -.2, .05], b: [0, -.62, .14], ra: .17, rb: .1, col: Y, k: .15 }, { a: [0, -.62, .14], b: [0, -.88, .02], ra: .1, rb: .08, col: Y, k: .06 }, { a: [0, -.88, .02], b: [0, -.93, -.18], ra: .08, rb: .065, col: Y, k: .04 }, { a: [0, -.93, -.18], b: [0, -.78, -.31], ra: .065, rb: .055, col: Y, k: .03 }, { a: [0, -.78, -.31], b: [0, -.68, -.19], ra: .055, rb: .045, col: Y, k: .02 }, { c: [0, .05, -.28], r: [.2, .42, .14], col: '#fff0c2', paint: true, soft: .06 }], [[-.4, -1.05, -.72], [.4, 1.28, .5]], 36); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .13, .98, -.2, .075, .1, .95, INK, '#a0561f'); add(g, merge([[0, 1.2, -.04], [0, 1.16, .1], [0, 1.04, .22], [0, .8, .22]].map(p => { const c = new T.ConeGeometry(.055, .16, 6); c.translate(p[0], p[1], p[2]); return tint(c, '#ff7f5e'); })), skin);
  const back = group(g, 0, .12, .26); add(back, fin([[0, 0, 0], [0, .06, .18], [0, .02, .34]], .17, '#ff9a6b', [1, 0, 0], '#ffe0a0'), flat);
  return { group: g, anim(t) { back.rotation.y = Math.sin(t * 16) * .5; g.rotation.x = Math.sin(t * 1.6) * .06; E.blink(t); } };
}

// a friendly octopus. The arms are one shape each, so they can wave
function octopus() {
  const g = new T.Group(), O = '#ff7f8f', P = '#ffd0c4', b = blob([{ c: [0, .55, .08], r: [.62, .68, .62], col: O }, { c: [0, .02, 0], r: [.48, .32, .46], col: O, k: .22 }, ...[[.3, 1, .1], [-.32, .92, .2], [0, 1.15, .25], [.12, .8, .55]].map(p => ({ c: p, r: [.14, .14, .14], col: '#e0567a', paint: true, soft: .05 }))], [[-.85, -.45, -.8], [.85, 1.4, .9]], 38); add(g, b, skin);
  const E = K.eyes(g, b.userData.f, .23, .42, -.5, .12, .155, .4, INK, '#7a3fc4'); smile(g, b, .12, -.45, .12);
  const arms = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * TAU, w = group(g, Math.cos(a) * .3, -.1, Math.sin(a) * .3); w.rotation.order = 'YXZ'; w.rotation.y = -a; w.userData.i = i; add(w, merge([lock([[0, .05, 0], [.38, -.16, 0], [.78, -.3, 0], [1.08, -.08, 0], [1.02, .16, 0]], .15, () => col(O), 1, 8, null, 14), ...[.3, .52, .74].map((x, j) => ball(.065, .03, .065, x, -.24 - j * .07, 0, P, 7))]), skin, i % 2 === 0); return w; });
  return { group: g, anim(t) { arms.forEach(w => { w.rotation.z = Math.sin(t * 2.6 + w.userData.i * 1.7) * .22; w.rotation.x = Math.sin(t * 1.9 + w.userData.i) * .18; }); b.scale.y = 1 + Math.sin(t * 2.6) * .03; E.blink(t); } };
}
// a jellyfish: a bell that opens and shuts, a bright heart in the middle and long soft arms
const jellyMat = {}; function jelly(c) {
  c = c || '#ff9ad8'; const M = jellyMat[c] || (jellyMat[c] = { bell: keep(new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false })), heart: keep(new T.MeshBasicMaterial({ color: col(c).lerp(col('#ffffff'), .65) })), arm: keep(new T.MeshBasicMaterial({ color: col(c).lerp(col('#ffffff'), .3), transparent: true, opacity: .75, side: T.DoubleSide })) });
  const g = new T.Group(), bell = group(g), hem = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * 1.75; hem.push(new T.Vector2(Math.sin(a) * .72, Math.cos(a) * .62)); } const sheet = add(bell, new T.LatheGeometry(hem, 22), M.bell, false); sheet.renderOrder = 2;
  add(bell, new T.SphereGeometry(.34, 14, 10).scale(1, .7, 1).translate(0, .2, 0), M.heart, false); [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => { const a = i / 8 * TAU; add(bell, new T.SphereGeometry(.07, 7, 6).translate(Math.cos(a) * .7, -.1, Math.sin(a) * .7), M.heart, false); });
  const arms = [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * TAU, w = group(g, Math.cos(a) * .36, -.05, Math.sin(a) * .36); w.userData.i = i; add(w, lock([[0, 0, 0], [.09, -.4, .04], [-.07, -.8, 0], [.06, -1.25, .05]], .065, () => col('#ffffff'), .5, 5, null, 8), M.arm, false); return w; });
  const h = K.halo(c, 2.7, .5); h.position.y = .2; g.add(h);
  return { group: g, anim(t) { const q = Math.sin(t * 2.4); bell.scale.set(1 + q * .1, 1 - q * .13, 1 + q * .1); arms.forEach(w => { w.rotation.x = Math.sin(t * 2 + w.userData.i) * .22; w.rotation.z = Math.cos(t * 1.7 + w.userData.i * 2) * .2; }); } };
}
function submarine() { // small, round and yellow; it looks along -z
  const g = new T.Group(), Y = '#ffd23d', b = blob([{ c: [0, 0, 0], r: [.78, .74, 1.25], col: Y }, { a: [0, .6, .1], b: [0, 1, .1], ra: .34, rb: .32, col: '#ff8a3d', k: .1 }, { c: [0, -.62, 0], r: [.75, .3, 1.2], col: '#ff8a3d', paint: true, soft: .05 }], [[-1, -.95, -1.45], [1, 1.45, 1.45]], 36); add(g, b, skin);
  const glass = keep(new T.MeshBasicMaterial({ color: '#d9fbff' })), rim = soft({ color: '#8a5a3a' }), win = (x, y, z, ry, s) => { const w = group(g, x, y, z); w.rotation.y = ry; w.scale.setScalar(s); add(w, new T.CircleGeometry(.24, 22), glass, false).position.z = .03; add(w, new T.TorusGeometry(.26, .06, 8, 22), rim, false); };
  [-1, 1].forEach(k => { win(k * .76, .1, -.45, k * Math.PI / 2 + k * .16, 1); win(k * .78, .1, .3, k * Math.PI / 2, 1); }); win(0, .08, -1.24, Math.PI, 1.5);
  add(g, merge([lock([[0, 1.1, .1], [0, 1.5, .1], [0, 1.62, 0], [0, 1.62, -.22]], .07, () => col('#8a5a3a'), 1, 7), fin([[0, .1, 1.05], [0, .5, 1.3], [0, .7, 1.55]], .22, '#ff8a3d', [1, 0, 0]), fin([[0, -.1, 1.05], [0, -.45, 1.3], [0, -.62, 1.55]], .22, '#ff8a3d', [1, 0, 0])]), flat);
  const prop = group(g, 0, 0, 1.35); add(prop, merge([0, 1, 2].map(i => { const a = i / 3 * TAU; return fin([[0, 0, 0], [Math.cos(a) * .22, Math.sin(a) * .22, 0], [Math.cos(a) * .42, Math.sin(a) * .42, 0]], .13, '#c9c3da', [0, 0, 1]); })), flat); const lamp = K.halo('#fff3a8', 1.8, .8); lamp.position.set(0, -.35, -1.35); g.add(lamp);
  return { group: g, anim(t, fast) { prop.rotation.z = t * (fast ? 22 : 4); g.rotation.z = Math.sin(t * 1.1) * .05; } };
}

// ---------- corals and plants: white shapes, coloured copy by copy ----------
const pale = g => paint(g, (v, c) => c.setScalar(.78 + .22 * smooth(0, 1.4, v.y)));
const branch = (() => { const l = [], grow = (x, y, z, dx, dy, dz, r, h, n) => { const a = new T.Vector3(x, y, z), b = new T.Vector3(x + dx * h, y + dy * h, z + dz * h); l.push(lock([[a.x, a.y, a.z], [(a.x + b.x) / 2, (a.y + b.y) / 2 + .03, (a.z + b.z) / 2], [b.x, b.y, b.z]], r * 1.25, () => col('#ffffff'), 1, 5, null, 3), ball(r * 1.05, r * 1.05, r * 1.05, b.x, b.y, b.z, '#ffffff', 5)); if (n) for (let i = 0; i < 3; i++) { const q = i / 3 * TAU + n * 1.3, v = new T.Vector3(dx * .6 + Math.cos(q) * .62, dy * .8 + .35, dz * .6 + Math.sin(q) * .62).normalize(); grow(b.x, b.y, b.z, v.x, v.y, v.z, r * .74, h * .8, n - 1); } }; grow(0, -.1, 0, 0, 1, 0, .16, .55, 2); return pale(merge(l)); })();
const brain = (() => { const g = new T.IcosahedronGeometry(1, 5), p = g.attributes.position, v = new T.Vector3(), rgb = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const q = Math.sin(v.x * 9 + 2.4 * Math.sin(v.y * 7) + 1.7 * Math.sin(v.z * 8)), r = .84 + .05 * q; rgb.push(...[0, 1, 2].map(() => .82 + .18 * q)); p.setXYZ(i, v.x * r, v.y * r * .78 + .35, v.z * r); } g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.set(p.getX(i), (p.getY(i) - .35) / .78, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; })();
const tubes = (() => { const l = [[0, 0, 1.2, .2], [.32, .1, .85, .17], [-.26, .18, .95, .16], [.08, -.3, .7, .16], [-.2, -.2, .55, .14]].map(q => { const g = new T.LatheGeometry([[.7, 0], [.8, .3], [1, .7], [1.12, 1], [.84, 1], [.72, .55], [.6, .3]].map(p => new T.Vector2(p[0] * q[3], p[1] * q[2])), 12); g.translate(q[0], 0, q[1]); return g; }); l.forEach(g => tint(g, '#ffffff')); return pale(merge(l)); })();
const plate = (() => { const l = [[0, .1, 0, .75], [.2, .5, .1, .6], [-.12, .85, -.05, .45]].map(q => { const g = new T.LatheGeometry([[.08, -.35], [.14, -.05], [q[3] * .7, .02], [q[3], .12], [q[3] * .7, .1], [0, .06]].map(p => new T.Vector2(p[0], p[1])), 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > .3) p.setY(i, p.getY(i) + Math.sin(Math.atan2(z, x) * 7) * .05 * r); } g.translate(q[0], q[1], q[2]); g.computeVertexNormals(); return tint(g, '#ffffff'); }); return pale(merge(l)); })();
const fan = (() => { const l = []; for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 1.9, h = 1.35 - Math.abs(a) * .3; l.push(lock([[0, 0, 0], [Math.sin(a) * h * .5, Math.cos(a) * h * .5, .02], [Math.sin(a) * h, Math.cos(a) * h, -.02]], .055, () => col('#ffffff'), .6, 4, null, 4)); } for (let r = 1; r < 5; r++) { const p = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - .5) * 1.9, h = (1.35 - Math.abs(a) * .3) * r / 5; p.push([Math.sin(a) * h, Math.cos(a) * h, 0]); } l.push(lock(p, .03, () => col('#ffffff'), .6, 3, null, 8)); } return pale(merge(l)); })();
const star = blob([...[0, 1, 2, 3, 4].map(i => ({ a: [0, .08, 0], b: [Math.sin(i / 5 * TAU) * .62, .05, -Math.cos(i / 5 * TAU) * .62], ra: .2, rb: .08, col: '#ffffff', k: .08 }))], [[-.85, -.1, -.85], [.85, .36, .85]], 18);
// soft arms and long leaves: these move with the water (kit.bladeMat)
const anemone = (() => { const l = []; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .08 + .42 * Math.sqrt(i / 15), h = .85 - r * .5; l.push(lock([[Math.cos(a) * r * .8, 0, Math.sin(a) * r * .8], [Math.cos(a) * r * 1.2, h * .5, Math.sin(a) * r * 1.2], [Math.cos(a) * r * 1.7, h, Math.sin(a) * r * 1.7]], .105, t => col('#a8a8a8').lerp(col('#ffffff'), smooth(.4, 1, t)), 1, 5, null, 5)); } return merge(l); })();
const kelp = (() => { const l = []; for (let i = 0; i < 7; i++) { const a = i * 2.4, y = i * .13; l.push(lock([[0, y, 0], [Math.cos(a) * .16, y + .18, Math.sin(a) * .16], [Math.cos(a) * .3, y + .3, Math.sin(a) * .3]], .055, t => col('#b8b8b8').lerp(col('#ffffff'), t), .25, 4, null, 4)); } l.push(lock([[0, 0, 0], [.03, .4, .02], [-.02, .8, 0], [.02, 1.15, 0]], .04, () => col('#a8a8a8'), 1, 4, null, 6)); return merge(l); })();
const smallFish = (() => { const b = tint(new T.SphereGeometry(1, 10, 7).scale(.1, .17, .3), '#ffffff'), t = tint(new T.ConeGeometry(.13, .24, 5).rotateX(-Math.PI / 2).scale(.25, 1, 1).translate(0, .01, .36), '#dddddd'), e = [-1, 1].map(k => ball(.02, .035, .035, k * .085, .04, -.17, INK, 6)); return merge([b, t, ...e]); })();

// ---------- water ----------
const bubbleMat = keep(new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tone: { value: col('#e8fdff') } }, vertexShader: 'varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: 'varying vec3 vN, vV; uniform vec3 tone; void main(){ float d = max(dot(vN, vV), 0.), e = pow(1. - d, 2.6), s = smoothstep(.93, .97, dot(vN, normalize(vec3(-.45, .62, .64)))); gl_FragColor = vec4(mix(tone, vec3(1.), s), .05 + .7 * e + .75 * s); }' }));
// bands of light from the surface, laid over a material by its place in the world; none above the height top
function caustics(m, power, top) { m.onBeforeCompile = s => { s.uniforms.uTime = time; s.vertexShader = 'varying vec3 vSea;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea = (modelMatrix * vec4(position, 1.)).xyz;');
  s.fragmentShader = 'varying vec3 vSea; uniform float uTime;\nfloat web(vec2 p){ float t = uTime * .5 + 23., c = 1.; vec2 i = p; for (int n = 1; n < 5; n++) { float q = t * (1. - 3.5 / float(n)); i = p + vec2(cos(q - i.x) + sin(q + i.y), sin(q - i.y) + cos(q + i.x)); c += 1. / length(vec2(p.x / (sin(i.x + q) * 200.), p.y / (cos(i.y + q) * 200.))); } c = c / 4.; return clamp(pow(abs(1.17 - pow(c, 1.4)), 8.), 0., 1.); }\n' + s.fragmentShader.replace('#include <opaque_fragment>', `vec2 sq = mod(vSea.xz * .62, 6.28318) - 250.; outgoingLight += vec3(.75, 1., .95) * web(sq) * ${(power || .5).toFixed(2)}${top ? ` * smoothstep(${top.toFixed(2)}, ${(top - 1.5).toFixed(2)}, vSea.y)` : ''};\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'caustic' + power + '/' + top; return m; }
// a palm for the beach, five metres high, and the bottle with its message
const palm = (() => { const l = [lock([[0, -.3, 0], [.25, 1.6, 0], [.7, 3.4, 0], [1.3, 5, 0]], .3, t => col('#b88a5c').lerp(col('#d9b07c'), .5 + .5 * Math.sin(t * 60)), 1, 7, null, 16)]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, L = 2.3 + (i % 3) * .3, c = Math.cos(a), s = Math.sin(a); l.push(fin([[1.3, 5, 0], [1.3 + c * L * .5, 5.6 - (i % 2) * .15, s * L * .5], [1.3 + c * L, 4.75 - (i % 2) * .4, s * L]], .52, '#3fae5a', [0, 1, 0], '#8fdc5a')); } [0, 1, 2].forEach(i => l.push(ball(.2, .2, .2, 1.3 + Math.cos(i * 2.1) * .25, 4.78, Math.sin(i * 2.1) * .25, '#8a5a3a', 9))); return merge(l); })();
function bottle() {
  const g = new T.Group(), glass = add(g, new T.LatheGeometry([[0, -.62], [.3, -.6], [.34, -.5], [.34, .2], [.26, .42], [.12, .56], [.11, .84], [.14, .88], [.1, .9]].map(p => new T.Vector2(p[0], p[1])), 22), bubbleMat); glass.renderOrder = 3;
  add(g, new T.LatheGeometry([[0, -.6], [.28, -.58], [.32, -.48], [.32, .18], [.24, .4], [.1, .56]].map(p => new T.Vector2(p[0], p[1])), 22), keep(new T.MeshBasicMaterial({ color: '#7fe8b8', transparent: true, opacity: .3, depthWrite: false })), false);
  add(g, new T.CylinderGeometry(.13, .13, .8, 14), soft({ color: '#fff0c4' })).position.y = -.12; add(g, new T.CylinderGeometry(.138, .138, .1, 14), soft({ color: '#ff5e6e' })).position.y = -.12;
  const cork = add(g, new T.CylinderGeometry(.11, .09, .24, 12), soft({ color: '#c08a5a' })); cork.position.y = .96; return { group: g, cork };
}
const ringMat = keep(bubbleMat.clone()); ringMat.uniforms.tone.value = col('#ff9fe0'); ringMat.fragmentShader = ringMat.fragmentShader.replace('.05 + .7 * e', '.42 + .5 * e');
// the big bubble of the deep camp: bright at the edge and near the sea floor, and thin at the top; seen from the inside as well
const domeMat = keep(new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 vN, vV; varying float vY; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); vY = normalize(position).y; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'varying vec3 vN, vV; varying float vY; void main(){ float d = abs(dot(vN, vV)), e = pow(1. - d, 2.2), low = 1. - smoothstep(0., .3, vY), s = smoothstep(.93, .97, dot(vN, normalize(vec3(-.45, .62, .64)))); gl_FragColor = vec4(mix(vec3(.62, .86, 1.), vec3(1., .86, .97), vY), .06 + .6 * e + .28 * low + .3 * s); }' }));
const bubbleTex = K.canvasTex(64, 64, g => { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 26, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(23, 22, 7, 5, -.7, 0, TAU); g.fill(); });
return { octopus, jelly, submarine, domeMat, clownfish, turtle, stingray, manta, dolphin, whale, whaleShark, seal, seaDragon, bottle, puffer, crab, clam, seahorse, corals: { branch, brain, tubes, plate, fan, star, anemone, kelp, smallFish, palm }, bubbleMat, ringMat, bubbleTex, caustics };
}
if (typeof module !== 'undefined') module.exports = createSea3D;
