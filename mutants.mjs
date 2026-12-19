// node mutants.mjs apply ID LANG : plants one bug from MUTANTS.md in the working copy.
// node mutants.mjs list LANG     : the bugs that exist in that version.
// node mutants.mjs check         : every edit fits exactly once.
import fs from 'node:fs';

const rr = (from, to) => ({ rust: [from, to], rattle: [from, to] });
const MONEY = {
  M1: { js: ['(minor / 100).toFixed(2)', '`${Math.floor(minor / 100)}.${minor % 100}`'],
    ...rr('    out.push(48 + (minor / 10 % 10) as u8);\n', '    if minor / 10 % 10 > 0 {\n        out.push(48 + (minor / 10 % 10) as u8);\n    }\n') },
  M2: { js: ['\\.\\d\\d$/', '\\.\\d\\d?$/'], ...rr('if phase == 4 { Some', 'if phase >= 3 { Some') },
  M3: { js: ['minor <= MAX ? minor : null', 'minor'],
    rust: ['            if value > MAX {\n                return None;\n            }\n', ''],
    rattle: ['            if value > 9007199254740991 {\n                return None;\n            }\n', ''] },
  M4: rr('if n >= 10', 'if n > 10'),
  M5: { js: ['Math.round', 'Math.trunc'] },
};
const LEDGER = {
  L1: { js: ['if (!r.failed) ', ''], ...rr('if !r.failed {', 'if true {') },
  L2: { js: ['amount > left(p)', 'amount > p.paid'], ...rr('amount > self.left()', 'amount > self.paid') },
  L3: { js: ['amount < 1 || ', ''], ...rr('amount < 1 || ', '') },
  L4: { js: ['amount > left(p)', 'amount >= left(p)'], ...rr('amount > self.left()', 'amount >= self.left()') },
  L5: { js: ['  if (amount < 1 || amount > left(p)) return false;\n  p.refunds.push({ amount, failed: false });\n',
      '  const ok = amount >= 1 && amount <= left(p);\n  p.refunds.push({ amount, failed: false });\n  if (!ok) return false;\n'],
    ...rr('            return false;\n', '            self.refunds.push(Refund { amount, failed: false });\n            return false;\n') },
  L6: { js: ['sum += r.amount', 'sum = r.amount'], ...rr('sum += r.amount', 'sum = r.amount') },
  L7: { js: ['p.refunds[i].failed = true', 'p.refunds[0].failed = true'],
    ...rr('let amount = self.refunds[i].amount;\n            self.refunds[i] =', 'let amount = self.refunds[0].amount;\n            self.refunds[0] =') },
  L8: { js: ['p.refunds[i].failed = true', 'p.refunds[i].failed = !p.refunds[i].failed'],
    ...rr('Refund { amount, failed: true }', 'Refund { amount, failed: !self.refunds[i].failed }') },
};
const FILES = { js: n => `js/${n}.js`, rust: n => `rust/src/${n}.rs`, rattle: n => `rattle/${n}/src/lib.rt` };
const ALL = Object.entries({ ...MONEY, ...LEDGER }).map(([id, edits]) => ({ id, edits, name: id in MONEY ? 'money' : 'ledger' }));
function planted({ id, edits, name }, lang) {
  const file = FILES[lang](name), text = fs.readFileSync(file, 'utf8'), [from, to] = edits[lang];
  if (text.split(from).length !== 2) throw new Error(`${id} ${lang}: the edit fits ${text.split(from).length - 1} times`);
  return [file, text.replace(from, () => to)];
}
const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'apply') fs.writeFileSync(...planted(ALL.find(m => m.id === a), b));
else if (cmd === 'list') console.log(ALL.filter(m => a in m.edits).map(m => `${m.id}:${m.name}`).join(' '));
else if (cmd === 'check') { for (const m of ALL) for (const l in m.edits) planted(m, l); console.log('every edit fits once'); }
else throw new Error('apply, list or check');
