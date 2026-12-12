import { Fragment, useEffect, useRef } from "react";
import Smallicon from "../assets/Svg/font_small.svg?react";
import Shareicon from "../assets/Svg/share.svg?react";
import Bigicon from "../assets/Svg/font_big.svg?react";
import { CANDIDATES, parseQuote } from "../data/candidates.js";
import { clickable } from "../utils/a11y.js";
import RadarChart from "./RadarChart.jsx";
import { shareOrCopy } from "../utils/share.js";
import "../styles/overlay.css";

// 語錄：第一段文字用 p-1，其餘文字用 p-2，強調字用 em-text
const Quote = ({ text }) =>
  parseQuote(text).map((part, i) =>
    part.color ? (
      <div key={i} className={`em-text ${part.color}`}>
        {part.text}
      </div>
    ) : (
      <p key={i} className={i === 0 ? "p-1" : "p-2"}>
        {part.text}
      </p>
    )
  );

const OverlayWin = ({
  isOpen,
  overlayToLayout,
  inData,
  onShareResult,
  fontScale = 1,
  onFontSmaller,
  onFontBigger,
  canSmaller,
  canBigger,
}) => {
  const closeRef = useRef(null);
  const item = CANDIDATES.find((c) => c.id === inData);
  const visible = isOpen && Boolean(item);

  const close = () => overlayToLayout(false, inData);
  // 用 ref 存最新的 close，避免 Layout 每次重新渲染都讓下面的 effect 重跑（焦點會亂跳）
  const closeLatest = useRef(close);
  closeLatest.current = close;

  // 開啟時：按 Esc 關閉、背景不捲動、焦點移到關閉鈕；關閉後焦點回到原本的位置
  useEffect(() => {
    if (!visible) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeLatest.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [visible]);

  if (!visible) return null;
  const { overlay } = item;

  return (
    <div
      className="overlay"
      id="intr_window"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name}介紹`}
    >
      <div className="overlay_background" onClick={close}></div>
      <div
        className="overlay_container"
        style={{
          backgroundImage: `linear-gradient(
            rgba(253, 250, 250, 0.9),
            rgba(255, 255, 255, 0.9)
          ), url(${overlay.background})`,
        }}
      >
        <div className="overlay_controls">
          <img
            ref={closeRef}
            src={overlay.closeIcon}
            alt="關閉"
            {...clickable(close)}
          />
        </div>
        <div className="overlay_contain" style={{ zoom: fontScale }}>
          {/* 左區塊開始 */}
          <div className="contain_left">
            <img className="contain_photo" src={overlay.photo} alt={item.name} />
            <div className="contain_btn">
              <Smallicon
                className="Smallicon btn"
                {...clickable(onFontSmaller)}
                aria-label="縮小字體"
                aria-disabled={!canSmaller}
              />
              <Bigicon
                className="Bigicon btn"
                {...clickable(onFontBigger)}
                aria-label="放大字體"
                aria-disabled={!canBigger}
              />
              <Shareicon
                className="Shareicon btn"
                {...clickable(async () => onShareResult?.(await shareOrCopy()))}
                aria-label="分享"
              />
            </div>
            <img
              className="contain_photo"
              src={overlay.slogan}
              alt={`${item.name}標語`}
            />

            <div className="content_history">
              <h4>學歷</h4>
              {item.education.map((edu) => (
                <div key={edu}>
                  <p>{edu}</p>
                </div>
              ))}
              <h4>經歷</h4>
              {item.experience.map(([title, years]) => (
                <Fragment key={title}>
                  <p>{title}</p>
                  <p className="p_year">{years}</p>
                </Fragment>
              ))}
            </div>
          </div>
          {/* 右區塊開始 */}
          <div className="contain_right">
            <div className="content_battle">
              <h4>戰力指數</h4>
            </div>
            <div className="contain_slogan">
              {item.quotes.map((quote) => (
                <div
                  key={quote}
                  className="slogan_triangle"
                  style={{ backgroundImage: `url(${overlay.triangle})` }}
                >
                  <Quote text={quote} />
                </div>
              ))}
            </div>

            <div className="battle_photo">
              <RadarChart key={item.id} stats={item.stats} name={item.name} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverlayWin;
