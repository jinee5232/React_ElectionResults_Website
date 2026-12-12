import { useEffect, useRef } from "react";
import "../styles/about.css";

// 「關於這個網站」：資料來源、技術、版本故事、版權（取代原本的頁尾）
const AboutDialog = ({ open, onClose }) => {
  const closeRef = useRef(null);
  const closeLatest = useRef(onClose);
  closeLatest.current = onClose;

  // 開啟時：Esc 關閉、焦點移到關閉鈕；關閉後焦點回到原本的按鈕
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && closeLatest.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previousFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="about" role="dialog" aria-modal="true" aria-labelledby="about-title">
      <div className="aboutBackdrop" onClick={onClose}></div>
      <div className="aboutCard">
        <button
          ref={closeRef}
          type="button"
          className="aboutClose"
          onClick={onClose}
          aria-label="關閉"
        >
          ×
        </button>
        <h2 id="about-title">關於這個網站</h2>
        <p className="aboutLead">
          2020 總統大選的惡搞開票網站：把三位候選人當成格鬥大會的參賽者，看開票也看語錄。
        </p>

        <dl>
          <dt>資料來源</dt>
          <dd>政府資料開放平台（2020 總統大選各縣市、鄉鎮市區得票）</dd>

          <dt>怎麼做的</dt>
          <dd>
            React、Vite、Swiper。新版開票地圖用 d3-geo 和 taiwan-atlas（內政部界線資料）自己畫。
          </dd>

          <dt>版本</dt>
          <dd>
            新手時期做的作品，後來重新整理過：手機版、可讀性、版面，也把開票地圖重做了一次。舊版地圖還留著當紀念，在開票地圖頁可以切換。
          </dd>
        </dl>

        <p className="aboutCopy">網站版權所有 ◎▼◎</p>
      </div>
    </div>
  );
};

export default AboutDialog;
