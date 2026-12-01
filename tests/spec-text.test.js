import test from 'node:test';
import assert from 'node:assert/strict';
import { copySpecText, installmentText } from '../src/state/specText.js';
import { DEFAULT_CONFIG } from '../src/config.js';

test('copied specifications are grouped, accurate and fully priced', () => {
  const text = copySpecText({
    ...DEFAULT_CONFIG,
    length: 200,
    depth: 65,
    addons: ['column'],
    quantity: 2,
  });

  assert.match(text, /^مواصفات طاولة اليكس للقيمنق — حِرفة/);
  assert.match(text, /\nالمقاسات\n/);
  assert.match(text, /• الطول: 200 سم/);
  assert.match(text, /• العمق: 65 سم/);
  assert.match(text, /• ارتفاع الطاولة: 73 سم/);
  assert.match(text, /• سمك السطح: 3.6 سم/);
  assert.match(text, /• لون السطح: ARAK 934-10/);
  assert.match(text, /• لون الأدراج: ARAK 934-10/);
  assert.match(text, /• عدد الأدراج: 5/);
  assert.match(text, /• المقابض: مخفية/);
  assert.match(text, /• لون الجدار: عاجي/);
  assert.match(text, /• لون البي سي: أسود/);
  assert.match(text, /• الشاشات: شاشة واحدة/);
  assert.match(text, /• الإضاءة: نهارية/);
  assert.match(text, /• عامود \(\+99 ر\.س\): لون أسود/);
  assert.match(text, /• السعر الأساسي: 848 ر\.س/);
  assert.match(text, /• فروق المقاسات: \+68 ر\.س/);
  assert.match(text, /• الإضافات: \+99 ر\.س/);
  assert.match(text, /• سعر القطعة: 1,015 ر\.س/);
  assert.match(text, /• الكمية: 2/);
  assert.match(text, /• الإجمالي: 2,030 ر\.س/);
});

test('copied specifications describe each add-on and its exact finish', () => {
  const withColumn = copySpecText({
    ...DEFAULT_CONFIG,
    addons: ['column'],
    columnColor: 'white',
  });
  assert.match(withColumn, /• عامود \(\+99 ر\.س\): لون أبيض/);

  const bridgeOnly = copySpecText({
    ...DEFAULT_CONFIG,
    addons: ['cable-bridge'],
    columnColor: 'white',
  });
  assert.doesNotMatch(bridgeOnly, /لون أبيض/);
  assert.match(
    bridgeOnly,
    /• جسر وحامل كيابل مخفي \(\+69 ر\.س\): يتبع لون الأدراج \(ARAK 934-10\)/,
  );

  const noAddons = copySpecText(DEFAULT_CONFIG);
  assert.match(noAddons, /• لا توجد إضافات/);
  assert.doesNotMatch(noAddons, /• الإضافات: \+/);
});

test('copied specifications use the selected ARAK code for drawers', () => {
  const text = copySpecText({ ...DEFAULT_CONFIG, drawerColor: '593-3' });

  assert.match(text, /• لون الأدراج: ARAK 593-3/);
  assert.match(
    copySpecText({ ...DEFAULT_CONFIG, drawerCount: 3 }),
    /• عدد الأدراج: 3 — مساحة تخزين اكبر/,
  );
  assert.match(
    copySpecText({ ...DEFAULT_CONFIG, addons: ['cable-bridge'], drawerColor: '525-3' }),
    /يتبع لون الأدراج \(ARAK 525-3\)/,
  );
});

test('copied specifications name the PC case color and monitor count in Arabic', () => {
  assert.match(copySpecText(DEFAULT_CONFIG), /• لون البي سي: أسود/);
  assert.match(
    copySpecText({ ...DEFAULT_CONFIG, pcColor: 'white' }),
    /• لون البي سي: أبيض/,
  );
  assert.match(
    copySpecText({ ...DEFAULT_CONFIG, monitors: 1 }),
    /• الشاشات: شاشة واحدة/,
  );
  assert.match(
    copySpecText({ ...DEFAULT_CONFIG, monitors: 3 }),
    /• الشاشات: 3 شاشات/,
  );
});

test('installment text uses two decimals and the official installers', () => {
  assert.equal(
    installmentText(848),
    'أو 4 دفعات شهرية بقيمة 212.00 ر.س بدون فوائد عبر تمارا / تابي',
  );
});
