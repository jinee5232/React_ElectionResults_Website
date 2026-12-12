import CloseGbtn from "/icon/btn_close_green.png";
import CloseBbtn from "/icon/btn_close_blue.png";
import CloseObtn from "/icon/btn_close_orange.png";
import BGtasi from "/images/tasi_bg.webp";
import PTtasi from "/images/tasi_photo.webp";
import SLtasi from "/images/tasi_slogan.webp";
import BTtasi from "/images/tasi_battle.webp";
import TGtasi from "/icon/tasi_triangle.png";
import BGhan from "/images/han_bg.webp";
import PThan from "/images/han_photo.webp";
import SLhan from "/images/han_slogan.webp";
import BThan from "/images/han_battle.webp";
import TGhan from "/icon/han_triangle.png";
import BGsong from "/images/song_bg.webp";
import PTsong from "/images/song_photo.webp";
import SLsong from "/images/song_slogan.webp";
import BTsong from "/images/song_battle.webp";
import TGsong from "/icon/song_triangle.png";

/*
 * 語錄寫法：用 {{顏色:文字}} 標出要強調的字
 * 顏色可用 green / blue / red / orange（對應 overlay.css 的 .em-text.xxx）
 */
export const CANDIDATES = [
  {
    id: 0,
    key: "tsai", // 對應 area_vote.json 的欄位
    name: "蔡英文",
    nickname: "辣小英",
    party: "民進黨",
    color: "#1b9431", // 三黨顏色和 style.css 的 --color-green / blue / orange 一致
    mapUrl: "https://plotdb.io/v/chart/34089",
    overlay: {
      background: BGtasi,
      closeIcon: CloseGbtn,
      photo: PTtasi,
      slogan: SLtasi,
      battle: BTtasi,
      triangle: TGtasi,
    },
    education: [
      "英國倫敦政治經濟學院法學博士學位",
      "美國康乃爾大學法學院法學碩士",
      "國立臺灣大學法律系法學學士",
    ],
    experience: [
      ["民進黨主席", "-- 2014－迄今"],
      ["行政院副院長", "-- 2006－2007"],
      ["民進黨不分區立法委員", "-- 2004－2006"],
    ],
    quotes: [
      "「{{red:中國}}只要{{green:不擋}}，就是對我們最大的{{green:幫助}}。」",
      "「其實我……是{{green:接近}}的，只是你不知道我在{{green:接近}}你而已。」",
      "「或許有些人一時{{green:感受不到}}，我相信，{{green:時間到了}}，他們一定會感受到這是個很認真的政府，我有很認真的在{{green:解決問題}}，也一定會有{{green:成效}}的。」",
      "「當年{{red:製造問題}}的人不僅{{blue:不反省}}，現在還反過來說要教訓{{green:改革}}的人。」",
      "「我們要提醒{{green:全黨上下}}，應該要用『誠惶誠恐，如履薄冰』的心情來看待人民的託付。我們可以{{green:高興}}，但是我們從今天晚上開始，就要以這一次{{blue:國民黨}}的{{red:失敗}}為警惕。一個政府如果不站在{{green:人民}}的這一邊，人民會隨時把權力{{green:收回去}}。」",
    ],
  },
  {
    id: 1,
    key: "han",
    name: "韓國瑜",
    nickname: "韓導",
    party: "國民黨",
    color: "#000095",
    mapUrl: "https://plotdb.io/v/chart/34088",
    overlay: {
      background: BGhan,
      closeIcon: CloseBbtn,
      photo: PThan,
      slogan: SLhan,
      battle: BThan,
      triangle: TGhan,
    },
    education: [
      "北京大學政府管理研究所博士班",
      "國立政治大學法學院東亞研究所法學碩士",
      "東吳大學外文學院英文學系文學學士",
    ],
    experience: [
      ["財團法人典亮慈善基金會董事長", "--2022－迄今"],
      ["中國國民黨中央委員會常務委員", "--2020－迄今"],
      ["高雄市第3屆市長", "--2018－2020"],
    ],
    quotes: [
      "「貨賣得出去，人跟錢進得來，高雄{{blue:發大財}}！」",
      "「得民心者得{{blue:天下}}，得民調者得{{red:痔瘡}}。」",
      "「來高雄投資，給高雄{{blue:一萬個}}工作機會，我就{{red:以身相許}}，晚上跟你睡覺。。。是陪{{green:泡茶聊天}}，不要想歪了！」",
      "「我準備承擔任何{{blue:重要職務}}，為了中華民國，不惜{{red:粉身碎骨}}。」",
      "「立足{{green:台灣}}>胸懷{{red:大陸}}>放眼{{blue:世界}}>征服宇宙∞」",
      "「莫忘世上{{blue:苦人}}多。」",
      "「說出嘴的{{blue:話語}}和吃進肚的{{blue:東西}}同樣重要。」",
      "「{{blue:國民黨}}再不努力，這一支{{red:股票}}就要下市了！進入{{green:全額交割股}}！」",
    ],
  },
  {
    id: 2,
    key: "song",
    name: "宋楚瑜",
    nickname: "辣個男人",
    party: "親民黨",
    color: "#ff6310",
    mapUrl: "https://plotdb.io/v/chart/34083",
    overlay: {
      background: BGsong,
      closeIcon: CloseObtn,
      photo: PTsong,
      slogan: SLsong,
      battle: BTsong,
      triangle: TGsong,
    },
    education: [
      "喬治城大學政治學博士",
      "柏克萊加利福尼亞大學政治學碩士",
      "加利福尼亞大學柏克萊分校國際關係碩士",
      "國立政治大學外交學系法學學士",
    ],
    experience: [
      ["親民黨主席", "--2000－迄今"],
      ["臺北市政府市政顧問總召集人", "--2014－2021"],
      ["中華民國總統府資政", "--2016－2019"],
    ],
    quotes: [
      "「自古時勢造{{orange:英雄}}，豈有{{orange:主角}}等燈光！」",
      "「你可以去問他們為什麼不讓宋楚瑜{{orange:參選}}，其實{{blue:藍白合}}只要推宋楚瑜出來參選，問題不就{{orange:解決}}了嗎？」",
      "「希望{{blue:國民黨}}好朋友們，好好去看一看{{green:古文觀止}}，宋楚瑜只有兩萬票，不要自己四面楚歌、草木皆兵，就怕中了我的{{orange:十面埋伏}}。」",
      "「希望{{orange:馬總統}}對八年來人民遇到的問題多費點心，而不是要評論{{blue:下任總統}}是男性還是女性。」",
      "「宋楚瑜也好，{{orange:親民黨}}也好，不會去對於{{green:民進黨}}新執政之後，要給他們去喬位置，去找什麼官來做。我們要提的是在{{orange:立法院}}，我們{{blue:共同協助}}，我們不要站在任何哪個政黨那一邊而是站在{{orange:人民}}那一邊。」",
    ],
  },
];

/*
 * 把語錄字串切成片段：
 * "「高雄{{blue:發大財}}！」" →
 * [{ text: "「高雄" }, { text: "發大財", color: "blue" }, { text: "！」" }]
 */
export const parseQuote = (quote) => {
  const parts = [];
  const pattern = /\{\{(\w+):([^}]+)\}\}/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(quote)) !== null) {
    if (match.index > last) parts.push({ text: quote.slice(last, match.index) });
    parts.push({ text: match[2], color: match[1] });
    last = pattern.lastIndex;
  }
  if (last < quote.length) parts.push({ text: quote.slice(last) });
  return parts;
};
