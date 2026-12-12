import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "../styles/header.css";
import Shareicon from "../assets/Svg/share.svg?react";
import Instagram from "/icon/Instagram.png";
import Twitter from "/icon/TwitterX.png";
import Facebook from "/icon/Facebook.png";
import Livephoto from "/icon/headphones2.png";
import Line from "/icon/LINE.png";
import Plurk from "/icon/Plurk.png";
import { CANDIDATES } from "../data/candidates.js";
import { clickable } from "../utils/a11y.js";
import { shareOrCopy, shareTo } from "../utils/share.js";
import AboutDialog from "./AboutDialog.jsx";

const SOCIAL_ICONS = [
  { src: Facebook, platform: "facebook", label: "Facebook" },
  { src: Instagram, platform: "instagram", label: "Instagram" },
  { src: Twitter, platform: "twitter", label: "X" },
  { src: Line, platform: "line", label: "LINE" },
  { src: Plurk, platform: "plurk", label: "噗浪" },
];

// 字體大小：一組兩顆按鈕（小 / 大），桌機和手機選單共用
const FontSizeControl = ({
  onFontSmaller,
  onFontBigger,
  canSmaller,
  canBigger,
  className,
}) => (
  <div className={`fontSeg ${className || ""}`} role="group" aria-label="字體大小">
    <a
      {...clickable(onFontSmaller)}
      aria-label="縮小字體"
      aria-disabled={!canSmaller}
    >
      <span className="fontSegSmall" aria-hidden="true">
        小
      </span>
    </a>
    <a
      {...clickable(onFontBigger)}
      aria-label="放大字體"
      aria-disabled={!canBigger}
    >
      <span className="fontSegBig" aria-hidden="true">
        大
      </span>
    </a>
  </div>
);

const Header = ({
  headerToLayout,
  onShareResult,
  onFontSmaller,
  onFontBigger,
  canSmaller,
  canBigger,
}) => {
  const [shareOpen, setShareOpen] = useState(false);
  const [sidebaropen, setSidebar] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const shareRef = useRef(null);

  const fontProps = { onFontSmaller, onFontBigger, canSmaller, canBigger };

  const handleShare = async (platform) => {
    setShareOpen(false);
    onShareResult?.(await shareTo(platform));
  };

  // 分享選單打開時：點外面或按 Esc 收起
  useEffect(() => {
    if (!shareOpen) return;
    const onDown = (e) => {
      if (!shareRef.current?.contains(e.target)) setShareOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setShareOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [shareOpen]);

  // 漢堡選單打開時，按 Esc 關閉
  useEffect(() => {
    if (!sidebaropen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSidebar(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebaropen]);

  const openCandidate = (id) => {
    setSidebar(false);
    headerToLayout(true, id);
  };

  return (
    <div className="HBG">
      <header className="isTop">
        <div className="wrap">
          <div className="logo">
            <Link to="/" aria-label="回首頁">
              <div id="logo_img"></div>
            </Link>
          </div>

          {/* 「開票地圖」是換頁；後面三位候選人是打開介紹彈窗，用分隔線和政黨色點區分 */}
          <nav aria-label="主選單">
            <ul className="menu">
              <li className="menuPage">
                <NavLink
                  to="mappage"
                  className={({ isActive }) => (isActive ? "current" : undefined)}
                >
                  <img src={Livephoto} alt="" />
                  開票地圖
                </NavLink>
              </li>
              {CANDIDATES.map((c) => (
                <li key={c.id} className="menuCandidate">
                  <a
                    {...clickable(() => openCandidate(c.id))}
                    aria-label={`${c.nickname}（${c.name}介紹）`}
                    aria-haspopup="dialog"
                    style={{ "--party": c.color }}
                  >
                    <span className="menuDot" aria-hidden="true"></span>
                    {c.nickname}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="socialList">
            <li>
              <FontSizeControl {...fontProps} />
            </li>
            <li className="shareWrap" ref={shareRef}>
              <a
                className="toolBtn"
                {...clickable(() => setShareOpen((v) => !v))}
                aria-label="分享"
                aria-expanded={shareOpen}
                aria-controls="share-menu"
              >
                <Shareicon className="shareIcon" />
              </a>
              {shareOpen && (
                <div className="shareMenu" id="share-menu">
                  <p className="shareMenuTitle">分享到</p>
                  <ul>
                    {SOCIAL_ICONS.map((icon) => (
                      <li key={icon.platform}>
                        <a
                          {...clickable(() => handleShare(icon.platform))}
                          aria-label={`分享到 ${icon.label}`}
                          title={icon.label}
                        >
                          <img src={icon.src} alt="" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
            <li>
              <a
                className="toolBtn"
                {...clickable(() => setAboutOpen(true))}
                aria-label="關於這個網站"
                aria-haspopup="dialog"
              >
                <span className="aboutIcon" aria-hidden="true">
                  i
                </span>
              </a>
            </li>
          </ul>

          <button
            type="button"
            className={`menuOpenBtn ${sidebaropen ? "open" : ""}`}
            aria-controls="mobile-menu"
            onClick={() => setSidebar(!sidebaropen)}
            aria-label={sidebaropen ? "關閉選單" : "開啟選單"}
            aria-expanded={sidebaropen}
          >
            <span></span>
          </button>
        </div>

        {sidebaropen && (
          <>
            <div
              className="sidebarBackdrop"
              onClick={() => setSidebar(false)}
            ></div>
            <div className="hameSidebar" id="mobile-menu">
              <ul className="sideMenu">
                <li>
                  <NavLink
                    to="mappage"
                    className={({ isActive }) =>
                      isActive ? "current" : undefined
                    }
                    onClick={() => setSidebar(false)}
                  >
                    <img src={Livephoto} alt="" />
                    開票地圖
                  </NavLink>
                </li>
                {CANDIDATES.map((c) => (
                  <li key={c.id}>
                    <a
                      {...clickable(() => openCandidate(c.id))}
                      aria-haspopup="dialog"
                    >
                      <span
                        className="sideDot"
                        style={{ backgroundColor: c.color }}
                      ></span>
                      {c.nickname}
                      <small>{c.name}</small>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="sideTools">
                <span className="sideToolsLabel">字體大小</span>
                <FontSizeControl {...fontProps} />
              </div>
              <a
                className="sideShare"
                {...clickable(async () => onShareResult?.(await shareOrCopy()))}
              >
                <Shareicon className="shareIcon" />
                分享這個網站
              </a>
              <a
                className="sideAbout"
                {...clickable(() => {
                  setSidebar(false);
                  setAboutOpen(true);
                })}
                aria-haspopup="dialog"
              >
                關於這個網站
              </a>
            </div>
          </>
        )}
        <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
      </header>
    </div>
  );
};

export default Header;
