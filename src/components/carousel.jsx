import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards, Autoplay, Navigation, Controller } from "swiper/modules";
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

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const Carousel = () => {
  const [firstSwiper, setFirstSwiper] = useState(null);
  const [secondSwiper, setSecondSwiper] = useState(null);
  const { openOverlay } = useOutletContext() ?? {};

  return (
    <div className="swiper-container">
      {/* 候選人卡片 */}
      <Swiper
        className="mySwiper1"
        effect="cards"
        grabCursor={true}
        modules={[EffectCards, Navigation, Autoplay, Controller]}
        // 只有 3 張卡片，loop 模式張數不夠會卡住（卡片不動、只有標語在換），
        // 改用 rewind：播到最後一張再回到第一張
        rewind={true}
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
        onSwiper={setFirstSwiper}
        controller={{ control: secondSwiper }}
      >
        {SLIDES.map((s) => (
          <SwiperSlide key={s.id} className="sShadow">
            <img
              src={s.card}
              alt={`${s.name}（點擊看介紹）`}
              style={{ cursor: "pointer" }}
              {...clickable(() => openOverlay?.(s.id))}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      {/* 標語：跟著卡片一起切換 */}
      <Swiper
        className="mySwiper2 slogan"
        modules={[Controller]}
        rewind={true}
        grabCursor={true}
        speed={prefersReducedMotion ? 0 : 300}
        onSwiper={setSecondSwiper}
        controller={{ control: firstSwiper }}
      >
        {SLIDES.map((s) => (
          <SwiperSlide key={s.id}>
            <img src={s.slogan} alt={s.sloganText} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default Carousel;
