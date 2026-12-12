import { useEffect, useMemo, useRef, useState } from "react";
import TaiwanMap from "../components/TaiwanMap.jsx";
import MapVersionSwitch from "../components/MapVersionSwitch.jsx";
import { CANDIDATES } from "../data/candidates.js";
import {
  COUNTY_TOTALS,
  NATIONAL_TOTAL,
  NATIONAL_TURNOUT,
  findCity,
  getTowns,
  toShares,
} from "../data/votes.js";
import {
  MARGIN_MAX,
  mix,
  niceDomain,
  normName,
  rankResult,
  shareFill,
  winnerFill,
} from "../utils/mapColor.js";
import "../styles/mappage2.css";

// 開票地圖（新版）：自己畫的地圖（PlotDB 已停止服務）
// 地圖是主角，右邊是目前地區的結果和下一層地區列表，兩邊互相連動

const pick = ({ tsai, han, song }) => ({ tsai, han, song });
const sumVotes = (v) => v.tsai + v.han + v.song;
const fmt = (n) => n.toLocaleString();
const pct = (n) => n.toFixed(1);

const COUNTIES = COUNTY_TOTALS.map((c) => ({
  name: normName(c.area),
  votes: pick(c),
}));

const MODES = [
  { key: "winner", label: "勝負" },
  ...CANDIDATES.map((c) => ({ key: c.key, label: c.name, color: c.color })),
];

