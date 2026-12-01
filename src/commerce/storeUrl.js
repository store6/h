import { STORE_URL } from '../config.js';
import { calculatePrice } from './pricing.js';

const ADDON_ORDER = ['column', 'cable-bridge'];

/**
 * Build a store URL that preserves the store's own query params and appends
 * every configurator selection, quantity and both calculated prices.
 */
export function buildStoreUrl(config, baseUrl = STORE_URL) {
  const price = calculatePrice(config);
  const url = new URL(baseUrl);
  const params = new URLSearchParams(url.search);

  const orderedAddons = ADDON_ORDER.filter((id) => config.addons?.includes(id));

  const values = {
    length: config.length,
    depth: config.depth,
    height: config.height,
    thickness: config.thickness,
    surface: config.surface,
    drawer_color: config.drawerColor,
    drawer_count: config.drawerCount,
    handles: config.handles,
    wall_color: config.wallColor,
    wall_slats: config.wallSlats ? 1 : 0,
    addons: orderedAddons.join(','),
    column_color: config.columnColor,
    pc: config.pc,
    pc_color: config.pcColor,
    monitors: config.monitors,
    lighting: config.lighting,
    quantity: price.quantity,
    unit_price: price.unitPrice,
    total: price.total,
  };

  for (const [key, value] of Object.entries(values)) {
    params.set(key, String(value));
  }

  url.search = params.toString();
  return url.toString();
}
