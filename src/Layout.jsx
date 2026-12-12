import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./components/header.jsx";
import Footer from "./components/footer.jsx";
import Overlay from "./components/overlayWin.jsx";
import { SHARE_MESSAGES } from "./utils/share.js";
import "./styles/style.css";

// 字體大小的段數（1 = 原始大小）
const FONT_STEPS = [0.9, 1, 1.1, 1.2];
const FONT_STORAGE_KEY = "fontStep";

const loadFontStep = () => {
  const saved = Number(localStorage.getItem(FONT_STORAGE_KEY));
  return Number.isInteger(saved) && FONT_STEPS[saved] ? saved : 1;
};

// 這些頁面自己在頁面裡標資料來源，不顯示共用頁尾
const NO_FOOTER = ["/mappage2"];

const Layout = () => {
  const { pathname } = useLocation();
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [candidateId, setCandidateId] = useState(0);
  const [fontStep, setFontStep] = useState(loadFontStep);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  // 開關候選人介紹彈窗
  const changeState = (open, id) => {
    setIsOverlayOpen(open);
    setCandidateId(id);
  };

  // 字體大小
  const changeFont = (delta) => {
    setFontStep((step) =>
      Math.min(FONT_STEPS.length - 1, Math.max(0, step + delta))
    );
  };
  useEffect(() => {
    localStorage.setItem(FONT_STORAGE_KEY, String(fontStep));
  }, [fontStep]);

  // 畫面下方的提示訊息（例如「已複製網址」）
  const showToast = (message) => {
    if (!message) return;
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2500);
  };
  const handleShareResult = (result) => showToast(SHARE_MESSAGES[result]);

  const fontControls = {
    fontScale: FONT_STEPS[fontStep],
    onFontSmaller: () => changeFont(-1),
    onFontBigger: () => changeFont(1),
    canSmaller: fontStep > 0,
    canBigger: fontStep < FONT_STEPS.length - 1,
  };

  return (
    <div>
      <Overlay
        isOpen={isOverlayOpen}
        overlayToLayout={changeState}
        inData={candidateId}
        onShareResult={handleShareResult}
        {...fontControls}
      />
      <Header
        headerToLayout={changeState}
        onShareResult={handleShareResult}
        {...fontControls}
      />
      {/* --font-scale：讓頁面在放大字體時仍能算出剛好一個畫面的高度 */}
      <main
        style={{
          zoom: fontControls.fontScale,
          "--font-scale": fontControls.fontScale,
        }}
      >
        <Outlet context={{ openOverlay: (id) => changeState(true, id) }} />
      </main>
      {!NO_FOOTER.includes(pathname) && <Footer />}
      <div className="toast" role="status" aria-live="polite">
        {toast && <p>{toast}</p>}
      </div>
    </div>
  );
};

export default Layout;
