// Amounts are whole minor units (cents). Text always has two decimals: "12.05".
export const MAX = Number.MAX_SAFE_INTEGER;
export const print = minor => (minor <= MAX ? (minor / 100).toFixed(2) : null);
export function parse(text) {
  if (!/^\d+\.\d\d$/.test(text)) return null;
  const minor = Math.round(Number(text) * 100);
  return minor <= MAX ? minor : null;
}
