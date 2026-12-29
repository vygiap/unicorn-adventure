// The voice lines of Friends come to stay that are not recorded yet: node tools/friends_items.js > /tmp/abuild/items.json
// then run gen_audio_incremental.py. more-friends.mp3 holds what all visits share, more-friends-<name>.mp3 the letters and stories of one friend.
const F = require('../friends.js'), D = require('../data.js'), man = require('../audio/manifest.json').clips, items = [], seen = new Set();
const add = (key, text, sprite) => { if (man[key] || seen.has(key)) return; seen.add(key); items.push({ key, text: text.replace(/\bcm\b/g, 'centimetres'), sprite, mode: 'text' }); };
const line = (s, sp) => { add(D.tkey(s), s, sp); s.split(/\s+/).forEach(w => { const k = D.wkey(w); if (k.length > 2) add(k, k.slice(2), 'more-friends'); }); };
Object.values(F.say).forEach(s => line(s, 'more-friends')); Object.values(F.things).forEach(s => line(s, 'more-friends')); Object.values(F.names).forEach(s => line(s, 'more-friends'));
Object.values(F.talk).flat().forEach(s => line(s, 'more-friends'));
F.order.forEach(f => { const sp = 'more-friends-' + f; [1, 2, 3].forEach(t => { const L = F.letters[f][t], S = F.stories[f][t], m = F.maths[f][t];
  L.t.forEach(s => line(s, sp)); L.w.forEach(w => { line(w.no, sp); line(w.tip, sp); }); line(m[2], sp); line(m[5], sp); S.t.forEach(s => line(s, sp)); S.q.forEach(q => { line(q[0], sp); line(q[1][0], sp); }); });
  F.replies[f].forEach(r => { line(r[1], sp); line(r[2], sp); }); });
console.log(JSON.stringify(items));
