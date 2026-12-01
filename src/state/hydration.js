import {
  ADDON_OPTIONS,
  COLUMN_COLOR_OPTIONS,
  DEFAULT_CONFIG,
  DEPTH_OPTIONS,
  DRAWER_COLOR_OPTIONS,
  DRAWER_COUNT_OPTIONS,
  HANDLE_OPTIONS,
  HEIGHT_OPTIONS,
  LENGTH_OPTIONS,
  LIGHTING_OPTIONS,
  MONITOR_OPTIONS,
  PC_COLOR_OPTIONS,
  PC_OPTIONS,
  SURFACE_OPTIONS,
  THICKNESS_OPTIONS,
  WALL_COLOR_OPTIONS,
} from '../config.js';

function toParams(input) {
  if (input instanceof URLSearchParams) return input;
  return new URLSearchParams(typeof input === 'string' ? input : '');
}

function numberParam(params, key, options, fallback) {
  const raw = params.get(key);
  if (raw === null || raw === '') return fallback;
  const value = Number(raw);
  return options.some((option) => option.value === value) ? value : fallback;
}

function idParam(params, key, options, fallback) {
  const raw = params.get(key);
  if (raw === null || raw === '') return fallback;
  const value = String(raw);
  return options.some((option) => option.id === value) ? value : fallback;
}

function addonsParam(params, fallback) {
  const raw = params.get('addons');
  if (raw === null) return fallback;
  const requested = raw
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const allowed = ADDON_OPTIONS.filter((option) => option.id !== 'none').map(
    (option) => option.id,
  );
  return allowed.filter((id) => requested.includes(id));
}

function booleanParam(params, key, fallback) {
  const raw = params.get(key);
  if (raw === null || raw === '') return fallback;
  if (raw === '1' || raw.toLowerCase() === 'true') return true;
  if (raw === '0' || raw.toLowerCase() === 'false') return false;
  return fallback;
}

function quantityParam(params, fallback) {
  const raw = params.get('quantity');
  if (raw === null || raw === '') return fallback;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= 20 ? value : fallback;
}

/** Hydrate configuration from a query string or URLSearchParams. Never throws. */
export function configFromParams(input) {
  const params = toParams(input);

  return {
    length: numberParam(params, 'length', LENGTH_OPTIONS, DEFAULT_CONFIG.length),
    depth: numberParam(params, 'depth', DEPTH_OPTIONS, DEFAULT_CONFIG.depth),
    height: numberParam(params, 'height', HEIGHT_OPTIONS, DEFAULT_CONFIG.height),
    thickness: numberParam(
      params,
      'thickness',
      THICKNESS_OPTIONS,
      DEFAULT_CONFIG.thickness,
    ),
    surface: idParam(params, 'surface', SURFACE_OPTIONS, DEFAULT_CONFIG.surface),
    drawerColor: idParam(
      params,
      'drawer_color',
      DRAWER_COLOR_OPTIONS,
      DEFAULT_CONFIG.drawerColor,
    ),
    drawerCount: numberParam(
      params,
      'drawer_count',
      DRAWER_COUNT_OPTIONS,
      DEFAULT_CONFIG.drawerCount,
    ),
    handles: idParam(params, 'handles', HANDLE_OPTIONS, DEFAULT_CONFIG.handles),
    wallColor: idParam(
      params,
      'wall_color',
      WALL_COLOR_OPTIONS,
      DEFAULT_CONFIG.wallColor,
    ),
    wallSlats: booleanParam(params, 'wall_slats', DEFAULT_CONFIG.wallSlats),
    addons: addonsParam(params, DEFAULT_CONFIG.addons),
    columnColor: idParam(
      params,
      'column_color',
      COLUMN_COLOR_OPTIONS,
      DEFAULT_CONFIG.columnColor,
    ),
    pc: idParam(params, 'pc', PC_OPTIONS, DEFAULT_CONFIG.pc),
    pcColor: idParam(params, 'pc_color', PC_COLOR_OPTIONS, DEFAULT_CONFIG.pcColor),
    monitors: numberParam(
      params,
      'monitors',
      MONITOR_OPTIONS,
      DEFAULT_CONFIG.monitors,
    ),
    lighting: idParam(
      params,
      'lighting',
      LIGHTING_OPTIONS,
      DEFAULT_CONFIG.lighting,
    ),
    quantity: quantityParam(params, DEFAULT_CONFIG.quantity),
  };
}
