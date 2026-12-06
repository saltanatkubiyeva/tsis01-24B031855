/* Loaded as a blocking script in <head> so the saved theme is applied
   before the first paint (no flash). The default theme is dark burgundy;
   without JavaScript the CSS shows the dark theme as well. */
(function () {
  var root = document.documentElement;
  var saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch (e) {
    /* storage blocked: use the default theme */
  }
  root.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');

  // Browser UI (theme-color) follows the chosen theme.
  var bg = getComputedStyle(root).getPropertyValue('--bg').trim();
  if (bg) {
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', bg);
  }
})();
