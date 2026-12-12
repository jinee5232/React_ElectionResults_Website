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
              <option value="">請選擇</option>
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
            >
              <option value="">請選擇</option>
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
        <div id="sortList" className="scollbar">
          {/* ↓一排長條圖塞這裡↓ */}
          {showdata.map((item) => {
            const shares = toShares(item);
            const pct = (n) => `${n.toFixed(1)}%`;
            return (
              <div key={item.area} className="listChart">
                <h4>{item.area}</h4>
                <div className="nums-vote">
                  <div
                    className="chart_green"
                    title={`蔡英文 ${pct(shares.tsai)}`}
                    style={{ width: pct(shares.tsai) }}
                  ></div>
                  <div
                    className="chart_blue"
                    title={`韓國瑜 ${pct(shares.han)}`}
                    style={{ width: pct(shares.han) }}
                  ></div>
                  <div
                    className="chart_orange"
                    title={`宋楚瑜 ${pct(shares.song)}`}
                    style={{ width: pct(shares.song) }}
                  ></div>
                </div>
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
        <div id="cScroll"></div>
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
          <p>長條越長，代表該區得票率越高；滑鼠移到長條上可以看到百分比。</p>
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
