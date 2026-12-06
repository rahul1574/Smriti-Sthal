import * as THREE from "three";
import type { FitMode } from "@/types/memorial";

export interface GraniteMaterials {
  polishedGraniteMat: THREE.MeshStandardMaterial;
  speckledGraniteMat: THREE.MeshStandardMaterial;
  upperPedestalMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createGraniteTextures(): GraniteMaterials {
  // 1. Polished Veined Dark Black/Grey Granite (Lower Plinth Walls, Top Deck & Twin Pillars)
  const diffCanvas = document.createElement("canvas");
  diffCanvas.width = 512;
  diffCanvas.height = 512;
  const ctx = diffCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext("2d")!;

  ctx.fillStyle = "#181a1d";
  ctx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = "#1e1e1e";
  rCtx.fillRect(0, 0, 512, 512);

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
      grad.addColorStop(0, "rgba(148, 154, 162, 0.17)");
      grad.addColorStop(0.55, "rgba(105, 110, 118, 0.08)");
      grad.addColorStop(1, "rgba(24, 26, 29, 0)");
    } else {
      grad.addColorStop(0, "rgba(8, 9, 11, 0.34)");
      grad.addColorStop(1, "rgba(24, 26, 29, 0)");
    }
    ctx.fillStyle = grad;
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Prominent diagonal silver/white granite veining (matching front-left plinth & pillars)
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
    ctx.strokeStyle = `rgba(195, 202, 210, ${0.07 + Math.random() * 0.15})`;
    ctx.lineWidth = 1.2 + Math.random() * 4.2;
    ctx.stroke();
  }

  // Crystalline granite grain speckles
  for (let s = 0; s < 10000; s++) {
    const sx = Math.random() * 512;
    const sy = Math.random() * 512;
    const bright = Math.random();
    if (bright > 0.84) {
      ctx.fillStyle = "rgba(215, 220, 226, 0.30)";
      rCtx.fillStyle = "rgba(82, 82, 82, 0.28)";
    } else if (bright > 0.48) {
      ctx.fillStyle = "rgba(102, 108, 116, 0.24)";
      rCtx.fillStyle = "rgba(42, 42, 42, 0.2)";
    } else {
      ctx.fillStyle = "rgba(8, 9, 11, 0.38)";
      rCtx.fillStyle = "rgba(18, 18, 18, 0.2)";
    }
    const sz = 1 + Math.random() * 1.5;
    ctx.fillRect(sx, sy, sz, sz);
    rCtx.fillRect(sx, sy, sz, sz);
  }

  const polishedMap = new THREE.CanvasTexture(diffCanvas);
  polishedMap.wrapS = polishedMap.wrapT = THREE.RepeatWrapping;
  polishedMap.repeat.set(2, 2);

  const roughMap = new THREE.CanvasTexture(roughCanvas);
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.repeat.set(2, 2);

  // 2. Speckled Salt-and-Pepper Grey Granite (Upper Pedestal, Bottom Plinth Trim, Steps & Pillar Caps)
  const trimCanvas = document.createElement("canvas");
  trimCanvas.width = 512;
  trimCanvas.height = 512;
  const tCtx = trimCanvas.getContext("2d")!;

  tCtx.fillStyle = "#5e6268";
  tCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 24000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random();
    if (r > 0.65) {
      tCtx.fillStyle = "rgba(218, 222, 228, 0.55)";
    } else if (r > 0.3) {
      tCtx.fillStyle = "rgba(24, 26, 30, 0.58)";
    } else {
      tCtx.fillStyle = "rgba(130, 136, 144, 0.45)";
    }
    const sz = 1 + Math.random() * 2.2;
    tCtx.fillRect(x, y, sz, sz);
  }

  const speckledMap = new THREE.CanvasTexture(trimCanvas);
  speckledMap.wrapS = speckledMap.wrapT = THREE.RepeatWrapping;
  speckledMap.repeat.set(3, 3);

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

function getPlayfairFontFamily(): string {
  if (typeof window !== "undefined") {
    const custom = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-playfair")
      .trim();
    if (custom) {
      return `${custom}, "Playfair Display", Georgia, serif`;
    }
  }
  return '"Playfair Display", Georgia, serif';
}

export interface PlaqueTextureOptions {
  text?: string;
  isCursive?: boolean;
  image?: HTMLImageElement | null;
  fitMode?: FitMode;
  width?: number;
  height?: number;
}

export function createPlaqueTexture({
  text = "",
  isCursive = true,
  image = null,
  fitMode = "cover",
  width = 768,
  height = 576,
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
  goldGrad.addColorStop(0, "#f5de93");
  goldGrad.addColorStop(0.5, "#d4a63e");
  goldGrad.addColorStop(1, "#fae7a8");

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

    const fontFamily = getPlayfairFontFamily();
    let fontSize = isCursive
      ? Math.round(height * 0.24)
      : Math.round(height * 0.28);
    ctx.font = `${isCursive ? "italic " : ""}600 ${fontSize}px ${fontFamily}`;
    while (ctx.measureText(text).width > innerW * 0.88 && fontSize > 32) {
      fontSize -= 4;
      ctx.font = `${isCursive ? "italic " : ""}600 ${fontSize}px ${fontFamily}`;
    }

    ctx.fillText(text || " ", width / 2, height * 0.51);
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

