import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "../styles/header.css";
import Bigicon from "../assets/Svg/font_big.svg?react";
import Smallicon from "../assets/Svg/font_small.svg?react";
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
  { src: Facebook, platform: "facebook", label: "分享到 Facebook" },
  { src: Instagram, platform: "instagram", label: "分享到 Instagram" },
  { src: Twitter, platform: "twitter", label: "分享到 X" },
  { src: Line, platform: "line", label: "分享到 LINE" },
  { src: Plurk, platform: "plurk", label: "分享到噗浪" },
];

const Header = ({
  headerToLayout,
  onShareResult,
  onFontSmaller,
  onFontBigger,
  canSmaller,
  canBigger,
}) => {
  const [sharebtn, setsharebtn] = useState(false);
  const [shareMove, setShareMove] = useState(false);
  const [sidebaropen, setSidebar] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const isShareOpen = shareMove && !sharebtn;

  // 分享列滑入 / 滑出（再按一次分享鈕也會收起來）
  const toggleShare = () => {
    if (isShareOpen) {
      setsharebtn(true);
    } else {
      setShareMove(true);
      setsharebtn(false);
    }
  };

  const handleShare = async (platform) => {
    setsharebtn(true);
    onShareResult?.(await shareTo(platform));
  };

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

  // 桌機版選單：「開票地圖」是換頁；後面三位候選人是打開介紹彈窗，
  // 用分隔線和政黨色點區分（手機版漢堡選單另外寫在下面）
  const menuItems = (
    <>
      <li className="menuPage">
        <NavLink
          to="mappage"
          className={({ isActive }) => (isActive ? "current" : undefined)}
          onClick={() => setSidebar(false)}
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
    </>
  );

  return (
    <div className="HBG">
      <header className="isTop">
        <div className="wrap">
          <div className="logo">
            <Link to="/" aria-label="回首頁">
              <div id="logo_img"></div>
            </Link>
          </div>
          <nav aria-label="主選單">
            <ul className="menu">{menuItems}</ul>
          </nav>
          <ul className="socialList">
            <li>
              <a
                className="btnFontSize"
                {...clickable(onFontSmaller)}
                aria-label="縮小字體"
                aria-disabled={!canSmaller}
              >
                <Smallicon className="smallIcon" />
              </a>
            </li>
            <li>
              <a
                className="btnFontSize"
                {...clickable(onFontBigger)}
                aria-label="放大字體"
                aria-disabled={!canBigger}
              >
                <Bigicon className="bigIcon" />
              </a>
            </li>
            <li>
              <a
                className="btn-share"
                {...clickable(toggleShare)}
                aria-label="分享"
                aria-expanded={isShareOpen}
              >
                <Shareicon className="shareIcon" />
              </a>
            </li>
            <li>
              <a
                className="btn-about"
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
        <div
          className={`share social-software ${
            sharebtn
              ? "share-animation-back"
              : shareMove
              ? "share_animation"
              : ""
          }`}
        >
          {SOCIAL_ICONS.map((icon) => (
            <img
              key={icon.platform}
              src={icon.src}
              alt={icon.label}
              title={icon.label}
              {...clickable(() => handleShare(icon.platform))}
              tabIndex={isShareOpen ? 0 : -1}
            />
          ))}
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
          className={({ isActive }) => (isActive ? "current" : undefined)}
          onClick={() => setSidebar(false)}
        >
                    <img src={Livephoto} alt="" />
                    開票地圖
                  </NavLink>
                </li>
                {CANDIDATES.map((c) => (
                  <li key={c.id}>
                    <a {...clickable(() => openCandidate(c.id))}>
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
                <a
                  className="sideToolBtn"
                  {...clickable(onFontSmaller)}
                  aria-label="縮小字體"
                  aria-disabled={!canSmaller}
                >
                  <Smallicon />
                </a>
                <a
                  className="sideToolBtn"
                  {...clickable(onFontBigger)}
                  aria-label="放大字體"
                  aria-disabled={!canBigger}
                >
                  <Bigicon />
                </a>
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
