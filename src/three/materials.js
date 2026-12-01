import * as THREE from 'three';

const textureCache = new Map();

function seededRandom(seedText) {
  let seed = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    seed = (seed * 31 + seedText.charCodeAt(i)) % 100000;
  }
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function makeTexture(key, width, height, paint, repeatX = 1, repeatY = 1) {
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  paint(ctx, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 4;
  textureCache.set(key, texture);
  return texture;
}

function shade(hex, amount) {
  const color = new THREE.Color(hex);
  color.offsetHSL(0, 0, amount);
  return `#${color.getHexString()}`;
}

/** Warm wood/plaster/marble surface generated entirely in-browser. */
export function getSurfaceTexture(color, finish = 'oak') {
  const key = `surface-${finish}-${color}`;
  return makeTexture(key, 512, 512, (ctx, size) => {
    const random = seededRandom(key);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);

    if (finish === 'marble') {
      for (let i = 0; i < 26; i += 1) {
        ctx.beginPath();
        ctx.moveTo(-20, random() * size);
        for (let x = 0; x <= size + 20; x += 32) {
          ctx.lineTo(x, random() * size * 0.9 + Math.sin(x / 70 + i) * 34);
        }
        ctx.strokeStyle = shade(color, i % 3 === 0 ? -0.12 : 0.08);
        ctx.globalAlpha = 0.12 + random() * 0.16;
        ctx.lineWidth = 1 + random() * 3;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return;
    }

    if (finish === 'stone' || finish === 'grey') {
      for (let i = 0; i < 800; i += 1) {
        ctx.fillStyle = shade(color, random() > 0.5 ? 0.04 : -0.05);
        ctx.globalAlpha = 0.05 + random() * 0.12;
        ctx.fillRect(random() * size, random() * size, 2 + random() * 5, 1 + random() * 3);
      }
      ctx.globalAlpha = 1;
      return;
    }

    for (let i = 0; i < 150; i += 1) {
      const y = random() * size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        size * 0.3,
        y + (random() - 0.5) * 16,
        size * 0.7,
        y + (random() - 0.5) * 20,
        size,
        y + (random() - 0.5) * 10,
      );
      ctx.strokeStyle = shade(color, random() > 0.55 ? -0.06 : 0.05);
      ctx.globalAlpha = 0.08 + random() * 0.16;
      ctx.lineWidth = 0.6 + random() * 2.2;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, 2, 1);
}

/** Subtle plaster for walls and floor. */
export function getPlasterTexture(color, seed = 'wall') {
  const key = `plaster-${seed}-${color}`;
  return makeTexture(key, 256, 256, (ctx, size) => {
    const random = seededRandom(key);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1400; i += 1) {
      ctx.fillStyle = shade(color, random() > 0.5 ? 0.025 : -0.03);
      ctx.globalAlpha = 0.05 + random() * 0.1;
      ctx.fillRect(random() * size, random() * size, 2, 2);
    }
    ctx.globalAlpha = 1;
  }, 3, 2);
}

/** Harfa wordmark painted on a transparent canvas for the room wall. */
export function getWallSignTexture(color) {
  return makeTexture(`wall-sign-${color}`, 1024, 512, (ctx, width, height) => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.font = '700 250px "Cairo Variable", Cairo, sans-serif';
    ctx.fillText('حرفة', width / 2, height / 2 + 10);
  });
}

/** Gaming screen artwork keys and canvas dimensions for each orientation. */
export function getScreenArt(primary = true, night = false) {
  return {
    key: `gaming-${primary ? 'landscape' : 'portrait'}-${night ? 'night' : 'day'}`,
    width: primary ? 1024 : 576,
    height: primary ? 576 : 1024,
  };
}

function hudColors(night) {
  return {
    text: night ? '#f2e5d3' : '#3a2a21',
    soft: night ? 'rgba(242,229,211,.7)' : 'rgba(58,42,33,.6)',
    line: night ? 'rgba(242,229,211,.45)' : 'rgba(58,42,33,.35)',
    panel: night ? 'rgba(20,16,14,.5)' : 'rgba(255,252,246,.45)',
    accent: night ? '#c87e4a' : '#85532d',
  };
}

