import {
  ADDON_OPTIONS,
  COLUMN_COLOR_OPTIONS,
  DRAWER_COLOR_OPTIONS,
  DRAWER_COUNT_OPTIONS,
  HANDLE_OPTIONS,
  LIGHTING_OPTIONS,
  MONITOR_OPTIONS,
  PC_COLOR_OPTIONS,
  PC_OPTIONS,
  SURFACE_OPTIONS,
  WALL_COLOR_OPTIONS,
  findById,
  findByValue,
} from '../config.js';
import { calculatePrice } from '../commerce/pricing.js';

export function formatSAR(value) {
  return new Intl.NumberFormat('ar-SA-u-nu-latn').format(value);
}

/** Live four-payment preview shown in the sticky store bar. */
export function installmentText(totalPrice) {
  return `أو 4 دفعات شهرية بقيمة ${(totalPrice / 4).toFixed(2)} ر.س بدون فوائد عبر تمارا / تابي`;
}

/** Human-readable Arabic specification block used by the copy button. */
export function copySpecText(config) {
  const price = calculatePrice(config);
  const selectedAddons = Array.isArray(config.addons) ? config.addons : [];

  const surface = findById(SURFACE_OPTIONS, config.surface)?.label ?? config.surface;
  const drawerColor =
    findById(DRAWER_COLOR_OPTIONS, config.drawerColor)?.label ?? config.drawerColor;
  const drawerCountLabel =
    findByValue(DRAWER_COUNT_OPTIONS, config.drawerCount)?.label ?? config.drawerCount;
  const drawerCountMatch = String(drawerCountLabel).match(/^(\d+)\s*ادراج\s*(.*)$/);
  const drawerCount = drawerCountMatch
    ? `${drawerCountMatch[1]}${drawerCountMatch[2] ? ` — ${drawerCountMatch[2]}` : ''}`
    : drawerCountLabel;
  const handles = findById(HANDLE_OPTIONS, config.handles)?.label ?? config.handles;
  const wall = findById(WALL_COLOR_OPTIONS, config.wallColor)?.label ?? config.wallColor;
  const columnColor =
    findById(COLUMN_COLOR_OPTIONS, config.columnColor)?.label ?? config.columnColor;
  const pc = findById(PC_OPTIONS, config.pc)?.label ?? config.pc;
  const pcColor =
    findById(PC_COLOR_OPTIONS, config.pcColor)?.label ?? config.pcColor;
  const monitors =
    findByValue(MONITOR_OPTIONS, config.monitors)?.label ?? config.monitors;
  const lighting = findById(LIGHTING_OPTIONS, config.lighting)?.label ?? config.lighting;

  const addonLines = [];
  if (selectedAddons.includes('column')) {
    const columnPrice = findById(ADDON_OPTIONS, 'column')?.priceDelta ?? 0;
    addonLines.push(
      `• عامود (+${formatSAR(columnPrice)} ر.س): لون ${columnColor}`,
    );
  }
  if (selectedAddons.includes('cable-bridge')) {
    const bridgePrice = findById(ADDON_OPTIONS, 'cable-bridge')?.priceDelta ?? 0;
    addonLines.push(
      `• جسر وحامل كيابل مخفي (+${formatSAR(bridgePrice)} ر.س): يتبع لون الأدراج (${drawerColor})`,
    );
  }
  if (addonLines.length === 0) addonLines.push('• لا توجد إضافات');

  const priceLines = [`• السعر الأساسي: ${formatSAR(price.base)} ر.س`];
  if (price.dimensionDelta > 0) {
    priceLines.push(
      `• فروق المقاسات: +${formatSAR(price.dimensionDelta)} ر.س`,
    );
  }
  if (price.addOnsDelta > 0) {
    priceLines.push(`• الإضافات: +${formatSAR(price.addOnsDelta)} ر.س`);
  }
  priceLines.push(`• سعر القطعة: ${formatSAR(price.unitPrice)} ر.س`);
  priceLines.push(`• الكمية: ${price.quantity}`);
  priceLines.push(`• الإجمالي: ${formatSAR(price.total)} ر.س`);

  return [
    'مواصفات طاولة اليكس للقيمنق — حِرفة',
    ['المقاسات', `• الطول: ${config.length} سم`, `• العمق: ${config.depth} سم`, `• ارتفاع الطاولة: ${config.height} سم`, `• سمك السطح: ${config.thickness} سم`].join(
      '\n',
    ),
    ['الألوان والتشطيب', `• لون السطح: ${surface}`, `• لون الأدراج: ${drawerColor}`].join(
      '\n',
    ),
    [
      'الأدراج والمقابض',
      `• عدد الأدراج: ${drawerCount}`,
      `• المقابض: ${handles}`,
    ].join('\n'),
    [
      'الجدار',
      `• لون الجدار: ${wall}`,
      `• ألواح خشبية رأسية: ${config.wallSlats ? 'مفعّلة' : 'غير مفعّلة'}`,
    ].join('\n'),
    ['الإضافات', ...addonLines].join('\n'),
    [
      'البي سي والشاشات',
      `• مكان البي سي: ${pc}`,
      `• لون البي سي: ${pcColor}`,
      `• الشاشات: ${monitors}`,
      `• الإضاءة: ${lighting}`,
    ].join('\n'),
    ['السعر', ...priceLines].join('\n'),
  ].join('\n\n');
}
