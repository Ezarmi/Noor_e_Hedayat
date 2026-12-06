/* ═══════════════════════════════════════════
   ابزارهای کمکی
   ═══════════════════════════════════════════ */
const toFa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const pad = (n) => String(n).padStart(2, '0');
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

/* تاریخ شمسی امروز */
function initDate() {
  try {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('fa-IR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    $('#todayDate').textContent = fmt.format(now);
  } catch (e) {
    $('#todayDate').textContent = new Date().toLocaleDateString('fa-IR');
  }
  const y = $('#year');
  if (y) y.textContent = toFa(new Date().getFullYear());
}

/* ═══════════════════════════════════════════
   تم تاریک / روشن
   ═══════════════════════════════════════════ */
function initTheme() {
  const root = document.documentElement;
  const saved = localStorage.getItem('nh-theme');
  if (saved) root.setAttribute('data-theme', saved);

  $('#themeToggle')?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('nh-theme', next);
  });
}

/* ═══════════════════════════════════════════
   منوی موبایل
   ═══════════════════════════════════════════ */
function initMenu() {
  const btn = $('#menuBtn');
  const menu = $('#navMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });

  $$('a', menu).forEach((a) => a.addEventListener('click', () => {
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }));
}

/* ═══════════════════════════════════════════
   اوقات شرعی + شمارش معکوس
   ═══════════════════════════════════════════ */
const PRAYER_KEYS = [
  { key: 'Fajr',    label: 'اذان صبح' },
  { key: 'Sunrise', label: 'طلوع آفتاب' },
  { key: 'Dhuhr',   label: 'اذان ظهر' },
  { key: 'Sunset',  label: 'غروب آفتاب' },
  { key: 'Maghrib', label: 'اذان مغرب' },
  { key: 'Isha',    label: 'نیمه‌شب شرعی' }
];

const fallbackTimings = {
  Fajr: '04:12', Sunrise: '05:38', Dhuhr: '12:05',
  Sunset: '18:30', Maghrib: '18:50', Isha: '20:05'
};

let currentTimings = { ...fallbackTimings };

function renderPrayers(timings) {
  const ul = $('#prayerList');
  if (!ul) return;
  ul.innerHTML = PRAYER_KEYS.map(({ key, label }) => {
    const t = timings[key] || '—';
    const clean = t.split(' ')[0];
    const [h, m] = clean.split(':');
    return `<li><span>${label}</span><strong>${toFa(h)}:${toFa(m)}</strong></li>`;
  }).join('');
}

function updateCountdown() {
  const el = $('#nextPrayerCountdown');
  if (!el) return;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const list = PRAYER_KEYS.map(({ key }) => {
    const [h, m] = (currentTimings[key] || '00:00').split(' ')[0].split(':').map(Number);
    return { key, min: h * 60 + m };
  });

  const next = list.find((p) => p.min > nowMin) || list[0];
  const diff = next.min > nowMin
    ? next.min - nowMin
    : (24 * 60 - nowMin) + next.min;

  const h = Math.floor(diff / 60);
  const m = diff % 60;
  el.textContent = `${toFa(h)}:${toFa(pad(m))}`;
}

async function loadPrayerTimes() {
  renderPrayers(fallbackTimings);
  updateCountdown();
  setInterval(updateCountdown, 30000);

  try {
    const url = 'https://api.aladhan.com/v1/timingsByCity?city=Tehran&country=Iran&method=7';
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    const t = data?.data?.timings;
    if (!t) return;

    currentTimings = {
      Fajr: t.Fajr, Sunrise: t.Sunrise, Dhuhr: t.Dhuhr,
      Sunset: t.Sunset, Maghrib: t.Maghrib, Isha: t.Isha
    };
    renderPrayers(currentTimings);
    updateCountdown();
  } catch (e) {
    /* در صورت قطعی اینترنت، مقادیر پیش‌فرض نمایش داده می‌شود */
  }
}

/* ═══════════════════════════════════════════
   آیه امروز
   ═══════════════════════════════════════════ */
const VERSES = [
  {
    arabic: 'وَمَن یَتَّقِ اللَّهَ یَجعَل لَهُ مَخرَجاً',
    translation: 'و هر کس از خدا بترسد، خداوند برای او راه نجاتی قرار می‌دهد.',
    ref: 'سوره طلاق، آیه ۲'
  },
  {
    arabic: 'إِنَّ مَعَ العُسرِ یُسراً',
    translation: 'همانا با هر سختی، آسانی است.',
    ref: 'سوره انشراح، آیه ۵'
  },
  {
    arabic: 'وَاذکُرُوا اللَّهَ کَثیراً لَعَلَّکُم تُفلِحونَ',
    translation: 'و خدا را بسیار یاد کنید، شاید رستگار شوید.',
    ref: 'سوره جمعه، آیه ۱۰'
  },
  {
    arabic: 'أَلا بِذِکرِ اللَّهِ تَطمَئِنُّ القُلوبُ',
    translation: 'آگاه باشید که تنها با یاد خدا، دل‌ها آرام می‌گیرد.',
    ref: 'سوره رعد، آیه ۲۸'
  },
  {
    arabic: 'وَقُل رَبِّ زِدنی عِلماً',
    translation: 'و بگو: پروردگارا، دانش مرا افزون کن.',
    ref: 'سوره طه، آیه ۱۱۴'
  },
  {
    arabic: 'إِنَّ اللَّهَ مَعَ الصّابِرینَ',
    translation: 'همانا خداوند با صابران است.',
    ref: 'سوره بقره، آیه ۱۵۳'
  },
  {
    arabic: 'فَاذکُرونی أَذکُرکُم',
    translation: 'پس مرا یاد کنید تا شما را یاد کنم.',
    ref: 'سوره بقره، آیه ۱۵۲'
  }
];

function initVerse() {
  const idx = Math.floor(Date.now() / 86400000) % VERSES.length;
  const v = VERSES[idx];

  const a = $('#verseArabic');
  const t = $('#verseTranslation');
  const r = $('#verseRef');
  if (!a) return;

  a.textContent = v.arabic;
  t.textContent = v.translation;
  r.textContent = v.ref;

  $('#copyVerse')?.addEventListener('click', async (e) => {
    try {
      await navigator.clipboard.writeText(`${v.arabic}\n${v.translation}\n(${v.ref})`);
      const btn = e.currentTarget;
      const txt = btn.textContent;
      btn.textContent = 'کپی شد ✓';
      setTimeout(() => (btn.textContent = txt), 1600);
    } catch (err) { /* ignore */ }
  });
}

/* ═══════════════════════════════════════════
   شمارنده‌ها
   ═══════════════════════════════════════════ */
function animateCounter(el, target) {
  const duration = 1500;
  const start = performance.now();
  const startVal = 0;

  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.floor(startVal + (target - startVal) * eased);
    el.textContent = toFa(val.toLocaleString('en-US'));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initCounters() {
  const items = $$('[data-count]');
  if (!items.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target, +entry.target.dataset.count);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  items.forEach((el) => io.observe(el));
}

/* ═══════════════════════════════════════════
   اسلایدر احادیث
   ═══════════════════════════════════════════ */
const HADITHS = [
  {
    text: 'مَن سَلَکَ طَریقاً یَطلُبُ فیهِ عِلماً سَلَکَ اللَّهُ بِهِ طَریقاً إِلَی الجَنَّةِ.',
    source: 'پیامبر اکرم (ص) — بحارالأنوار'
  },
  {
    text: 'لا یَستَکمِلُ العَبدُ حَقیقَةَ الإِیمانِ حَتَّی یَکونَ فیهِ ثَلاثُ خِصالٍ: ...',
    source: 'امام صادق (ع) — الکافی'
  },
  {
    text: 'الصَّلاةُ عِمادُ دینِکُم.',
    source: 'پیامبر اکرم (ص) — من لا یحضره الفقیه'
  },
  {
    text: 'أَفضَلُ النّاسِ مَن کانَ فِی الدِّینِ أَفقَهَ.',
    source: 'امام علی (ع) — نهج‌البلاغه'
  },
  {
    text: 'مَن أَخلَصَ لِلَّهِ أَربَعینَ صَباحاً ظَهَرَت لَهُ یَنابیعُ الحِکمَةِ مِن قَلبِهِ عَلی لِسانِهِ.',
    source: 'پیامبر اکرم (ص) — بحارالأنوار'
  }
];

function initHadithSlider() {
  const track = $('#hadithTrack');
  const dotsWrap = $('#hadithDots');
  if (!track) return;

  track.innerHTML = HADITHS.map((h, i) => `
    <div class="hadith-slide" data-i="${i}">
      <p class="hadith-slide__text">${h.text}</p>
      <span class="hadith-slide__source">— ${h.source}</span>
    </div>
  `).join('');

  dotsWrap.innerHTML = HADITHS.map((_, i) =>
    `<button aria-label="حدیث ${i + 1}" data-i="${i}" class="${i === 0 ? 'active' : ''}"></button>`
  ).join('');

  let current = 0;
  const slides = $$('.hadith-slide', track);
  const dots = $$('button', dotsWrap);

  function go(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s) => (s.style.transform = `translateX(${current * 100}%)`));
    dots.forEach((d, idx) => d.classList.toggle('active', idx === current));
  }

  $('#hadithNext')?.addEventListener('click', () => { go(current + 1); reset(); });
  $('#hadithPrev')?.addEventListener('click', () => { go(current - 1); reset(); });
  dots.forEach((d) => d.addEventListener('click', () => { go(+d.dataset.i); reset(); }));

  let timer = setInterval(() => go(current + 1), 6000);
  function reset() { clearInterval(timer); timer = setInterval(() => go(current + 1), 6000); }
}

