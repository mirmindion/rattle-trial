// The same work as rust/src/main.rs and rattle/bench. The checksums have to agree.
import { print, parse } from './money.js';
import { payment, left, refund, markFailed } from './ledger.js';

const REPS = 21;
let seed;
const next = k => (seed = (seed * 48271) % 2147483647) % k;

function money() {
  seed = 42;
  let sum = 0;
  for (let i = 0; i < 200000; i++) sum += parse(print(next(1000000000)));
  return sum;
}
function ledger() {
  seed = 42;
  let sum = 0;
  for (let i = 0; i < 100000; i++) {
    const p = payment(10000);
    for (let j = 0; j < 8; j++) if (refund(p, next(4000))) sum += 1;
    markFailed(p, next(8));
    refund(p, next(4000));
    sum += left(p);
  }
  return sum;
}
for (const [name, work] of [['money', money], ['ledger', ledger]]) {
  let sum;
  const warm = performance.now();
  while (performance.now() - warm < 1000) sum = work();
  const times = [];
  for (let i = 0; i < REPS; i++) {
    const start = performance.now();
    sum = work();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  console.log(`RESULT lang=js task=${name} min_ms=${times[0].toFixed(3)} median_ms=${times[REPS >> 1].toFixed(3)} checksum=${sum}`);
}
