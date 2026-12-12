import { useEffect, useMemo, useRef, useState } from "react";
import { geoIdentity, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
// taiwan-atlas：內政部界線資料，已投影好（金門、馬祖、澎湖排成小框）
import topo from "taiwan-atlas/towns-mercator-10t.json";
import { COUNTY_TOTALS, getTowns, toShares } from "../data/votes.js";
import "../styles/taiwanmap.css";

const W = 400;
const H = 440;
const PAD = 12;

const norm = (s = "") => s.replace(/台/g, "臺");

// 地圖形狀只需要算一次
const counties = feature(topo, topo.objects.counties).features;
const towns = feature(topo, topo.objects.towns).features;
const insetBorders = feature(topo, topo.objects.compBorders);
const projection = geoIdentity().fitExtent(
  [
    [PAD, PAD],
    [W - PAD, H - PAD],
  ],
  { type: "FeatureCollection", features: counties }
);
const path = geoPath(projection);
const countyPaths = counties.map((f) => ({
  name: norm(f.properties.COUNTYNAME),
  d: path(f),
  bounds: path.bounds(f),
}));
const townPaths = towns.map((f) => ({
  county: norm(f.properties.COUNTYNAME),
  name: norm(f.properties.TOWNNAME),
  d: path(f),
}));
const insetPath = path(insetBorders);
const countyBorders = path(
  mesh(topo, topo.objects.counties, (a, b) => a !== b)
);

// 各縣市開票資料，用正規化後的名稱查
const countyVotes = new Map(COUNTY_TOTALS.map((c) => [norm(c.area), c]));

// 淺色 → 候選人顏色
const LIGHT = [244, 242, 249];
const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (hex, t) => {
  const to = hexToRgb(hex);
  return `rgb(${LIGHT.map((c, i) => Math.round(c + (to[i] - c) * t)).join(",")})`;
};

// 圖例範圍取整到 10%（宋楚瑜只有個位數，就是 0–10%）
const niceDomain = (values) => {
  const lo = Math.floor(Math.min(...values) / 10) * 10;
  const hi = Math.ceil(Math.max(...values) / 10) * 10;
  return [lo, hi === lo ? lo + 10 : hi];
};

const TaiwanMap = ({ candidate, county, onSelectCounty }) => {
  const wrapRef = useRef(null);
  const [hover, setHover] = useState(null);
  // 卡片實際的寬高比：放大時用來算畫面能塞多大
  const [aspect, setAspect] = useState(W / H);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setAspect(width / height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const selected = county ? norm(county) : "";
  const selectedCounty = countyPaths.find((c) => c.name === selected);

  // 目前畫面上要上色的區域：全台看縣市，選了縣市看鄉鎮
  const regions = useMemo(() => {
    if (!selectedCounty) {
      return countyPaths.map((c) => ({ ...c, votes: countyVotes.get(c.name) }));
    }
    const townVotes = new Map(getTowns(selected).map((t) => [norm(t.area), t]));
    return townPaths
      .filter((t) => t.county === selected)
      .map((t) => ({ ...t, votes: townVotes.get(t.name) }));
  }, [selected, selectedCounty]);

  const key = candidate.key;
  const shareOf = (votes) => (votes ? toShares(votes)[key] : 0);
  const [lo, hi] = niceDomain(regions.map((r) => shareOf(r.votes)));
  const colorOf = (votes) =>
    mix(candidate.color, Math.max(0, Math.min(1, (shareOf(votes) - lo) / (hi - lo))));

  // 選了縣市就放大到那個縣市
  let zoom = "translate(0px, 0px) scale(1)";
  if (selectedCounty) {
    const [[x0, y0], [x1, y1]] = selectedCounty.bounds;
    // 畫面上看得到的範圍（SVG 等比縮放，比較寬的那一邊會多出空間）
    const viewW = Math.max(W, H * aspect);
    const viewH = Math.max(H, W / aspect);
    const k = Math.min(
      12,
      0.8 / Math.max((x1 - x0) / viewW, (y1 - y0) / viewH)
    );
    const tx = W / 2 - (k * (x0 + x1)) / 2;
    const ty = H / 2 - (k * (y0 + y1)) / 2;
    zoom = `translate(${tx}px, ${ty}px) scale(${k})`;
  }

  const showTip = (e, name, votes) => {
    const box = wrapRef.current.getBoundingClientRect();
    setHover({
      name,
      votes,
      x: e.clientX - box.left,
      y: e.clientY - box.top,
      flip: e.clientX - box.left > box.width * 0.6,
    });
  };

  return (
    <div className="twMap" ref={wrapRef} onMouseLeave={() => setHover(null)}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${candidate.name}得票率地圖${selectedCounty ? `：${selected}` : ""}`}
      >
        <g className="twMapZoom" style={{ transform: zoom }}>
          {/* 全台：各縣市 */}
          {countyPaths.map((c) => {
            const isOther = selectedCounty && c.name !== selected;
            const votes = countyVotes.get(c.name);
            return (
              <path
                key={c.name}
                d={c.d}
                className={`twCounty${isOther ? " isDim" : ""}`}
                fill={selectedCounty ? undefined : colorOf(votes)}
                tabIndex={selectedCounty && !isOther ? -1 : 0}
                role="button"
                aria-label={`${c.name}，${candidate.name} ${shareOf(votes).toFixed(1)}%`}
                onClick={() => onSelectCounty(c.name)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectCounty(c.name);
                  }
                }}
                onMouseMove={(e) =>
                  selectedCounty ? setHover(null) : showTip(e, c.name, votes)
                }
              />
            );
          })}
          {/* 選了縣市：該縣市的鄉鎮 */}
          {selectedCounty &&
            regions.map((t) => (
              <path
                key={t.name}
                d={t.d}
                className="twTown"
                fill={colorOf(t.votes)}
                onMouseMove={(e) => showTip(e, t.name, t.votes)}
              />
            ))}
          <path d={countyBorders} className="twBorder" />
          <path d={insetPath} className="twInset" />
        </g>
      </svg>

      {selectedCounty && (
        <button type="button" className="twReset" onClick={() => onSelectCounty("")}>
          ← 全台
        </button>
      )}

      <div className="twLegend" aria-hidden="true">
        <p>{candidate.name} 得票率</p>
        <div
          className="twLegendBar"
          style={{
            background: `linear-gradient(to right, ${mix(candidate.color, 0)}, ${candidate.color})`,
          }}
        ></div>
        <div className="twLegendScale">
          <span>{lo}%</span>
          <span>{hi}%</span>
        </div>
      </div>

      {hover && (
        <div
          className={`twTip${hover.flip ? " isFlip" : ""}`}
          style={{ left: hover.x, top: hover.y }}
        >
          <strong>{hover.name}</strong>
          {hover.votes ? (
            <>
              <span style={{ color: candidate.color }}>
                {candidate.name} {shareOf(hover.votes).toFixed(1)}%
              </span>
              <small>
                {(hover.votes.tsai + hover.votes.han + hover.votes.song).toLocaleString()} 票
              </small>
            </>
          ) : (
            <small>沒有資料</small>
          )}
        </div>
      )}
    </div>
  );
};

export default TaiwanMap;
