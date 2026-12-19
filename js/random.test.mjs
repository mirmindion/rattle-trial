// The Rattle contracts as random tests. Added after the planted bugs were known.
import test from 'node:test';
import assert from 'node:assert/strict';
import { print, parse } from './money.js';
import { payment, left, refund, markFailed } from './ledger.js';

const below = n => Math.floor(Math.random() * n);
const refunded = p => p.refunds.reduce((sum, r) => sum + (r.failed ? 0 : r.amount), 0);

test('there and back', () => {
  for (let i = 0; i < 100000; i++) { const n = below(10 ** (1 + below(14))); assert.equal(parse(print(n)), n); }
});
test('parse accepts digits, a dot and two digits, up to the limit', () => {
  for (let i = 0; i < 100000; i++) {
    const text = Array.from({ length: below(22) }, () => '0123456789012345678901234567.-'[below(30)]).join('');
    const [whole, cents, ...more] = text.split('.');
    const digits = s => s !== undefined && s !== '' && [...s].every(c => c >= '0' && c <= '9');
    const minor = digits(whole) && digits(cents) && cents.length === 2 && !more.length ? BigInt(whole + cents) : null;
    if (minor === null) assert.equal(parse(text), null, text);
    else if (minor > BigInt(Number.MAX_SAFE_INTEGER) + 100n) assert.equal(parse(text), null, text);
    else if (minor < 10n ** 14n) assert.equal(parse(text), Number(minor), text);
  }
});
test('a refund is taken exactly when it fits, and nothing is ever over-refunded', () => {
  for (let i = 0; i < 20000; i++) {
    const p = payment(below(50));
    for (let j = 0; j < 12; j++) {
      const before = refunded(p), n = p.refunds.length;
      if (below(3)) {
        const amount = below(30), ok = amount >= 1 && before + amount <= p.paid;
        assert.equal(refund(p, amount), ok);
        assert.equal(p.refunds.length, n + (ok ? 1 : 0));
        assert.equal(refunded(p), before + (ok ? amount : 0));
      } else {
        markFailed(p, below(n + 1));
        assert.ok(refunded(p) <= before);
      }
      assert.ok(refunded(p) <= p.paid);
      assert.equal(left(p), p.paid - refunded(p));
    }
  }
});
