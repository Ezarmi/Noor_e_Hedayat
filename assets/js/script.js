/* =============================================
   نور هدایت - جاوااسکریپت اصلی (نسخه با پخش صوتی .)
   ============================================= */

document.addEventListener('DOMContentLoaded', function () {

    /* =========================================
       ۱. مدیریت تب‌های اصلی
       ========================================= */
    const navBtns = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    function switchTab(targetId) {
        tabContents.forEach(tc => tc.classList.remove('active'));
        navBtns.forEach(nb => nb.classList.remove('active'));
        const targetTab = document.getElementById(targetId);
        if (targetTab) targetTab.classList.add('active');
        const activeBtn = document.querySelector(`.nav-btn[data-target="${targetId}"]`);
        if (activeBtn) activeBtn.classList.add('active');
        document.querySelector('.main-nav').classList.remove('open');
        // توقف صوت هنگام تغییر تب
        stopAllAudio();
    }

    navBtns.forEach(btn => {
        btn.addEventListener('click', function () { switchTab(this.dataset.target); });
    });

    /* =========================================
       ۲. منوی موبایل
       ========================================= */
    const mobileToggle = document.getElementById('mobileMenuToggle');
    const mainNav = document.querySelector('.main-nav');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', function () { mainNav.classList.toggle('open'); });
    }

    /* =========================================
       ۳. دکمه‌های میانبر
       ========================================= */
    document.getElementById('startJourneyBtn')?.addEventListener('click', function () {
        switchTab('destinations');
    });
    document.querySelectorAll('.quick-card[data-goto]').forEach(card => {
        card.addEventListener('click', function () { switchTab(this.dataset.goto); });
    });

    /* =========================================
       ۴. پیام روز
       ========================================= */
    const messages = [
        '«زیارت، دیدار با محبوب است؛ پس با دل پاک و نیت خالص به سوی او بشتاب.»',
        '«هر که به زیارت مؤمنی رود، گویا به زیارت من رفته است.» — امام صادق (ع)',
        '«قبر من در طوس است؛ هر که مرا با معرفت زیارت کند، من نیز او را زیارت خواهم کرد.» — امام رضا (ع)',
        '«زیارت امام حسین (ع) را کوچک مشمارید؛ همانا شفاعت او شامل حال زائرانش می‌شود.»',
        '«کربلا، کرب و بلاست؛ سرزمین عشق و آزادگی.»',
        '«نجف، شهر علم و معرفت؛ دروازه علم امیرالمؤمنین (ع).»'
    ];
    let msgIndex = 0;
    const dailyMsgEl = document.getElementById('dailyMessageText');
    document.getElementById('changeMessageBtn')?.addEventListener('click', function () {
        msgIndex = (msgIndex + 1) % messages.length;
        dailyMsgEl.textContent = messages[msgIndex];
    });

    /* =========================================
       ۵. داده‌های اماکن مقدس
       ========================================= */
    const destinationsData = [
        {
            id: 'mashhad', name: 'حرم امام رضا (ع)', city: 'مشهد مقدس', country: 'iran', tag: 'زیارت هشتمین امام',
            short: 'بارگاه ملکوتی حضرت ثامن‌الحجج (ع) در مشهد، مهم‌ترین قطب زیارتی ایران و جهان تشیع است.',
            history: 'حرم مطهر رضوی بیش از ۱۲۰۰ سال قدمت دارد. پیکر مطهر امام رضا (ع) در سال ۲۰۳ هجری قمری در باغ حمید بن قحطبه در نوغان (مشهد کنونی) به خاک سپرده شد. نخستین بنا در قرن سوم هجری ساخته شد و در دوره‌های صفویه، افشاریه و قاجاریه توسعه یافت. صحن انقلاب (عتیق) قدیمی‌ترین صحن حرم است که در دوره تیموری و صفوی بنا شده و چهار ایوان معروف (عباسی، طلای نادری، نقاره‌خانه و ساعت) در آن قرار دارد. پنجره فولاد معروف در بخش جنوبی این صحن واقع است.',
            details: 'از مهم‌ترین بخش‌های حرم می‌توان به روضه منوره، مسجد گوهرشاد، صحن جامع رضوی، موزه آستان قدس و بست شیخ طوسی اشاره کرد. آیین نقاره‌نوازی از ایوان نقاره‌خانه برگزار می‌شود. زیارت‌نامه مخصوص امام رضا (ع) با عبارت «اللهم صل علی علی بن موسی الرضا المرتضی» آغاز می‌شود.',
            source: 'منبع: سازمان عمران و نگهداری حرم مطهر رضوی (omran.razavi.ir)؛ آستان قدس رضوی'
        },
        {
            id: 'qom', name: 'حرم حضرت معصومه (س)', city: 'قم', country: 'iran', tag: 'کریمه اهل بیت',
            short: 'مدفن حضرت فاطمه معصومه (س)، دختر امام موسی کاظم (ع) و خواهر امام رضا (ع)، در قلب شهر قم.',
            history: 'حضرت معصومه (س) در سال ۲۰۱ هجری قمری در قم وفات یافتند. پس از خاکسپاری، پسران اشعری سایبانی بر مرقد ایشان قرار دادند. در اواسط قرن سوم هجری، حضرت زینب دختر امام جواد (ع) گنبد و بارگاهی از آجر و سنگ بر مرقد بنا کرد. در دوره صفویه حرم شکوه و جلال یافت و کاشی‌کاری‌های نفیس آن در سال ۶۱۳ هجری توسط «محمد بن ابی طاهر کاشی قمی» انجام شد. صحن عتیق (قدیم) از بخش‌های تاریخی حرم است.',
            details: 'حرم دارای ضریح، گنبد، رواق‌ها، ایوان‌ها، صحن‌ها و گلدسته‌هاست. تزیینات شامل حجاری، سنگ مرمر، کاشی هفت‌رنگ و معرق و آینه‌کاری است. حرم حضرت معصومه (س) پس از حرم امام رضا (ع) یکی از بزرگ‌ترین قطب‌های مذهبی-زیارتی ایران است. شهر قم به عنوان مهم‌ترین مرکز حوزوی شیعه نیز شناخته می‌شود.',
            source: 'منبع: visitiran.ir؛ hajj.ir؛ hawzah.net'
        },
        {
            id: 'shiraz', name: 'حرم شاهچراغ (ع)', city: 'شیراز', country: 'iran', tag: 'امامزاده احمد بن موسی',
            short: 'بارگاه حضرت احمد بن موسی (ع)، برادر امام رضا (ع)، معروف به شاهچراغ در شیراز.',
            history: 'اولین بنای حرم را به دوره عضدالدوله دیلمی از سلاطین آل بویه (۳۱۷ تا ۳۳۸ ه.ق) نسبت می‌دهند. تعمیرات و الحاق ابنیه جدید در زمان اتابکان فارس (۶۲۳ تا ۶۵۹ ه.ق) به دستور امیر مقرب‌الدین مسعود انجام شد. شاه اسماعیل صفوی در سال ۹۱۲ ه.ق و نادر شاه افشار در سال ۱۱۴۱ ه.ق تعمیراتی انجام دادند. گنبد اولیه در سال ۶۲۳ ه.ق ساخته شده بود. آینه‌کاری سقف و دیوارها در سال ۱۳۰۵ ه.ق توسط استاد زین‌العابدین پایان یافت.',
            details: 'حرم شاهچراغ شامل حرمین شریفین احمدی و محمدی است. پس از پیروزی انقلاب اسلامی، عملیات عمرانی وسیعی در آن آغاز شد. این مکان یکی از مهم‌ترین زیارتگاه‌های شیراز و جنوب ایران است و سالانه زائران بسیاری از آن بازدید می‌کنند.',
            source: 'منبع: وب‌سایت رسمی شاهچراغ (shahecheragh.ir)؛ visitiran.ir'
        },
        {
            id: 'karbala', name: 'حرم امام حسین (ع)', city: 'کربلا', country: 'iraq', tag: 'سرور شهیدان',
            short: 'بارگاه مقدس اباعبدالله الحسین (ع) و یاران باوفایش در کربلای معلی، قبله عاشقان.',
            history: 'پس از شهادت امام حسین (ع) در سال ۶۱ هجری قمری، طایفه بنی‌اسد پیکر مطهر ایشان را در محل شهادت به خاک سپردند. نخستین بقعه و آرامگاه را مختار بن ابی‌عبیده ثقفی در سال ۶۵ ه.ق بنا نهاد. در دوران هارون الرشید (خلافت عباسی) بنا تخریب شد. مأمون عباسی در سال ۱۹۳ ه.ق بنای جدیدی ساخت. عضدالدوله دیلمی در سال ۳۷۱-۳۶۹ ه.ق رواق‌ها و ورودی‌ها را اضافه کرد. حرم در طول تاریخ بارها بازسازی و توسعه یافته است.',
            details: 'حرم امام حسین (ع) شامل روضه منوره، صحن‌های متعدد، گلدسته‌ها و ایوان‌های باشکوه است. در کنار آن حرم حضرت ابوالفضل العباس (ع) قرار دارد. زیارت عاشورا و زیارت اربعین از مهم‌ترین زیارات مربوط به این مکان مقدس است. کربلا از مهم‌ترین شهرهای زیارتی شیعیان جهان است.',
            source: 'منبع: hajj.ir (پرونده «حرم مطهر امام حسین(ع) در گذر تاریخ»)؛ atabat.org'
        },
        {
            id: 'najaf', name: 'حرم امام علی (ع)', city: 'نجف اشرف', country: 'iraq', tag: 'امیرالمؤمنین',
            short: 'مرقد مطهر حضرت علی بن ابی‌طالب (ع)، امام اول شیعیان، در نجف اشرف.',
            history: 'امام علی (ع) در شب ۱۹ ماه رمضان سال ۴۰ ه.ق در محراب مسجد کوفه ضربت خورد و در ۲۱ ماه رمضان به شهادت رسید. بر اساس وصیت، پیکر ایشان شبانه و مخفیانه در زمین مرتفعی پشت کوفه (نجف) دفن شد. مدفن ایشان حدود ۱۵۰ سال از انظار عمومی پنهان بود تا اینکه در قرن دوم هجری در عصر هارون الرشید محل قبر علنی گردید و بنایی بر روی قبر ساخته شد. در دوره عضدالدوله دیلمی بنای قبلی تخریب و ساختمان بزرگ و باشکوهی بنا شد. در عهد صفویه نیز توسعه یافت. به عقیده شیعیان، حضرت آدم و نوح (ع) نیز در کنار ایشان دفن شده‌اند.',
            details: 'حرم امیرالمؤمنین (ع) دارای ضریح مطهر، گنبد طلایی، صحن‌های وسیع و ایوان‌های زیباست. مسجد کوفه، مسجد سهله و مسجد حنانه در نزدیکی نجف از اماکن زیارتی مهم هستند. نجف اشرف مهم‌ترین مرکز حوزوی شیعه در عراق است. زیارت امیرالمؤمنین (ع) در روز غدیر و ایام خاص بسیار سفارش شده است.',
            source: 'منبع: hawzah.net (مقاله «حرم امام علی (علیه‌السلام)»)؛ wikihaj.com'
        },
        {
            id: 'kadhimayn', name: 'حرم کاظمین (ع)', city: 'کاظمین (بغداد)', country: 'iraq', tag: 'امامین کاظمین',
            short: 'مدفن امام موسی کاظم (ع) و امام محمد جواد (ع)، معروف به کاظمین، در شمال بغداد.',
            history: 'امام موسی کاظم (ع) در سال ۱۸۳ ه.ق در زندان هارون الرشید به شهادت رسید و در مقابر قریش (کاظمین کنونی) به خاک سپرده شد. امام جواد (ع) نیز در سال ۲۲۰ ه.ق در جوار جدشان دفن شدند. در سال ۳۳۶ ه.ق به امر احمد بن بویه (معزالدوله) عمارت قبلی خراب و بقعه‌ای باشکوه بنا گردید و بر فراز هر دو قبر ضریحی جداگانه از چوب ساج نصب شد. بخش زیادی از حرم کنونی از بناهای شاه اسماعیل صفوی است (کتیبه سال ۹۲۶ ه.ق).',
            details: 'حرم کاظمین دارای دو گنبد طلایی است که هر یک بر روی بقعه یکی از دو امام قرار دارد. معماری و هنر دوره صفویه (ایوان‌های زیبا، کاشی‌کاری معرق و آینه‌کاری) در آن دیده می‌شود. مساحت حرم بیش از ۱۴۵۱۴ متر مربع است. این مکان در نزدیکی بغداد قرار دارد و یکی از مهم‌ترین زیارتگاه‌های عراق است.',
            source: 'منبع: hajj.ir (مقاله «آشنایی با حرم کاظمین شریف»)؛ farhangziarat.hzrc.ac.ir'
        },
        {
            id: 'samarra', name: 'حرم عسکریین (ع)', city: 'سامرا', country: 'iraq', tag: 'امامین عسکریین',
            short: 'بارگاه امام هادی (ع) و امام حسن عسکری (ع) در سامرا، و محل سرداب مقدس.',
            history: 'حرم مطهر امامین عسکریین در سامرا بر ویرانه‌های خانه‌ای ساخته شده که امام هادی (ع)، امام حسن عسکری (ع) و حضرت صاحب‌الامر (عج) در آن زندگی می‌کرده‌اند. امامین عسکریین در همین خانه به خاک سپرده شدند و حضرت حجت (عج) نیز در همین خانه به دنیا آمد. در سال ۳۳۳ ه.ق معزالدوله دیلمی وارد سامرا شد و اقدامات عمرانی انجام داد. گنبد بزرگ آن با ۷۲۰۰ آجر با روکش طلا تزیین شده و در دنیای اسلام به عنوان بزرگ‌ترین گنبد طلا شناخته می‌شود. حرم در سال‌های اخیر بارها بازسازی شده است.',
            details: 'سرداب مقدس (سرداب غیبت) در شمال غربی حرم قرار دارد و محل زندگی و عبادت امام هادی (ع) و امام عسکری (ع) در روزهای گرم تابستان بوده است. این سرداب از زیارتگاه‌های مهم سامراست. حرم عسکریین در طول تاریخ بارها تخریب و بازسازی شده و امروزه یکی از مهم‌ترین اماکن زیارتی شیعیان در عراق است.',
            source: 'منبع: farhangziarat.hzrc.ac.ir (مقاله «حرم مطهر عسکریین»)؛ shabestan.news'
        }
    ];

    /* =========================================
       ۶. رندر کارت‌ها
       ========================================= */
    const grid = document.getElementById('destinationsGrid');
    function renderDestinations(filter = 'all') {
        if (!grid) return;
        grid.innerHTML = '';
        const filtered = filter === 'all' ? destinationsData : destinationsData.filter(d => d.country === filter);
        filtered.forEach(dest => {
            const card = document.createElement('div');
            card.className = 'dest-card';
            card.innerHTML = `
                <div class="dest-card-header">
                    <h3>${dest.name}</h3>
                    <span class="city">${dest.city}</span>
                </div>
                <div class="dest-card-body">
                    <p>${dest.short}</p>
                    <span class="dest-card-tag">${dest.tag}</span>
                </div>`;
            card.addEventListener('click', () => openDestinationModal(dest));
            grid.appendChild(card);
        });
    }
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderDestinations(this.dataset.filter);
        });
    });
    renderDestinations();

    /* =========================================
       ۷. مودال
       ========================================= */
    const modalOverlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const modalClose = document.getElementById('modalClose');
    const modalOkBtn = document.getElementById('modalOkBtn');

    function openModal(title, bodyHtml) {
        modalTitle.textContent = title;
        modalBody.innerHTML = bodyHtml;
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeModal() {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
    modalClose.addEventListener('click', closeModal);
    modalOkBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', function (e) { if (e.target === modalOverlay) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

    function openDestinationModal(dest) {
        const body = `
            <p><strong>📍 موقعیت:</strong> ${dest.city}</p>
            <p><strong>🏷️ عنوان:</strong> ${dest.tag}</p>
            <hr style="margin:12px 0;border:none;border-top:1px solid #eee;">
            <h4 style="color:#1a4a2e;margin-bottom:8px;">📜 تاریخچه</h4>
            <p>${dest.history}</p>
            <h4 style="color:#1a4a2e;margin:15px 0 8px;">🔍 جزئیات بیشتر</h4>
            <p>${dest.details}</p>
            <hr style="margin:12px 0;border:none;border-top:1px solid #eee;">
            <p style="font-size:0.8rem;color:#888;">${dest.source}</p>`;
        openModal(dest.name + ' — ' + dest.city, body);
    }

    /* =========================================
       ۸. اذکار و ادعیه (ساختار جدید با فیلد صوتی)
       ========================================= */
    const prayerData = {
        ziyarat: {
            text: `بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللَّهِ، السَّلَامُ عَلَيْكَ يَا ابْنَ رَسُولِ اللَّهِ، السَّلَامُ عَلَيْكَ يَا خِيَرَةَ اللَّهِ وَابْنَ خِيَرَتِهِ...
(زیارت‌نامه امام حسین علیه‌السلام — زیارت عاشورا)

اللَّهُمَّ إِنِّي أَتَقَرَّبُ إِلَيْكَ فِي هَذَا الْيَوْمِ وَفِي كُلِّ يَوْمٍ بِالْبَرَاءَةِ مِنَ الشَّيْطَانِ وَاللَّعْنَةِ لَهُ، وَبِالْمُوَالَاةِ لِنَبِيِّكَ مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَآلِهِ...
(ادامه زیارت عاشورا)

منبع: کامل الزیارات، شیخ طوسی، مصباح المتهجد`,
            audioUrl: null,  // ← مسیر MP3 خود را اینجا قرار دهید (مثلاً 'audio/ziyarat-ashura.mp3')
            ttsText: 'السلام عليك يا أبا عبد الله السلام عليك يا ابن رسول الله السلام عليك يا خيرة الله وابن خيرته',
            lang: 'ar-SA'
        },
        dua: {
            text: `اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ...
(دعای کمیل)

اللَّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تُنْزِلُ النِّقَمَ، اللَّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تَهْتِكُ الْعِصَمَ...
(فرازهایی از دعای کمیل)

منبع: مصباح المتهجد، شیخ طوسی`,
            audioUrl: null,
            ttsText: 'اللهم إني أسألك برحمتك التي وسعت كل شيء اللهم اغفر لي الذنوب التي تنزل النقم',
            lang: 'ar-SA'
        },
        hadith: {
            text: `عَنْ جَابِرِ بْنِ عَبْدِ اللَّهِ الْأَنْصَارِيِّ قَالَ: سَمِعْتُ فَاطِمَةَ الزَّهْرَاءَ عَلَيْهَا السَّلَامُ أَنَّهَا قَالَتْ...
(حدیث کساء)

دَخَلَ عَلَيَّ أَبِي رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَآلِهِ فَقَالَ: السَّلَامُ عَلَيْكِ يَا فَاطِمَةُ...
ثُمَّ دَخَلَ عَلِيُّ بْنُ أَبِي طَالِبٍ... ثُمَّ دَخَلَ الْحَسَنُ... ثُمَّ دَخَلَ الْحُسَيْنُ...
فَجَلَسُوا جَمِيعاً تَحْتَ الْكِسَاءِ...

منبع: بحارالأنوار، علامه مجلسی`,
            audioUrl: null,
            ttsText: 'عن جابر بن عبد الله الأنصاري قال سمعت فاطمة الزهراء عليها السلام قالت دخل علي أبي رسول الله صلى الله عليه وآله',
            lang: 'ar-SA'
        }
    };

    const prayerContentEl = document.getElementById('prayerContent');

    document.querySelectorAll('.prayer-tab').forEach(tab => {
        tab.addEventListener('click', function () {
            document.querySelectorAll('.prayer-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            const key = this.dataset.prayer;
            const data = prayerData[key];
            if (prayerContentEl && data) prayerContentEl.textContent = data.text;
        });
    });

    if (prayerContentEl) {
        prayerContentEl.textContent = prayerData.ziyarat.text;
    }

    // کپی متن
    document.getElementById('copyPrayerBtn')?.addEventListener('click', function () {
        const text = prayerContentEl.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => showToast('متن با موفقیت کپی شد ✅'))
                .catch(() => fallbackCopy(text));
        } else { fallbackCopy(text); }
    });
    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); showToast('متن با موفقیت کپی شد ✅'); }
        catch (e) { showToast('خطا در کپی متن ❌'); }
        document.body.removeChild(ta);
    }

    /* =========================================
       ۹. 🎵 پخش صوتی
       ========================================= */


    const AUDIO_SOURCES = {
        duaFaraj: 'assets/audio/Faraj.mp3',        // مثال: 'audio/dua-faraj.mp3'
        ziyaratAshura: 'assets/audio/Ashora.mp3',   // مثال: 'audio/ziyarat-ashura.mp3'
        duaKumayl: 'assets/audio/komeyl.mp3',
        hadithKisa: 'assets/audio/kasa.mp3',
        // فایل نمونه . و رایگان (سوره حمد - از CDN اسلامی‌نتورک)
        quranSample: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3'
    };

    // ==== متن‌های آماده TTS ====
    const AUDIO_TEXTS = {
        duaFaraj: 'اللَّهُمَّ كُنْ لِوَلِيِّكَ الْحُجَّةِ بْنِ الْحَسَنِ صَلَوَاتُكَ عَلَيْهِ وَعَلَى آبَائِهِ فِي هَذِهِ السَّاعَةِ وَفِي كُلِّ سَاعَةٍ وَلِيّاً وَحَافِظاً وَقَائِداً وَنَاصِراً وَدَلِيلاً وَعَيْناً حَتَّى تُسَكِّنَهُ فِي أَرْضِكَ طَوْعاً وَتُمَتِّعَهُ فِيهَا طَوِيلاً',
        quranFatiha: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ الرَّحْمَنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ'
    };

    // ==== پخش‌کننده . ====
    const audioPlayer = new Audio();
    audioPlayer.preload = 'auto';
    let activeAudioButton = null;
    let isPlayingAudio = false;

    // پیش‌بارگذاری صداهای TTS
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = () => { window.speechSynthesis.getVoices(); };
    }

    // ==== توابع کمکی ====
    function setButtonPlaying(btn, text) {
        if (!btn) return;
        if (!btn.dataset.originalText) btn.dataset.originalText = btn.textContent;
        btn.textContent = text;
        btn.classList.add('playing');
    }
    function resetButton(btn) {
        if (!btn) return;
        if (btn.dataset.originalText) btn.textContent = btn.dataset.originalText;
        btn.classList.remove('playing');
    }

    function stopAllAudio() {
        try { audioPlayer.pause(); audioPlayer.currentTime = 0; } catch (e) {}
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        if (activeAudioButton) resetButton(activeAudioButton);
        activeAudioButton = null;
        isPlayingAudio = false;
    }

    // ==== پخش از فایل MP3 . ====
    function playFromUrl(url, button, fallbackText, fallbackLang) {
        let fallbackDone = false;
        stopAllAudio();
        activeAudioButton = button;
        setButtonPlaying(button, '⏳ در حال بارگذاری...');

        audioPlayer.src = url;
        audioPlayer.load();

        const doFallback = () => {
            if (fallbackDone) return;
            fallbackDone = true;
            if (fallbackText) {
                playWithTTS(fallbackText, fallbackLang || 'ar-SA', button);
            } else {
                resetButton(button);
                activeAudioButton = null;
                showToast('❌ فایل صوتی در دسترس نیست');
            }
        };

        const promise = audioPlayer.play();
        if (promise !== undefined) {
            promise.then(() => {
                isPlayingAudio = true;
                setButtonPlaying(button, '⏸️ توقف پخش');
                showToast('🔊 در حال پخش فایل صوتی...');
            }).catch(err => {
                console.warn('URL playback failed:', err);
                doFallback();
            });
        }

        audioPlayer.onended = () => {
            if (fallbackDone) return;
            isPlayingAudio = false;
            resetButton(button);
            activeAudioButton = null;
        };

        audioPlayer.onerror = () => {
            console.warn('Audio load error');
            doFallback();
        };
    }

    // ==== پخش با Web Speech API (صدای . از مرورگر) ====
    function playWithTTS(text, lang, button) {
        if (!('speechSynthesis' in window)) {
            resetButton(button);
            activeAudioButton = null;
            showToast('❌ مرورگر شما از Web Speech API پشتیبانی نمی‌کند.');
            return;
        }
        stopAllAudio();
        activeAudioButton = button;
        setButtonPlaying(button, '⏳ در حال آماده‌سازی...');

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = 0.75;
        utterance.pitch = 1;
        utterance.volume = 1;

        // انتخاب voice مناسب
        const voices = window.speechSynthesis.getVoices();
        const langPrefix = lang.split('-')[0];
        const matchingVoice = voices.find(v => v.lang.startsWith(langPrefix));
        if (matchingVoice) utterance.voice = matchingVoice;

        utterance.onstart = () => {
            isPlayingAudio = true;
            setButtonPlaying(button, '⏸️ توقف پخش');
            showToast('🔊 در حال پخش صوتی...');
        };
        utterance.onend = () => {
            isPlayingAudio = false;
            resetButton(button);
            activeAudioButton = null;
        };
        utterance.onerror = (e) => {
            console.error('TTS error:', e);
            isPlayingAudio = false;
            resetButton(button);
            activeAudioButton = null;
            showToast('❌ خطا در پخش صوتی');
        };

        window.speechSynthesis.speak(utterance);
    }

    // ==== تابع عمومی پخش (تشخیص خودکار) ====
    function playAudio(options) {
        const { button, url, text, lang = 'fa-IR' } = options;

        // اگر همین دکمه در حال پخش است، توقف کن
        if (activeAudioButton === button && isPlayingAudio) {
            stopAllAudio();
            showToast('⏹️ پخش متوقف شد');
            return;
        }

        if (url) {
            playFromUrl(url, button, text, lang);
        } else if (text) {
            playWithTTS(text, lang, button);
        } else {
            showToast('❌ محتوای صوتی در دسترس نیست');
        }
    }

    // ==== اتصال دکمه‌ها به پخش‌کننده ====

    // دکمه پخش دعای فرج (در صفحه خانه)
    document.getElementById('listenDuaBtn')?.addEventListener('click', function () {
        playAudio({
            button: this,
            url: AUDIO_SOURCES.duaFaraj,
            text: AUDIO_TEXTS.duaFaraj,
            lang: 'ar-SA'
        });
    });

    // دکمه پخش دعای انتخاب‌شده (در تب اذکار)
    document.getElementById('playPrayerBtn')?.addEventListener('click', function () {
        const activeTab = document.querySelector('.prayer-tab.active');
        const prayerKey = activeTab?.dataset.prayer || 'ziyarat';
        const prayer = prayerData[prayerKey];
        if (prayer) {
            playAudio({
                button: this,
                url: prayer.audioUrl,
                text: prayer.ttsText || prayer.text,
                lang: prayer.lang || 'ar-SA'
            });
        } else {
            showToast('❌ متنی برای پخش وجود ندارد');
        }
    });

    

    /* =========================================
       ۱۰. زیارت تصادفی
       ========================================= */
    document.getElementById('showRandomZiyarat')?.addEventListener('click', function () {
        const randomIndex = Math.floor(Math.random() * destinationsData.length);
        openDestinationModal(destinationsData[randomIndex]);
    });

    /* =========================================
       ۱۱. توست
       ========================================= */
    function showToast(message) {
        let toast = document.getElementById('toastEl');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toastEl';
            toast.style.cssText = `
                position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
                background: #1a4a2e; color: #ffd700; padding: 12px 28px; border-radius: 30px;
                font-family: 'Vazirmatn', Tahoma, sans-serif; font-size: 0.9rem;
                box-shadow: 0 8px 25px rgba(0,0,0,0.25); z-index: 3000;
                transition: opacity 0.3s, transform 0.3s; opacity: 0; pointer-events: none;
                text-align: center; max-width: 90%;`;
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(-5px)';
        clearTimeout(toast._timeout);
        toast._timeout = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        }, 3500);
    }

});
