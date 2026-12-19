import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, print, parse } from './money.js';
import { payment, left, refund, markFailed } from './ledger.js';

test('print', () => {
  assert.equal(print(0), '0.00');
  assert.equal(print(50), '0.50');
  assert.equal(print(1205), '12.05');
  assert.equal(print(500000), '5000.00');
});
test('parse', () => {
  assert.equal(parse('12.05'), 1205);
  assert.equal(parse('0.50'), 50);
  for (const bad of ['', 'abc', '12', '12.', '.50', '-1.00', '1.2.3']) assert.equal(parse(bad), null);
});
test('there and back', () => {
  for (const n of [0, 1, 99, 100, 1999, 123456]) assert.equal(parse(print(n)), n);
});
test('part refund, then the rest', () => {
  const p = payment(10000);
  assert.equal(refund(p, 3000), true);
  assert.equal(left(p), 7000);
  assert.equal(refund(p, 7000), true);
  assert.equal(left(p), 0);
});
test('refuses too much and nothing', () => {
  const p = payment(10000);
  assert.equal(refund(p, 10001), false);
  assert.equal(refund(p, 0), false);
  assert.equal(left(p), 10000);
});
test('a failed refund gives the money back', () => {
  const p = payment(10000);
  refund(p, 4000);
  markFailed(p, 0);
  assert.equal(left(p), 10000);
});
