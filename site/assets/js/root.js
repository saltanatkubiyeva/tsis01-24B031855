/* Site root (/) and 404 page.
   - Remembers the language a visitor picks.
   - On the root page only: if a language was saved earlier, open it directly.
   Loaded as a blocking script in <head> so the redirect happens before paint. */
(function () {
  var root = document.documentElement;
  var langs = (root.getAttribute('data-langs') || 'kk ru en').split(' ');

  function readLang() {
    try {
      return localStorage.getItem('lang');
    } catch (e) {
      return null;
    }
  }

  function saveLang(code) {
    try {
      localStorage.setItem('lang', code);
    } catch (e) {
      /* storage blocked: nothing to remember */
    }
  }

  if (root.getAttribute('data-page') === 'chooser') {
    var saved = readLang();
    if (saved && langs.indexOf(saved) !== -1) {
      window.location.replace('/' + saved + '/' + window.location.hash);
      return;
    }
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('[data-lang-link]');
    if (link) saveLang(link.getAttribute('data-lang-link'));
  });
})();
