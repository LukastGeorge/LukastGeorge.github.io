// Language and theme toggles, flash sale simulation, contact form, screenshot viewer, motion. No libraries, no tracking.
(() => {
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: not remembered */ } },
  };

  // cross-fade the whole page when the language or theme changes, where the browser can
  function change(apply) {
    if (document.startViewTransition && root.classList.contains('motion')) document.startViewTransition(apply);
    else apply();
  }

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
    change(() => setLang(next));
  });

  // ---- theme: saved choice, otherwise follow the OS setting
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = store.get('theme') || (prefersDark ? 'dark' : 'light');

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', next);
    change(() => { root.dataset.theme = next; });
  });
})();

// ---- flash sale simulation: 1,000 requests race for 50 slots
(() => {
  const box = document.getElementById('sim');
  if (!box) return;
  const root = document.documentElement;
  const USERS = 1000, SLOTS = 50, COLS = 50;
  const canvas = document.getElementById('crowd');
  const slots = document.getElementById('slots');
  const booked = document.getElementById('booked');
  const verdict = document.getElementById('verdict');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode = 'safe', states = new Uint8Array(USERS), count = 0, done = false, frame = 0;

  // Every request reads at one moment and writes a little later. "naive" trusts the value it read;
  // "safe" checks again at the moment of writing, as the conditional UPDATE does.
  function plan() {
    const events = [];
    for (let i = 0; i < USERS; i++) {
      const read = Math.random() * 2300;
      events.push({ t: read, i, write: false }, { t: read + 20 + Math.random() * 45, i, write: true });
    }
    return events.sort((a, b) => a.t - b.t);
  }

  function draw() {
    const css = getComputedStyle(root);
    const w = canvas.clientWidth, dpr = window.devicePixelRatio || 1;
    const step = w / COLS, h = step * (USERS / COLS);
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // 0 waiting, 1 answered "full", 2 booked, 3 booked beyond the limit
    const colours = [css.getPropertyValue('--on-ink'), css.getPropertyValue('--ink-line'), css.getPropertyValue('--won'), css.getPropertyValue('--over')];
    for (let i = 0; i < USERS; i++) {
      const s = states[i];
      ctx.fillStyle = colours[s];
      ctx.beginPath();
      ctx.arc((i % COLS + .5) * step, (Math.floor(i / COLS) + .5) * step, step * (s >= 2 ? .44 : s ? .18 : .27), 0, 7);
      ctx.fill();
    }
  }

  function say() {
    const vi = root.dataset.lang === 'vi', extra = count - SLOTS;
    booked.textContent = count;
    if (!done) { verdict.textContent = ''; return; }
    verdict.textContent = extra > 0
      ? (vi ? `lượt đặt cho 50 suất: thừa ${extra} người, vì họ cùng đọc thấy "còn chỗ".`
            : `bookings for 50 slots: ${extra} too many, because they all read “still free” together.`)
      : (vi ? 'lượt đặt cho 50 suất. 950 người còn lại nhận được báo hết chỗ.'
            : 'bookings for 50 slots. The other 950 were told it is full.');
  }

  function run(instant) {
    cancelAnimationFrame(frame);
    states = new Uint8Array(USERS); count = 0; done = false;
    const saw = new Uint8Array(USERS), events = plan();
    slots.replaceChildren(...Array.from({ length: SLOTS }, () => document.createElement('i')));
    box.classList.remove('bad');
    let next = 0, start = null;
    const apply = (e) => {
      if (!e.write) { saw[e.i] = count < SLOTS ? 1 : 0; return; }
      if (mode === 'safe' ? count >= SLOTS : !saw[e.i]) { states[e.i] = 1; return; }
      count++;
      const over = count > SLOTS;
      states[e.i] = over ? 3 : 2;
      if (over) { slots.append(document.createElement('i')); box.classList.add('bad'); }
      slots.children[count - 1].className = over ? 'over' : 'won';
    };
    const tick = (now) => {
      start ??= now;
      // slow at first, while the slots are being taken, then faster
      const t = instant ? Infinity : ((now - start) / 2800) ** 2 * 2400;
      while (next < events.length && events[next].t <= t) apply(events[next++]);
      if (next === events.length) done = true;
      draw(); say();
      if (!done) frame = requestAnimationFrame(tick);
    };
    if (instant) tick(0); else frame = requestAnimationFrame(tick);
  }

  box.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    box.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    box.querySelectorAll('[data-code]').forEach((c) => { c.hidden = c.dataset.code !== mode; });
    run(still);
  }));
  document.getElementById('replay').addEventListener('click', () => run(still));
  window.addEventListener('resize', draw);
  new MutationObserver(() => { draw(); say(); }).observe(root, { attributeFilter: ['data-lang', 'data-theme'] });
  run(true); // the result at rest; the race plays once when it scrolls into view, then on request
  if (root.classList.contains('motion')) {
    new IntersectionObserver((entries, io) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      run(false);
    }, { threshold: .6 }).observe(canvas);
  }
})();

