/* SHAM PRO — سياسة الخصوصية: صفحة داخلية جوّا التطبيق (مش رابط خارجي).
   النص هو سياسة الخصوصية المعتمدة: العربي أولاً وبعده الإنجليزي، بلا أي تغيير بالمعنى.
   الصفحة بتوصل من «المزيد» ← «سياسة الخصوصية»، ومن ورقة «حسابي». */
import { icon } from './util.js';
import { t } from './i18n.js';

const CSS = `
.priv-page section{background:var(--card-grad);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:0 0 12px}
.priv-page h2{font-size:16px;margin:0 0 8px;color:var(--ivory)}
.priv-page h3{font-size:13.5px;margin:14px 0 4px;color:var(--gold-3)}
.priv-page p,.priv-page li{font-size:13.5px;line-height:1.9;color:var(--ivory)}
.priv-page ul{margin:6px 0;padding-inline-start:20px}
.priv-page strong{color:var(--gold-3)}
.priv-page table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}
.priv-page th,.priv-page td{border:1px solid var(--line-soft);padding:7px;text-align:start;vertical-align:top;color:var(--ivory)}
.priv-page th{color:var(--gold-3);font-weight:600}
.priv-page .muted{color:var(--muted);font-size:12.5px}
.priv-page a{color:var(--gold-3);word-break:break-word}
.priv-page .en{direction:ltr;text-align:left}
.priv-page .en h2,.priv-page .en h3,.priv-page .en p,.priv-page .en li,.priv-page .en td,.priv-page .en th{text-align:left}
.priv-meta{font-size:12.5px;color:var(--muted);margin:0 0 10px;line-height:1.8}
.priv-split{display:flex;align-items:center;gap:10px;margin:18px 0 12px;color:var(--muted);font-size:12px}
.priv-split:before,.priv-split:after{content:'';height:1px;background:var(--line-soft);flex:1}
`;

let styled = false;
function ensureCss() {
  if (styled) return;
  styled = true;
  try {
    const s = document.createElement('style');
    s.id = 'privCss';
    s.textContent = CSS;
    document.head.appendChild(s);
  } catch (e) { /* ignore */ }
}

