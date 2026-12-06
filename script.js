/* ═══════════════════════════════════════════
   ابزارهای کمکی
   ═══════════════════════════════════════════ */
const toFa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const pad = (n) => String(n).padStart(2, '0');
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

/* تاریخ شمسی */
function initDate() {
  try {
    const fmt = new Intl.DateTimeFormat('fa-IR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    $('#todayDate').textContent = fmt.format(new Date());
  } catch (e) {
    $('#todayDate').textContent = new Date().toLocaleDateString('fa-IR');
  }
  const y = $('#year');
  if (y) y.textContent = toFa(new Date().getFullYear());
}

/* ═══════════════════════════════════════════
   تم تاریک/روشن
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
   اوقات شرعی — جدول محلی (بدون API)
   ═══════════════════════════════════════════ */
const PRAYER_KEYS = [
  { key: 'Fajr',    label: 'اذان صبح' },
  { key: 'Sunrise', label: 'طلوع آفتاب' },
  { key: 'Dhuhr',   label: 'اذان ظهر' },
  { key: 'Sunset',  label: 'غروب آفتاب' },
  { key: 'Maghrib', label: 'اذان مغرب' },
  { key: 'Isha',    label: 'نیمه‌شب شرعی' }
];

/* اوقات تقریبی تهران در هر ماه شمسی */
const PRAYER_BY_MONTH = {
  1:  { Fajr:'05:28', Sunrise:'06:53', Dhuhr:'12:14', Sunset:'17:31', Maghrib:'17:51', Isha:'19:06' }, /* فروردین */
  2:  { Fajr:'04:58', Sunrise:'06:28', Dhuhr:'12:16', Sunset:'18:00', Maghrib:'18:20', Isha:'19:35' }, /* اردیبهشت */
  3:  { Fajr:'04:30', Sunrise:'06:05', Dhuhr:'12:14', Sunset:'18:25', Maghrib:'18:45', Isha:'19:58' }, /* خرداد */
  4:  { Fajr:'04:22', Sunrise:'06:00', Dhuhr:'12:13', Sunset:'18:35', Maghrib:'18:55', Isha:'20:08' }, /* تیر */
  5:  { Fajr:'04:38', Sunrise:'06:12', Dhuhr:'12:14', Sunset:'18:20', Maghrib:'18:40', Isha:'19:52' }, /* مرداد */
  6:  { Fajr:'05:02', Sunrise:'06:25', Dhuhr:'12:15', Sunset:'17:50', Maghrib:'18:10', Isha:'19:22' }, /* شهریور */
  7:  { Fajr:'05:22', Sunrise:'06:35', Dhuhr:'12:10', Sunset:'17:10', Maghrib:'17:30', Isha:'18:42' }, /* مهر */
  8:  { Fajr:'05:08', Sunrise:'06:20', Dhuhr:'11:55', Sunset:'16:35', Maghrib:'16:55', Isha:'18:08' }, /* آبان */
  9:  { Fajr:'05:15', Sunrise:'06:35', Dhuhr:'11:55', Sunset:'16:25', Maghrib:'16:45', Isha:'18:00' }, /* آذر */
  10: { Fajr:'05:22', Sunrise:'06:50', Dhuhr:'12:10', Sunset:'16:40', Maghrib:'17:00', Isha:'18:15' }, /* دی */
  11: { Fajr:'05:12', Sunrise:'06:40', Dhuhr:'12:20', Sunset:'17:10', Maghrib:'17:30', Isha:'18:42' }, /* بهمن */
  12: { Fajr:'04:45', Sunrise:'06:15', Dhuhr:'12:15', Sunset:'17:40', Maghrib:'18:00', Isha:'19:12' }  /* اسفند */
};

function getPersianMonth() {
  try {
    const parts = new Intl.DateTimeFormat('fa-IR-u-nu-latn', { month: 'numeric' }).formatToParts(new Date());
    const m = parts.find((p) => p.type === 'month');
    if (m) return Number(m.value);
  } catch (e) { /* ignore */ }
  const g = new Date().getMonth() + 1;
  return g >= 4 ? g - 3 : g + 9;
}

let currentTimings = { ...PRAYER_BY_MONTH[getPersianMonth()] };

function renderPrayers(timings) {
  const ul = $('#prayerList');
  if (!ul) return;
  ul.innerHTML = PRAYER_KEYS.map(({ key, label }) => {
    const t = timings[key] || '—';
    const [h, m] = t.split(':');
    return `<li><span>${label}</span><strong>${toFa(h)}:${toFa(m)}</strong></li>`;
  }).join('');
}

function updateCountdown() {
  const el = $('#nextPrayerCountdown');
  if (!el) return;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const list = PRAYER_KEYS.map(({ key }) => {
    const [h, m] = (currentTimings[key] || '00:00').split(':').map(Number);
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

function initPrayers() {
  renderPrayers(currentTimings);
  updateCountdown();
  setInterval(updateCountdown, 30000);
}

/* ═══════════════════════════════════════════
   آیه امروز
   ═══════════════════════════════════════════ */
const VERSES = [
  { arabic: 'وَمَن یَتَّقِ اللَّهَ یَجعَل لَهُ مَخرَجاً', translation: 'و هر کس از خدا بترسد، خداوند برای او راه نجاتی قرار می‌دهد.', ref: 'سوره طلاق، آیه ۲' },
  { arabic: 'إِنَّ مَعَ العُسرِ یُسراً', translation: 'همانا با هر سختی، آسانی است.', ref: 'سوره انشراح، آیه ۵' },
  { arabic: 'وَاذکُرُوا اللَّهَ کَثیراً لَعَلَّکُم تُفلِحونَ', translation: 'و خدا را بسیار یاد کنید، شاید رستگار شوید.', ref: 'سوره جمعه، آیه ۱۰' },
  { arabic: 'أَلا بِذِکرِ اللَّهِ تَطمَئِنُّ القُلوبُ', translation: 'آگاه باشید که تنها با یاد خدا، دل‌ها آرام می‌گیرد.', ref: 'سوره رعد، آیه ۲۸' },
  { arabic: 'وَقُل رَبِّ زِدنی عِلماً', translation: 'و بگو: پروردگارا، دانش مرا افزون کن.', ref: 'سوره طه، آیه ۱۱۴' },
  { arabic: 'إِنَّ اللَّهَ مَعَ الصّابِرینَ', translation: 'همانا خداوند با صابران است.', ref: 'سوره بقره، آیه ۱۵۳' },
  { arabic: 'فَاذکُرونی أَذکُرکُم', translation: 'پس مرا یاد کنید تا شما را یاد کنم.', ref: 'سوره بقره، آیه ۱۵۲' }
];

let currentVerse = null;

function initVerse() {
  const idx = Math.floor(Date.now() / 86400000) % VERSES.length;
  currentVerse = VERSES[idx];

  const a = $('#verseArabic');
  if (!a) return;

  a.textContent = currentVerse.arabic;
  $('#verseTranslation').textContent = currentVerse.translation;
  $('#verseRef').textContent = currentVerse.ref;

  $('#copyVerse')?.addEventListener('click', (e) => {
    const v = currentVerse;
    copyText(`${v.arabic}\n${v.translation}\n(${v.ref})`, e.currentTarget, 'کپی آیه', 'کپی شد ✓');
  });

  $('#shareVerse')?.addEventListener('click', async () => {
    const v = currentVerse;
    const text = `📖 آیه امروز\n\n${v.arabic}\n\n«${v.translation}»\n(${v.ref})\n\n— از نور هدایت`;
    await shareText(text);
  });
}

/* ═══════════════════════════════════════════
   شمارنده‌ها
   ═══════════════════════════════════════════ */
function animateCounter(el, target) {
  const duration = 1500;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = toFa(Math.floor(target * eased).toLocaleString('en-US'));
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
  { text: 'مَن سَلَکَ طَریقاً یَطلُبُ فیهِ عِلماً سَلَکَ اللَّهُ بِهِ طَریقاً إِلَی الجَنَّةِ.', source: 'پیامبر اکرم (ص) — بحارالأنوار' },
  { text: 'الصَّلاةُ عِمادُ دینِکُم.', source: 'پیامبر اکرم (ص) — من لا یحضره الفقیه' },
  { text: 'أَفضَلُ النّاسِ مَن کانَ فِی الدِّینِ أَفقَهَ.', source: 'امام علی (ع) — نهج‌البلاغه' },
  { text: 'مَن أَخلَصَ لِلَّهِ أَربَعینَ صَباحاً ظَهَرَت لَهُ یَنابیعُ الحِکمَةِ مِن قَلبِهِ عَلی لِسانِهِ.', source: 'پیامبر اکرم (ص) — بحارالأنوار' },
  { text: 'أَلا إِنَّ الصَّبرَ نِصفُ الإیمانِ.', source: 'امام علی (ع) — الکافی' }
];

let hadithCurrent = 0;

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

  const slides = $$('.hadith-slide', track);
  const dots = $$('button', dotsWrap);

  function go(i) {
    hadithCurrent = (i + slides.length) % slides.length;
    slides.forEach((s) => (s.style.transform = `translateX(${hadithCurrent * 100}%)`));
    dots.forEach((d, idx) => d.classList.toggle('active', idx === hadithCurrent));
  }

  $('#hadithNext')?.addEventListener('click', () => { go(hadithCurrent + 1); reset(); });
  $('#hadithPrev')?.addEventListener('click', () => { go(hadithCurrent - 1); reset(); });
  dots.forEach((d) => d.addEventListener('click', () => { go(+d.dataset.i); reset(); }));

  $('#copyHadith')?.addEventListener('click', (e) => {
    const h = HADITHS[hadithCurrent];
    copyText(`«${h.text}»\n— ${h.source}`, e.currentTarget, 'کپی حدیث', 'کپی شد ✓');
  });

  let timer = setInterval(() => go(hadithCurrent + 1), 6000);
  function reset() { clearInterval(timer); timer = setInterval(() => go(hadithCurrent + 1), 6000); }
}

/* ═══════════════════════════════════════════
   مقالات (رندر + مودال)
   ═══════════════════════════════════════════ */
const ARTICLES = [
  {
    cat: 'quran', catLabel: 'قرآن', icon: '۩',
    title: 'تفسیر سوره حمد',
    desc: 'نگاهی تفصیلی به معنا و مفاهیم عمیق سوره فاتحةالکتاب.',
    date: '۱۴۰۳/۰۲/۱۲', read: '۸ دقیقه',
    content: `
      <p>سوره حمد، نخستین سوره‌ی قرآن کریم و یکی از کامل‌ترین سوره‌ها از نظر معنا و مفاهیم است. این سوره در واقع خلاصه‌ای از تمام قرآن است و از آن با نام «ام‌الکتاب» نیز یاد می‌شود.</p>
      <h3>محورهای اصلی سوره</h3>
      <p>سوره حمد شامل سه بخش اساسی است: شناخت خداوند و صفات او، اقرار به بندگی، و طلب هدایت از خداوند.</p>
      <blockquote>«إیاکَ نَعبُدُ وَإیاکَ نَستَعینُ» — تنها تو را می‌پرستیم و تنها از تو یاری می‌جوییم.</blockquote>
      <p>این آیه، جوهره‌ی توحید عملی است و رابطه‌ی انسان با خدا را به زیباترین شکل بیان می‌کند.</p>
      <h3>فضیلت قرائت</h3>
      <p>در روایات متعددی آمده که پیامبر اکرم (ص) فرمودند: «هر کس سوره حمد را بخواند، گویا تمام قرآن را خوانده است.» این نشان از جایگاه رفیع این سوره در معارف اسلامی دارد.</p>
    `
  },
  {
    cat: 'ethics', catLabel: 'اخلاق', icon: '❁',
    title: 'اخلاص در عمل',
    desc: 'چگونه نیت خود را برای خدا خالص کنیم؟',
    date: '۱۴۰۳/۰۲/۰۵', read: '۵ دقیقه',
    content: `
      <p>اخلاص، یعنی انجام هر عمل فقط و فقط برای رضای خداوند، بدون انتظار پاداش از دیگران و بدون ریا. این فضیلت، یکی از بالاترین مقامات اخلاقی در اسلام است.</p>
      <h3>نشانه‌های اخلاص</h3>
      <p>امام علی (ع) می‌فرمایند: «اگر در عمل خود شریکی برای خدا قرار دهی، عملت باطل است.» اخلاص در نیت، در گفتار و در عمل باید همراه باشد.</p>
      <blockquote>«قُل إِنَّما أَنَا بَشَرٌ مِثلُکُم یوحی إِلَیَّ» — بگو: من بشری مثل شما هستم...</blockquote>
      <p>راهکار عملی: هر عمل خوبی که انجام می‌دهید، آن را همان‌طور که هست (بدون باد کردن) ارائه دهید و پاداش را فقط از خدا بخواهید.</p>
    `
  },
  {
    cat: 'history', catLabel: 'تاریخ', icon: '۞',
    title: 'غدیر خم',
    desc: 'بررسی واقعه غدیر از منظر منابع تاریخی و روایی.',
    date: '۱۴۰۳/۰۱/۲۸', read: '۱۲ دقیقه',
    content: `
      <p>واقعه‌ی غدیر خم در ۱۸ ذی‌الحجه سال ۱۰ هجری در مسیر بازگشت پیامبر (ص) از حجّةالوداع رخ داد. در این روز، پیامبر اکرم (ص) خطبه‌ای خواندند و امام علی (ع) را به عنوان ولی و پیشوای مسلمانان معرفی کردند.</p>
      <h3>ماجرای غدیر</h3>
      <p>هنگامی که پیامبر (ص) به منطقه‌ای به نام «غدیر خم» رسیدند، دستور توقف دادند. مسلمانان جمع شدند و منبری از جهاز شتران ساختند. پیامبر (ص) بر آن بالا رفتند و پس از حمد و ثنای الهی فرمودند:</p>
      <blockquote>«مَن کُنتُ مَولاهُ فَهذا عَلیٌّ مَولاهُ» — هر کس من مولای او هستم، این علی مولای اوست.</blockquote>
      <p>سپس آیه‌ی «الیَومَ أَکمَلتُ لَکُم دینَکُم» نازل شد که بر اکمال دین و اتمام نعمت الهی دلالت دارد.</p>
      <h3>اهمیت غدیر</h3>
      <p>شیعیان این روز را عید بزرگ غدیر می‌نامند و آن را از مهم‌ترین اعیاد اسلامی می‌دانند. عید غدیر به «عیدالله الاکبر» نیز شهرت دارد.</p>
    `
  },
  {
    cat: 'family', catLabel: 'خانواده', icon: '✿',
    title: 'تربیت دینی فرزند',
    desc: 'گام‌های عملی برای شکل‌گیری هویت دینی در کودکان.',
    date: '۱۴۰۳/۰۱/۲۰', read: '۷ دقیقه',
    content: `
      <p>تربیت دینی کودک از بدو تولد آغاز می‌شود. والدین نخستین معلمان دینی فرزندان هستند و رفتار و گفتار آن‌ها، بیشترین تأثیر را در شکل‌گیری هویت دینی کودک دارد.</p>
      <h3>مراحل تربیت دینی</h3>
      <p>امام صادق (ع) می‌فرمایند: «کودک تا هفت سال بازی کند، از هفت تا چهارده سال ادب بیاموزد، و از چهارده تا بیست‌ویک سال، به او وظایف دینی آموزش داده شود.»</p>
      <h3>راهکارهای عملی</h3>
      <p>۱. ایجاد فضای معنوی در خانه (اذان، نماز جماعت خانوادگی)<br>
      ۲. داستان‌گویی از زندگی پیامبران و ائمه<br>
      ۳. همراه کردن کودک در فعالیت‌های مذهبی<br>
      ۴. پاسخ‌دهی صبورانه به سؤالات دینی کودک</p>
    `
  },
  {
    cat: 'quran', catLabel: 'قرآن', icon: '☾',
    title: 'آداب تلاوت قرآن',
    desc: 'شرایط ظاهری و باطنی برای قرائت کلام الهی.',
    date: '۱۴۰۳/۰۱/۱۲', read: '۶ دقیقه',
    content: `
      <p>قرآن کلام خداوند است و تلاوت آن آدابی دارد که رعایت آن‌ها انسان را بهره‌مندتر می‌سازد.</p>
      <h3>آداب ظاهری</h3>
      <p>طهارت، رو به قبله نشستن، مسواک زدن، استفاده از بوی خوش و با آرامش خواندن از جمله آداب ظاهری تلاوت است.</p>
      <h3>آداب باطنی</h3>
      <p>حضور قلب، تفکر در معانی آیات، خشوع و فروتنی در برابر خداوند، و درک اینکه گوینده این کلمات، خدای متعال است.</p>
      <blockquote>«کِتابٌ أَنزَلناهُ إِلَیکَ مُبارَکٌ لِیَدَّبَّروا آیاتِهِ» — کتابی مبارک که بر تو نازل کردیم تا در آیاتش تدبر کنند.</blockquote>
    `
  },
  {
    cat: 'ethics', catLabel: 'اخلاق', icon: '☘',
    title: 'آثار صله رحم',
    desc: 'نقش پیوند با خویشاوندان در سلامت روان و جامعه.',
    date: '۱۴۰۳/۰۱/۰۳', read: '۹ دقیقه',
    content: `
      <p>صله رحم، یکی از مهم‌ترین دستورات اخلاقی و اجتماعی اسلام است که آثار فراوانی در زندگی فردی و اجتماعی دارد.</p>
      <h3>فضیلت صله رحم</h3>
      <p>پیامبر اکرم (ص) فرمودند: «صله رحم عمر را طولانی و روزی را زیاد می‌کند.» این روایت نشان از تأثیر عمیق این عمل در زندگی دنیوی انسان دارد.</p>
      <h3>آثار اجتماعی</h3>
      <p>با صله رحم، شبکه‌های اجتماعی مستحکم می‌شوند، همبستگی خانوادگی تقویت می‌شود و از آسیب‌های اجتماعی مانند انزوا و افسردگی پیشگیری می‌شود.</p>
      <blockquote>«وَاتَّقُوا اللَّهَ الَّذی تَساءَلونَ بِهِ وَالأَرحامَ» — از خدایی بترسید که به نام او از یکدیگر سؤال می‌کنید، و از قطع رحم بپرهیزید.</blockquote>
    `
  },
  {
    cat: 'family', catLabel: 'خانواده', icon: '❦',
    title: 'حقوق همسران',
    desc: 'نگاهی به توصیه‌های دینی درباره حقوق زن و شوهر.',
    date: '۱۴۰۲/۱۲/۲۵', read: '۱۰ دقیقه',
    content: `
      <p>اسلام برای خانواده جایگاه ویژه‌ای قائل است و حقوق و وظایفی برای هر یک از زن و شوهر تعیین کرده که رعایت آن‌ها، خانواده را به سمت سعادت می‌برد.</p>
      <h3>حقوق مشترک</h3>
      <p>حسن معاشرت، وفاداری، احترام متقابل و تربیت فرزندان از جمله حقوق و وظایف مشترک همسران است.</p>
      <h3>توصیه‌های دینی</h3>
      <p>پیامبر اکرم (ص) فرمودند: «بهترین شما کسی است که با همسر خود بهترین رفتار را داشته باشد.» این روایت، مبنای روابط خانوادگی سالم در اسلام است.</p>
      <blockquote>«وَعاشِروهُنَّ بِالمَعروفِ» — و با آن‌ها (زنان) به شایستگی رفتار کنید.</blockquote>
    `
  },
  {
    cat: 'history', catLabel: 'تاریخ', icon: '✦',
    title: 'هجرت پیامبر (ص)',
    desc: 'ماجرای هجرت از مکه به مدینه و تأسیس جامعه اسلامی.',
    date: '۱۴۰۲/۱۲/۱۵', read: '۱۱ دقیقه',
    content: `
      <p>هجرت پیامبر اکرم (ص) از مکه به مدینه، نقطه عطفی در تاریخ اسلام و آغاز تاریخ هجری قمری است. این هجرت در سال ۶۲۲ میلادی رخ داد.</p>
      <h3>زمینه‌های هجرت</h3>
      <p>آزار و اذیت مسلمانان در مکه، شکنجه‌ی یاران پیامبر (ص)، و توطئه‌ی قتل پیامبر (ص) توسط مشرکان، از جمله دلایل اصلی هجرت بودند.</p>
      <h3>ورود به مدینه</h3>
      <p>پیامبر (ص) پس از سفری پرمخاطره همراه با حضرت علی (ع) که در بستر ایشان خوابید، به مدینه رسیدند. مردم مدینه با شور و شوق از ایشان استقبال کردند.</p>
      <h3>تأسیس جامعه اسلامی</h3>
      <p>در مدینه، پیامبر (ص) مسجد النبی را بنا نهادند، پیمان برادری میان مهاجرین و انصار بستند و نخستین قانون اساسی اسلامی (صحیفه المدینه) را تدوین کردند.</p>
    `
  }
];

function renderArticles(filter = 'all') {
  const grid = $('#articlesGrid');
  if (!grid) return;

  const list = filter === 'all'
    ? ARTICLES
    : ARTICLES.filter((a) => a.cat === filter);

  grid.innerHTML = list.map((a) => {
    const idx = ARTICLES.indexOf(a);
    return `
    <article class="article-card reveal is-visible" data-article="${idx}" tabindex="0" role="button" aria-label="مطالعه ${a.title}">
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
    </article>`;
  }).join('');
}

function initArticles() {
  renderArticles();
  const grid = $('#articlesGrid');

  grid?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-article]');
    if (!card) return;
    openArticleModal(+card.dataset.article);
  });

  grid?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('[data-article]');
    if (!card) return;
    e.preventDefault();
    openArticleModal(+card.dataset.article);
  });

  $$('#articleFilters .filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#articleFilters .filter').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderArticles(btn.dataset.cat);
    });
  });
}

