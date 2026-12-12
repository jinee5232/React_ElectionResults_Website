import CITY_DATA from "../assets/json/area_vote.json";

export const CITY_LIST = CITY_DATA;

const pickVotes = (item) => ({
  tsai: Number(item.tsai),
  han: Number(item.han),
  song: Number(item.song),
});

// 各縣市總計
export const COUNTY_TOTALS = CITY_DATA.map((city) =>
  city.AreaList.find((area) => area.total)
)
  .filter(Boolean)
  .map((item) => ({ area: item.total, ...pickVotes(item) }));

// 全國總計（由各縣市加總）
export const NATIONAL_TOTAL = COUNTY_TOTALS.reduce(
  (sum, item) => ({
    tsai: sum.tsai + item.tsai,
    han: sum.han + item.han,
    song: sum.song + item.song,
  }),
  { tsai: 0, han: 0, song: 0 }
);

// 全國投票率（JSON 裡沒有選舉人數，先保留官方數字）
export const NATIONAL_TURNOUT = "74.9%";

// 「台」「臺」寫法統一後再比對；找不到就回傳 undefined
export const findCity = (name) => {
  if (!name) return undefined;
  const normalized = name.replace(/台/g, "臺");
  return CITY_DATA.find(
    (city) => city.CityName.replace(/台/g, "臺") === normalized
  );
};

// 某縣市底下的鄉鎮市區（排除總計那一筆）
export const getTowns = (cityName) =>
  (findCity(cityName)?.AreaList ?? [])
    .filter((item) => item.area !== undefined)
    .map((item) => ({ area: item.area, ...pickVotes(item) }));

// 某縣市的總票數；沒有指定或找不到時回傳全國
export const getAreaTotal = (cityName) => {
  const total = findCity(cityName)?.AreaList.find((area) => area.total);
  return total ? pickVotes(total) : NATIONAL_TOTAL;
};

// 轉成百分比（0–100）
export const toShares = ({ tsai, han, song }) => {
  const sum = tsai + han + song;
  if (!sum) return { tsai: 0, han: 0, song: 0 };
  return {
    tsai: (tsai / sum) * 100,
    han: (han / sum) * 100,
    song: (song / sum) * 100,
  };
};
