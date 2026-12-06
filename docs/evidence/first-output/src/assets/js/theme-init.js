/* Loaded as a blocking script in <head> so the saved theme is applied
   before the first paint (no flash). Without JavaScript the CSS follows
   prefers-color-scheme on its own. */
(function () {
  var root = document.documentElement;
  var saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch (e) {
    /* storage blocked: fall back to the system setting */
  }
  if (saved === 'dark' || saved === 'light') {
    root.setAttribute('data-theme', saved);
  } else if (window.matchMedia) {
    root.setAttribute('data-theme', window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
})();