function paintScreenBackdrop(ctx, width, height, night, random, vertical) {
  const background = ctx.createLinearGradient(0, 0, width, height);
  if (night) {
    background.addColorStop(0, '#2b211c');
    background.addColorStop(0.55, '#1b1512');
    background.addColorStop(1, '#3a2a21');
  } else {
    background.addColorStop(0, '#e8e2d6');
    background.addColorStop(0.55, '#cfc5b5');
    background.addColorStop(1, '#eee9df');
  }
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  const ribbons = [
    night ? 'rgba(200,126,74,.42)' : 'rgba(133,83,45,.28)',
    night ? 'rgba(122,146,155,.35)' : 'rgba(112,123,126,.22)',
    night ? 'rgba(226,185,134,.25)' : 'rgba(214,197,174,.38)',
  ];
  ribbons.forEach((stroke, index) => {
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(-40 + index * 60, -60);
      ctx.bezierCurveTo(
        width * 0.9 + index * 40, height * 0.25,
        -width * 0.2, height * 0.68,
        width * 0.6 + index * 30, height + 60,
      );
    } else {
      ctx.moveTo(-40, height * 0.52 + index * height * 0.14);
      ctx.bezierCurveTo(
        width * 0.22, height * 0.14 + index * height * 0.1,
        width * 0.51, height * 0.95 - index * height * 0.12,
        width + 40, height * 0.3 + index * height * 0.15,
      );
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = (90 + index * 36) * (vertical ? 0.7 : 1);
    ctx.filter = 'blur(30px)';
    ctx.stroke();
  });
  ctx.filter = 'none';

  for (let i = 0; i < 90; i += 1) {
    ctx.fillStyle = night ? 'rgba(255,230,200,.16)' : 'rgba(60,48,38,.09)';
    ctx.beginPath();
    ctx.arc(random() * width, random() * height, random() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintLandscapeHud(ctx, width, height, night) {
  const colors = hudColors(night);
  const inset = Math.round(width * 0.028);
  const corner = Math.round(width * 0.035);

  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 2;
  for (const [cx, cy, sx, sy] of [
    [inset, inset, 1, 1],
    [width - inset, inset, -1, 1],
    [inset, height - inset, 1, -1],
    [width - inset, height - inset, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * corner, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * corner);
    ctx.stroke();
  }

  const midX = width / 2;
  const midY = height / 2;
  const gap = 10;
  const arm = 14;
  ctx.strokeStyle = colors.text;
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.beginPath();
    ctx.moveTo(midX + dx * gap, midY + dy * gap);
    ctx.lineTo(midX + dx * (gap + arm), midY + dy * (gap + arm));
    ctx.stroke();
  }
  ctx.fillStyle = colors.accent;
  ctx.fillRect(midX - 2, midY - 2, 4, 4);

  ctx.fillStyle = colors.text;
  ctx.font = '600 28px Cairo, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('حِرفة', inset + 14, inset + 36);
  ctx.font = '600 22px Cairo, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('144 FPS', width - inset - 14, inset + 32);

  [
    { label: 'صحة', value: 0.86 },
    { label: 'طاقة', value: 0.62 },
    { label: 'ذخيرة', value: 0.74 },
  ].forEach((bar, index) => {
    const y = height - inset - 78 + index * 28;
    ctx.fillStyle = colors.soft;
    ctx.font = '500 16px Cairo, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(bar.label, inset + 12, y + 12);
    ctx.fillStyle = colors.panel;
    ctx.fillRect(inset + 70, y, 130, 12);
    ctx.fillStyle = colors.accent;
    ctx.fillRect(inset + 70, y, 130 * bar.value, 12);
  });

  const radarX = width - inset - 56;
  const radarY = height - inset - 56;
  ctx.strokeStyle = colors.line;
  ctx.beginPath();
  ctx.arc(radarX, radarY, 46, 0, Math.PI * 2);
  ctx.moveTo(radarX + 23, radarY);
  ctx.arc(radarX, radarY, 23, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = colors.accent;
  ctx.beginPath();
  ctx.arc(radarX + 14, radarY - 12, 5, 0, Math.PI * 2);
  ctx.fill();
}

function paintPortraitHud(ctx, width, height, night) {
  const colors = hudColors(night);
  const pad = 36;

  ctx.fillStyle = colors.text;
  ctx.font = '600 44px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('حِرفة', width / 2, 78);
  ctx.fillStyle = colors.soft;
  ctx.font = '500 18px Cairo, sans-serif';
  ctx.fillText('شاشة عمودية • 144 FPS', width / 2, 112);

  [
    ['اللاعب', 'حِرفة', 0.92],
    ['الترتيب', '#3', 0.7],
    ['النقاط', '2400', 0.84],
    ['الهدف', 'السيطرة', 0.66],
    ['الوقت', '08:42', 0.5],
  ].forEach(([label, value, ratio], index) => {
    const y = 156 + index * 156;
    ctx.fillStyle = colors.panel;
    ctx.fillRect(pad, y, width - pad * 2, 122);
    ctx.fillStyle = colors.soft;
    ctx.font = '500 18px Cairo, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, pad + 18, y + 34);
    ctx.fillStyle = colors.text;
    ctx.font = '600 24px Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(value, width - pad - 18, y + 36);
    ctx.fillStyle = colors.accent;
    ctx.fillRect(pad + 18, y + 62, (width - pad * 2 - 36) * ratio, 10);
  });

  const midX = width / 2;
  const midY = height - 78;
  ctx.strokeStyle = colors.text;
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.beginPath();
    ctx.moveTo(midX + dx * 8, midY + dy * 8);
    ctx.lineTo(midX + dx * 22, midY + dy * 22);
    ctx.stroke();
  }
}

/** Gaming screen artwork: landscape HUD for the main screen, vertical HUD for extras. */
export function getScreenTexture(night = false, primary = true) {
  const art = getScreenArt(primary, night);
  return makeTexture(art.key, art.width, art.height, (ctx, width, height) => {
    const random = seededRandom(art.key);
    paintScreenBackdrop(ctx, width, height, night, random, !primary);
    if (primary) paintLandscapeHud(ctx, width, height, night);
    else paintPortraitHud(ctx, width, height, night);
  });
}

export function disposeTextureCache() {
  textureCache.forEach((texture) => texture.dispose());
  textureCache.clear();
}
