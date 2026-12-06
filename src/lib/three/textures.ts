import * as THREE from "three";
import type { FitMode, PlaqueFontKey } from "@/types/memorial";

export interface GraniteMaterials {
  polishedMap: THREE.CanvasTexture;
  roughMap: THREE.CanvasTexture;
  speckledMap: THREE.CanvasTexture;
  polishedGraniteMat: THREE.MeshStandardMaterial;
  speckledGraniteMat: THREE.MeshStandardMaterial;
  upperPedestalMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  if (Number.isNaN(num)) return [24, 26, 29];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function rgbaStr(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export function createPolishedGraniteDiffuseMap(
  baseHex = "#181a1d"
): THREE.CanvasTexture {
  const isDefault = baseHex.toLowerCase() === "#181a1d";
  const baseRgb = hexToRgb(baseHex);
  const lum = (0.299 * baseRgb[0] + 0.587 * baseRgb[1] + 0.114 * baseRgb[2]) / 255;

  const lightCloud1: [number, number, number] = isDefault
    ? [148, 154, 162]
    : mixRgb(baseRgb, [240, 244, 248], lum > 0.65 ? 0.35 : 0.52);
  const lightCloud2: [number, number, number] = isDefault
    ? [105, 110, 118]
    : mixRgb(baseRgb, [210, 215, 222], lum > 0.65 ? 0.2 : 0.35);
  const darkCloud: [number, number, number] = isDefault
    ? [8, 9, 11]
    : mixRgb(baseRgb, [10, 12, 16], lum > 0.65 ? 0.45 : 0.65);
  const veinRgb: [number, number, number] = isDefault
    ? [195, 202, 210]
    : lum > 0.68
      ? mixRgb(baseRgb, [45, 48, 55], 0.45)
      : mixRgb(baseRgb, [235, 240, 245], 0.68);
  const brightGrain: [number, number, number] = isDefault
    ? [215, 220, 226]
    : mixRgb(baseRgb, [245, 248, 250], 0.72);
  const midGrain: [number, number, number] = isDefault
    ? [102, 108, 116]
    : mixRgb(baseRgb, [180, 186, 194], 0.4);

  const diffCanvas = document.createElement("canvas");
  diffCanvas.width = 512;
  diffCanvas.height = 512;
  const ctx = diffCanvas.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Cloudy marble/granite mineral patches
  for (let i = 0; i < 190; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rx = 25 + Math.random() * 105;
    const ry = 12 + Math.random() * 50;
    const angle = -0.6 + (Math.random() - 0.5) * 0.8;
    const isLight = Math.random() > 0.32;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    if (isLight) {
      grad.addColorStop(0, rgbaStr(lightCloud1, 0.17));
      grad.addColorStop(0.55, rgbaStr(lightCloud2, 0.08));
      grad.addColorStop(1, rgbaStr(baseRgb, 0));
    } else {
      grad.addColorStop(0, rgbaStr(darkCloud, 0.34));
      grad.addColorStop(1, rgbaStr(baseRgb, 0));
    }
    ctx.fillStyle = grad;
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Prominent diagonal granite veining
  for (let v = 0; v < 28; v++) {
    ctx.beginPath();
    let vx = Math.random() * 512;
    let vy = Math.random() * 512;
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 12; s++) {
      vx += 18 + (Math.random() - 0.4) * 24;
      vy -= 14 + (Math.random() - 0.4) * 24;
      ctx.lineTo(vx, vy);
    }
    ctx.strokeStyle = rgbaStr(veinRgb, 0.07 + Math.random() * 0.15);
    ctx.lineWidth = 1.2 + Math.random() * 4.2;
    ctx.stroke();
  }

  // Crystalline granite grain speckles
  for (let s = 0; s < 10000; s++) {
    const sx = Math.random() * 512;
    const sy = Math.random() * 512;
    const bright = Math.random();
    if (bright > 0.84) {
      ctx.fillStyle = rgbaStr(brightGrain, 0.3);
    } else if (bright > 0.48) {
      ctx.fillStyle = rgbaStr(midGrain, 0.24);
    } else {
      ctx.fillStyle = rgbaStr(darkCloud, 0.38);
    }
    const sz = 1 + Math.random() * 1.5;
    ctx.fillRect(sx, sy, sz, sz);
  }

  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  return map;
}

export function createSpeckledGraniteMap(
  baseHex = "#5e6268"
): THREE.CanvasTexture {
  const isDefault = baseHex.toLowerCase() === "#5e6268";
  const baseRgb = hexToRgb(baseHex);
  const lightSpeck = isDefault
    ? ([218, 222, 228] as [number, number, number])
    : mixRgb(baseRgb, [245, 247, 250], 0.65);
  const darkSpeck = isDefault
    ? ([24, 26, 30] as [number, number, number])
    : mixRgb(baseRgb, [18, 20, 24], 0.68);
  const midSpeck = isDefault
    ? ([130, 136, 144] as [number, number, number])
    : mixRgb(baseRgb, [175, 180, 188], 0.35);

  const trimCanvas = document.createElement("canvas");
  trimCanvas.width = 512;
  trimCanvas.height = 512;
  const tCtx = trimCanvas.getContext("2d")!;

  tCtx.fillStyle = baseHex;
  tCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 24000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random();
    if (r > 0.65) {
      tCtx.fillStyle = rgbaStr(lightSpeck, 0.55);
    } else if (r > 0.3) {
      tCtx.fillStyle = rgbaStr(darkSpeck, 0.58);
    } else {
      tCtx.fillStyle = rgbaStr(midSpeck, 0.45);
    }
    const sz = 1 + Math.random() * 2.2;
    tCtx.fillRect(x, y, sz, sz);
  }

  const map = new THREE.CanvasTexture(trimCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  return map;
}

export function createGraniteTextures(): GraniteMaterials {
  const polishedMap = createPolishedGraniteDiffuseMap("#181a1d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext("2d")!;
  rCtx.fillStyle = "#1e1e1e";
  rCtx.fillRect(0, 0, 512, 512);

  for (let s = 0; s < 10000; s++) {
    const sx = Math.random() * 512;
    const sy = Math.random() * 512;
    const bright = Math.random();
    if (bright > 0.84) {
      rCtx.fillStyle = "rgba(82, 82, 82, 0.28)";
    } else if (bright > 0.48) {
      rCtx.fillStyle = "rgba(42, 42, 42, 0.2)";
    } else {
      rCtx.fillStyle = "rgba(18, 18, 18, 0.2)";
    }
    const sz = 1 + Math.random() * 1.5;
    rCtx.fillRect(sx, sy, sz, sz);
  }

  const roughMap = new THREE.CanvasTexture(roughCanvas);
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.repeat.set(2, 2);

  const speckledMap = createSpeckledGraniteMap("#5e6268");

  const polishedGraniteMat = new THREE.MeshStandardMaterial({
    map: polishedMap,
    roughnessMap: roughMap,
    roughness: 0.24,
    metalness: 0.14,
  });

  const speckledGraniteMat = new THREE.MeshStandardMaterial({
    map: speckledMap,
    roughness: 0.52,
    metalness: 0.08,
  });

  const upperPedestalMat = new THREE.MeshStandardMaterial({
    map: speckledMap,
    color: 0xd0d4da,
    roughness: 0.44,
    metalness: 0.1,
  });

  return {
    polishedMap,
    roughMap,
    speckledMap,
    polishedGraniteMat,
    speckledGraniteMat,
    upperPedestalMat,
    dispose: () => {
      polishedMap.dispose();
      roughMap.dispose();
      speckledMap.dispose();
      polishedGraniteMat.dispose();
      speckledGraniteMat.dispose();
      upperPedestalMat.dispose();
    },
  };
}

function readCssVar(name: string): string {
  if (typeof window === "undefined") return "";
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

function getPlaqueFontSpec(
  fontKey: PlaqueFontKey,
  isCursive: boolean
): { family: string; stylePrefix: string; scaleBoost: number } {
  switch (fontKey) {
    case "great-vibes": {
      const custom = readCssVar("--font-great-vibes");
      return {
        family: custom
          ? `${custom}, "Great Vibes", cursive`
          : '"Great Vibes", cursive',
        stylePrefix: "400",
        scaleBoost: 1.22,
      };
    }
    case "noto-telugu": {
      const custom = readCssVar("--font-noto-telugu");
      return {
        family: custom
          ? `${custom}, "Noto Sans Telugu", sans-serif`
          : '"Noto Sans Telugu", sans-serif',
        stylePrefix: "600",
        scaleBoost: 0.9,
      };
    }
    case "noto-devanagari": {
      const custom = readCssVar("--font-noto-devanagari");
      return {
        family: custom
          ? `${custom}, "Noto Sans Devanagari", sans-serif`
          : '"Noto Sans Devanagari", sans-serif',
        stylePrefix: "600",
        scaleBoost: 0.92,
      };
    }
    case "playfair":
    default: {
      const custom = readCssVar("--font-playfair");
      return {
        family: custom
          ? `${custom}, "Playfair Display", Georgia, serif`
          : '"Playfair Display", Georgia, serif',
        stylePrefix: `${isCursive ? "italic " : ""}600`,
        scaleBoost: 1.0,
      };
    }
  }
}

export interface PlaqueTextureOptions {
  text?: string;
  dates?: string;
  epitaph?: string;
  font?: PlaqueFontKey;
  isCursive?: boolean;
  image?: HTMLImageElement | null;
  fitMode?: FitMode;
  width?: number;
  height?: number;
  accentColor?: string;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  input: string,
  maxWidth: number
): string[] {
  const words = input.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && words[0] === "")) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines.slice(0, 3);
}

export function createPlaqueTexture({
  text = "",
  dates = "",
  epitaph = "",
  font = "playfair",
  isCursive = true,
  image = null,
  fitMode = "cover",
  width = 768,
  height = 576,
  accentColor = "#d4a63e",
}: PlaqueTextureOptions = {}): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // Dark granite mat background
  ctx.fillStyle = "#222428";
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.22)";
    ctx.fillRect(x, y, 2, 2);
  }

  const pad = Math.round(Math.min(width, height) * 0.055);
  const innerX = pad;
  const innerY = pad;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  if (image) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(innerX, innerY, innerW, innerH);
    ctx.clip();

    const imgAspect = image.width / image.height;
    const boxAspect = innerW / innerH;
    let drawW: number;
    let drawH: number;

    if (fitMode === "contain") {
      if (imgAspect > boxAspect) {
        drawW = innerW;
        drawH = innerW / imgAspect;
      } else {
        drawH = innerH;
        drawW = innerH * imgAspect;
      }
    } else {
      // 'cover' fills the gold frame cleanly
      if (imgAspect > boxAspect) {
        drawH = innerH;
        drawW = innerH * imgAspect;
      } else {
        drawW = innerW;
        drawH = innerW / imgAspect;
      }
    }
    const drawX = innerX + (innerW - drawW) / 2;
    const drawY = innerY + (innerH - drawH) / 2;
    ctx.drawImage(image, drawX, drawY, drawW, drawH);

    // Subtle inner vignette so photo blends authentically into the recessed stone frame
    const vig = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(innerW, innerH) * 0.35,
      width / 2,
      height / 2,
      Math.max(innerW, innerH) * 0.65
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = vig;
    ctx.fillRect(innerX, innerY, innerW, innerH);
    ctx.restore();
  }

  const goldGrad = ctx.createLinearGradient(0, 0, width, height);
  if (accentColor.toLowerCase() === "#d4a63e") {
    goldGrad.addColorStop(0, "#f5de93");
    goldGrad.addColorStop(0.5, "#d4a63e");
    goldGrad.addColorStop(1, "#fae7a8");
  } else {
    const base = hexToRgb(accentColor);
    const stop0 = mixRgb(base, [255, 255, 255], 0.42);
    const stop2 = mixRgb(base, [255, 255, 255], 0.56);
    goldGrad.addColorStop(0, rgbaStr(stop0, 1));
    goldGrad.addColorStop(0.5, accentColor);
    goldGrad.addColorStop(1, rgbaStr(stop2, 1));
  }

  // Outer stone bevel edge
  ctx.strokeStyle = "#757980";
  ctx.lineWidth = Math.max(6, Math.round(width * 0.01));
  ctx.strokeRect(3, 3, width - 6, height - 6);

  // Thin metallic gold border
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = Math.max(5, Math.round(width * 0.008));
  ctx.strokeRect(innerX, innerY, innerW, innerH);

  // Engraved Gold Text (shown when no image is uploaded)
  if (!image) {
    ctx.fillStyle = goldGrad;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 3;

    const fontSpec = getPlaqueFontSpec(font, isCursive);
    const secondaryFamily =
      font === "great-vibes"
        ? getPlaqueFontSpec("playfair", false).family
        : fontSpec.family;

    const mainLines = (text || " ")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l, idx, arr) => l.length > 0 || arr.length === 1);
    const cleanDates = dates.trim();
    const cleanEpitaph = epitaph.trim();
    const hasSecondary = Boolean(cleanDates || cleanEpitaph || mainLines.length > 1);

    if (!hasSecondary) {
      const singleLine = mainLines[0] || " ";
      let fontSize = Math.round(
        (isCursive ? height * 0.24 : height * 0.28) * fontSpec.scaleBoost
      );
      ctx.font = `${fontSpec.stylePrefix} ${fontSize}px ${fontSpec.family}`;
      while (ctx.measureText(singleLine).width > innerW * 0.88 && fontSize > 26) {
        fontSize -= 4;
        ctx.font = `${fontSpec.stylePrefix} ${fontSize}px ${fontSpec.family}`;
      }
      ctx.fillText(singleLine, width / 2, height * 0.51);
    } else {
      const maxMainSize = Math.round(
        height * (mainLines.length > 1 ? 0.145 : 0.185) * fontSpec.scaleBoost
      );
      let mainSize = maxMainSize;
      ctx.font = `${fontSpec.stylePrefix} ${mainSize}px ${fontSpec.family}`;
      const longestMain = mainLines.reduce(
        (a, b) => (ctx.measureText(a).width > ctx.measureText(b).width ? a : b),
        mainLines[0] || " "
      );
      while (
        ctx.measureText(longestMain).width > innerW * 0.86 &&
        mainSize > 24
      ) {
        mainSize -= 3;
        ctx.font = `${fontSpec.stylePrefix} ${mainSize}px ${fontSpec.family}`;
      }

      const dateSize = Math.max(18, Math.round(height * 0.072));
      const epitaphSize = Math.max(16, Math.round(height * 0.062));

      ctx.font = `400 ${epitaphSize}px ${secondaryFamily}`;
      const epitaphLines = cleanEpitaph
        ? wrapTextLines(ctx, cleanEpitaph, innerW * 0.84)
        : [];

      const mainLineH = mainSize * 1.18;
      const dateLineH = cleanDates ? dateSize * 1.35 : 0;
      const epitaphLineH = epitaphLines.length > 0 ? epitaphSize * 1.28 : 0;
      const dividerGap = cleanDates || epitaphLines.length > 0 ? height * 0.035 : 0;

      const totalBlockH =
        mainLines.length * mainLineH +
        dividerGap +
        dateLineH +
        epitaphLines.length * epitaphLineH;

      let cursorY = height / 2 - totalBlockH / 2 + mainLineH / 2;

      ctx.font = `${fontSpec.stylePrefix} ${mainSize}px ${fontSpec.family}`;
      mainLines.forEach((line) => {
        ctx.fillText(line || " ", width / 2, cursorY);
        cursorY += mainLineH;
      });

      if (cleanDates || epitaphLines.length > 0) {
        const lineY = cursorY - mainLineH / 2 + dividerGap * 0.45;
        ctx.save();
        ctx.strokeStyle = goldGrad;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = Math.max(2, Math.round(height * 0.004));
        ctx.beginPath();
        ctx.moveTo(width * 0.3, lineY);
        ctx.lineTo(width * 0.7, lineY);
        ctx.stroke();
        ctx.restore();
        cursorY += dividerGap;
      }

      if (cleanDates) {
        ctx.font = `600 ${dateSize}px ${secondaryFamily}`;
        ctx.fillText(cleanDates, width / 2, cursorY + dateLineH * 0.15);
        cursorY += dateLineH;
      }

      if (epitaphLines.length > 0) {
        ctx.font = `${font === "playfair" ? "italic " : ""}400 ${epitaphSize}px ${secondaryFamily}`;
        epitaphLines.forEach((line, idx) => {
          ctx.fillText(line, width / 2, cursorY + idx * epitaphLineH + epitaphSize * 0.25);
        });
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createGroundTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Vibrant lush paddy field green
  ctx.fillStyle = "#688c38";
  ctx.fillRect(0, 0, 1024, 1024);

  // Organic rice paddy field plots & irrigation bunds
  for (let i = 0; i < 450; i++) {
    const gx = Math.random() * 1024;
    const gy = Math.random() * 1024;
    const r = 18 + Math.random() * 55;
    ctx.fillStyle =
      Math.random() > 0.45
        ? "rgba(136, 174, 58, 0.26)"
        : "rgba(72, 104, 34, 0.24)";
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sandy dirt courtyard around monument (center = 512, 512)
  const dirtGrad = ctx.createRadialGradient(512, 535, 85, 512, 535, 255);
  dirtGrad.addColorStop(0, "#cbb48e");
  dirtGrad.addColorStop(0.68, "#c2a982");
  dirtGrad.addColorStop(0.9, "#9f906b");
  dirtGrad.addColorStop(1, "rgba(104, 140, 56, 0)");
  ctx.fillStyle = dirtGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Winding rural dirt road cutting horizontally/diagonally behind the monument
  ctx.save();
  ctx.translate(512, 470);
  ctx.rotate(-0.26);
  ctx.fillStyle = "#c8b38f";
  ctx.fillRect(-520, -22, 1040, 44);
  // Subtle wheel tracks along dirt road
  ctx.strokeStyle = "rgba(145, 122, 88, 0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-520, -7);
  ctx.lineTo(520, -7);
  ctx.moveTo(-520, 8);
  ctx.lineTo(520, 8);
  ctx.stroke();
  ctx.restore();

  // Dirt pebbles & dry dust variation
  for (let p = 0; p < 20000; p++) {
    const px = 220 + Math.random() * 580;
    const py = 240 + Math.random() * 580;
    const dist = Math.hypot(px - 512, py - 535);
    if (dist < 235) {
      ctx.fillStyle =
        Math.random() > 0.5
          ? "rgba(130, 108, 78, 0.36)"
          : "rgba(232, 215, 185, 0.32)";
      ctx.fillRect(px, py, 2, 2);
    }
  }

  // Weathered Brick-Paved Walkway on front-right (exact match to photo's lower right)
  ctx.save();
  ctx.translate(585, 585);
  ctx.rotate(-0.36);
  for (let row = 0; row < 24; row++) {
    for (let col = 0; col < 13; col++) {
      if (Math.random() > 0.12) {
        const bx = col * 13 + (row % 2) * 6.5;
        const by = row * 7.5;
        ctx.fillStyle = Math.random() > 0.42 ? "#a5927d" : "#8a7763";
        ctx.fillRect(bx, by, 11.5, 6);
        ctx.strokeStyle = "#d2c0a5";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, 11.5, 6);
      }
    }
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

