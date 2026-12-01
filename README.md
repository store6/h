# حِرفة — 3D Gaming Desk & Room Configurator

تطبيق صفحة واحدة بالعربية (RTL) لتصميم طاولة قيمنق داخل غرفة افتراضية: مقاسات وألوان وأدراج وإضافات ومكان للـ PC وشاشات وإضاءة، مع معاينة ثلاثية الأبعاد تستخدم نموذج الطاولة المرفق محليًا، وسعر مباشر بالريال السعودي ورابط طلب يحمل كل الاختيارات. الواجهة بأسلوب تحريري هادئ: تراتبية واضحة، مساحات محسوبة، وتبسيط الشارات والبطاقات دون تغيير هوية حِرفة أو بيانات المنتج.

## التشغيل

```bash
cd gaming-desk-studio
npm install
npm run dev      # http://localhost:5173
npm test         # 49 اختبارًا للسعر والرابط والبيانات وهندسة المشهد
npm run typecheck # فحص TypeScript (لا يكفيه build وحده)
npm run build    # dist/
npm run preview  # معاينة نسخة الإنتاج
```

نموذج الطاولة هو الملف المرفق `public/models/modern-office-desk.glb` ويُقدَّم محليًا من المشروع؛ بقية الخامات مولّدة برمجيًا، والخط Cairo مضمّن محليًا عبر `@fontsource-variable/cairo`. لا يوجد الاعتماد على CDN للنماذج أو الصور أو الخطوط.

## نقاط التعديل السريع

كل الثوابت القابلة للتعديل في [`src/config.js`](src/config.js):

