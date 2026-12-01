/**
 * Pure scene geometry shared by Desk and Setup. All values are in metres.
 * Keeping this math outside React lets us test that furniture actually rests
 * on the floor and on the tabletop instead of floating.
 */

export const PC_CASE_HEIGHT = 0.48;
export const PC_FEET_HEIGHT = 0.02;

/**
 * Native dimensions and drawer measurements of modern-office-desk.glb,
 * read from the model's accessor bounds. The model is authored in metres.
 */
export const DESK_MODEL = Object.freeze({
  width: 1.6,
  depth: 0.7,
  height: 0.7505,
  tabletopThickness: 0.046,
  drawerSlots: 5,
  drawerBottom: 0.0205,
  drawerTop: 0.6845,
  drawerHeight: 0.132,
  drawerClosedZ: 0.319,
  drawerOpenOffset: 0.14,
  drawerStagger: 0.035,
});

/** Convert catalog centimetres to compact scene units. */
export function getDeskDimensions(config) {
  const width = config.length / 100;
  const depth = config.depth / 100;
  const height = config.height / 100;
  // The official top is exactly 3.6 cm; never inflate it for visibility.
  const thickness = config.thickness / 100;
  return { width, depth, height, thickness };
}

export function getDeskLayout(config) {
  const dims = getDeskDimensions(config);
  const { width, depth, height, thickness } = dims;

  const tabletop = {
    width,
    depth,
    thickness,
    bottom: height - thickness,
    top: height,
  };

  // Pedestals span the full gap: feet on the floor, crown against the top.
  const bottom = 0;
  const top = tabletop.bottom;

  const pedestal = {
    width: 0.42,
    depth: depth * 0.86,
    bottom,
    top,
    height: top - bottom,
    x: Math.max(0.34, width / 2 - 0.32),
  };

  return { ...dims, tabletop, pedestal };
}

/**
 * Scale factors that stretch the GLB to the configured outer dimensions.
 * The tabletop is then counter-scaled so its visible thickness stays at the
 * official 3.6 cm while its top surface lands exactly on the desk height.
 */
export function getDeskModelTransform(config) {
  const dims = getDeskDimensions(config);
  const scale = {
    x: dims.width / DESK_MODEL.width,
    y: dims.height / DESK_MODEL.height,
    z: dims.depth / DESK_MODEL.depth,
  };

  const tabletopScaleY =
    (dims.thickness / DESK_MODEL.tabletopThickness) / scale.y;

  return {
    ...dims,
    scale,
    tabletop: {
      scaleY: tabletopScaleY,
      y: (dims.height - dims.thickness / 2) / scale.y,
    },
  };
}

/**
 * Position, height scale and open offset of one native drawer slot.
 * Slots above the selected count are hidden, while the visible ones are
 * redistributed evenly over the same cabinet opening.
 */
export function getDrawerSlot(index, count) {
  const span = DESK_MODEL.drawerTop - DESK_MODEL.drawerBottom;
  const slotHeight = span / count;

  return {
    visible: index < count,
    y: DESK_MODEL.drawerBottom + slotHeight * (index + 0.5),
    scaleY: slotHeight / DESK_MODEL.drawerHeight,
    openZ:
      DESK_MODEL.drawerClosedZ +
      DESK_MODEL.drawerOpenOffset +
      (count - index) * DESK_MODEL.drawerStagger,
  };
}

export const MONITOR_MODEL = Object.freeze({
  landscapeAspect: 16 / 9,
  portraitAspect: 9 / 16,
  primaryWidth: 0.58,
  singleWidth: 0.66,
  portraitWidth: 0.27,
  gap: 0.045,
  standHeight: 0.21,
  edgeMargin: 0.06,
});

/**
 * Gaming layout: one landscape main screen and every extra screen turned
 * portrait. The primary entry is always first so option count stays the only
 * thing the UI needs to care about.
 */
export function getMonitorLayout(config) {
  const { width, depth, height } = getDeskDimensions(config);
  const count = config.monitors;
  const extraCount = count - 1;
  const primaryWidth =
    count === 1 ? MONITOR_MODEL.singleWidth : MONITOR_MODEL.primaryWidth;
  const totalWidth =
    primaryWidth +
    extraCount * (MONITOR_MODEL.portraitWidth + MONITOR_MODEL.gap);
  const fit = Math.min(1, (width - MONITOR_MODEL.edgeMargin * 2) / totalWidth);
  const primary = primaryWidth * fit;
  const portrait = MONITOR_MODEL.portraitWidth * fit;
  const gap = MONITOR_MODEL.gap * fit;
  const bottom = height + MONITOR_MODEL.standHeight;
  const z = -depth / 2 + 0.12;

  function make(x, isPrimary) {
    const screenWidth = isPrimary ? primary : portrait;
    const aspect = isPrimary ? MONITOR_MODEL.landscapeAspect : MONITOR_MODEL.portraitAspect;
    const screenHeight = screenWidth / aspect;
    return {
      x,
      y: bottom + screenHeight / 2,
      z,
      width: screenWidth,
      height: screenHeight,
      bottom,
      primary: isPrimary,
      portrait: !isPrimary,
    };
  }

  if (count === 1) return [make(0, true)];
  if (count === 2) {
    return [
      make(-(portrait + gap) / 2, true),
      make((primary + gap) / 2, false),
    ];
  }

  const sideX = primary / 2 + gap + portrait / 2;
  return [make(0, true), make(-sideX, false), make(sideX, false)];
}

export function getPcLayout(config) {
  const { width, depth, height, thickness } = getDeskDimensions(config);

  // The group origin sits on the floor. The case is lifted only by its feet,
  // so the tower never doubles its own half-height or clips the tabletop.
  const under = config.pc === 'under';
  const top = config.pc === 'top';
  const crowded = top && (
    (config.monitors >= 2 && width <= 1.4) ||
    (config.monitors >= 3 && width <= 1.6)
  );
  const effectiveUnder = under || crowded;
  const sign = config.pc === 'left' ? -1 : 1;

  const groupY = (top && !crowded) ? height - PC_FEET_HEIGHT : 0;
  const caseBottom = PC_FEET_HEIGHT;
  const caseCenterY = caseBottom + PC_CASE_HEIGHT / 2;
  const x = (top && !crowded)
    ? width / 2 - 0.18
    : effectiveUnder
      ? 0
      : sign * (width / 2 + 0.19);
  const z = (top && !crowded) ? depth / 2 - 0.25 : effectiveUnder ? -0.06 : 0.02;

  return {
    groupY,
    caseCenterY,
    caseHeight: PC_CASE_HEIGHT,
    feetHeight: PC_FEET_HEIGHT,
    x,
    z,
    bottom: groupY,
    top: groupY + caseBottom + PC_CASE_HEIGHT,
    deskUnderside: height - thickness,
  };
}