function openArticleModal(idx) {
  const a = ARTICLES[idx];
  if (!a) return;
  openModal(`
    <div class="modal-article">
      <div class="modal-article__cover"><span>${a.icon}</span></div>
      <div class="article-card__cat">${a.catLabel} • ${a.date} • ${a.read}</div>
      <h2>${a.title}</h2>
      <div class="modal-article__content">${a.content}</div>
    </div>
  `);
}

/* ═══════════════════════════════════════════
   گالری (Lightbox)
   ═══════════════════════════════════════════ */
function initGallery() {
  const grid = $('#galleryGrid');
  if (!grid) return;

  grid.addEventListener('click', (e) => {
    const item = e.target.closest('.g-item');
    if (!item) return;
    const title = item.dataset.title;
    const desc = item.dataset.desc;
    const cls = [...item.classList].find((c) => c.startsWith('g-item--'));
    openModal(`
      <div class="modal-gallery">
        <div class="modal-gallery__frame g-item ${cls}"><span>${title}</span></div>
        <h3>${title}</h3>
        <p>${desc}</p>
      </div>
    `);
  });
}

/* ═══════════════════════════════════════════
   سیستم مودال
   ═══════════════════════════════════════════ */
function openModal(html) {
  const modal = $('#modal');
  const body = $('#modalBody');
  if (!modal || !body) return;

  body.innerHTML = html;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal = $('#modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function initModal() {
  const modal = $('#modal');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
}

/* ═══════════════════════════════════════════
   کپی / اشتراک‌گذاری
   ═══════════════════════════════════════════ */
async function copyText(text, btn, original, success) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = success;
      setTimeout(() => (btn.textContent = original || prev), 1800);
    }
    return true;
  } catch (e) {
    if (btn) {
      btn.textContent = 'خطا ✗';
      setTimeout(() => (btn.textContent = original), 1800);
    }
    return false;
  }
}