/* ═══════════════════════════════════════════
   مقالات (فیلتر + رندر)
   ═══════════════════════════════════════════ */
const ARTICLES = [
  { cat: 'quran',   catLabel: 'قرآن',    icon: '۩', title: 'تفسیر سوره حمد', desc: 'نگاهی تفصیلی به معنا و مفاهیم عمیق سوره فاتحةالکتاب.', date: '۱۴۰۳/۰۲/۱۲', read: '۸ دقیقه' },
  { cat: 'ethics',  catLabel: 'اخلاق',   icon: '❁', title: 'اخلاص در عمل', desc: 'چگونه نیت خود را برای خدا خالص کنیم؟', date: '۱۴۰۳/۰۲/۰۵', read: '۵ دقیقه' },
  { cat: 'history', catLabel: 'تاریخ',   icon: '۞', title: 'غدیر خم', desc: 'بررسی واقعه غدیر از منظر منابع تاریخی و روایی.', date: '۱۴۰۳/۰۱/۲۸', read: '۱۲ دقیقه' },
  { cat: 'family',  catLabel: 'خانواده', icon: '✿', title: 'تربیت دینی فرزند', desc: 'گام‌های عملی برای شکل‌گیری هویت دینی در کودکان.', date: '۱۴۰۳/۰۱/۲۰', read: '۷ دقیقه' },
  { cat: 'quran',   catLabel: 'قرآن',    icon: '☾', title: 'آداب تلاوت قرآن', desc: 'شرایط ظاهری و باطنی برای قرائت کلام الهی.', date: '۱۴۰۳/۰۱/۱۲', read: '۶ دقیقه' },
  { cat: 'ethics',  catLabel: 'اخلاق',   icon: '☘', title: 'آثار صله رحم', desc: 'نقش پیوند با خویشاوندان در سلامت روان و جامعه.', date: '۱۴۰۳/۰۱/۰۳', read: '۹ دقیقه' },
  { cat: 'family',  catLabel: 'خانواده', icon: '❦', title: 'حقوق همسران', desc: 'نگاهی به توصیه‌های دینی درباره حقوق زن و شوهر.', date: '۱۴۰۲/۱۲/۲۵', read: '۱۰ دقیقه' },
  { cat: 'history', catLabel: 'تاریخ',   icon: '✦', title: 'هجرت پیامبر (ص)', desc: 'ماجرای هجرت از مکه به مدینه و تأسیس جامعه اسلامی.', date: '۱۴۰۲/۱۲/۱۵', read: '۱۱ دقیقه' }
];

