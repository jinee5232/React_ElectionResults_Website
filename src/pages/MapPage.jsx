import { useEffect, useState, useRef } from "react";
import "../styles/mapppage.css";
import Votelist from "../components/votelist.jsx";
import MapVersionSwitch from "../components/MapVersionSwitch.jsx";
import { CANDIDATES } from "../data/candidates.js";
import { clickable } from "../utils/a11y.js";
import {
  findCity,
  getAreaTotal,
  toShares,
  NATIONAL_TURNOUT,
} from "../data/votes.js";

// 開票地圖（舊版）：新手時期做的第一版，留著當紀念
const MapPage = () => {
  const [clickedCountry, setClickedCountry] = useState(null);
  const [candidateId, setCandidateId] = useState(0);
  const iframeRef = useRef(null);

  // 最後一張載入完成的地圖；和目前要顯示的不同就代表還在載入
  const [loadedMapUrl, setLoadedMapUrl] = useState(null);

  const candidate = CANDIDATES[candidateId];
  const mapLoaded = loadedMapUrl === candidate.mapUrl;
  const city = findCity(clickedCountry);
  const votes = getAreaTotal(clickedCountry);
  const shares = toShares(votes);
  const totalVotes = votes.tsai + votes.han + votes.song;

  // 通知地圖 iframe 目前選的縣市
  const postCountyToMap = (county) => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: "countyChange", county },
      "*"
    );
  };

  const handleSelectedArea = (selectedArea) => {
    setClickedCountry(selectedArea);
    postCountyToMap(selectedArea);
  };

  // 接收地圖 iframe 點選縣市的訊息
  useEffect(() => {
    const handleMessage = (event) => {
      if (
        !iframeRef.current ||
        event.source !== iframeRef.current.contentWindow
      )
        return;
      const { type, county } = event.data ?? {};
      if (type === "mapClick") {
        setClickedCountry(county);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div id="main">
      <div id="content">
        {/* 左邊的卡片  start */}
        <div id="voteCard">
          <div id="cardContent">
            <div id="cardMap">
              <iframe
                className="mapgreen"
                src={candidate.mapUrl}
                width="100%"
                height="110%"
                allowFullScreen={true}
                frameBorder={0}
                ref={iframeRef}
                title={`${candidate.name}得票分布地圖`}
                // 切換候選人時 iframe 會重新載入，載入後補傳目前的縣市
                onLoad={() => {
                  setLoadedMapUrl(candidate.mapUrl);
                  if (clickedCountry) postCountyToMap(clickedCountry);
                }}
              ></iframe>
              {!mapLoaded && (
                <div className="mapLoading" role="status">
                  <span
                    className="mapLoadingDot"
                    style={{ backgroundColor: candidate.color }}
                  ></span>
                  地圖載入中…
                </div>
              )}
            </div>
            {/* 地圖下面的東西 start */}
            <div id="cardVotes">
              {/* ↓地名+投票率↓ */}
              <div id="placeName">
                <h4>{city ? city.CityName : "台灣"}</h4>
                <p>
                  {city
                    ? `總票數${totalVotes.toLocaleString()}`
                    : `投票率${NATIONAL_TURNOUT}`}
                </p>
              </div>
              {/* ↓候選人名字+得票數↓ */}
              <div id="candidate">
                <div>
                  <h5 style={{ color: candidate.color }}>{candidate.name}</h5>
                  <div id="imgSeal"></div>
                </div>
                <p>得票數{votes[candidate.key].toLocaleString()}</p>
              </div>
              {/* ↓得票率長條圖：依比例分段，目前選的候選人亮起↓ */}
              <div id="voteRate">
                <div className="barContent">
                  {CANDIDATES.map((c) => (
                    <p
                      key={c.id}
                      className={`barSegment ${
                        c.id === candidateId ? "isSelected" : ""
                      }`}
                      title={`${c.name} ${shares[c.key].toFixed(1)}%`}
                      style={{
                        width: `${shares[c.key]}%`,
                        background: c.color,
                      }}
                    >
                      {shares[c.key] >= 8 ? `${shares[c.key].toFixed(1)}%` : ""}
                    </p>
                  ))}
                </div>
              </div>

              {/* ↓開票狀態↓ */}
              <div id="voteStatus">
                <p>最終結果</p>
              </div>
              {/* ↓政黨顏色小科普（點擊切換地圖）↓ */}
              <div id="partyColor">
                {CANDIDATES.map((c) => (
                  <div
                    key={c.id}
                    {...clickable(() => setCandidateId(c.id))}
                    aria-pressed={c.id === candidateId}
                    aria-label={`顯示${c.name}得票地圖`}
                    style={{ cursor: "pointer" }}
                  >
                    <div
                      className="partySquare"
                      style={{ backgroundColor: c.color }}
                    ></div>
                    <p
                      style={{
                        fontWeight: c.id === candidateId ? 700 : undefined,
                      }}
                    >
                      {c.party}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            {/* 地圖下面的東西 end  */}
          </div>
        </div>
        {/* 左邊的卡片  end */}

        <Votelist
          county={clickedCountry}
          handleSelectedArea={handleSelectedArea}
        />
      </div>
      <MapVersionSwitch floating />
    </div>
  );
};

export default MapPage;