async function shareText(text) {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'نور هدایت', text, url: location.href });
      return;
    } catch (e) { /* کاربر لغو کرد یا خطا */ }
  }
  /* Fallback: کپی */
  await copyText(text + '\n' + location.href);
  alert('متن در کلیپ‌بورد کپی شد ✅');
}

function initSupport() {
  /* کپی شماره کارت */
  const copyCardBtn = $('#copyCard');
  copyCardBtn?.addEventListener('click', () => {
    const num = $('#cardNum').textContent.replace(/-/g, '');
    copyText(num, copyCardBtn, '📋 کپی شماره کارت', '✓ کپی شد');
  });

  /* اشتراک‌گذاری */
  const pageUrl = encodeURIComponent(location.href);
  const pageText = encodeURIComponent('نور هدایت — پرتوی از معارف اسلامی');

  const wa = $('#shareWA');
  const tg = $('#shareTG');
  if (wa) wa.href = `https://wa.me/?text=${pageText}%20${pageUrl}`;
  if (tg) tg.href = `https://t.me/share/url?url=${pageUrl}&text=${pageText}`;

  $('#shareNative')?.addEventListener('click', (e) => {
    shareText('نور هدایت — پرتوی از معارف اسلامی');
  });

  $('#shareCopy')?.addEventListener('click', (e) => {
    copyText(location.href, e.currentTarget, '📋 کپی لینک', '✓ کپی شد');
  });
}

/* ═══════════════════════════════════════════
   انیمیشن اسکرول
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

function initActiveLinks() {
  const sections = $$('main section[id]');
  const links = $$('.nav__menu a');
  if (!sections.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((l) =>
          l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`)
        );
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
  initPrayers();
  initVerse();
  initCounters();
  initHadithSlider();
  initArticles();
  initGallery();
  initModal();
  initSupport();
  initReveal();
  initToTop();
  initActiveLinks();
});
