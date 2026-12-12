/*
 * 讓 div / img / 沒有 href 的 a 也能用鍵盤操作（Tab 選到、Enter / 空白鍵觸發），
 * 並讓螢幕閱讀器知道它是按鈕。不必改成 <button>，原本的 CSS 都不受影響。
 *
 * 用法：<div {...clickable(() => doSomething())}>...</div>
 */
export const clickable = (handler) => ({
  role: "button",
  tabIndex: 0,
  onClick: handler,
  onKeyDown: (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handler(e);
    }
  },
});
