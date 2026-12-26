// Shared 3D parts for the story scenes (story3d.js) and Unicorn Scouts (scouts.js): soft materials, the unicorn, the
// friends, trees, grass, flowers, sky and light, so that both look like one world. Needs three-2.min.js.
//
// createKit3D(opts) -> kit      opts.rnd: a random function, so a trail can be the same every time
//   kit.time.value              seconds; raise it every frame, it moves the leaves and the grass
//   kit.unicorn({mane, horn, acc, scarf}) -> {group, rig, neck, head, tail, legs, wings, blink(t), face(pose)}; it looks towards -z
//   kit.dispose()               frees what the kit made
function createKit3D(opts) {
const T = THREE, rnd = (opts && opts.rnd) || Math.random, time = { value: 0 }, trash = [];
const keep = o => { trash.push(o); return o; }, pick = a => a[Math.floor(rnd() * a.length)], TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const col = c => new T.Color(c), grad = (list, t) => { const p = clamp(t, 0, 1) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(p)); return list.length < 2 ? col(list[0]) : col(list[i]).lerp(col(list[i + 1]), p - i); };

// ---------- materials ----------
// soft: matt like a plush toy, with a light edge where the surface turns away
const mats = {};
function soft(o) {
  o = Object.assign({ color: '#ffffff', roughness: .72, metalness: 0, rim: .35, rimColor: '#fff0fb' }, o); const key = JSON.stringify(o); if (mats[key]) return mats[key];
  const { rim, rimColor, ...rest } = o, m = keep(new T.MeshStandardMaterial(rest)), rc = col(rimColor);
  m.onBeforeCompile = s => { s.uniforms.uRim = { value: rc.clone().multiplyScalar(rim) }; s.fragmentShader = 'uniform vec3 uRim;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float rimK = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); outgoingLight += uRim * rimK * (.35 + .65 * clamp(normal.y * .5 + .6, 0., 1.));\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'soft'; return mats[key] = m;
}
// leafy: for grass and leaves. The light comes from the shape of the whole crown, and the wind moves the tips
function leafy(o, wind, byHeight) {
  const m = keep(new T.MeshLambertMaterial(Object.assign({ vertexColors: true, side: T.DoubleSide }, o)));
  m.onBeforeCompile = s => { s.uniforms.uTime = time; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vec3 wp = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz;
#else
vec3 wp = (modelMatrix * vec4(position, 1.)).xyz;
#endif
float sway = ${wind.toFixed(3)} * ${byHeight ? 'position.y * position.y' : '1.'}; transformed.x += sway * (sin(uTime * 1.6 + wp.x * .35 + wp.z * .27) + .4 * sin(uTime * 4.1 + wp.x * 2.3 + wp.y)); transformed.z += sway * .6 * cos(uTime * 1.3 + wp.z * .4 + wp.x * .2);`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  m.customProgramCacheKey = () => 'leafy' + wind + !!byHeight; return m;
}

// ---------- shapes ----------
const paint = (g, f) => { const p = g.attributes.position, a = new Float32Array(p.count * 3), c = new T.Color(), v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = f(v, c); (r || c).toArray(a, i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
const tint = (g, c) => paint(g, (v, o) => o.set(c));
// joins shapes into one, so they cost one draw call. Every shape needs colours; uv is kept when all have it
function merge(list) {
  let n = 0, k = 0; list = list.map(g => { if (!g.index) { const a = new Uint32Array(g.attributes.position.count); a.forEach((_, i) => { a[i] = i; }); g.setIndex(new T.BufferAttribute(a, 1)); } n += g.attributes.position.count; k += g.index.count; return g; });
  const names = [['position', 3], ['normal', 3], ['color', 3]].concat(list.every(g => g.attributes.uv) ? [['uv', 2]] : []), out = new T.BufferGeometry(), idx = new Uint32Array(k);
  names.forEach(([name, s]) => { const a = new Float32Array(n * s); let at = 0; list.forEach(g => { a.set(g.attributes[name].array, at); at += g.attributes[name].count * s; }); out.setAttribute(name, new T.BufferAttribute(a, s)); });
  let at = 0, base = 0; list.forEach(g => { for (let i = 0; i < g.index.count; i++) idx[at++] = g.index.array[i] + base; base += g.attributes.position.count; g.dispose(); }); out.setIndex(new T.BufferAttribute(idx, 1)); return out;
}
const ball = (rx, ry, rz, x, y, z, c, n) => { const g = new T.SphereGeometry(1, n || 18, Math.round((n || 18) * .7)); g.scale(rx, ry, rz); g.translate(x || 0, y || 0, z || 0); g.computeVertexNormals(); return tint(g, c || '#ffffff'); };

// blob: rounded parts melted into one smooth skin. parts: {c:[x,y,z], r:[rx,ry,rz] , rot:[x,y,z]} or {a, b, ra, rb}, each with
// col; k is how softly it melts in; paint: true only colours the skin, it adds no shape
function blob(parts, size, res) {
  const inv = new T.Matrix4(), e = new T.Object3D(), P = parts.map(p => { p = Object.assign({ k: .1 }, p); p.rgb = col(p.col || '#ffffff'); if (p.rot) { e.position.set(...p.c); e.rotation.set(...p.rot); e.updateMatrix(); p.m = inv.copy(e.matrix).invert().elements.slice(); } return p; });
  const dist = (p, x, y, z) => {
    if (p.a) { const ax = p.a[0], ay = p.a[1], az = p.a[2], bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az, h = clamp(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz), 0, 1); return Math.hypot(x - ax - bx * h, y - ay - by * h, z - az - bz * h) - (p.ra + (p.rb - p.ra) * h); }
    let u, v, w; if (p.m) { const m = p.m; u = m[0] * x + m[4] * y + m[8] * z + m[12]; v = m[1] * x + m[5] * y + m[9] * z + m[13]; w = m[2] * x + m[6] * y + m[10] * z + m[14]; } else { u = x - p.c[0]; v = y - p.c[1]; w = z - p.c[2]; }
    const r = p.r, k0 = Math.hypot(u / r[0], v / r[1], w / r[2]), k1 = Math.hypot(u / (r[0] * r[0]), v / (r[1] * r[1]), w / (r[2] * r[2])); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
  };
  const solid = P.filter(p => !p.paint), coat = P.filter(p => p.paint);
  const f = (x, y, z) => { let d = 9; for (const p of solid) { const q = dist(p, x, y, z); const h = Math.max(p.k - Math.abs(d - q), 0) / p.k; d = Math.min(d, q) - h * h * p.k * .25; } return d; };
  const [lo, hi] = size, step = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / (res || 44), n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / step) + 1), id = (i, j, k) => i + n[0] * (j + n[1] * k), F = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) F[id(i, j, k)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  const at = new Int32Array(F.length).fill(-1), pos = [], idx = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map(q => F[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); let s = 0; c.forEach(v => { if (v < 0) s++; }); if (!s || s === 8) continue; let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); m++; }
    at[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / m) * step, lo[1] + (j + y / m) * step, lo[2] + (k + z / m) * step);
  }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const a = F[id(i, j, k)] < 0;
    [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]].forEach(([d, u, v]) => { const b = F[id(i + d[0], j + d[1], k + d[2])] < 0; if (a === b) return; const q = (s, t) => at[id(i - u[0] * s - v[0] * t, j - u[1] * s - v[1] * t, k - u[2] * s - v[2] * t)], A = q(1, 1), B = q(0, 1), C = q(0, 0), D = q(1, 0); if (Math.min(A, B, C, D) < 0) return; if (a) idx.push(A, B, C, A, C, D); else idx.push(A, C, B, A, D, C); }); }
  const nor = new Float32Array(pos.length), rgb = new Float32Array(pos.length), h = step * .4, c = new T.Color();
  for (let i = 0; i < pos.length; i += 3) { let x = pos[i], y = pos[i + 1], z = pos[i + 2];
    for (let q = 0; q < 2; q++) { const gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h), l = Math.hypot(gx, gy, gz) || 1; nor[i] = gx / l; nor[i + 1] = gy / l; nor[i + 2] = gz / l; if (!q) { const d = clamp(f(x, y, z), -step, step); pos[i] = x -= gx / l * d; pos[i + 1] = y -= gy / l * d; pos[i + 2] = z -= gz / l * d; } }
    let w = 0; c.setRGB(0, 0, 0); for (const p of solid) { const k = Math.exp(-Math.max(0, dist(p, x, y, z)) * (p.sharp || 26)); w += k; c.r += p.rgb.r * k; c.g += p.rgb.g * k; c.b += p.rgb.b * k; } c.multiplyScalar(1 / w);
    for (const p of coat) c.lerp(p.rgb, (p.most || 1) * smooth(p.soft || .06, -(p.soft || .06), dist(p, x, y, z))); c.toArray(rgb, i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(rgb, 3)); g.setIndex(idx); g.userData.f = f; return g;
}
// one lock of hair along a curve: thick in the middle, a point at the end, with fine grooves
function lock(pts, r, colourOf, flat, sides, thin) {
  const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), N = 18, M = sides || 10, fr = curve.computeFrenetFrames(N, false), pos = [], rgb = [], idx = [], v = new T.Vector3();
  // thin: the direction in which a flat one, such as a feather, is thin
  if (thin) for (let i = 0; i <= N; i++) { const q = new T.Vector3(...thin); q.addScaledVector(fr.tangents[i], -q.dot(fr.tangents[i])).normalize(); fr.normals[i].copy(q); fr.binormals[i].crossVectors(fr.tangents[i], q); }
  for (let i = 0; i <= N; i++) { const t = i / N, c = colourOf(t), p = curve.getPoint(t), R = r * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .84)), .75) * (1 - .15 * t) + .002;
    for (let j = 0; j < M; j++) { const a = j / M * TAU + (thin ? 0 : t * 1.6), q = R * (1 + .1 * Math.cos(a * 4)); v.copy(p).addScaledVector(fr.normals[i], Math.cos(a) * q * (flat || .75)).addScaledVector(fr.binormals[i], Math.sin(a) * q); pos.push(v.x, v.y, v.z); const s = .93 + .1 * Math.cos(a * 4); rgb.push(c.r * s, c.g * s, c.b * s); if (i) { const b = (i - 1) * M, d = i * M, k = (j + 1) % M; idx.push(b + j, b + k, d + j, b + k, d + k, d + j); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); g.setIndex(idx); g.computeVertexNormals();
  // the sides may come out inside out, depending on the curve: check with the first ring
  const no = g.attributes.normal, mid = 9 * M, c0 = curve.getPoint(9 / N); v.set(pos[mid * 3], pos[mid * 3 + 1], pos[mid * 3 + 2]).sub(c0); if (v.x * no.getX(mid) + v.y * no.getY(mid) + v.z * no.getZ(mid) < 0) { for (let i = 0; i < idx.length; i += 3) { const s = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = s; } g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const add = (par, g, m, shadow) => { const o = new T.Mesh(g, m); o.castShadow = shadow !== false; o.receiveShadow = shadow !== false; par.add(o); return o; };

// ---------- eyes ----------
const eyeTex = (dark, light) => canvasTex(128, 160, (g, w, h) => {
  g.fillStyle = dark; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(w / 2, h * .8, 4, w / 2, h * .66, h * .42); q.addColorStop(0, light); q.addColorStop(1, dark); g.fillStyle = q; g.beginPath(); g.ellipse(w / 2, h * .64, w * .38, h * .31, 0, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(w * .38, h * .29, w * .125, h * .115, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(w * .66, h * .66, w * .075, 0, TAU); g.fill(); g.beginPath(); g.arc(w * .33, h * .58, w * .035, 0, TAU); g.fill(); });
// painted on a patch that follows the skin, so no part of the eye sinks into the head
function eyes(head, skin, x, y, z, rx, ry, yaw, dark, light, lash) {
  const map = eyeTex(dark, light), mat = keep(new T.MeshBasicMaterial({ map, toneMapped: false, side: T.DoubleSide })), line = keep(new T.MeshBasicMaterial({ color: dark })), list = [];
  [-1, 1].forEach(k => { const e = new T.Group(); e.position.set(k * x, y, z); e.rotation.set(-.06, -k * yaw, 0); head.add(e);
    e.updateMatrix(); const N = 7, M = 28, pos = [], uv = [], idx = [], v = new T.Vector3(), out = new T.Vector3(0, 0, -1).applyQuaternion(e.quaternion), back = e.matrix.clone().invert();
    const wrap = (u, w, lift) => { v.set(u, w, -.35).applyMatrix4(e.matrix); for (let q = 0; q < 24; q++) { const d = skin(v.x, v.y, v.z); if (d < .001) break; v.addScaledVector(out, -d * .8); } return v.addScaledVector(out, lift).applyMatrix4(back); };
    for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) { const R = i / N, a = j / M * TAU, c = Math.cos(a) * R, s = Math.sin(a) * R; wrap(c * rx, s * ry, .006 + .024 * (1 - R * R)); pos.push(v.x, v.y, v.z); uv.push(.5 - c * .5, .5 + s * .5); if (i) { const b = (i - 1) * M, d = i * M, n = (j + 1) % M; idx.push(b + j, d + j, b + n, b + n, d + j, d + n); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const open = add(e, g, mat, false);
    const arc = up => { const a = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * 2 - 1; a.push(wrap(t * rx, (up ? 1 : -1) * (1 - t * t) * ry * .5, .012).clone()); } const m = add(e, new T.TubeGeometry(new T.CatmullRomCurve3(a), 12, rx * .13, 6), line, false); m.visible = false; return m; };
    if (lash) [0, 1, 2].forEach(i => { const a = .5 + i * .38, m = add(e, new T.ConeGeometry(rx * .1, rx * .62, 6), line, false); m.position.copy(wrap(k * Math.cos(a) * rx * 1.14, Math.sin(a) * ry * 1.14, .012)); m.rotation.z = k * (a - Math.PI / 2 - .1); });
    list.push({ open, shut: arc(false), glad: arc(true) }); });
  let mode = '', next = 2 + rnd() * 3;
  return { face(m) { mode = m; list.forEach(e => { e.open.visible = !m; e.shut.visible = m === 'sleep'; e.glad.visible = m === 'glad'; }); }, blink(t) { if (mode) return; if (t > next + .16) next = t + 2 + rnd() * 3.6; const k = t > next ? Math.max(.08, Math.abs((t - next) / .08 - 1)) : 1; list.forEach(e => e.open.scale.y = k); } };
}

// ---------- the unicorn ----------
const flowerHead = (x, y, z, c, s, rx, ry) => { const l = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; l.push(ball(.052, .052, .024, Math.cos(a) * .055, Math.sin(a) * .055, 0, c, 9)); } l.push(ball(.036, .036, .03, 0, 0, -.018, c === '#ffd84d' ? '#ff8f3d' : '#ffd84d', 9)); const g = merge(l); g.scale(s, s, s); g.rotateX(rx || 0); g.rotateY(ry || 0); g.translate(x, y, z); return g; };
function unicorn(o) {
  const W = '#fff9ff', HOOF = '#b98af0', group = new T.Group(), rig = new T.Group(), neck = new T.Group(), head = new T.Group(), tail = new T.Group(), has = k => (o.acc || []).includes(k), hair = t => { const c = grad(o.mane, t), h = {}; c.getHSL(h); return c.setHSL(h.h, Math.min(1, h.s * 1.15), h.l * .86); }, fur = soft({ vertexColors: true, roughness: .62, rim: .4 }), silk = soft({ vertexColors: true, roughness: .42, rim: .3 });
  group.add(rig); rig.add(neck, tail); neck.add(head);
  add(rig, blob([{ c: [0, 1.13, -.26], r: [.43, .47, .44], col: W }, { c: [0, 1.08, .14], r: [.45, .43, .55], col: W, k: .2 }, { c: [0, 1.15, .5], r: [.46, .47, .4], col: W, k: .2 }, { a: [0, 1.3, -.4], b: [0, 1.62, -.62], ra: .34, rb: .26, col: W, k: .2 }, ...[-1, 1].flatMap(k => [{ a: [k * .25, .95, -.4], b: [k * .25, .72, -.42], ra: .2, rb: .165, col: W, k: .12 }, { a: [k * .25, .98, .55], b: [k * .26, .72, .58], ra: .24, rb: .165, col: W, k: .12 }]), { c: [0, .72, .1], r: [.4, .2, .7], col: '#eadcff', paint: true, soft: .12, most: .7 }], [[-.62, .45, -1], [.62, 1.95, 1.05]], 46), fur);
  const legGeo = keep(blob([{ a: [0, .04, 0], b: [0, -.55, 0], ra: .17, rb: .15, col: W }, { c: [0, -.62, -.01], r: [.185, .1, .19], col: W, k: .08 }, { c: [0, -.74, -.02], r: [.2, .12, .215], col: HOOF, k: .03, sharp: 60 }, { c: [0, -.86, 0], r: [.3, .06, .3], col: '#9a68d8', paint: true, soft: .05 }], [[-.26, -.92, -.28], [.26, .26, .26]], 30));
  const legs = [[-.25, -.42, 0], [.25, -.42, 1], [-.26, .58, 1], [.26, .58, 0]].map(l => { const g = new T.Group(); g.position.set(l[0], .86, l[1]); add(g, legGeo, fur); g.userData.phase = l[2] * Math.PI; rig.add(g); return g; });
  neck.position.set(0, 1.35, -.5); head.position.set(0, .82, -.32);
  add(neck, blob([{ a: [0, -.12, .06], b: [0, .56, -.22], ra: .35, rb: .27, col: W }], [[-.45, -.55, -.6], [.45, .95, .5]], 26), fur);
  const skin = blob([{ c: [0, .03, .05], r: [.5, .47, .47], col: W }, { c: [0, -.13, -.33], r: [.32, .255, .3], col: W, k: .26 }, ...[-1, 1].flatMap(k => [{ c: [k * .28, -.13, -.14], r: [.21, .2, .22], col: W, k: .16 }, { c: [k * .33, .54, .06], r: [.125, .27, .075], rot: [.1, -k * .25, -k * .3], col: W, k: .07 }, { c: [k * .345, .55, -.03], r: [.07, .18, .06], rot: [.1, -k * .25, -k * .3], col: '#ff9fc8', paint: true, soft: .025 }, { c: [k * .43, -.15, -.24], r: [.12, .085, .16], col: '#ff8fbe', paint: true, soft: .07, most: .8 }]), { c: [0, -.2, -.6], r: [.3, .2, .24], col: '#ffd3e6', paint: true, soft: .09, most: .9 }], [[-.72, -.55, -.75], [.72, .95, .62]], 56); add(head, skin, fur);
  const E = eyes(head, skin.userData.f, .255, .035, -.4, .125, .172, .5, '#2c1758', '#a565ff', true), dark = soft({ color: '#7a3f78', rim: 0 });
  [-1, 1].forEach(k => add(head, ball(.026, .02, .016, k * .1, -.12, -.612, '#fff', 8), dark, false));
  { const a = []; for (let i = 0; i <= 10; i++) { const t = i / 5 - 1; a.push(new T.Vector3(t * .15, -.265 + t * t * .075, -.592 + t * t * .05)); } add(head, new T.TubeGeometry(new T.CatmullRomCurve3(a), 14, .017, 6), soft({ color: '#c0487a', rim: 0 }), false); }
  { // the horn: a cone with a groove that winds up it
    const N = 48, M = 20, pos = [], rgb = [], idx = [], H = .82; for (let i = 0; i <= N; i++) { const t = i / N, c = grad(o.horn, t).lerp(col('#ffffff'), o.horn.length > 1 ? .08 : .3 * t); for (let j = 0; j <= M; j++) { const a = j / M * TAU, w = .5 + .5 * Math.cos(a - t * TAU * 3.4), r = (.125 * (1 - t) + .008) * (.84 + .2 * Math.pow(w, .6)); pos.push(Math.cos(a) * r, t * H, Math.sin(a) * r); const s = .8 + .25 * w; rgb.push(c.r * s, c.g * s, c.b * s); if (i && j) { const b = (i - 1) * (M + 1) + j, d = i * (M + 1) + j; idx.push(b - 1, d - 1, b, b, d - 1, d); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); g.setIndex(idx); g.computeVertexNormals(); const h = add(head, g, soft({ vertexColors: true, roughness: .24, metalness: .25, rim: .6, emissive: '#ffb84d', emissiveIntensity: .12 })); h.position.set(0, .42, -.24); h.rotation.x = -.3; }
  const wave = (a, b, s, side, out) => { const p = []; for (let i = 0; i <= 5; i++) { const t = i / 5; p.push([mix(a[0], b[0], t) + side * Math.sin(t * Math.PI) * out + Math.sin(t * 7 + s) * .03, mix(a[1], b[1], t) + Math.sin(t * Math.PI) * .05, mix(a[2], b[2], t) + Math.sin(t * Math.PI) * out * .6 + Math.cos(t * 6 + s) * .04]); } return p; };
  const shade = c => t => hair(clamp(c + t * .22, 0, 1)).lerp(col('#ffffff'), .05 * Math.sin(t * Math.PI)), locks = [];
  // the fringe, then the mane down both sides of the neck
  [[[0, .5, -.05], [-.42, .12, -.4], -1, .16, .15, 0], [[.02, .52, -.08], [.36, .2, -.42], 1, .13, .13, .1], [[-.02, .5, -.12], [-.13, .17, -.56], -1, .04, .115, .06]].forEach((q, i) => locks.push(lock(wave(q[0], q[1], i, q[2], q[3]), q[4], shade(q[5]))));
  for (let i = 0; i < 9; i++) { const t = i / 8, k = i % 2 ? 1 : -1, y = .5 - t * 1.05, z = .12 + Math.sin(t * 2.2) * .3; locks.push(lock(wave([0, y, z], [k * (.4 + .08 * Math.sin(i * 2)), y - .62 - .1 * (i % 3), z + .2 - .12 * t], i * 1.7, k, .2), .165 - .03 * t, shade(t * .8))); }
  for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * 2.5; locks.push(lock([[Math.sin(a) * .1, .5, .08], [Math.sin(a) * .36, .38, .3 + .14 * Math.cos(a)], [Math.sin(a) * .48, .02, .34 + .2 * Math.cos(a)], [Math.sin(a) * .42, -.42 - .1 * (i % 2), .3 + .28 * Math.cos(a)]], .15, shade(.02 + .1 * (i % 3)))); }
  for (let i = 0; i < 6; i++) { const t = i / 5; locks.push(lock(wave([0, .52 - t * 1.0, .16 + Math.sin(t * 2.2) * .3], [Math.sin(i * 2.4) * .12, -.12 - t * .95, .62 + .1 * Math.sin(i)], i, 0, .22), .175 - .02 * t, shade(.08 + t * .8))); }
  add(head, merge(locks), silk);
  tail.position.set(0, 1.32, .82); const tl = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = Math.cos(a) * .17, z = Math.sin(a) * .12, l = .95 + .12 * (i % 3); tl.push(lock([[x * .15, 0, -.06], [x * .5, .13 + z * .3, .2], [x * 1.1, .02 + z, .46 + z * .6], [x * 1.3, -.34, .62 + z], [x * 1.1, -.66 * l, .64 + z * 1.2], [x * .5 + .06, -.95 * l, .86 + z * .6]], .125, t => hair(clamp(t * .8 + i / 7 * .2, 0, 1)).lerp(col('#ffffff'), .05 * Math.sin(t * Math.PI)))); } add(tail, merge(tl), silk);
  if (o.scarf) { const c = '#7a3fc4', g = [new T.TorusGeometry(.35, .085, 10, 26)]; g[0].rotateX(Math.PI / 2 - .3); g[0].translate(0, .06, -.03); tint(g[0], c); [-1, 1].forEach(k => g.push(lock([[k * .02, -.1, -.4], [k * .1, -.24, -.47], [k * .19, -.46, -.45]], .09, () => col('#9a5fe0'), .4))); g.push(ball(.075, .075, .07, 0, -.08, -.42, '#ffd84d', 12)); const back = new T.ConeGeometry(.3, .5, 3); back.scale(1, 1, .25); back.rotateX(2.4); back.translate(0, -.1, .38); g.push(tint(back, '#9a5fe0')); add(neck, merge(g), silk); }
  if (has('saddle')) { // a blanket that lies over her back, with a gold edge
    const A = 26, B = 10, pos = [], rgb = [], idx = [], gold = col('#ffcf3d'), cloth = col('#8f3fe0'), pink = col('#c55cf5'); for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const a = (i / A - .5) * 3.7, z = j / B - .5, edge = i < 2 || i > A - 2 || j < 1 || j > B - 1, q = .012 * Math.sin(a * 9); pos.push(Math.sin(a) * (.525 + q), 1.11 + Math.cos(a) * .49, .14 + z * .58); (edge ? gold : (i + j) % 6 === 0 ? pink : cloth).toArray(rgb, rgb.length); if (i && j) { const p = (i - 1) * (B + 1) + j, n = i * (B + 1) + j; idx.push(p - 1, p, n - 1, p, n, n - 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); g.setIndex(idx); g.computeVertexNormals(); add(rig, g, soft({ vertexColors: true, roughness: .8, side: T.DoubleSide }));
    add(rig, merge([ball(.2, .07, .24, 0, 1.6, .14, '#6b25b0', 18), ball(.17, .1, .07, 0, 1.65, .36, '#6b25b0', 14)]), silk); }
  if (has('crown')) { const l = []; ['#ffd84d', '#ff6fae', '#ffffff', '#6ea8ff', '#ffa64d', '#ff6fae', '#ffd84d'].forEach((c, i) => { const a = Math.PI * (i / 6) - Math.PI / 2; l.push(flowerHead(Math.sin(a) * .47, .33 + Math.cos(a) * .19, -.2 - Math.cos(a) * .14, c, 1.35, .5, -a * .7)); if (i) { const b = a - Math.PI / 12; l.push(ball(.06, .03, .035, Math.sin(b) * .48, .32 + Math.cos(b) * .18, -.17 - Math.cos(b) * .14, '#5cbf6a', 8)); } }); add(head, merge(l), silk); }
  const wings = has('wings') ? [-1, 1].map(k => { const w = new T.Group(), l = []; w.position.set(k * .36, 1.42, .04); w.userData.k = k; for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const t = i / (5 - r), len = (1.12 - r * .27) * (1 - .34 * t), a = .95 - t * 1.25, back = .1 + t * .55, c = r === 0 ? '#e3d0ff' : r === 1 ? '#f3e8ff' : '#ffffff', g = lock([[0, 0, 0], [k * len * .35 * Math.cos(a), len * .35 * Math.sin(a) + .07, back * .4], [k * len * .75 * Math.cos(a), len * .75 * Math.sin(a) + .08, back * .8], [k * len * Math.cos(a), len * Math.sin(a), back]], .155 - r * .012, q => col(c).lerp(hair(.2 + t * .7), r === 0 ? .55 * q * q : .12 * q), .22, 10, [k * -.5, .1, 1]); g.translate(k * r * .015, r * .02, -r * .035); l.push(g); } const wm = add(w, merge(l), silk); wm.receiveShadow = false; rig.add(w); return w; }) : [];
  return { group, rig, neck, head, tail, legs, wings, blink: E.blink, face: E.face };
}

// ---------- friends ----------
// Each looks towards -z and stands on y = 0. Friends without a model here are shown as their drawing.
const FRIENDS = {
  pip(mood) { const O = '#ff8a2e', C = '#fff3e2', B = '#5a3326', group = new T.Group(), body = new T.Group(), head = new T.Group(), tail = new T.Group(), fur = soft({ vertexColors: true, roughness: .7, rim: .35, rimColor: '#ffe2b8' }); group.add(body); body.add(head, tail);
    add(body, blob([{ c: [0, .5, .12], r: [.33, .42, .32], col: O }, { c: [0, .3, .2], r: [.38, .3, .34], col: O, k: .15 }, { c: [0, .55, -.16], r: [.2, .3, .16], col: C, paint: true, soft: .06 }, ...[-1, 1].flatMap(k => [{ a: [k * .16, .5, -.12], b: [k * .16, .1, -.2], ra: .115, rb: .1, col: O, k: .08 }, { c: [k * .16, .07, -.25], r: [.115, .08, .15], col: B, k: .05 }, { c: [k * .16, .06, -.22], r: [.16, .16, .22], col: B, paint: true, soft: .05 }, { c: [k * .33, .12, .06], r: [.16, .12, .24], col: O, k: .1 }])], [[-.62, -.06, -.5], [.62, 1.05, .62]], 46), fur);
    head.position.set(0, 1.18, -.08); const skin = blob([{ c: [0, 0, 0], r: [.49, .41, .4], col: O }, { c: [0, -.14, -.32], r: [.2, .145, .23], col: C, k: .16 }, ...[-1, 1].flatMap(k => [{ c: [k * .33, .4, .03], r: [.16, .3, .07], rot: [0, -k * .2, -k * .34], col: O, k: .08 }, { c: [k * .34, .42, -.05], r: [.09, .19, .06], rot: [0, -k * .2, -k * .34], col: '#ffd9c2', paint: true, soft: .025 }, { c: [k * .43, .66, .03], r: [.12, .13, .12], col: B, paint: true, soft: .04 }, { c: [k * .33, -.17, -.2], r: [.23, .19, .24], col: C, k: .1 }, { c: [k * .33, -.2, -.22], r: [.25, .16, .27], col: C, paint: true, soft: .05 }, { c: [k * .4, -.08, -.32], r: [.09, .06, .1], col: '#ffa08c', paint: true, soft: .05, most: .7 }])], [[-.78, -.52, -.68], [.78, .86, .5]], 54); add(head, skin, fur);
    add(head, ball(.062, .045, .045, 0, -.08, -.55, '#fff', 12), soft({ color: '#3a2030', roughness: .3 }), false);
    { const a = [], s = mood === 'worried' ? -1 : 1; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; a.push(new T.Vector3(t * .075, -.205 + s * t * t * .035, -.515 + t * t * .02)); } add(head, new T.TubeGeometry(new T.CatmullRomCurve3(a), 10, .012, 6), soft({ color: '#7a3430', rim: 0 }), false); }
    if (mood === 'worried') { [-1, 1].forEach(k => { const b = add(head, lock([[k * .1, .26, -.4], [k * .19, .25, -.38], [k * .28, .19, -.345]], .025, () => col(B), .6), fur, false); b.renderOrder = 1; }); const p = add(head, ball(.035, .05, .03, .3, -.13, -.375, '#fff', 10), soft({ color: '#7fd4ff', roughness: .1, rim: .8 }), false); p.name = 'tear'; }
    const E = eyes(head, skin.userData.f, .205, .045, -.35, .092, .128, .45, '#35180f', '#d9813a', false);
    const sc = new T.TorusGeometry(.27, .075, 10, 24); sc.rotateX(Math.PI / 2); sc.translate(0, .84, 0); add(body, merge([tint(sc, '#38b6a5'), lock([[.12, .82, -.24], [.17, .68, -.32], [.18, .46, -.31]], .085, () => col('#2fa595'), .45)]), soft({ vertexColors: true, roughness: .85 }));
    if (mood === 'worried') { const w = new T.CylinderGeometry(.12, .115, .13, 16); w.translate(.16, .2, -.19); const x = [tint(w, '#ffffff'), tint(new T.BoxGeometry(.07, .024, .02).translate(.16, .2, -.312), '#ff6f8f'), tint(new T.BoxGeometry(.024, .07, .02).translate(.16, .2, -.312), '#ff6f8f')]; add(body, merge(x), soft({ vertexColors: true, roughness: .9 })); }
    tail.position.set(0, .22, .42); add(tail, blob([{ a: [0, 0, -.05], b: [.22, .06, .2], ra: .1, rb: .16, col: O }, { c: [.42, .24, .26], r: [.2, .28, .19], rot: [0, 0, -.5], col: O, k: .16 }, { c: [.55, .52, .22], r: [.14, .24, .14], rot: [0, 0, -.15], col: C, k: .14 }], [[-.3, -.25, -.3], [.9, .95, .6]], 34), fur);
    return { group, body, head, tail, blink: E.blink, face: E.face, height: 1.75 }; }
};

// ---------- plants ----------
const leafTex = canvasTex(128, 128, (g, w) => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 6 + i * 2.9, s = 235 - (i % 4) * 14; g.save(); g.translate(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); g.rotate(a + .5); g.fillStyle = `rgb(${s},${s},${s})`; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(0, -13, 21, 0); g.quadraticCurveTo(0, 13, -20, 0); g.fill(); g.strokeStyle = 'rgba(150,150,150,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-14, 0); g.lineTo(15, 0); g.stroke(); g.restore(); } });
const leafMat = leafy({ map: leafTex, alphaTest: .45 }, .055), bladeMat = leafy({}, .32, true), bloomMat = leafy({}, .2, true);
// a fluffy crown: a dark middle with many little sprays of leaves round it, lit as one round shape
function crown(cards, balls, size) {
  const pos = [], nor = [], rgb = [], uv = [], idx = [], q = new T.Object3D(), v = new T.Vector3(), n = new T.Vector3(); let lo = 9, hi = -9; balls.forEach(b => { lo = Math.min(lo, b[1] - b[3]); hi = Math.max(hi, b[1] + b[3]); });
  const total = balls.reduce((s, b) => s + b[3] * b[3], 0); balls.forEach(b => { const m = Math.round(cards * b[3] * b[3] / total); for (let i = 0; i < m; i++) { const y = 1 - 2 * (i + .5) / m, a = i * 2.39996 + rnd() * .5, r = Math.sqrt(1 - y * y); n.set(Math.cos(a) * r, y, Math.sin(a) * r); q.position.set(b[0], b[1], b[2]).addScaledVector(n, b[3] * (.82 + rnd() * .2)); v.copy(q.position).add(n); q.lookAt(v); q.rotateX((rnd() - .5) * 1.1); q.rotateY((rnd() - .5) * 1.1); q.rotateZ(rnd() * 6); q.updateMatrix(); const s = size * (.8 + rnd() * .45), base = pos.length / 3, k = clamp((q.position.y - lo) / (hi - lo), 0, 1), l = .5 + .58 * k + rnd() * .1;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(c => { v.set(c[0] * s, c[1] * s, 0).applyMatrix4(q.matrix); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y * .8 + .25, n.z); rgb.push(l * (.92 + .1 * k), l, l * (1 - .18 * k)); uv.push(c[0] * .5 + .5, c[1] * .5 + .5); }); idx.push(base, base + 1, base + 2, base, base + 2, base + 3); } });
  const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
// a tuft of grass, dark at the root and light at the tip; tall 1 before scaling
function tuft(blades, spread, wide) {
  const pos = [], nor = [], rgb = [], idx = []; for (let i = 0; i < blades; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * spread, x = Math.cos(a) * r, z = Math.sin(a) * r, b = rnd() * TAU, h = .55 + rnd() * .45, w = wide * (.8 + rnd() * .5), lx = (rnd() - .5) * .5, lz = (rnd() - .5) * .5, cx = Math.cos(b) * w, cz = Math.sin(b) * w, s = pos.length / 3;
    [[-1, 0], [1, 0], [-.75, .5], [.75, .5], [0, 1]].forEach(([k, t]) => { pos.push(x + cx * k + lx * t * t, h * t, z + cz * k + lz * t * t); nor.push(lx * .5, 1, lz * .5 + .2); const l = .62 + .5 * t; rgb.push(l * (.92 + .16 * t), l, l * (.95 - .2 * t)); }); idx.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4); }
  const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3)); g.setIndex(idx); return g;
}
// a flower on a stalk; its petals take the colour of the instance, the rest is painted dark or yellow
const bloom = () => { const l = [], st = new T.CylinderGeometry(.014, .018, .42, 4); st.translate(0, .21, 0); l.push(tint(st, '#4f9a44')); for (let i = 0; i < 6; i++) { const p = new T.SphereGeometry(1, 6, 4); p.scale(.085, .02, .05); p.translate(.095, 0, 0); p.rotateZ(.25); p.rotateY(i / 6 * TAU); p.translate(0, .43, 0); p.computeVertexNormals(); l.push(tint(p, '#ffffff')); } l.push(ball(.05, .035, .05, 0, .445, 0, '#ffd23f', 7)); return keep(merge(l)); };
function toadstool(c) { const cap = new T.LatheGeometry([[0, .5], [.1, .495], [.22, .45], [.32, .35], [.37, .23], [.36, .19], [.3, .2], [.1, .24], [0, .25]].reverse().map(p => new T.Vector2(...p)), 24), l = [paint(cap, (v, o) => o.set(v.y < .215 || Math.hypot(v.x, v.z) < .29 && v.y < .26 ? '#ffe9d6' : c).multiplyScalar(.85 + v.y * .4))], st = new T.LatheGeometry([[.12, 0], [.105, .08], [.08, .16], [.075, .27]].map(p => new T.Vector2(...p)), 14); l.push(tint(st, '#fff4e4')); [[0, 0, 1.4], [.9, .5, 1], [.95, 1.75, 1.2], [.85, 3, .95], [.95, 4.2, 1.15], [.85, 5.4, 1]].forEach(([a, b, s]) => { const x = Math.sin(a) * Math.cos(b), z = Math.sin(a) * Math.sin(b); l.push(ball(.05 * s, .025, .05 * s, x * .27, a ? .41 : .5, z * .27, '#fffdf8', 9)); }); l.forEach(g => { if (g.attributes.uv) g.deleteAttribute('uv'); }); return keep(merge(l)); }
function rock(c, moss) { const g = blob([{ c: [0, .3, 0], r: [.5, .36, .42], col: c }, { c: [.3, .18, .15], r: [.32, .24, .3], col: c, k: .12 }, { c: [-.25, .15, -.12], r: [.3, .24, .32], col: c, k: .12 }], [[-.75, -.2, -.65], [.8, .85, .65]], 20); const m = col(moss || c), a = g.attributes.color, n = g.attributes.normal; if (moss) for (let i = 0; i < a.count; i++) { const k = smooth(.55, .9, n.getY(i)); a.setXYZ(i, mix(a.getX(i), m.r, k), mix(a.getY(i), m.g, k), mix(a.getZ(i), m.b, k)); } return keep(g); }

// ---------- sky, air ----------
// top, low and glow are colours that can change while the game runs
function sky(top, low, glow, sunDir) {
  const u = { top: { value: col(top) }, low: { value: col(low) }, glow: { value: col(glow) }, sun: { value: new T.Vector3(...sunDir).normalize() }, power: { value: 1 } };
  const m = new T.Mesh(keep(new T.SphereGeometry(200, 32, 20)), keep(new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec3 vP; uniform vec3 top, low, glow, sun; uniform float power; void main(){ vec3 d = normalize(vP); float h = clamp(d.y, 0., 1.); vec3 c = mix(low, top, pow(h, .55)); float s = max(dot(d, sun), 0.); c += glow * power * (.35 * pow(s, 6.) + .5 * pow(s, 60.) + 1.2 * smoothstep(.9985, .9992, s)); gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>\n}'.replace('; #include', ';\n#include') })));
  m.renderOrder = -10; m.frustumCulled = false; m.userData.u = u; return m;
}
const puffTex = () => canvasTex(256, 128, (g, w, h) => { for (let i = 0; i < 26; i++) { const t = i / 25, x = 34 + t * (w - 68), r = 14 + 26 * Math.sin(t * Math.PI) * (.6 + .4 * Math.abs(Math.sin(i * 2.3))), y = h * .66 - r * .55 * (.5 + .5 * Math.abs(Math.sin(i * 1.7))), q = g.createRadialGradient(x - r * .15, y - r * .25, r * .1, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.6, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } });
const glowTex = canvasTex(64, 64, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
const halo = (c, size, power) => { const s = new T.Sprite(keep(new T.SpriteMaterial({ map: glowTex, color: c, blending: T.AdditiveBlending, transparent: true, opacity: power === undefined ? 1 : power, depthWrite: false, fog: false }))); s.scale.set(size, size, 1); return s; };
// paint for the ground: a light, seamless pattern that is multiplied with the colours of the ground
const groundTex = (marks, soften) => { const t = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f1f1f1'; g.fillRect(0, 0, w, w); for (let i = 0; i < marks; i++) { const x = rnd() * w, y = rnd() * w, s = (soften ? 218 : 200) + rnd() * 37, r = soften ? 5 + rnd() * 13 : 1 + rnd() * 2; g.fillStyle = `rgba(${s},${s},${s},.5)`; for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { g.beginPath(); if (soften) g.ellipse(x + dx, y + dy, r, r * .6, i, 0, TAU); else g.ellipse(x + dx, y + dy, r * .7, r * 4, (i % 9 - 4) * .12, 0, TAU); g.fill(); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
// what shiny things reflect: a small sky, made once for each renderer
function surroundings(renderer, top, low, ground) { const s = new T.Scene(), g = new T.SphereGeometry(10, 24, 16); paint(g, (v, c) => { const y = v.y / 10; return y > 0 ? c.set(low).lerp(col(top), Math.pow(y, .6)) : c.set(low).lerp(col(ground), Math.pow(-y, .4)); }); const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }); s.add(new T.Mesh(g, m)); const p = new T.PMREMGenerator(renderer), r = p.fromScene(s, .03); p.dispose(); g.dispose(); m.dispose(); keep(r); return r.texture; }

return { T, time, soft, leafy, blob, lock, ball, tint, paint, merge, add, unicorn, FRIENDS, crown, tuft, bloom, toadstool, rock, leafMat, bladeMat, bloomMat, sky, puffTex, glowTex, halo, groundTex, canvasTex, surroundings, keep, grad, col, mix, smooth, clamp, pick, rnd,
  dispose() { trash.forEach(o => o.dispose()); trash.length = 0; } };
}
if (typeof module !== 'undefined') module.exports = createKit3D;