const AR = `
<section>
  <h2>من نحن</h2>
  <p>شام برو تطبيق إسلامي (مواقيت الصلاة، المصحف، القبلة، الأذكار) يطوّره وينشره <strong>صبحي قديحة</strong>، مطوّر مستقل، كايسري — تركيا. للتواصل في أي أمر يخص الخصوصية: <a href="mailto:s18872332@gmail.com">s18872332@gmail.com</a>.</p>
  <p class="muted">تنطبق هذه السياسة على تطبيق شام برو على أندرويد (اسم الحزمة <span dir="ltr">pro.sham.app</span>).</p>
</section>
<section>
  <h2>ما نجمعه ولماذا</h2>
  <h3>١. بيانات الحساب</h3>
  <ul>
    <li><strong>البريد الإلكتروني</strong> — لإنشاء حسابك وتسجيل الدخول واستعادة الوصول.</li>
    <li><strong>كلمة المرور</strong> — تُشفَّر على جهازك قبل إرسالها (PBKDF2-SHA256، ١٥٠ ألف دورة)، ولا نحفظ كلمة المرور نفسها. لا نستطيع قراءتها.</li>
    <li><strong>تاريخ إنشاء الحساب</strong> وحالة الجلسة.</li>
  </ul>
  <h3>٢. بيانات تستخدمها في التطبيق وتُحفظ على حسابك</h3>
  <ul>
    <li>تقدّم الورد والقراءة وآخر آية وصلت إليها.</li>
    <li>تقدّم الحفظ والمراجعة في أكاديمية القرآن، وملاحظاتك.</li>
    <li>التذكيرات التي تضبطها، وإحصائيات الاستخدام داخل التطبيق، وإنجازاتك اليومية.</li>
    <li>عضويتك في الختمة الجماعية (اسم عرض مشتق من بريدك وأجزاء الختمة التي أخذتها أو أنهيتها).</li>
  </ul>
  <h3>٣. الموقع</h3>
  <p>يُطلب إذن الموقع فقط عند استخدام ميزة تحتاجه: حساب مواقيت الصلاة تلقائياً، القبلة، دليل المساجد، دليل الطعام الحلال، أو الطقس. تُستخدم الإحداثيات لحساب النتيجة، وتُرسل إلى خدمة الخرائط أو الطقس المذكورة أدناه عند استخدام تلك الميزة فقط. لا نتتبّع موقعك في الخلفية.</p>
  <h3>٤. الميكروفون والكاميرا</h3>
  <ul>
    <li><strong>الميكروفون</strong>: لتسجيل تلاوتك في أكاديمية القرآن، فقط عند الضغط على زر التسجيل. إذا طلبت تصحيح التلاوة، يُرسل التسجيل إلى خدمة الذكاء الاصطناعي المذكورة أدناه.</li>
    <li><strong>الكاميرا</strong>: لتحديد القبلة بالشمس. تُعالَج الصورة على جهازك ولا تُحفظ ولا تُرسل.</li>
  </ul>
  <h3>٥. الإشعارات</h3>
  <p>تنبيه الأذان والتذكيرات تُجدول على جهازك. لا نرسل إشعارات تسويقية.</p>
  <h3>٦. المساعد الذكي</h3>
  <p>عندما تكتب سؤالاً للمساعد داخل التطبيق، يُرسل نص سؤالك (مع سياق المحادثة) إلى خدمة Gemini من Google عبر وسيطنا على Cloudflare للحصول على الجواب.</p>
  <p class="muted">لا نعرض إعلانات في التطبيق، ولا نستخدم أدوات تتبّع أو تحليلات إعلانية، ولا نبيع بياناتك ولا نشاركها لأغراض تسويقية.</p>
</section>
<section>
  <h2>مَن يعالج البيانات معنا</h2>
  <p>نستخدم خدمات معالجة محدودة، كل واحدة لغرض واحد فقط:</p>
  <table>
    <tr><th>الخدمة</th><th>الغرض</th><th>ما يصل إليها</th></tr>
    <tr><td>Cloudflare Workers و KV</td><td>حفظ حسابك ومزامنة تقدّمك بين الأجهزة</td><td>البريد، تجزئة كلمة المرور، بيانات تقدّمك</td></tr>
    <tr><td>Google (Gemini API)</td><td>المساعد الذكي وتصحيح التلاوة</td><td>نص سؤالك، أو تسجيل التلاوة عند طلب التصحيح</td></tr>
    <tr><td>OpenStreetMap (Overpass وNominatim والخرائط)</td><td>دليل المساجد، الطعام الحلال، البحث عن مدينة</td><td>الموقع أو اسم المدينة عند استخدام الميزة</td></tr>
    <tr><td>Open-Meteo</td><td>حالة الطقس في الرئيسية</td><td>الإحداثيات</td></tr>
    <tr><td>EveryAyah</td><td>ملفات تلاوات القرآن الصوتية</td><td>طلب الملف الصوتي فقط (بدون بيانات حساب)</td></tr>
  </table>
  <p class="muted">كل الخدمات تُستخدم عبر اتصال مشفّر (HTTPS).</p>
</section>
<section>
  <h2>مدة الاحتفاظ</h2>
  <p>نحفظ بيانات حسابك ما دام الحساب قائماً. عند حذف الحساب تُحذف بياناتك من خوادمنا، وتُستكمل عملية الحذف خلال ٣٠ يوماً كحد أقصى. جلسات الدخول تنتهي تلقائياً بعد مدة، وغرف الختمة تُحذف بعد انتهاء صلاحيتها.</p>
</section>
<section id="rights">
  <h2>حقوقك</h2>
  <ul>
    <li><strong>الوصول والنسخ</strong>: تطلب نسخة من بياناتك.</li>
    <li><strong>التصحيح</strong>: تصحيح أي بيانات غير دقيقة.</li>
    <li><strong>الحذف</strong>: تحذف حسابك وكل ما يحفظه التطبيق على الخادم.</li>
    <li><strong>سحب الموافقة</strong>: توقف أي إذن (الموقع، الميكروفون، الكاميرا، الإشعارات) من إعدادات الهاتف في أي وقت، ويبقى التطبيق يعمل بما لا يحتاج ذلك الإذن.</li>
    <li><strong>الاعتراض</strong>: تعترض على معالجة معيّنة لبياناتك.</li>
  </ul>
  <p>لطلب أي من هذه الحقوق راسلنا على <a href="mailto:s18872332@gmail.com">s18872332@gmail.com</a> من بريد حسابك، ونرد خلال ٣٠ يوماً.</p>
  <p><strong>حذف الحساب:</strong> من داخل التطبيق: «المزيد» ← «حسابي» ← «حذف الحساب». وإن تعذّر ذلك، أرسل بريداً من عنوان حسابك بعنوان «حذف الحساب» وسنحذفه خلال ٣٠ يوماً.</p>
</section>
<section>
  <h2>الأطفال</h2>
  <p>التطبيق غير موجّه للأطفال دون ١٣ عاماً، ولا نجمع بياناتهم عن قصد. إذا كنت وليّ أمر وتعتقد أن طفلاً أنشأ حساباً، راسلنا وسنحذف الحساب.</p>
</section>
<section>
  <h2>الأمان</h2>
  <p>نستخدم اتصالاً مشفّراً (HTTPS) في كل نقل للبيانات، ونحفظ كلمة المرور كتجزئة لا يمكن الرجوع منها إلى كلمة المرور. ومع ذلك لا توجد وسيلة نقل أو تخزين آمنة بنسبة ١٠٠٪.</p>
</section>
<section>
  <h2>تغييرات هذه السياسة</h2>
  <p>إذا تغيّرت السياسة نحدّث تاريخ آخر تحديث في أعلى الصفحة، وننبّه داخل التطبيق عند التغيير الجوهري.</p>
</section>
`;

