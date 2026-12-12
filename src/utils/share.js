const SHARE_TEXT = "2020 總統大選格鬥大會，快來看開票！";

const currentUrl = () => window.location.href;

// 各平台的分享網址
const SHARE_URLS = {
  facebook: (url) =>
    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  twitter: (url) =>
    `https://twitter.com/intent/tweet?url=${encodeURIComponent(
      url
    )}&text=${encodeURIComponent(SHARE_TEXT)}`,
  line: (url) =>
    `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}`,
  plurk: (url) =>
    `https://www.plurk.com/?qualifier=shares&status=${encodeURIComponent(
      `${url} (${SHARE_TEXT})`
    )}`,
};

/*
 * 用手機 / 系統內建的分享選單；不支援的話就複製連結。
 * 回傳 "shared" | "copied" | "cancelled" | "failed"
 */
export const shareOrCopy = async () => {
  const url = currentUrl();
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, text: SHARE_TEXT, url });
      return "shared";
    } catch (err) {
      if (err?.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
};

/*
 * 分享到指定平台。Instagram 沒有網頁分享網址，改用系統分享或複製連結。
 */
export const shareTo = async (platform) => {
  const build = SHARE_URLS[platform];
  if (!build) return shareOrCopy();
  window.open(build(currentUrl()), "_blank", "noopener,noreferrer");
  return "shared";
};

// 給提示訊息用的文字
export const SHARE_MESSAGES = {
  copied: "已複製網址，貼給朋友吧！",
  failed: "無法複製網址，請手動複製網址列",
};
