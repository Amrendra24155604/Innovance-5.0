import * as THREE from "three";

export function createAsphaltTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d")!;

  cCtx.fillStyle = "#16181d";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#7c7c7c";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#c8c8c8";
  rCtx.fillRect(0, 0, size, size);

  const lineGrad = cCtx.createLinearGradient(0, 0, size, 0);
  lineGrad.addColorStop(0, "rgba(10,11,14,0)");
  lineGrad.addColorStop(0.32, "rgba(8,9,12,0.35)");
  lineGrad.addColorStop(0.5, "rgba(6,7,10,0.45)");
  lineGrad.addColorStop(0.68, "rgba(8,9,12,0.35)");
  lineGrad.addColorStop(1, "rgba(10,11,14,0)");
  cCtx.fillStyle = lineGrad;
  cCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 24000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = Math.random() < 0.15 ? 2 : 1;
    const shade = 14 + Math.floor(Math.random() * 28);
    cCtx.fillStyle = `rgb(${shade},${shade + 1},${shade + 3})`;
    cCtx.fillRect(x, y, r, r);

    const bShade = 90 + Math.floor(Math.random() * 130);
    bCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
    bCtx.fillRect(x, y, r, r);

    const rShade = 165 + Math.floor(Math.random() * 80);
    rCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
    rCtx.fillRect(x, y, r, r);
  }

  const configure = (tex: THREE.CanvasTexture, isSRGB: boolean) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 14);
    tex.anisotropy = 16;
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    map: configure(new THREE.CanvasTexture(colorCanvas), true),
    bumpMap: configure(new THREE.CanvasTexture(bumpCanvas), false),
    roughnessMap: configure(new THREE.CanvasTexture(roughCanvas), false),
  };
}

export function createTyreMarkTexture(
  variant: "primary" | "worn" = "primary"
): THREE.CanvasTexture {
  const w = 256;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, w, h);

  const streaks = variant === "primary" ? 28 : 18;
  for (let s = 0; s < streaks; s++) {
    const baseX = w * (0.14 + Math.random() * 0.72);
    const width = 3 + Math.random() * 11;
    const alpha =
      variant === "primary"
        ? 0.08 + Math.random() * 0.16
        : 0.04 + Math.random() * 0.09;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, "rgba(8, 9, 11, 0)");
    grad.addColorStop(0.12, `rgba(8, 9, 11, ${alpha * 0.85})`);
    grad.addColorStop(0.45, `rgba(6, 7, 9, ${alpha})`);
    grad.addColorStop(0.82, `rgba(10, 11, 13, ${alpha * 0.65})`);
    grad.addColorStop(1.0, "rgba(10, 11, 13, 0)");

    ctx.strokeStyle = grad;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    let cx = baseX;
    ctx.moveTo(cx, 0);
    for (let y = 64; y <= h; y += 64) {
      cx += (Math.random() - 0.5) * 4.5;
      ctx.lineTo(cx, y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 2400; i++) {
    const x = w * (0.12 + Math.random() * 0.76);
    const y = Math.random() * h;
    const edgeFade = Math.sin((y / h) * Math.PI);
    const a = (0.04 + Math.random() * 0.14) * edgeFade;
    ctx.fillStyle = `rgba(7, 8, 10, ${a.toFixed(3)})`;
    ctx.fillRect(x, y, 1.5 + Math.random() * 2.5, 4 + Math.random() * 14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
