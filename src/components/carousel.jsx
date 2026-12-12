import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { clickable } from "../utils/a11y.js";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-cards";
import "swiper/css/navigation";
import "../styles/carousel.css";
import "swiper/css/pagination";
import left_rectangle from "../assets/homepage/left_rectangle.png";
import right_rectangle from "../assets/homepage/right_rectangle.png";
import cadicate_T2 from "../assets/homepage/cadicate_T2.webp";
import cadicate_H2 from "../assets/homepage/cadicate_H2.webp";
import cadicate_S2 from "../assets/homepage/cadicate_S2.webp";
import slogan_1 from "../assets/homepage/slogan_1.png";
import slogan_2 from "../assets/homepage/slogan_2.png";
import slogan_3 from "../assets/homepage/slogan_3.png";
import {
  EffectCards,
  Autoplay,
  Navigation,
  Pagination,
  Controller,
} from "swiper/modules";
const Carousel = () => {
  const [firstSwiper, setFirstSwiper] = useState(null);
  const [secondSwiper, setSecondSwiper] = useState(null);
  const { openOverlay } = useOutletContext() ?? {};
  return (
    <div className="swiper-container">
      <img className="left-rect" src={left_rectangle} alt="" />
      {/* Swiper 1 */}
      <Swiper
        effect={"cards"}
        grabCursor={true}
        modules={[EffectCards, Navigation, Pagination, Autoplay, Controller]}
        loop={true}
        navigation={true}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        onSwiper={setFirstSwiper}
        controller={{ control: secondSwiper }}
        className="mySwiper1"
      >
        <div className="swiper-wrapper">
          <SwiperSlide className="swiper-slide sShadow">
            <img
              src={cadicate_T2}
              alt="蔡英文（點擊看介紹）"
              style={{ cursor: "pointer" }}
              {...clickable(() => openOverlay?.(0))}
            />
          </SwiperSlide>
          <SwiperSlide className="swiper-slide sShadow">
            <img
              src={cadicate_H2}
              alt="韓國瑜（點擊看介紹）"
              style={{ cursor: "pointer" }}
              {...clickable(() => openOverlay?.(1))}
            />
          </SwiperSlide>
          <SwiperSlide className="swiper-slide sShadow">
            <img
              src={cadicate_S2}
              alt="宋楚瑜（點擊看介紹）"
              style={{ cursor: "pointer" }}
              {...clickable(() => openOverlay?.(2))}
            />
          </SwiperSlide>

          {/* Navigation buttons */}
          <div className="swiper-button-prev"></div>
          <div className="swiper-button-next"></div>
        </div>
      </Swiper>
      <Swiper
        className="mySwiper2 slogan"
        modules={[Controller]}
        loop={true}
        grabCursor={true}
        onSwiper={setSecondSwiper}
        controller={{ control: firstSwiper }}
      >
        {/*Swiper 2 */}

        <div className="swiper-wrapper">
          <SwiperSlide className="swiper-slide">
            <img src={slogan_1} alt="" />
          </SwiperSlide>
          <SwiperSlide className="swiper-slide">
            <img src={slogan_2} alt="" />
          </SwiperSlide>
          <SwiperSlide className="swiper-slide">
            <img src={slogan_3} alt="" />
          </SwiperSlide>
        </div>

        <img className="right-rect" src={right_rectangle} alt="" />
      </Swiper>
    </div>
  );
};

export default Carousel;
