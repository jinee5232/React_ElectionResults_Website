import { useEffect, useMemo, useRef, useState } from "react";
import { geoIdentity, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
// taiwan-atlas：內政部界線資料，已投影好（金門、馬祖、澎湖排成小框）
import topo from "taiwan-atlas/towns-mercator-10t.json";
import { normName } from "../utils/mapColor.js";
import "../styles/taiwanmap.css";

const W = 400;
const H = 440;
const PAD = 12;

// 地圖形狀只需要算一次
const counties = feature(topo, topo.objects.counties).features;
const towns = feature(topo, topo.objects.towns).features;
const projection = geoIdentity().fitExtent(
  [
    [PAD, PAD],
    [W - PAD, H - PAD],
  ],
  { type: "FeatureCollection", features: counties }
);
const path = geoPath(projection);
const countyPaths = counties.map((f) => ({
  name: normName(f.properties.COUNTYNAME),
  d: path(f),
  bounds: path.bounds(f),
}));
const townPaths = towns.map((f) => ({
  county: normName(f.properties.COUNTYNAME),
  name: normName(f.properties.TOWNNAME),
  d: path(f),
}));
const insetPath = path(feature(topo, topo.objects.compBorders));
// 只畫兩區之間的界線（海岸線不描邊，輪廓才乾淨）
const countyBorders = path(
  mesh(topo, topo.objects.counties, (a, b) => a !== b)
);
const townBordersOf = (county) =>
  path(
    mesh(
      topo,
      topo.objects.towns,
      (a, b) =>
        a !== b &&
        normName(a.properties.COUNTYNAME) === county &&
        normName(b.properties.COUNTYNAME) === county
    )
  );

/**
 * 台灣地圖（縣市 → 鄉鎮）
 * fills：地名 → 顏色；目前層級（全台看縣市、選了縣市看鄉鎮）的每一區
 * highlight：外部（列表）滑過的地名
 * tip(name)：滑鼠提示的內容
 */
const TaiwanMap = ({
  county,
  town,
  fills,
  highlight,
  tip,
  label,
  onSelectCounty,
  onSelectTown,
  onHover,
}) => {
  const wrapRef = useRef(null);
  const [pointer, setPointer] = useState(null);

  // 容器實際寬高比：放大時用來算畫面塞得下多大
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

  const selected = county ? normName(county) : "";
  const selectedCounty = countyPaths.find((c) => c.name === selected);
  const visibleTowns = selectedCounty
    ? townPaths.filter((t) => t.county === selected)
    : [];
  const townBorders = useMemo(
    () => (selected ? townBordersOf(selected) : null),
    [selected]
  );

  // 外框標示：滑過的（地圖或列表）和選到的鄉鎮，畫在最上層才不會被鄰居蓋住
  const outlineOf = (name) =>
    (selectedCounty ? visibleTowns : countyPaths).find((r) => r.name === name)
      ?.d;
  const hoverD = highlight ? outlineOf(highlight) : null;
  const selectedD = town ? outlineOf(town) : null;

  // 選了縣市就放大到那個縣市
  let zoom = "translate(0px, 0px) scale(1)";
  if (selectedCounty) {
    const [[x0, y0], [x1, y1]] = selectedCounty.bounds;
    const viewW = Math.max(W, H * aspect);
    const viewH = Math.max(H, W / aspect);
    const k = Math.min(
      12,
      0.82 / Math.max((x1 - x0) / viewW, (y1 - y0) / viewH)
    );
    zoom = `translate(${W / 2 - (k * (x0 + x1)) / 2}px, ${
      H / 2 - (k * (y0 + y1)) / 2
    }px) scale(${k})`;
  }

  const enter = (e, name) => {
    const box = wrapRef.current.getBoundingClientRect();
    const x = e.clientX - box.left;
    setPointer({ name, x, y: e.clientY - box.top, flip: x > box.width * 0.6 });
    onHover?.(name);
  };
  const leave = () => {
    setPointer(null);
    onHover?.(null);
  };

  const onKey = (fn) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };

  return (
    <div className="twMap" ref={wrapRef} onMouseLeave={leave}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={label}>
        <g className="twMapZoom" style={{ transform: zoom }}>
          {countyPaths.map((c) => {
            const isOther = selectedCounty && c.name !== selected;
            return (
              <path
                key={c.name}
                d={c.d}
                className={`twCounty${isOther ? " isDim" : ""}`}
                fill={selectedCounty ? undefined : fills.get(c.name)}
                tabIndex={selectedCounty && !isOther ? -1 : 0}
                role="button"
                aria-label={c.name}
                onClick={() => onSelectCounty(c.name)}
                onKeyDown={onKey(() => onSelectCounty(c.name))}
                onMouseMove={(e) => (isOther ? leave() : enter(e, c.name))}
              />
            );
          })}
          {visibleTowns.map((t) => {
            const toggle = () => onSelectTown(t.name === town ? "" : t.name);
            return (
              <path
                key={t.name}
                d={t.d}
                className="twTown"
                fill={fills.get(t.name)}
                tabIndex={0}
                role="button"
                aria-label={t.name}
                aria-pressed={t.name === town}
                onClick={toggle}
                onKeyDown={onKey(toggle)}
                onMouseMove={(e) => enter(e, t.name)}
              />
            );
          })}
          {townBorders && <path d={townBorders} className="twTownBorder" />}
          <path d={countyBorders} className="twBorder" />
          <path d={insetPath} className="twInset" />
          {selectedD && <path d={selectedD} className="twOutline isSelected" />}
          {hoverD && hoverD !== selectedD && (
            <path d={hoverD} className="twOutline" />
          )}
        </g>
      </svg>

      {pointer && (
        <div
          className={`twTip${pointer.flip ? " isFlip" : ""}`}
          style={{ left: pointer.x, top: pointer.y }}
        >
          {tip(pointer.name)}
        </div>
      )}
    </div>
  );
};

export default TaiwanMap;
