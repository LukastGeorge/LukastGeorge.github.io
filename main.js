// Language (EN/VI) and light/dark theme toggles. No libraries, no tracking.
(() => {
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: not remembered */ } },
  };

  // ---- language: ?lang=vi|en, then the saved choice, then the browser language
  const titles = {
    en: 'Nguyen Duy Truong · Backend Java & DevOps/DevSecOps',
    vi: 'Nguyễn Duy Trường · Backend Java & DevOps/DevSecOps',
  };
  function setLang(lang) {
    root.dataset.lang = lang;
    root.lang = lang;
    document.title = titles[lang];
  }
  const fromUrl = new URLSearchParams(location.search).get('lang');
  const browser = (navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en';
  setLang(fromUrl === 'vi' || fromUrl === 'en' ? fromUrl : store.get('lang') || browser);

  document.getElementById('lang-toggle').addEventListener('click', () => {
    const next = root.dataset.lang === 'vi' ? 'en' : 'vi';
    store.set('lang', next);
    setLang(next);
  });

  // ---- theme: saved choice, otherwise follow the OS setting
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = store.get('theme') || (prefersDark ? 'dark' : 'light');

  document.getElementById('theme-toggle').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', root.dataset.theme);
  });
})();
