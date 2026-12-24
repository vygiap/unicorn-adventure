// Checks that every Torch Detective case works out: node tools/check_cases.js
const D = require('../data.js'), bad = [];
for (const c of D.DETECT.cases) c.ends.forEach((e, n) => {
  const at = c.id + ' ' + (n + 1), left = new Set(Object.keys(c.who)), me = c.who[e.who];
  if (!me) { bad.push(at + ': nobody called ' + e.who); return; }
  if (Object.keys(c.who).some(w => !D.DETECT.names[w])) bad.push(at + ': a friend without a name');
  e.clues.forEach(([text, f, why, sum], i) => {
    const out = [...left].filter(w => c.who[w][f] !== me[f]);
    if (!out.length) bad.push(at + ' clue ' + (i + 1) + ': rules out nobody');
    out.forEach(w => { left.delete(w); if (!why.includes(D.DETECT.names[w])) bad.push(at + ' clue ' + (i + 1) + ': the reason does not name ' + w); });
    if (/\d/.test(me[f]) !== !!sum || sum && !me[f].split(' ').includes(String(sum[1]))) bad.push(at + ' clue ' + (i + 1) + ': the sum does not match the card');
    if (sum) { const [l, r] = sum[2].replace(/−/g, '-').split('='); if (r && eval(l) !== +r || !sum[2].endsWith(String(sum[1]))) bad.push(at + ' clue ' + (i + 1) + ': wrong sum'); }
  });
  if (left.size !== 1 || !left.has(e.who)) bad.push(at + ': left over ' + [...left]);
  e.say[2].forEach(p => { if (!(' ' + e.say[0] + ' ').includes(' ' + p + ' ')) bad.push(at + ': proof words not in the text: ' + p); });
});
console.log(bad.length ? bad.join('\n') : D.DETECT.cases.length + ' cases, all work out'); process.exit(bad.length ? 1 : 0);
