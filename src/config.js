/**
 * Single source of truth for the Harfa Alex gaming desk configurator.
 * Pricing and options mirror the official Harfa product page.
 * Edit BASE_DESK_PRICE or STORE_URL here only.
 */

export const TRUST_BADGE =
  'موثّق في منصة الأعمال • وثيقة العمل الحر: FL-234002148';
export const WHATSAPP_URL = 'https://wa.me/966511355395';

// EDITABLE: base price in SAR, confirmed on the official Harfa product page.
export const BASE_DESK_PRICE = 848;

// EDITABLE: destination store product page. Existing query params are preserved.
export const STORE_URL = 'https://harfa.store/طاولة-اليكس-للالعاب/p1790741059';

export const LENGTH_OPTIONS = [
  { value: 140, label: '140 سم', priceDelta: 0, note: '' },
  { value: 160, label: '160 سم', priceDelta: 0, note: '' },
  { value: 180, label: '180 سم', priceDelta: 19, note: '' },
  { value: 200, label: '200 سم', priceDelta: 29, note: 'ينصح بإضافة عمود' },
  { value: 220, label: '220 سم', priceDelta: 39, note: 'ينصح بإضافة عمود' },
  { value: 240, label: '240 سم', priceDelta: 49, note: 'ينصح بإضافة عمود' },
];

export const DEPTH_OPTIONS = [
  { value: 60, label: '60 سم', priceDelta: 0 },
  { value: 65, label: '65 سم', priceDelta: 39 },
  { value: 70, label: '70 سم', priceDelta: 59 },
  { value: 75, label: '75 سم', priceDelta: 79 },
  { value: 80, label: '80 سم', priceDelta: 99 },
];

export const HEIGHT_OPTIONS = [
  { value: 70, label: '70 سم', hint: 'مناسب لكرسي الاسترخاء', priceDelta: 0 },
  { value: 73, label: '73 سم', hint: 'الطبيعي والمناسب للعمود', priceDelta: 0 },
  { value: 75, label: '75 سم', hint: '', priceDelta: 0 },
];

export const THICKNESS_OPTIONS = [
  { value: 3.6, label: '3.6 سم', priceDelta: 0 },
];

/**
 * ARAK codes in the exact order of the supplied swatch photo. Colors are the
 * median pixel color sampled from each swatch in that photo.
 * Surface and drawers share one catalog so their codes always stay in sync.
 */
const ARAK_COLOR_OPTIONS = [
  { id: '934-10', label: 'ARAK 934-10', color: '#3A1F17', finish: 'walnut' },
  { id: '1105-10', label: 'ARAK 1105-10', color: '#65402A', finish: 'walnut' },
  { id: '2500-10', label: 'ARAK 2500-10', color: '#F2D5AD', finish: 'oak' },
  { id: '4560-10', label: 'ARAK 4560-10', color: '#4C372B', finish: 'dark' },
  { id: '103-3', label: 'ARAK 103-3', color: '#F3F0DB', finish: 'stone' },
  { id: '152-3', label: 'ARAK 152-3', color: '#595B58', finish: 'grey' },
  { id: '525-3', label: 'ARAK 525-3', color: '#F4F3EF', finish: 'stone' },
  { id: '2333-3', label: 'ARAK 2333-3', color: '#9A9A95', finish: 'grey' },
  { id: '2050-4', label: 'ARAK 2050-4', color: '#5D5455', finish: 'grey' },
  { id: '6050-4', label: 'ARAK 6050-4', color: '#EBECF1', finish: 'stone' },
  { id: '593-3', label: 'ARAK 593-3', color: '#0C0C0A', finish: 'dark' },
];

export const SURFACE_OPTIONS = ARAK_COLOR_OPTIONS;
export const DRAWER_COLOR_OPTIONS = ARAK_COLOR_OPTIONS;

export const DRAWER_COUNT_OPTIONS = [
  { value: 5, label: '5 ادراج' },
  { value: 4, label: '4 ادراج' },
  { value: 3, label: '3 ادراج مساحة تخزين اكبر' },
];

export const HANDLE_OPTIONS = [
  { id: 'hidden', label: 'مخفية' },
  { id: 'dresser', label: 'مقبض مخفي (كالخزانة)' },
];

export const WALL_COLOR_OPTIONS = [
  { id: 'calm', label: 'مريح', color: '#A89F96' },
  { id: 'blue', label: 'أزرق', color: '#A5B5C2' },
  { id: 'smoke', label: 'سمح', color: '#C7CFC4' },
  { id: 'ivory', label: 'عاجي', color: '#EAE4D7' },
  { id: 'charcoal', label: 'فحمي', color: '#282B30' },
  { id: 'dark', label: 'غامق', color: '#676B75' },
  { id: 'green', label: 'أخضر', color: '#7B877E' },
  { id: 'sandy', label: 'رملي', color: '#CBB293' },
];

export const ADDON_OPTIONS = [
  { id: 'none', label: 'لا شيء', priceDelta: 0 },
  { id: 'column', label: 'عامود', priceDelta: 99 },
  { id: 'cable-bridge', label: 'جسر وحامل كيابل مخفي', priceDelta: 69 },
];

export const PC_OPTIONS = [
  { id: 'right', label: 'يمين الطاولة' },
  { id: 'left', label: 'يسار الطاولة' },
  { id: 'under', label: 'تحت المكتب' },
  { id: 'top', label: 'فوق الطاوله' },
];

export const PC_COLOR_OPTIONS = [
  { id: 'black', label: 'أسود', color: '#1D1B19', panel: '#100F0E' },
  { id: 'white', label: 'أبيض', color: '#F4F3EF', panel: '#E2DFD6' },
];

/** Two painted finishes for the optional support column. Purely visual. */
export const COLUMN_COLOR_OPTIONS = [
  { id: 'black', label: 'أسود', color: '#1D1B19', base: '#100F0E' },
  { id: 'white', label: 'أبيض', color: '#F4F3EF', base: '#E2DFD6' },
];

export const MONITOR_OPTIONS = [
  { value: 1, label: 'شاشة واحدة' },
  { value: 2, label: 'شاشتان' },
  { value: 3, label: '3 شاشات' },
];

export const LIGHTING_OPTIONS = [
  { id: 'day', label: 'نهارية' },
  { id: 'night-rgb', label: 'ليلية RGB' },
];

export const DEFAULT_CONFIG = Object.freeze({
  length: 140,
  depth: 60,
  height: 73,
  thickness: 3.6,
  surface: '934-10',
  drawerColor: '934-10',
  drawerCount: 5,
  handles: 'hidden',
  wallColor: 'ivory',
  wallSlats: false,
  addons: [],
  columnColor: 'black',
  pc: 'top',
  pcColor: 'black',
  monitors: 1,
  lighting: 'day',
  quantity: 1,
});

export function findById(options, id) {
  return options.find((option) => option.id === id);
}

export function findByValue(options, value) {
  return options.find((option) => option.value === value);
}

export function deltaByValue(options, value) {
  return findByValue(options, value)?.priceDelta ?? 0;
}

export function deltaById(options, id) {
  return findById(options, id)?.priceDelta ?? 0;
}