const EN = `
<section class="en">
  <h2>Privacy Policy — SHAM PRO (English)</h2>
  <p class="muted">Last updated: 28 December 2026 · Version 4.77 · pro.sham.app</p>
  <p><strong>Who we are.</strong> SHAM PRO is an Islamic app (prayer times, Quran, Qibla, Adhkar) developed and published by Subhi Qadiha, an independent developer based in Kayseri, Türkiye. Privacy contact: <a href="mailto:s18872332@gmail.com">s18872332@gmail.com</a>.</p>
  <h3>What we collect and why</h3>
  <ul>
    <li><strong>Account data:</strong> your email address (sign-up, sign-in, account recovery), a password hash computed on your device with PBKDF2-SHA256 (150,000 iterations) — we never store the password itself — and the account creation date.</li>
    <li><strong>Your in-app data saved to your account:</strong> reading and wird progress, the last ayah you reached, memorisation and revision progress, your notes, the reminders you set, in-app usage statistics and daily achievements, and your group-khatma membership (a display name derived from your email plus the juz' you took or completed).</li>
    <li><strong>Location:</strong> requested only for features that need it (automatic prayer times, Qibla, mosque finder, halal food guide, weather). Coordinates are used to compute the result and are sent to the map or weather service listed below only when you use that feature. We do not track your location in the background.</li>
    <li><strong>Microphone:</strong> only for recording your recitation in the Quran academy, and only when you tap record. If you ask for correction, the recording is sent to the AI service below. <strong>Camera:</strong> only for the sun compass; the image is processed on your device and is not stored or transmitted.</li>
    <li><strong>Notifications:</strong> Adhan and reminders are scheduled locally on your device. No marketing notifications.</li>
    <li><strong>AI assistant:</strong> your question (with the conversation context) is sent through our Cloudflare Worker to Google's Gemini API to produce the answer.</li>
  </ul>
  <p class="muted">The app shows no ads, embeds no advertising or analytics tracking, and we do not sell or share your data for marketing.</p>
  <h3>Processors</h3>
  <ul>
    <li><strong>Cloudflare Workers and KV</strong> — account storage and progress sync (email, password hash, your progress data).</li>
    <li><strong>Google Gemini API</strong> — the AI assistant and recitation correction (your question text, or the recitation you submit for correction).</li>
    <li><strong>OpenStreetMap (Overpass, Nominatim, map tiles)</strong> — mosque finder, halal food guide, city search (your location or the city name you search).</li>
    <li><strong>Open-Meteo</strong> — weather on the home screen (coordinates).</li>
    <li><strong>EveryAyah</strong> — Quran recitation audio files (the audio request only, no account data).</li>
  </ul>
  <h3>Retention</h3>
  <p>We keep your account data while your account exists. When you delete your account, your data is removed from our servers within 30 days. Sign-in sessions expire automatically and khatma rooms expire after their lifetime.</p>
  <h3>Your rights</h3>
  <p>You can request access to or a copy of your data, correct it, delete it, withdraw consent for any permission, or object to a specific processing. Email <a href="mailto:s18872332@gmail.com">s18872332@gmail.com</a> from your account address and we will respond within 30 days. <strong>Deleting your account:</strong> in the app, go to More → My account → Delete account. If that is not possible, email us with the subject "Delete account" from your account address and we will delete it within 30 days.</p>
  <h3>Children</h3>
  <p>The app is not directed to children under 13, and we do not knowingly collect their data. If you are a parent and believe a child created an account, contact us and we will delete it.</p>
  <h3>Security</h3>
  <p>All data in transit uses HTTPS, and passwords are stored only as a one-way hash. No method of transmission or storage is 100% secure.</p>
  <h3>Changes</h3>
  <p>If this policy changes we update the date at the top of this page and notify you in the app for material changes.</p>
</section>
<p class="muted" style="text-align:center;margin:22px 0 30px">شام برو · SHAM PRO</p>
`;

export function render(root, state, save, opts = {}) {
  ensureCss();
  const back = (opts && typeof opts.back === 'function') ? opts.back : () => { location.hash = '#/more'; };
  root.innerHTML = `
    <div class="page-head">
      <button class="icon-btn" id="privBack" aria-label="رجوع">${icon('back', 20)}</button>
      <div><h1>${t('more.privacy')}</h1></div>
    </div>
    <div class="page priv-page" data-notranslate>
      <p class="priv-meta">آخر تحديث: ٢٨ كانون الأول ٢٠٢٦ · الإصدار 4.77 · <span dir="ltr" style="unicode-bidi:isolate">pro.sham.app</span></p>
      ${AR}
      <div class="priv-split"><span>English</span></div>
      ${EN}
    </div>`;
  const b = root.querySelector('#privBack');
  if (b) b.addEventListener('click', back);
}
