import { useState, useEffect, useRef } from "react";
import "../styles/votelist.css";
import Information from "/icon/icon_information.png";
import Refresh from "/icon/icon_refresh.png";
import Search from "/icon/icon_search.png";
import {
  CITY_LIST,
  COUNTY_TOTALS,
  findCity,
  getTowns,
  toShares,
} from "../data/votes.js";
import { CANDIDATES } from "../data/candidates.js";
import { clickable } from "../utils/a11y.js";

// 每幾秒自動更新一次
const REFRESH_SECONDS = 5 * 60;

// 例：15:04:09
const pad = (n) => String(n).padStart(2, "0");
const pct = (n) => `${n.toFixed(1)}%`;
const formatTime = (d) =>
  `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

/*
 * 更新時間 + 倒數。每秒更新只重新渲染這個小元件，不會牽動整個列表。
 * 父元件改變 key 就會重新掛載 → 時間更新、倒數重來。
 */
const RefreshStatus = ({ onExpire }) => {
  const [updatedAt] = useState(() => formatTime(new Date()));
  const [remaining, setRemaining] = useState(REFRESH_SECONDS);

  useEffect(() => {
    const id = setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (remaining <= 0) onExpire();
  }, [remaining, onExpire]);

  const left = Math.max(0, remaining);
  return (
    <p id="refresh-time">
      <span>
        上次更新 <time>{updatedAt}</time>
      </span>
      <span>
        下次更新倒數{" "}
        <time>
          {pad(Math.floor(left / 60))}:{pad(left % 60)}
        </time>
      </span>
    </p>
  );
};

const Votelist = ({ county, handleSelectedArea }) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const areaSelectRef = useRef(null);
  const [selectedArea, setSelectedArea] = useState("");
  const [selectedTown, setSelectedTown] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [scroll, setScroll] = useState({ ratio: 0, visible: 1, atEnd: true });
  const listRef = useRef(null);

  const townname = getTowns(selectedArea);
  const showdata = !findCity(selectedArea)
    ? COUNTY_TOTALS
    : selectedTown
    ? townname.filter((item) => item.area === selectedTown)
    : townname;

  const handlecountry = (e) => {
    const value = e.target.value;
    setSelectedArea(value);
    setSelectedTown("");
    handleSelectedArea(value);
  };

  const handletown = (e) => {
    setSelectedTown(e.target.value);
  };

  // 每一列的得票率、總票數，並依選擇的方式排序
  const listData = showdata.map((item) => ({
    item,
    shares: toShares(item),
    total: item.tsai + item.han + item.song,
  }));
  if (sortBy !== "default") {
    listData.sort((a, b) => b.shares[sortBy] - a.shares[sortBy]);
  }

  // 列表捲動位置（給右側捲軸和底部淡出提示用）
  const updateScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const next = {
      ratio: max > 0 ? el.scrollTop / max : 0,
      visible: el.scrollHeight ? el.clientHeight / el.scrollHeight : 1,
      atEnd: el.scrollTop >= max - 2,
    };
    setScroll((prev) =>
      prev.ratio === next.ratio &&
      prev.visible === next.visible &&
      prev.atEnd === next.atEnd
        ? prev
        : next
    );
  };
  const thumbSize = Math.max(12, Math.min(100, scroll.visible * 100));

  // 點捲軸上半 / 下半：往上 / 往下翻一頁
  const pageScroll = (e) => {
    const el = listRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = (e.clientY - rect.top) / rect.height;
    const direction = clickRatio < scroll.ratio ? -1 : 1;
    el.scrollBy({ top: direction * el.clientHeight * 0.8, behavior: "smooth" });
  };

  // 拖曳捲軸滑塊
  const dragRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const startDrag = (e) => {
    const el = listRef.current;
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    const track = e.currentTarget.parentElement.clientHeight - 10;
    dragRef.current = {
      startY: e.clientY,
      startTop: el.scrollTop,
      free: track * (1 - thumbSize / 100),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onDrag = (e) => {
    const d = dragRef.current;
    const el = listRef.current;
    if (!d || !el || d.free <= 0) return;
    const max = el.scrollHeight - el.clientHeight;
    el.scrollTop = d.startTop + ((e.clientY - d.startY) / d.free) * max;
  };
  const endDrag = () => {
    dragRef.current = null;
    setDragging(false);
  };

  // 換地區或排序時回到列表最上面
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [selectedArea, selectedTown, sortBy]);

  // 每次畫面更新後重新計算捲軸（列表長度會變）
  useEffect(() => {
    updateScroll();
  });

  const RefreshTime = () => setRefreshKey((k) => k + 1);

  // 搜尋鈕：跳到縣市選單並展開（瀏覽器不支援展開時只會選到它）
  const focusSearch = () => {
    const select = areaSelectRef.current;
    if (!select) return;
    select.focus();
    try {
      select.showPicker?.();
    } catch {
      // 部分瀏覽器不允許程式展開下拉選單，維持只 focus
    }
  };

  // 從地圖點選縣市時，同步下拉選單
  useEffect(() => {
    if (county === null) return;
    setSelectedArea(findCity(county)?.CityName ?? "");
    setSelectedTown("");
  }, [county]);

  // 右邊的列表+按鈕
  return (
    <div id="voteList">
      <div id="searchList">
        {/* ↓縣市/鄉鎮下拉式選單↓  */}
        <div id="searchBar">
          <div className="select-area">
            <select
              name="area"
              className="area-town"
              id="area"
              ref={areaSelectRef}
              aria-label="選擇縣市"
              onChange={(e) => handlecountry(e)}
              value={selectedArea}
            >
              <option value="">全台灣</option>
              {CITY_LIST.map((getcity, index) => (
                <option value={getcity.CityName} key={index}>
                  {getcity.CityName}
                </option>
              ))}
            </select>
          </div>
          <div className="select-area town">
            <select
              name="town"
              className="area-town"
              id="town"
              aria-label="選擇鄉鎮市區"
              onChange={(e) => handletown(e)}
              value={selectedTown}
              disabled={!findCity(selectedArea)}
            >
              <option value="">{selectedArea ? "全部鄉鎮市區" : "先選縣市"}</option>
              {townname.map((getTown, index) => (
                <option
                  value={getTown.area}
                  className="city-option"
                  key={index}
                >
                  {getTown.area}
                </option>
              ))}
            </select>
          </div>
        </div>
        {/* ↓放更新時間和頻率↓ */}
        <div id="statusText">
          <RefreshStatus key={refreshKey} onExpire={RefreshTime} />
        </div>
        {/* ↓圖例 + 排序↓ */}
        <div className="listToolbar">
          <ul className="listLegend" aria-label="圖例">
            {CANDIDATES.map((c) => (
              <li key={c.id}>
                <span style={{ backgroundColor: c.color }}></span>
                {c.name}
              </li>
            ))}
          </ul>
          <label className="listSort">
            排序
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="default">依地區</option>
              {CANDIDATES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name}得票率
                </option>
              ))}
            </select>
          </label>
        </div>
        <div
          id="sortList"
          className={`scollbar ${scroll.atEnd ? "" : "hasMore"}`}
          ref={listRef}
          onScroll={updateScroll}
          tabIndex={0}
          aria-label="各地區得票率列表"
        >
          {listData.map(({ item, shares, total }) => {
            const winner = CANDIDATES.reduce((a, b) =>
              shares[b.key] > shares[a.key] ? b : a
            );
            return (
              <div key={item.area} className="listChart">
                <div className="listHead">
                  <h4>{item.area}</h4>
                  <span className="listTotal">
                    {total.toLocaleString()} 票
                  </span>
                </div>
                <div className="nums-vote" aria-hidden="true">
                  {CANDIDATES.map((c) => (
                    <div
                      key={c.key}
                      style={{
                        width: pct(shares[c.key]),
                        backgroundColor: c.color,
                      }}
                    ></div>
                  ))}
                </div>
                <ul className="listPcts">
                  {CANDIDATES.map((c) => (
                    <li
                      key={c.key}
                      className={c.id === winner.id ? "isWinner" : ""}
                      aria-label={`${c.name} ${pct(shares[c.key])}`}
                    >
                      <span style={{ backgroundColor: c.color }}></span>
                      {c.name[0]} {pct(shares[c.key])}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
      {/* ↓右邊那一列按鈕↓ */}
      <div id="voteListBtn">
        <div
          className="circleOF"
          id="cSearch"
          {...clickable(focusSearch)}
          aria-label="搜尋縣市"
        >
          <img src={Search} alt="" />
        </div>
        <div
          className="circleOF"
          id="cRefresh"
          {...clickable(RefreshTime)}
          aria-label="立即更新"
        >
          <img src={Refresh} alt="" />
        </div>
        {/* 捲軸：跟著列表位置移動，點上半 / 下半可以翻頁 */}
        <div id="cScroll" onClick={pageScroll} aria-hidden="true">
          <div
            className={dragging ? "scrollThumb isDragging" : "scrollThumb"}
            onPointerDown={startDrag}
            onPointerMove={onDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClick={(e) => e.stopPropagation()}
            style={{
              height: `calc((100% - 10px) * ${thumbSize / 100})`,
              top: `calc(5px + (100% - 10px) * ${(scroll.ratio * (100 - thumbSize)) / 100})`,
            }}
          ></div>
        </div>
        <div
          className="circleOF"
          id="cInfor"
          {...clickable(() => setShowInfo((v) => !v))}
          aria-label="說明"
          aria-expanded={showInfo}
        >
          <img src={Information} alt="" />
        </div>
      </div>
      {showInfo && (
        <div className="infoPanel" role="note">
          <h4>怎麼看這張表？</h4>
          <ul>
            {CANDIDATES.map((c) => (
              <li key={c.id}>
                <span style={{ backgroundColor: c.color }}></span>
                {c.name}（{c.party}）
              </li>
            ))}
          </ul>
          <p>
            每一列是該地區三位候選人的得票率，粗體是該區得票最高的人。用「排序」可以看出每位候選人在哪裡最強。
          </p>
          <p>資料為 2020 年總統大選最終結果，來源：政府資料開放平台。</p>
          <button type="button" onClick={() => setShowInfo(false)}>
            知道了
          </button>
        </div>
      )}
    </div>
  );
};

export default Votelist;
