// Checks the letters, stories and jobs of Friends come to stay: node tools/check_friends.js
const F = require('../friends.js'), D = require('../data.js'), bad = [], T = [1, 2, 3];
const bare = t => t.replace(/[.,!?](?= |$)/g, ''), has = (t, k) => (' ' + bare(t) + ' ').includes(' ' + bare(k) + ' ');
const known = id => D.HOUSE.names[id] || D.CAMP.things[id] || F.things[id], price = D.HOUSE.price;
for (const f of F.order) for (const t of T) {
  const at = f + ' ' + t, L = F.letters[f][t], text = L.t.join(' ');
  L.w.forEach(w => { if (!has(text, w.key)) bad.push(at + ' letter: not in the text: ' + w.key); if (!w.no || !w.tip) bad.push(at + ': no help for ' + w.key);
    for (const id of [...(w.any || []), ...(w.none || []), ...(w.near || []), ...(w.far || [])]) if (!known(id)) bad.push(at + ': unknown thing ' + id);
    if (w.any && !w.any.some(id => price[id] !== undefined)) bad.push(at + ': cannot be bought: ' + w.key);
    if (w.any && L.w.some(x => x.none && w.any.every(id => x.none.includes(id)))) bad.push(at + ': two wishes fight'); });
  const [k, n, q, a, trap, why] = F.maths[f][t], right = { add: () => n[0] + n[1], more: () => n[0] - n[1], len: () => n[0][1] - n[1][1], rows: () => n[0] * n[1], share: () => n[1] }[k]();
  if (right !== a || trap === a || !why.includes(String(a))) bad.push(at + ' maths');
  const S = F.stories[f][t]; S.q.forEach(([q, o, key]) => { if (!has(S.t.join(' '), key)) bad.push(at + ' story: not in the text: ' + key); if (o.length !== 3 || new Set(o).size !== 3) bad.push(at + ' story options'); });
}
for (const f of F.order) F.replies[f].forEach(r => r.slice(1).forEach(s => { const w = s.split(' '); if (new Set(w).size !== w.length) bad.push('the same word twice: ' + s); }));
console.log(bad.length ? bad.join('\n') : 'Friends: all letters, stories and jobs work out'); process.exit(bad.length ? 1 : 0);
