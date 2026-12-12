import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/mapversion.css";

// 開票地圖的新版／舊版切換，加上版本說明
// floating：舊版頁面版面比較滿，按鈕改成浮在左下角
const MapVersionSwitch = ({ floating = false }) => {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // 點外面或按 Esc 關閉說明
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`mapVer${floating ? " isFloating" : ""}`} ref={boxRef}>
      <nav className="mapVerSwitch" aria-label="開票地圖版本">
        <NavLink to="/mappage" end>
          新版
        </NavLink>
        <NavLink to="/mappage/v1">舊版</NavLink>
      </nav>
      <button
        type="button"
        className="mapVerInfo"
        aria-expanded={open}
        aria-controls="map-version-note"
        aria-label="兩個版本有什麼不同"
        onClick={() => setOpen((v) => !v)}
      >
        ?
      </button>

      {open && (
        <div className="mapVerNote" id="map-version-note" role="dialog" aria-label="版本說明">
          <h2>兩個版本</h2>
          <dl>
            <dt>新版</dt>
            <dd>
              自己用 d3 畫的地圖。可以看各地勝負，點縣市放大看鄉鎮市區，地圖和列表會互相連動。
            </dd>
            <dt>舊版</dt>
            <dd>
              新手時期做的第一版，地圖是嵌入 PlotDB 的圖表。PlotDB 已經停止服務，這版留著當紀念。
            </dd>
          </dl>
        </div>
      )}
    </div>
  );
};

export default MapVersionSwitch;
