import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards, Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-cards";
import "swiper/css/navigation";
import "../styles/carousel.css";
import { clickable } from "../utils/a11y.js";
import cadicate_T2 from "../assets/homepage/cadicate_T2.webp";
import cadicate_H2 from "../assets/homepage/cadicate_H2.webp";
import cadicate_S2 from "../assets/homepage/cadicate_S2.webp";
import slogan_1 from "../assets/homepage/slogan_1.png";
import slogan_2 from "../assets/homepage/slogan_2.png";
import slogan_3 from "../assets/homepage/slogan_3.png";

// 卡片和標語的順序要一致：蔡英文、韓國瑜、宋楚瑜（id 0 / 1 / 2）
const SLIDES = [
  {
    id: 0,
    card: cadicate_T2,
    name: "蔡英文",
    slogan: slogan_1,
    sloganText: "但若台灣有需要時，我們都是辣台派，該辣就辣！",
  },
  {
    id: 1,
    card: cadicate_H2,
    name: "韓國瑜",
    slogan: slogan_2,
    sloganText: "我叫韓國瑜，號稱百年難得一見政治奇才！",
  },
  {
    id: 2,
    card: cadicate_S2,
    name: "宋楚瑜",
    slogan: slogan_3,
    sloganText: "辣個男人或許會遲到，但絕不會缺席！",
  },
];

// 無限循環：Swiper 的 loop 至少要 6 張左右才順，3 張卡片複製成 9 張（看起來還是 3 張）
const LOOP_SLIDES = [...SLIDES, ...SLIDES, ...SLIDES];

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const Carousel = () => {
  // 目前是哪位候選人（0 / 1 / 2），標語跟著它顯示
  const [current, setCurrent] = useState(0);
  const { openOverlay } = useOutletContext() ?? {};

  return (
    <div className="swiper-container">
      {/* 候選人卡片：一直往同一個方向循環，不會跳回第一張 */}
      <Swiper
        className="mySwiper1"
        effect="cards"
        grabCursor={true}
        modules={[EffectCards, Navigation, Autoplay]}
        loop={true}
        navigation={true}
        // 系統設定「減少動態效果」時不自動播放、切換不做動畫
        autoplay={
          prefersReducedMotion
            ? false
            : {
                delay: 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
        }
        speed={prefersReducedMotion ? 0 : 300}
        onRealIndexChange={(swiper) =>
          setCurrent(swiper.realIndex % SLIDES.length)
        }
      >
        {LOOP_SLIDES.map((s, i) => (
          <SwiperSlide key={i} className="sShadow">
            <img
              src={s.card}
              alt={`${s.name}（點擊看介紹）`}
              {...clickable(() => openOverlay?.(s.id))}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      {/* 標語：顯示目前那位候選人的，淡入淡出切換 */}
      <div className="mySwiper2 slogan sloganFade" aria-live="polite">
        {SLIDES.map((s) => (
          <img
            key={s.id}
            src={s.slogan}
            alt={s.id === current ? s.sloganText : ""}
            aria-hidden={s.id !== current}
            className={s.id === current ? "isCurrent" : undefined}
          />
        ))}
      </div>
    </div>
  );
};

export default Carousel;