function renderArticles(filter = 'all') {
  const grid = $('#articlesGrid');
  if (!grid) return;

  const list = filter === 'all'
    ? ARTICLES
    : ARTICLES.filter((a) => a.cat === filter);

  grid.innerHTML = list.map((a) => `
    <article class="article-card reveal is-visible">
      <div class="article-card__cover"><span>${a.icon}</span></div>
      <div class="article-card__body">
        <div class="article-card__cat">${a.catLabel}</div>
        <h3>${a.title}</h3>
        <p>${a.desc}</p>
        <div class="article-card__meta">
          <span>📅 ${a.date}</span>
          <span>⏱ ${a.read}</span>
        </div>
      </div>
    </article>
  `).join('');
}

function initArticles() {
  renderArticles();
  $$('#articleFilters .filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#articleFilters .filter').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderArticles(btn.dataset.cat);
    });
  });
}

/* ═══════════════════════════════════════════
   اسکرول انیمیشن + دکمه بازگشت به بالا
   ═══════════════════════════════════════════ */
function initReveal() {
  const items = $$('.reveal');
  if (!items.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach((el) => io.observe(el));
}

function initToTop() {
  const btn = $('#toTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ═══════════════════════════════════════════
   فعال‌سازی لینک فعال در منو
   ═══════════════════════════════════════════ */
function initActiveLinks() {
  const sections = $$('main section[id]');
  const links = $$('.nav__menu a');
  if (!sections.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach((s) => io.observe(s));
}

/* ═══════════════════════════════════════════
   راه‌اندازی
   ═══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initDate();
  initTheme();
  initMenu();
  loadPrayerTimes();
  initVerse();
  initCounters();
  initHadithSlider();
  initArticles();
  initReveal();
  initToTop();
  initActiveLinks();
});