| الثابت | الافتراضي | الاستخدام |
|---|---|---|
| `BASE_DESK_PRICE` | `848` | السعر الرسمي لطاولة اليكس بالريال؛ تُضاف إليه كل فروق المقاسات والإضافات |
| `STORE_URL` | `https://harfa.store/طاولة-اليكس-للالعاب/p1790741059` | رابط المنتج الرسمي؛ تُحفظ معاملاته الحالية ثم تُضاف كل اختيارات التصميم |
| `SURFACE_OPTIONS` / `DRAWER_COLOR_OPTIONS` | كتالوج ARAK واحد بـ 11 كودًا ولونًا، بترتيب الصورة المرفقة | ألوان السطح والأدراج؛ الألوان مأخوذة من عينات الصورة، ولم تتغير مع النموذج الجديد |
| `PC_COLOR_OPTIONS` | `أسود` (#1D1B19 / واجهة #100F0E) و`أبيض` (#F4F3EF / واجهة #E2DFD6) | يلوّن كامل هيكل البي سي (الجسم، الأقدام، الشريط الجانبي، والواجهة) في المشهد والمواصفات والرابط؛ الافتراضي أسود بدون فروق سعر |
| `TRUST_BADGE` / `WHATSAPP_URL` | توثيق العمل الحر ورقم واتساب المتجر | يظهران في الفوتر |

### خيارات العرض

- أزرار الكاميرا: `منظور` (الافتراضي) / `أمامي` / `جانبي` / `علوي` مع انتقال سلس واحترام `prefers-reduced-motion`.
- `فتح الأدراج` / `إغلاق الأدراج` و`دوران تلقائي` أدوات مشاهدة فقط: لا تدخل في السعر، ولا في الرابط، ولا في المواصفات المنسوخة، ولا تُحفظ في deep link.
- النموذج الأصلي يحتوي خمسة أدراج في كل cabinet؛ تُوزَّع بالتساوي عند اختيار 5 أو 4 أو 3 أدراج. خيار `مقبض مخفي (كالخزانة)` (الافتراضي) يُستبدل وجه الدرج بلوح مطابق فيه **شق محفور في الحافة العلوية** (منحنى ناعم، بعمق ~2.6 سم) على جانب متنابع (أيسر، then أيمن، then أيسر...) على الأدراج المتتالية — مطابق للخزانة المرفقة. خيار `مخفية` يبقي الوجه سليماً (بدون مقبض). داخل الأدراج والقطعة التي كانت تظهر داكنة على المسكة يأخذان نفس لون ARAK المختار، فلا يبقى أسود عند فتح الأدراج. **العامود (عند اختياره) أصبح أسطوانة 6 سم بدون قاعدة**، **والبي سي (عند اختيار "فوق الطاوله") يقع في زاوية خلفية على سطح الطاولة**.

## البنية

```
public/models/
  modern-office-desk.glb       supplied desk model served locally by Vite
src/
  config.js                     catalogs + price tables + editable constants
  commerce/pricing.js           pure SAR calculator + breakdown lines
  commerce/storeUrl.js          builds the full store redirect URL
  state/hydration.js            validates deep-link query params
  state/specText.js              copy-specifications text + number formatting
  state/ConfiguratorContext.jsx  immutable reducer, camera/viewer state, toast, clipboard
  three/layout.js                pure geometry: GLB scaling, drawer slots, PC, 3.6 cm top
  three/buildDeskModel.js        pure GLB clone + ARAK material mapping, including drawer interiors
  three/materials.js             procedural wood / plaster / marble / gaming screen textures
  three/Desk.jsx                 GLB component: drawer animation, handles, add-ons
  three/Setup.jsx                landscape gaming main screen, portrait extras, keyboard, mouse, animated RGB PC
  three/Scene.jsx                R3F Canvas, room, lighting, Suspense, camera presets, controls
  ui/                            header, viewport, cards, store bar, footer
  lib/utils.ts                   cn() helper: clsx + tailwind-merge
  styles.css                     Tailwind 4 import + exact Harfa palette + RTL rules
components.json                  shadcn aliases (ui: @/components/ui)
tsconfig.json                    TypeScript config + @ -> src path alias
vite.config.js                   React + Tailwind plugins + @ alias
```

المنطق البحت (السعر، الرابط، النصوص، هندسة المشهد) معزول عن React وله اختبارات في `tests/` باستخدام `node:test` المدمج.

المشهد يستخدم نموذج الطاولة المحلي `modern-office-desk.glb`. الشاشة الرئيسية أفقية بتفاصيل قيمنق (واجهة HUD وشريط إضاءة أسفلها)، والشاشات الإضافية عمودية؛ خيار العدد `1/2/3` بقي كما هو بدون أي فرق في السعر أو الأكواد.

## قواعد السعر

- الأساس `848 ر.س` (السعر الرسمي على صفحة المنتج).
- الطول: `140/160 +0`، `180 +19`، `200 +29`، `220 +39`، `240 +49` (آخر ثلاثة يعرضون تنبيه «ينصح بإضافة عمود»).
- العمق: `60 +0`، `65 +39`، `70 +59`، `75 +79`، `80 +99`.
- الارتفاع `70 (مناسب لكرسي الاسترخاء) / 73 (الطبيعي والمناسب للعمود) / 75` والسماكة ثابتة `3.6` سم، كلها بدون فروق.
- الإضافات: لا شيء `+0`، عامود `+99`، جسر وحامل كيابل مخفي `+69`، ويمكن اختيار الإضافتين معًا.
- الإجمالي = (الأساس + الفروق + الإضافات) × الكمية، مع معاينة تقسيط على 4 دفعات بدون فوائد عبر تمارا / تابي.

مثال: طول `200` + عمق `65` + عامود + كمية `2` = `(848 + 29 + 39 + 99) × 2 = 2,030 ر.س` — وهذا ما تعرضه الواجهة والرابط.

## الطلب من المتجر

زر `اطلب طاولة اليكس من متجر حِرفة` ينسخ المواصفات بالعربية إلى الحافظة مع رسالة تأكيد، ثم يفتح صفحة المنتج الرسمية بعد 650 ملي ثانية ومعه كل الاختيارات والسعر كمعاملات رابط. يمكن لصق المواصفات في خانة «إضافة ملاحظة» داخل السلة. زر «نسخ مواصفات التصميم» داخل البطاقة الخامسة يفعل النسخ دون توجيه للمتجر.

## إمكانية الوصول

أزرار حقيقية مع `aria-pressed`، حقول مُعنونة، تركيز مرئي، دعم `prefers-reduced-motion`، أرقام جدولية، وتخطيط بلا تمرير أفقي عند 390px و1440px.

المصادر التقنية الموثّقة في [`docs/SOURCES.md`](docs/SOURCES.md)، والمواصفة الكاملة في [`docs/SPEC.md`](docs/SPEC.md).
