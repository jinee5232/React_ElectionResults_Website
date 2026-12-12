import { CANDIDATES } from "../data/candidates.js";
import { toShares } from "../data/votes.js";

// 「台」「臺」統一成「臺」再比對地名
export const normName = (s = "") => s.replace(/台/g, "臺");

const LIGHT = [244, 243, 248];
const hexToRgb = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// 淺色 → 指定顏色，t = 0–1
export const mix = (hex, t) => {
  const to = hexToRgb(hex);
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${LIGHT.map((c, i) => Math.round(c + (to[i] - c) * k)).join(",")})`;
};

// 依得票排序後的結果：[{ candidate, votes, share }]
export const rankResult = (votes) => {
  const shares = toShares(votes);
  return CANDIDATES.map((c) => ({
    candidate: c,
    votes: votes[c.key],
    share: shares[c.key],
  })).sort((a, b) => b.votes - a.votes);
};

// 勝負圖：勝出者顏色，差距越大越深（差距 30 個百分點以上最深）
export const MARGIN_MAX = 30;
export const winnerFill = (votes) => {
  const [first, second] = rankResult(votes);
  const margin = first.share - second.share;
  return mix(first.candidate.color, 0.3 + 0.7 * (margin / MARGIN_MAX));
};

// 圖例範圍取整到 10%（宋楚瑜只有個位數，就是 0–10%）
export const niceDomain = (values) => {
  const lo = Math.floor(Math.min(...values) / 10) * 10;
  const hi = Math.ceil(Math.max(...values) / 10) * 10;
  return [lo, hi === lo ? lo + 10 : hi];
};

export const shareFill = (votes, candidate, [lo, hi]) =>
  mix(candidate.color, (toShares(votes)[candidate.key] - lo) / (hi - lo));
