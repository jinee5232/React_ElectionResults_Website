import { useEffect, useRef, useState } from "react";

// 戰力指數雷達圖：照原本圖片的樣子用 SVG 畫，出現時從中心擴散到各項數值

// 六個項目，從右上順時針；角度 0° 是正右方
const AXES = [
  { key: "智慧", angle: 60 },
  { key: "詼諧", angle: 0 },
  { key: "進攻", angle: -60 },
  { key: "防守", angle: -120 },
  { key: "續航", angle: 180 },
  { key: "經驗", angle: 120 },
];
const MAX = 6; // 最外圈
const SIZE = 450;
const C = SIZE / 2; // 中心
const R = 150; // 最外圈半徑
const BG_R = 188; // 粉色底的半徑
const LABEL_R = 192; // 標籤離中心的距離
const DURATION = 900; // 動畫毫秒

// 原圖每一圈間距一樣，第 1 圈不在中心而是往外留一點：第 n 圈在 (n + 0.5) / 6.5
const radiusOf = (level) => ((level + 0.5) / (MAX + 0.5)) * R;
const pointAt = (angle, r) => {
  const rad = (angle * Math.PI) / 180;
  return [C + r * Math.cos(rad), C - r * Math.sin(rad)];
};
const hexPoints = (r) =>
  AXES.map((a) => pointAt(a.angle, r).join(",")).join(" ");

const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const RadarChart = ({ stats, name }) => {
  const svgRef = useRef(null);
  const [progress, setProgress] = useState(0);

  // 捲到看得見才開始擴散（手機版雷達圖在語錄下面）
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setProgress(1);
      return;
    }
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / DURATION);
      setProgress(easeOutCubic(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [stats]);

  const points = AXES.map((a) =>
    pointAt(a.angle, radiusOf(stats[a.key]) * progress)
  );
  const summary = AXES.map((a) => `${a.key} ${stats[a.key]}`).join("、");

  return (
    <svg
      ref={svgRef}
      className="radarChart"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label={`${name}戰力指數（滿分 ${MAX}）：${summary}`}
    >
      {/* 粉色底 */}
      <polygon points={hexPoints(BG_R)} className="radarBg" />
      {/* 格線：每一圈 + 中心往外的軸線 */}
      {Array.from({ length: MAX }, (_, i) => (
        <polygon
          key={i}
          points={hexPoints(radiusOf(i + 1))}
          className="radarRing"
        />
      ))}
      {AXES.map((a) => {
        const [x1, y1] = pointAt(a.angle, radiusOf(1));
        const [x2, y2] = pointAt(a.angle, R);
        return (
          <line key={a.key} x1={x1} y1={y1} x2={x2} y2={y2} className="radarAxis" />
        );
      })}
      {/* 數值 */}
      <polygon
        points={points.map((p) => p.join(",")).join(" ")}
        className="radarArea"
      />
      {points.map(([x, y], i) => (
        <circle
          key={AXES[i].key}
          cx={x}
          cy={y}
          r={12}
          className="radarDot"
          style={{ opacity: Math.min(1, progress * 3) }}
        />
      ))}
      {/* 項目名稱 */}
      {AXES.map((a) => {
        const [x, y] = pointAt(a.angle, LABEL_R);
        return (
          <g key={a.key} transform={`translate(${x} ${y})`}>
            <rect x={-30} y={-17} width={60} height={34} rx={4} className="radarLabelBg" />
            <text className="radarLabel" textAnchor="middle" dominantBaseline="central">
              {a.key}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default RadarChart;
