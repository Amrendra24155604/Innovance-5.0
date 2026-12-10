import * as THREE from "three";

/**
 * Draws the custom INNOVANCE 5.0 automotive manufacturer emblem:
 * Abstract swept aerodynamic wing + geometric letter "I" + connected IoT nodes.
 */
export function drawInnovanceEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  variant: "light" | "dark" = "light"
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const primaryStroke = variant === "light" ? "#ffffff" : "#11141c";
  const silverGrad = ctx.createLinearGradient(-46, -34, 46, 34);
  if (variant === "light") {
    silverGrad.addColorStop(0, "#ffffff");
    silverGrad.addColorStop(0.55, "#e2e8f0");
    silverGrad.addColorStop(1, "#a8b3c2");
  } else {
    silverGrad.addColorStop(0, "#181c26");
    silverGrad.addColorStop(1, "#090b10");
  }

  // 1. Abstract swept aerodynamic outer wing
  ctx.fillStyle = silverGrad;
  ctx.beginPath();
  ctx.moveTo(-48, 22);
  ctx.lineTo(-16, -28);
  ctx.lineTo(44, -28);
  ctx.lineTo(28, -10);
  ctx.lineTo(-6, -10);
  ctx.lineTo(-24, 22);
  ctx.closePath();
  ctx.fill();

  // 2. Geometric central pillar "I" with forward-motion chamfer
  ctx.fillStyle = "#e10600";
  ctx.beginPath();
  ctx.moveTo(-10, 22);
  ctx.lineTo(4, -4);
  ctx.lineTo(22, -4);
  ctx.lineTo(8, 22);
  ctx.closePath();
  ctx.fill();

  // 3. Lower championship-yellow aero blade
  ctx.fillStyle = "#ffd400";
  ctx.beginPath();
  ctx.moveTo(16, 22);
  ctx.lineTo(28, 2);
  ctx.lineTo(50, 2);
  ctx.lineTo(38, 22);
  ctx.closePath();
  ctx.fill();

  // 4. Connected technological IoT nodes
  ctx.strokeStyle = "#0088ff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34, 28);
  ctx.lineTo(4, 28);
  ctx.lineTo(34, 14);
  ctx.stroke();

  const nodes: [number, number][] = [
    [-34, 28],
    [4, 28],
    [34, 14],
  ];
  nodes.forEach(([nx, ny]) => {
    ctx.fillStyle = "#0088ff";
    ctx.beginPath();
    ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = primaryStroke;
    ctx.beginPath();
    ctx.arc(nx, ny, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

/**
 * Draws the custom "IoT Labs" engineering division lockup with connected node mark.
 */
export function drawIoTLabs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  variant: "light" | "dark" = "light"
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Connected-node tech icon on left
  ctx.strokeStyle = "#0088ff";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-124, 6);
  ctx.lineTo(-106, -8);
  ctx.lineTo(-88, 6);
  ctx.stroke();

  [
    [-124, 6],
    [-106, -8],
    [-88, 6],
  ].forEach(([nx, ny]) => {
    ctx.fillStyle = variant === "light" ? "#ffffff" : "#10131a";
    ctx.beginPath();
    ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0088ff";
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Clean modern technical typography: "IoT Labs"
  ctx.font = "800 44px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  if (variant === "light") {
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(8, 10, 14, 0.85)";
    ctx.strokeText("IoT Labs", -74, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("IoT Labs", -74, 0);
  } else {
    ctx.fillStyle = "#0d1017";
    ctx.fillText("IoT Labs", -74, 0);
  }

  ctx.restore();
}

/**
 * Draws the custom geometric INNOVANCE 5.0 wordmark + optional IoT Labs sub-brand.
 */
export function drawInnovanceBrandLockup(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  options?: {
    showEmblem?: boolean;
    showIoTLabs?: boolean;
    variant?: "light" | "dark";
    layout?: "horizontal" | "stacked";
  }
) {
  const {
    showEmblem = true,
    showIoTLabs = false,
    variant = "light",
    layout = "horizontal",
  } = options ?? {};

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const drawWordmark = (wx: number, wy: number) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.transform(1, 0, -0.15, 1, 0, 0);

    // Custom geometric "I" pillar
    const iColor = variant === "light" ? "#ffffff" : "#0e1118";
    if (variant === "light") {
      ctx.fillStyle = "rgba(6,8,12,0.8)";
      ctx.fillRect(-204, -35, 24, 70);
    }

    ctx.fillStyle = iColor;
    ctx.beginPath();
    ctx.moveTo(-200, -12);
    ctx.lineTo(-184, -22);
    ctx.lineTo(-184, 32);
    ctx.lineTo(-200, 32);
    ctx.closePath();
    ctx.fill();

    // Top chamfer cap of "I" in electric blue
    ctx.fillStyle = "#0088ff";
    ctx.beginPath();
    ctx.moveTo(-200, -34);
    ctx.lineTo(-184, -34);
    ctx.lineTo(-184, -26);
    ctx.lineTo(-200, -16);
    ctx.closePath();
    ctx.fill();

    // "NNOVANCE" in bold geometric racing typography
    ctx.font = "900 72px 'Segoe UI', 'Arial Black', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";

    if (variant === "light") {
      ctx.lineWidth = 8;
      ctx.strokeStyle = "rgba(8, 10, 14, 0.9)";
      ctx.strokeText("NNOVANCE", -174, 2);

      const tGrad = ctx.createLinearGradient(0, -34, 0, 34);
      tGrad.addColorStop(0, "#ffffff");
      tGrad.addColorStop(0.6, "#f4f7fb");
      tGrad.addColorStop(1, "#cfd7e3");
      ctx.fillStyle = tGrad;
      ctx.fillText("NNOVANCE", -174, 2);
    } else {
      ctx.fillStyle = "#0e1118";
      ctx.fillText("NNOVANCE", -174, 2);
    }

    // Custom "5.0" designation
    ctx.font = "900 78px 'Segoe UI', 'Arial Black', sans-serif";
    if (variant === "light") {
      ctx.lineWidth = 8;
      ctx.strokeStyle = "rgba(8, 10, 14, 0.92)";
      ctx.strokeText("5.0", 242, 2);
      ctx.fillStyle = "#ffd400";
      ctx.fillText("5.0", 242, 2);
    } else {
      ctx.fillStyle = "#e10600";
      ctx.fillText("5.0", 242, 2);
    }

    // Electric blue speed underline under 5.0
    ctx.fillStyle = "#0088ff";
    ctx.fillRect(242, 40, 118, 6);

    ctx.restore();
  };

  if (layout === "horizontal") {
    if (showEmblem) {
      drawInnovanceEmblem(ctx, -275, showIoTLabs ? -22 : 0, 0.92, variant);
      drawWordmark(14, showIoTLabs ? -22 : 0);
    } else {
      drawWordmark(-85, showIoTLabs ? -22 : 0);
    }
    if (showIoTLabs) {
      drawIoTLabs(ctx, 18, 56, 0.95, variant);
    }
  } else {
    if (showEmblem) {
      drawInnovanceEmblem(ctx, 0, -68, 0.9, variant);
    }
    drawWordmark(-84, 10);
    if (showIoTLabs) {
      drawIoTLabs(ctx, 0, 74, 0.85, variant);
    }
  }

  ctx.restore();
}

export function createCarbonFiberTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 128;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#14161b";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#505050";
  bCtx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const idx = (x / cell + y / cell) % 4;
      const isWarp = idx < 2;

      const grad = isWarp
        ? cCtx.createLinearGradient(x, y, x + cell, y)
        : cCtx.createLinearGradient(x, y, x, y + cell);

      if (isWarp) {
        grad.addColorStop(0, "#101216");
        grad.addColorStop(0.5, "#2b2f38");
        grad.addColorStop(1, "#101216");
      } else {
        grad.addColorStop(0, "#0b0c10");
        grad.addColorStop(0.5, "#1f232b");
        grad.addColorStop(1, "#0b0c10");
      }
      cCtx.fillStyle = grad;
      cCtx.fillRect(x, y, cell, cell);

      const bGrad = isWarp
        ? bCtx.createLinearGradient(x, y, x + cell, y)
        : bCtx.createLinearGradient(x, y, x, y + cell);
      bGrad.addColorStop(0, "#202020");
      bGrad.addColorStop(0.5, isWarp ? "#e0e0e0" : "#9a9a9a");
      bGrad.addColorStop(1, "#202020");
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(x, y, cell, cell);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(18, 18);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(18, 18);
  bumpMap.anisotropy = 8;

  return { map, bumpMap };
}

export function createTireTreadTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#16171b";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 16 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
    ctx.fillRect(x, y, 2, 1);
  }

  ctx.fillStyle = "rgba(42, 45, 52, 0.45)";
  ctx.fillRect(size * 0.495, 0, size * 0.01, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTireSidewallTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = "#15161a";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#ffd400";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.39, 0.22, Math.PI - 0.22);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.39, Math.PI + 0.22, Math.PI * 2 - 0.22);
  ctx.stroke();

  ctx.strokeStyle = "#e10600";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.355, -0.48, 0.48);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.355, Math.PI - 0.48, Math.PI + 0.48);
  ctx.stroke();

  ctx.strokeStyle = "#0088ff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.415, -0.32, 0.32);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.415, Math.PI - 0.32, Math.PI + 0.32);
  ctx.stroke();

  const drawArcText = (text: string, radius: number, startAngle: number) => {
    ctx.save();
    ctx.font = "900 30px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const step = 0.082;
    const total = (text.length - 1) * step;
    for (let i = 0; i < text.length; i++) {
      const a = startAngle - total / 2 + i * step;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  };

  drawArcText("INNOVANCE 5.0", size * 0.34, -Math.PI / 2);
  drawArcText("INNOVANCE 5.0", size * 0.34, Math.PI / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createWheelCapEmblemTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0e1118";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#0088ff";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#ffd400";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 94, 0, Math.PI * 2);
  ctx.stroke();

  drawInnovanceEmblem(ctx, 128, 124, 1.45, "light");

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a UV-conformed Sidepod Livery Texture (2048 x 1024)
 * using screen-aligned horizontal coordinates (u = left-to-right, v = bottom-to-top).
 * Left sidepod: front is left (x=0), rear is right (x=w).
 * Right sidepod: rear is left (x=0), front is right (x=w).
 * In BOTH cases, text is drawn horizontally upright and reads LEFT-TO-RIGHT!
 */
export function createSidepodLiveryTexture(
  side: "left" | "right"
): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // 1. Base: Bright Vivid Racing Red upper bodywork
  const redGrad = ctx.createLinearGradient(0, 0, 0, h);
  redGrad.addColorStop(0, "#ef1018");
  redGrad.addColorStop(0.5, "#e10600");
  redGrad.addColorStop(1, "#a8040a");
  ctx.fillStyle = redGrad;
  ctx.fillRect(0, 0, w, h);

  // Helper to mirror graphic flow horizontally between left & right sides
  const gx = (normX: number) => (side === "left" ? normX * w : (1 - normX) * w);

  // 2. Contrasting Glossy White + Championship Yellow sweeping sidepod panel (reference-inspired!)
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(gx(0.04), h * 0.34);
  ctx.bezierCurveTo(gx(0.32), h * 0.30, gx(0.68), h * 0.36, gx(0.96), h * 0.46);
  ctx.lineTo(gx(0.96), h * 0.78);
  ctx.lineTo(gx(0.04), h * 0.78);
  ctx.closePath();
  ctx.fill();

  // Championship Yellow aerodynamic wedge along the lower-mid boundary
  ctx.fillStyle = "#ffd400";
  ctx.beginPath();
  ctx.moveTo(gx(0.04), h * 0.71);
  ctx.bezierCurveTo(gx(0.35), h * 0.70, gx(0.70), h * 0.66, gx(0.96), h * 0.58);
  ctx.lineTo(gx(0.96), h * 0.80);
  ctx.lineTo(gx(0.04), h * 0.80);
  ctx.closePath();
  ctx.fill();

  // 3. Exposed Black Carbon-Fibre lower undercut section
  ctx.fillStyle = "#15171d";
  ctx.fillRect(0, h * 0.80, w, h * 0.20);

  // 4. Crisp White & Electric Blue Pinstripes following the airflow
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(gx(0.02), h * 0.27);
  ctx.bezierCurveTo(gx(0.32), h * 0.23, gx(0.68), h * 0.29, gx(0.98), h * 0.39);
  ctx.stroke();

  ctx.strokeStyle = "#0088ff";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(gx(0.02), h * 0.795);
  ctx.lineTo(gx(0.98), h * 0.795);
  ctx.stroke();

  // Geometric white speed accents near rear cooling exit
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 3; i++) {
    const xPos = gx(0.80 + i * 0.05);
    ctx.fillRect(xPos - 14, h * 0.42, 28, 8);
  }

  // 5. Primary Branding: INNOVANCE 5.0 + IoT Labs (ALWAYS horizontal, upright, left-to-right!)
  drawInnovanceBrandLockup(ctx, w * 0.48, h * 0.53, 1.35, {
    showEmblem: true,
    showIoTLabs: true,
    variant: "dark",
    layout: "horizontal",
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

/**
 * Generates a UV-conformed Nose & Front Monocoque Livery Texture (1024 x 1024).
 * u goes left-to-right (-X to +X when viewed from front), v goes nose tip (0) to cockpit (1).
 */
export function createNoseLiveryTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Vivid Scarlet Racing Red base
  const redGrad = ctx.createLinearGradient(0, size, 0, 0);
  redGrad.addColorStop(0, "#d90810");
  redGrad.addColorStop(0.5, "#ef1018");
  redGrad.addColorStop(1, "#c8060e");
  ctx.fillStyle = redGrad;
  ctx.fillRect(0, 0, size, size);

  const cx = size * 0.25;

  // Championship Yellow aerodynamic nose spear
  ctx.fillStyle = "#ffd400";
  ctx.beginPath();
  ctx.moveTo(cx - 30, size * 0.96);
  ctx.lineTo(cx + 30, size * 0.96);
  ctx.lineTo(cx + 56, size * 0.45);
  ctx.lineTo(cx + 22, size * 0.06);
  ctx.lineTo(cx - 22, size * 0.06);
  ctx.lineTo(cx - 56, size * 0.45);
  ctx.closePath();
  ctx.fill();

  // Inner vivid red center channel
  ctx.fillStyle = "#e60b14";
  ctx.beginPath();
  ctx.moveTo(cx - 20, size * 0.94);
  ctx.lineTo(cx + 20, size * 0.94);
  ctx.lineTo(cx + 42, size * 0.45);
  ctx.lineTo(cx + 12, size * 0.12);
  ctx.lineTo(cx - 12, size * 0.12);
  ctx.lineTo(cx - 42, size * 0.45);
  ctx.closePath();
  ctx.fill();

  // Double White Racing Stripes down center of nose
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(cx - 9, size * 0.08, 6, size * 0.84);
  ctx.fillRect(cx + 3, size * 0.08, 6, size * 0.84);

  // Outer white precision pinstripes
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 32, size * 0.96);
  ctx.lineTo(cx - 59, size * 0.45);
  ctx.lineTo(cx - 24, size * 0.06);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 32, size * 0.96);
  ctx.lineTo(cx + 59, size * 0.45);
  ctx.lineTo(cx + 24, size * 0.06);
  ctx.stroke();

  // Electric blue outer pinstripes
  ctx.strokeStyle = "#0088ff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 38, size * 0.96);
  ctx.lineTo(cx - 65, size * 0.45);
  ctx.lineTo(cx - 30, size * 0.06);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 38, size * 0.96);
  ctx.lineTo(cx + 65, size * 0.45);
  ctx.lineTo(cx + 30, size * 0.06);
  ctx.stroke();

  // Compact custom INNOVANCE 5.0 emblem on upper nose (upright!)
  drawInnovanceEmblem(ctx, cx, size * 0.52, 0.72, "light");

  // Precision "05" racing number forward on nose (upright!)
  ctx.save();
  ctx.translate(cx, size * 0.74);
  ctx.fillStyle = "#ffffff";
  ctx.font = "italic 900 48px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "rgba(8,10,14,0.85)";
  ctx.lineWidth = 6;
  ctx.strokeText("05", 0, 0);
  ctx.fillText("05", 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

/**
 * Generates a symmetrical Engine Cover Livery Texture (1024 x 1024)
 * with double white dorsal stripes, championship yellow bands, and electric blue pinstripes.
 * Text decals on the engine cover flanks are applied via independently oriented surface panels.
 */
export function createEngineCoverLiveryTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const redGrad = ctx.createLinearGradient(0, 0, 0, size);
  redGrad.addColorStop(0, "#ef1018");
  redGrad.addColorStop(0.6, "#d90810");
  redGrad.addColorStop(1, "#a8040a");
  ctx.fillStyle = redGrad;
  ctx.fillRect(0, 0, size, size);

  // Championship Yellow upper aero bands
  ctx.fillStyle = "#ffd400";
  ctx.fillRect(size * 0.16, 0, size * 0.045, size);
  ctx.fillRect(size * 0.795, 0, size * 0.045, size);

  // Flowing White Double Racing Stripes & Geometric Technical Lines
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(size * 0.215, 0, size * 0.016, size);
  ctx.fillRect(size * 0.242, 0, size * 0.008, size);
  ctx.fillRect(size * 0.768, 0, size * 0.016, size);
  ctx.fillRect(size * 0.748, 0, size * 0.008, size);

  // Electric blue pinstripes
  ctx.fillStyle = "#0088ff";
  ctx.fillRect(size * 0.148, 0, size * 0.007, size);
  ctx.fillRect(size * 0.845, 0, size * 0.007, size);

  // Geometric white technical cooling louver pattern
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  for (let i = 0; i < 6; i++) {
    const y = size * (0.18 + i * 0.055);
    ctx.fillRect(size * 0.08, y, size * 0.045, 5);
    ctx.fillRect(size * 0.875, y, size * 0.045, 5);
    ctx.fillRect(size * 0.42, y, size * 0.04, 5);
    ctx.fillRect(size * 0.54, y, size * 0.04, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

/**
 * Generates crisp upright decal textures for Engine Cover flanks, Rear Wing, Front Wing, and Cockpit.
 */
export function createBrandDecalTexture(
  variant: "rearWing" | "rearEndplate" | "frontWing" | "cockpit" | "engineCover"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;

  if (variant === "rearWing") {
    canvas.width = 2048;
    canvas.height = 512;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(40, 26, canvas.width - 80, 10);
    ctx.fillRect(40, canvas.height - 36, canvas.width - 80, 10);

    drawInnovanceBrandLockup(ctx, canvas.width / 2, canvas.height / 2, 2.25, {
      showEmblem: true,
      showIoTLabs: false,
      variant: "dark",
      layout: "horizontal",
    });
  } else if (variant === "rearEndplate") {
    canvas.width = 512;
    canvas.height = 512;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(36, 60, 440, 10);
    ctx.fillRect(36, 442, 440, 10);
    ctx.fillStyle = "#0088ff";
    ctx.fillRect(36, 80, 240, 6);

    drawIoTLabs(ctx, 276, 256, 1.35, "light");
  } else if (variant === "frontWing") {
    canvas.width = 512;
    canvas.height = 192;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawIoTLabs(ctx, 275, 96, 1.25, "dark");
  } else if (variant === "engineCover") {
    canvas.width = 1024;
    canvas.height = 512;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawInnovanceEmblem(ctx, 210, 195, 1.25, "light");

    ctx.save();
    ctx.translate(490, 195);
    ctx.transform(1, 0, -0.16, 1, 0, 0);
    ctx.font = "900 180px 'Segoe UI', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 10;
    ctx.strokeStyle = "rgba(8, 10, 14, 0.85)";
    ctx.strokeText("5.0", 0, 0);
    ctx.fillStyle = "#ffd400";
    ctx.fillText("5.0", 0, 0);
    ctx.restore();

    drawIoTLabs(ctx, 410, 355, 1.2, "light");
  } else {
    canvas.width = 1024;
    canvas.height = 256;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawInnovanceBrandLockup(ctx, canvas.width / 2, canvas.height / 2, 1.0, {
      showEmblem: true,
      variant: "light",
      layout: "horizontal",
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

export function createBrakeRotorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = "#3f434a";
  ctx.fillRect(0, 0, size, size);

  for (let r = 80; r < 245; r += 3) {
    ctx.strokeStyle =
      r % 6 === 0 ? "rgba(210,215,225,0.26)" : "rgba(40,42,48,0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "#0e1013";
  const spokes = 18;
  for (let s = 0; s < spokes; s++) {
    const baseAngle = (s / spokes) * Math.PI * 2;
    for (let h = 0; h < 4; h++) {
      const r = 125 + h * 28;
      const a = baseAngle + h * 0.08;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSteeringWheelScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#06080c";
  ctx.fillRect(0, 0, 512, 256);

  const leds = [
    "#00c853",
    "#00c853",
    "#00c853",
    "#00c853",
    "#ff1744",
    "#ff1744",
    "#ff1744",
    "#ff1744",
    "#0091ff",
    "#0091ff",
    "#0091ff",
    "#0091ff",
  ];
  leds.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(46 + i * 38, 26, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#ffd400";
  ctx.font = "bold 21px monospace";
  ctx.textAlign = "center";
  ctx.fillText("INNOVANCE 5.0 // IoT LABS", 256, 68);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 96px monospace";
  ctx.fillText("8", 256, 158);

  ctx.fillStyle = "#0088ff";
  ctx.fillRect(28, 198, 180, 22);
  ctx.fillStyle = "#ef1018";
  ctx.fillRect(304, 198, 180, 22);

  ctx.fillStyle = "#cfd8dc";
  ctx.font = "bold 18px monospace";
  ctx.textAlign = "left";
  ctx.fillText("ERS 98%", 32, 190);
  ctx.textAlign = "right";
  ctx.fillText("348 KM/H", 480, 190);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