const MapPage2 = () => {
  const [mode, setMode] = useState("winner");
  const [county, setCounty] = useState("");
  const [town, setTown] = useState("");
  const [hover, setHover] = useState({ name: null, fromMap: false });
  const [sortBy, setSortBy] = useState("votes");
  const listRef = useRef(null);

  const focusCandidate = CANDIDATES.find((c) => c.key === mode);
  const cityName = findCity(county)?.CityName ?? "";

  // 目前這一層的地區：全台看縣市，選了縣市看鄉鎮市區
  const regions = useMemo(
    () =>
      cityName
        ? getTowns(cityName).map((t) => ({ name: normName(t.area), votes: pick(t) }))
        : COUNTIES,
    [cityName]
  );
  const regionMap = useMemo(
    () => new Map(regions.map((r) => [r.name, r])),
    [regions]
  );

  // 目前看的地區（全台 / 縣市 / 鄉鎮）
  const current = town
    ? regionMap.get(town)?.votes
    : cityName
    ? COUNTIES.find((c) => c.name === normName(cityName))?.votes
    : NATIONAL_TOTAL;
  const ranked = rankResult(current);
  const [first, second] = ranked;
  const placeName = town || cityName || "全台";

  // 地圖顏色
  const domain = focusCandidate
    ? niceDomain(regions.map((r) => toShares(r.votes)[focusCandidate.key]))
    : [0, MARGIN_MAX];
  const fills = new Map(
    regions.map((r) => [
      r.name,
      focusCandidate
        ? shareFill(r.votes, focusCandidate, domain)
        : winnerFill(r.votes),
    ])
  );
  // 圖例只列出這一層有贏過的人
  const winnersHere = CANDIDATES.filter((c) =>
    regions.some((r) => rankResult(r.votes)[0].candidate.key === c.key)
  );

  const sortOptions = [
    { key: "votes", label: "票數" },
    focusCandidate
      ? { key: "value", label: "得票率" }
      : { key: "margin", label: "差距" },
  ];
  // 切換模式時，原本的排序可能不存在
  const activeSort = sortOptions.some((o) => o.key === sortBy) ? sortBy : "votes";

  // 列表：每一區的主要數字（勝負模式看勝出者得票率，個人模式看那個人）
  const rows = regions.map((r) => {
    const [a, b] = rankResult(r.votes);
    const shares = toShares(r.votes);
    return {
      ...r,
      total: sumVotes(r.votes),
      shares,
      lead: a,
      margin: a.share - b.share,
      value: focusCandidate ? shares[focusCandidate.key] : a.share,
      valueColor: focusCandidate ? focusCandidate.color : a.candidate.color,
    };
  });
  rows.sort((x, y) =>
    activeSort === "votes"
      ? y.total - x.total
      : activeSort === "margin"
      ? y.margin - x.margin
      : y.value - x.value
  );

  // 地圖上滑到某一區時，列表捲到那一列
  useEffect(() => {
    if (!hover.fromMap || !hover.name) return;
    listRef.current
      ?.querySelector(`[data-name="${hover.name}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [hover]);

  const selectCounty = (name) => {
    setCounty(name);
    setTown("");
  };

  const tip = (name) => {
    const r = regionMap.get(name);
    if (!r) return <strong>{name}</strong>;
    const [a, b] = rankResult(r.votes);
    const shown = focusCandidate
      ? { name: focusCandidate.name, color: focusCandidate.color, share: toShares(r.votes)[focusCandidate.key] }
      : { name: a.candidate.name, color: a.candidate.color, share: a.share };
    return (
      <>
        <strong>{name}</strong>
        <span className="m2TipLine">
          <i className="m2Dot" style={{ backgroundColor: shown.color }}></i>
          {shown.name} <b className="num">{pct(shown.share)}%</b>
        </span>
        {!focusCandidate && (
          <small>
            領先 <b className="num">{pct(a.share - b.share)}</b> 個百分點
          </small>
        )}
        <small>
          <b className="num">{fmt(sumVotes(r.votes))}</b> 票
        </small>
      </>
    );
  };


  return (
    <div className="m2">
      <div className="m2Head">
        <div>
          <h1>2020 總統大選開票結果</h1>
          <p>點地圖或右邊列表，查看各縣市、鄉鎮市區的得票。</p>
        </div>
        <div className="m2HeadSide">
          <MapVersionSwitch />
          <p className="m2Source">
            <span>資料來源：政府資料開放平台</span>
            <span>網站版權所有 ◎▼◎</span>
          </p>
        </div>
      </div>

      <div className="m2Sheet">
        {/* 地圖 */}
        <section className="m2MapSide" aria-label="得票地圖">
          <div className="m2Modes" role="radiogroup" aria-label="地圖顯示">
            {MODES.map((m) => (
              <button
                key={m.key}
                type="button"
                role="radio"
                aria-checked={mode === m.key}
                className={mode === m.key ? "isOn" : undefined}
                onClick={() => setMode(m.key)}
              >
                {m.color && (
                  <i className="m2Dot" style={{ backgroundColor: m.color }}></i>
                )}
                {m.label}
              </button>
            ))}
          </div>

          <div className="m2MapBox">
            <TaiwanMap
              county={cityName}
              town={town}
              fills={fills}
              highlight={hover.name}
              tip={tip}
              label={`${placeName}${focusCandidate ? `${focusCandidate.name}得票率` : "勝負"}地圖`}
              onSelectCounty={selectCounty}
              onSelectTown={setTown}
              onHover={(name) => setHover({ name, fromMap: true })}
            />
          </div>

          <div className="m2Legend" aria-hidden="true">
            {focusCandidate ? (
              <>
                <p>{focusCandidate.name}得票率</p>
                <span className="num">{domain[0]}%</span>
                <i
                  className="m2Ramp"
                  style={{
                    background: `linear-gradient(to right, ${mix(focusCandidate.color, 0)}, ${focusCandidate.color})`,
                  }}
                ></i>
                <span className="num">{domain[1]}%</span>
              </>
            ) : (
              <>
                <p>勝出者，顏色越深贏越多</p>
                {winnersHere.map((c) => (
                  <span className="m2RampItem" key={c.key}>
                    {c.name}
                    <i
                      className="m2Ramp"
                      style={{
                        background: `linear-gradient(to right, ${mix(c.color, 0.3)}, ${c.color})`,
                      }}
                    ></i>
                  </span>
                ))}
                <span className="m2LegendNote">
                  差距 <b className="num">0</b> 到 <b className="num">{MARGIN_MAX}+</b> 個百分點
                </span>
              </>
            )}
          </div>
        </section>

        {/* 結果面板 */}
        <section className="m2Panel" aria-live="polite">
          {cityName && (
            <nav className="m2Crumbs" aria-label="目前位置">
              <button type="button" onClick={() => selectCounty("")}>
                全台
              </button>
              <span aria-hidden="true">›</span>
              <button type="button" onClick={() => setTown("")} disabled={!town}>
                {cityName}
              </button>
              {town && (
                <>
                  <span aria-hidden="true">›</span>
                  <button type="button" disabled>
                    {town}
                  </button>
                </>
              )}
            </nav>
          )}

          <h2 className="m2Place">{placeName}</h2>
          <p className="m2Meta">
            有效票 <b className="num">{fmt(sumVotes(current))}</b> 票
            {!cityName && (
              <>
                ，投票率 <b className="num">{NATIONAL_TURNOUT}</b>
              </>
            )}
          </p>

          <ol className="m2Results">
            {ranked.map((r, i) => (
              <li
                key={r.candidate.key}
                className={`m2Result${i === 0 ? " isWinner" : ""}${
                  focusCandidate && focusCandidate.key !== r.candidate.key ? " isMuted" : ""
                }`}
              >
                <div className="m2Who">
                  <strong>{r.candidate.name}</strong>
                  <small>{r.candidate.party}</small>
                  {i === 0 && <em>{placeName === "全台" ? "當選" : "勝出"}</em>}
                </div>
                <div className="m2Nums">
                  <span className="m2Pct num">
                    {pct(r.share)}
                    <small>%</small>
                  </span>
                  <span className="m2Votes">
                    <b className="num">{fmt(r.votes)}</b> 票
                  </span>
                </div>
                <div className="m2Bar">
                  <i style={{ width: `${r.share}%`, backgroundColor: r.candidate.color }}></i>
                </div>
              </li>
            ))}
          </ol>
          <p className="m2Lead">
            {first.candidate.name}領先{second.candidate.name}{" "}
            <b className="num">{pct(first.share - second.share)}</b> 個百分點
          </p>

          <div className="m2Areas">
            <div className="m2AreasHead">
              <h3>
                {cityName ? `${cityName}各區` : "各縣市"}
                <span className="num">{rows.length}</span>
              </h3>
              <div className="m2Sort" role="radiogroup" aria-label="排序">
                {sortOptions.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    role="radio"
                    aria-checked={activeSort === o.key}
                    className={activeSort === o.key ? "isOn" : undefined}
                    onClick={() => setSortBy(o.key)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <ul className="m2AreaList" ref={listRef}>
              {rows.map((r) => (
                <li key={r.name}>
                  <button
                    type="button"
                    data-name={r.name}
                    className={`m2Area${hover.name === r.name ? " isHover" : ""}${
                      town === r.name ? " isSelected" : ""
                    }`}
                    onMouseEnter={() => setHover({ name: r.name, fromMap: false })}
                    onMouseLeave={() => setHover({ name: null, fromMap: false })}
                    onFocus={() => setHover({ name: r.name, fromMap: false })}
                    onBlur={() => setHover({ name: null, fromMap: false })}
                    onClick={() =>
                      cityName ? setTown(town === r.name ? "" : r.name) : selectCounty(r.name)
                    }
                  >
                    <span className="m2AreaName">{r.name}</span>
                    <span className="m2Stack" aria-hidden="true">
                      {CANDIDATES.map((c) => (
                        <i
                          key={c.key}
                          style={{
                            width: `${r.shares[c.key]}%`,
                            backgroundColor: c.color,
                            opacity: focusCandidate && focusCandidate.key !== c.key ? 0.18 : 1,
                          }}
                        ></i>
                      ))}
                    </span>
                    <span className="m2AreaPct num" style={{ color: r.valueColor }}>
                      {pct(r.value)}
                    </span>
                    <span className="m2AreaVotes num">{fmt(r.total)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MapPage2;
