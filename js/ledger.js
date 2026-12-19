// One payment and the refunds made against it. A failed refund gives its amount back.
export const payment = paid => ({ paid, refunds: [] });
export function left(p) {
  let sum = 0;
  for (const r of p.refunds) if (!r.failed) sum += r.amount;
  return p.paid - sum;
}
export function refund(p, amount) {
  if (amount < 1 || amount > left(p)) return false;
  p.refunds.push({ amount, failed: false });
  return true;
}
export function markFailed(p, i) {
  if (i >= p.refunds.length) return;
  p.refunds[i].failed = true;
}
