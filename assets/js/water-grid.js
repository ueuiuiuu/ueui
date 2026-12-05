/* 页面底色跟随明暗主题
   原先的水面格子背景会干扰阅读，已经移除；
   这里只保留 html 底色同步，避免主题切换/滚动越界时边缘露出白条。
*/
(function () {
  function syncHtmlBackground() {
    var dark = document.body.getAttribute('data-md-color-scheme') !== 'default';
    document.documentElement.style.backgroundColor = dark ? '#0a0a0a' : '#ffffff';
  }

  syncHtmlBackground();

  var observer = new MutationObserver(syncHtmlBackground);
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ['data-md-color-scheme']
  });
})();
