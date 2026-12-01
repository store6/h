import {
  ADDON_OPTIONS,
  BASE_DESK_PRICE,
  DEPTH_OPTIONS,
  HEIGHT_OPTIONS,
  LENGTH_OPTIONS,
  THICKNESS_OPTIONS,
  deltaByValue,
  deltaById,
  findById,
} from '../config.js';

/**
 * Pure price engine. All inputs are validated by the reducer/hydration layer,
 * but the lookups still fall back to zero for unknown values.
 */
export function calculatePrice(config) {
  const lengthDelta = deltaByValue(LENGTH_OPTIONS, config.length);
  const depthDelta = deltaByValue(DEPTH_OPTIONS, config.depth);
  const heightDelta = deltaByValue(HEIGHT_OPTIONS, config.height);
  const thicknessDelta = deltaByValue(THICKNESS_OPTIONS, config.thickness);
  const dimensionDelta = lengthDelta + depthDelta + heightDelta + thicknessDelta;

  const selectedAddons = Array.isArray(config.addons) ? config.addons : [];
  const addOnsDelta = selectedAddons.reduce(
    (sum, id) => sum + deltaById(ADDON_OPTIONS, id),
    0,
  );
  const unitPrice = BASE_DESK_PRICE + dimensionDelta + addOnsDelta;
  const quantity = Math.max(1, Number(config.quantity) || 1);

  const lines = [
    { label: 'السعر الأساسي', amount: BASE_DESK_PRICE },
    { label: 'فروق المقاسات', amount: dimensionDelta },
    ...selectedAddons
      .map((id) => ({
        label: findById(ADDON_OPTIONS, id)?.label ?? id,
        amount: deltaById(ADDON_OPTIONS, id),
      }))
      .filter((line) => line.amount > 0),
    { label: 'سعر القطعة', amount: unitPrice },
    { label: 'الكمية', amount: quantity, isQuantity: true },
    { label: 'الإجمالي', amount: unitPrice * quantity, isTotal: true },
  ];

  return {
    base: BASE_DESK_PRICE,
    lengthDelta,
    depthDelta,
    heightDelta,
    thicknessDelta,
    dimensionDelta,
    addOnsDelta,
    unitPrice,
    quantity,
    total: unitPrice * quantity,
    lines,
  };
}