// ---- contact form: opens a draft in the visitor's e-mail app. Nothing leaves the page before that.
(() => {
  const form = document.getElementById('letter');
  if (!form) return;
  const root = document.documentElement;
  const MAIL = 'truongnguyen150706@gmail.com';
  const { name, email, subject, message } = form.elements;
  const live = document.getElementById('letter-status');
  const t = (en, vi) => (root.dataset.lang === 'vi' ? vi : en);

  const missing = new Map([
    [name, () => t('Enter your name.', 'Bạn chưa nhập tên.')],
    [email, () => (email.value.trim()
      ? t('This e-mail address is not complete, for example name@company.com.', 'Địa chỉ email chưa đúng, ví dụ ten@congty.com.')
      : t('Enter your e-mail so I can reply.', 'Bạn chưa nhập email để mình trả lời.'))],
    [subject, () => t('Enter a subject.', 'Bạn chưa nhập tiêu đề.')],
    [message, () => t('Write your message.', 'Bạn chưa viết nội dung.')],
  ]);

  const error = (f) => document.getElementById(`e-${f.name}`);

  function valid() {
    let first = null;
    missing.forEach((text, f) => {
      const ok = Boolean(f.value.trim()) && f.validity.valid;
      f.setAttribute('aria-invalid', String(!ok));
      error(f).textContent = ok ? '' : text();
      if (!ok) first ??= f;
    });
    live.textContent = '';
    if (first) first.focus();
    return !first;
  }

  const body = () => `${message.value.trim()}\n\n${name.value.trim()}\n${email.value.trim()}`;

  async function copy(text, button) {
    const label = button.querySelector('.label');
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch (e) {
      // clipboard API is blocked on file:// and http://
      const area = document.createElement('textarea');
      area.value = text; area.style.position = 'fixed'; area.style.opacity = '0';
      document.body.append(area); area.select();
      ok = document.execCommand('copy');
      area.remove(); button.focus();
    }
    button.saved ??= label.innerHTML;
    label.textContent = ok ? t('Copied', 'Đã sao chép') : t('Could not copy', 'Chưa sao chép được');
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { label.innerHTML = button.saved; }, 2000);
  }

  form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); error(e.target).textContent = ''; live.textContent = ''; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!valid()) return;
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject.value.trim())}&body=${encodeURIComponent(body().replace(/\r?\n/g, '\r\n'))}`;
    live.textContent = t(
      `A draft should open in your e-mail app; press Send there. If nothing opens, copy the message and send it to ${MAIL}.`,
      `Bản nháp sẽ mở trong ứng dụng email, bạn bấm Gửi ở đó. Nếu không thấy, hãy sao chép nội dung rồi gửi tới ${MAIL}.`);
  });
  document.getElementById('copy-letter').addEventListener('click', (e) => { if (valid()) copy(body(), e.currentTarget); });
  new MutationObserver(() => {
    live.textContent = '';
    missing.forEach((text, f) => { if (f.getAttribute('aria-invalid') === 'true') error(f).textContent = text(); });
  }).observe(root, { attributeFilter: ['data-lang'] });
})();

// ---- screenshots open full size
(() => {
  const viewer = document.getElementById('viewer');
  if (!viewer || !viewer.showModal) return;
  document.querySelectorAll('.zoom').forEach((a) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const img = viewer.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = a.querySelector('img').alt;
    viewer.querySelector('p').innerHTML = a.parentElement.querySelector('figcaption').innerHTML;
    viewer.showModal();
  }));
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
})();

// ---- motion: content settles in once as it is reached, the menu marks the current section
(() => {
  const root = document.documentElement;

  // menu: works with or without motion
  const links = new Map([...document.querySelectorAll('nav a')].map((a) => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const current = links.get(e.target.id === 'skills' ? 'about' : e.target.id);
    links.forEach((a) => { if (a === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }), { rootMargin: '-45% 0px -54% 0px' });
  document.querySelectorAll('main > section[id]').forEach((s) => spy.observe(s));

  if (!root.classList.contains('motion')) return;

  const settle = '.about h2, .about p, .about dl > div, .band h2, .band .sub, .skills > div, .offers li, #projects > h2, .project-head, '
    + '.project > .tags, .sim, .cols > div, .auth h4, .auth li, .project > .points li, .pipeline h4, .invite, .contact-head, .channels li, .field, .actions, figcaption';
  document.querySelectorAll(settle).forEach((el) => el.classList.add('settle'));
  document.querySelectorAll('.shot .zoom').forEach((el) => el.classList.add('unveil'));
  document.querySelectorAll('.pipeline ol > li').forEach((li, i) => li.style.setProperty('--i', i));

  // things that arrive together follow each other by a short step
  const arrive = new IntersectionObserver((entries) => {
    let step = 0;
    entries.forEach((e) => {
      const passed = e.boundingClientRect.bottom < 0;
      if (!e.isIntersecting && !passed) return;
      arrive.unobserve(e.target);
      e.target.style.setProperty('--delay', passed ? '0ms' : `${Math.min(step++, 7) * 70}ms`);
      e.target.classList.add('in');
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .05 });
  document.querySelectorAll('.settle, .unveil, .pipeline ol').forEach((el) => arrive.observe(el));

  // hero numbers count up once
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count), start = performance.now() + 650;
    el.textContent = '0';
    const tick = (now) => {
      const t = Math.min(Math.max((now - start) / 1100, 0), 1);
      el.textContent = Math.round(end * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
})();
