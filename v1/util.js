// 엔진 공용 도구 (화면·DOM 없음 — node에서도 돈다)
export function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export function randInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
export const pick = (a) => a[randInt(0, a.length - 1)];
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const stripTags = (s) => String(s ?? '').replace(/<[^>]+>/g, '');
