import { EinkCardData } from "../types";

/**
 * Applies Floyd-Steinberg dithering on canvas image data
 */
export function applyFloydSteinbergDither(
  imageData: ImageData,
  threshold = 128,
  threeColor = false
): ImageData {
  const { width, height, data } = imageData;
  const gray = new Float32Array(width * height);

  // Convert to grayscale luminance
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    gray[i / 4] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const oldPixel = gray[idx];
      const newPixel = oldPixel < threshold ? 0 : 255;
      gray[idx] = newPixel;
      const quantError = oldPixel - newPixel;

      if (x + 1 < width) {
        gray[idx + 1] += (quantError * 7) / 16;
      }
      if (x - 1 >= 0 && y + 1 < height) {
        gray[idx + width - 1] += (quantError * 3) / 16;
      }
      if (y + 1 < height) {
        gray[idx + width] += (quantError * 5) / 16;
      }
      if (x + 1 < width && y + 1 < height) {
        gray[idx + width + 1] += (quantError * 1) / 16;
      }
    }
  }

  // Write back to image data
  for (let i = 0; i < gray.length; i++) {
    const val = Math.min(255, Math.max(0, gray[i]));
    const pIdx = i * 4;

    if (threeColor && val > 180) {
      // Simulate accent red highlight for specific pixels if desired
      data[pIdx] = 245;
      data[pIdx + 1] = 245;
      data[pIdx + 2] = 245;
    } else {
      data[pIdx] = val;
      data[pIdx + 1] = val;
      data[pIdx + 2] = val;
    }
    data[pIdx + 3] = 255;
  }

  return imageData;
}

/**
 * 8x8 Bayer Ordered Dither Matrix
 */
const bayerMatrix8x8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

export function applyBayerDither(imageData: ImageData): ImageData {
  const { width, height, data } = imageData;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const gray = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      const threshold = (bayerMatrix8x8[y % 8][x % 8] / 64) * 255;
      const val = gray < threshold ? 0 : 255;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  return imageData;
}

/**
 * Render an E-ink card onto a 400x240 / 296x128 canvas with high contrast typography & graphics
 */
export function renderEinkCardToCanvas(
  card: EinkCardData,
  canvas: HTMLCanvasElement,
  options?: { width?: number; height?: number }
): string {
  const width = options?.width || 480;
  const height = options?.height || 720;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background: E-ink off-white
  ctx.fillStyle = "#F8F8F4";
  ctx.fillRect(0, 0, width, height);

  // Outer border with subtle E-ink display bezel
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, width - 12, height - 12);

  ctx.lineWidth = 1;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  // Header Banner
  ctx.fillStyle = "#E11D48";
  ctx.fillRect(12, 12, width - 24, 48);

  // Header text (White on Red)
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 20px 'Courier New', monospace, sans-serif";
  ctx.fillText(card.header || "SMART BADGE PRO", 24, 44);

  // Header Right Badge Status (Inverted pill)
  if (card.badgeStatus) {
    ctx.fillStyle = "#FFFFFF";
    const statusText = card.badgeStatus.toUpperCase();
    const metrics = ctx.measureText(statusText);
    const pillW = metrics.width + 20;
    const pillX = width - pillW - 24;

    ctx.fillRect(pillX, 22, pillW, 28);
    ctx.fillStyle = "#E11D48";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(statusText, pillX + 10, 41);
  }

  // SubHeader / Department
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(card.subHeader || "AI 智能硬件研发部", 24, 95);

  // Divider Line (dashed / dotted)
  ctx.strokeStyle = "#CBD5E1";
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(24, 115);
  ctx.lineTo(width - 24, 115);
  ctx.stroke();
  ctx.setLineDash([]);

  // Main Body Text
  ctx.font = "bold 22px sans-serif";
  ctx.fillStyle = "#0F172A";

  // Wrap text
  const mainWords = (card.mainText || "当前会议正在进行中...").split("");
  let line = "";
  let lineY = 160;
  const maxW = width - 48;

  for (let i = 0; i < mainWords.length; i++) {
    const testLine = line + mainWords[i];
    const testWidth = ctx.measureText(testLine).width;
    if (testWidth > maxW && i > 0) {
      ctx.fillText(line, 24, lineY);
      line = mainWords[i];
      lineY += 34;
      if (lineY > 400) break;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, 24, lineY);
  }

  // Secondary text / next task
  if (card.secondaryText) {
    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#475569";
    ctx.fillText(card.secondaryText, 24, lineY + 45);
  }

  // QR Code / Matrix Icon Simulation
  const qrX = 40;
  const qrY = 480;
  const qrSize = 130;

  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(qrX, qrY, qrSize, qrSize);

  // Draw simulated QR finder patterns
  ctx.fillStyle = "#000000";
  // Top-left
  ctx.fillRect(qrX + 6, qrY + 6, 32, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(qrX + 12, qrY + 12, 20, 20);
  ctx.fillStyle = "#000000";
  ctx.fillRect(qrX + 17, qrY + 17, 10, 10);

  // Top-right
  ctx.fillRect(qrX + qrSize - 38, qrY + 6, 32, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(qrX + qrSize - 32, qrY + 12, 20, 20);
  ctx.fillStyle = "#000000";
  ctx.fillRect(qrX + qrSize - 27, qrY + 17, 10, 10);

  // Bottom-left
  ctx.fillRect(qrX + 6, qrY + qrSize - 38, 32, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(qrX + 12, qrY + qrSize - 32, 20, 20);
  ctx.fillStyle = "#000000";
  ctx.fillRect(qrX + 17, qrY + qrSize - 27, 10, 10);

  // Dotted matrix inside QR
  ctx.fillStyle = "#000000";
  const seed = (card.qrCodeText || card.header || "qr").length;
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      if ((r + c + seed) % 2 === 0) {
        ctx.fillRect(qrX + 44 + c * 10, qrY + 44 + r * 10, 7, 7);
      }
    }
  }

  // QR Meta description
  ctx.fillStyle = "#334155";
  ctx.font = "14px sans-serif";
  ctx.fillText("扫码查看数字工牌主页", 190, 525);
  ctx.fillStyle = "#64748B";
  ctx.font = "12px monospace";
  ctx.fillText("SN: XGB-AI-2026-X8821", 190, 555);
  ctx.fillText("BLE 5.3 MESH · 480x720", 190, 580);

  // Footer bar
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(12, height - 44, width - 24, 32);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "11px 'Courier New', monospace";
  ctx.fillText(card.footer || "SMART BADGE · E-INK 3.7\" 480x720 VERTICAL", 24, height - 24);

  // Right-aligned time/sync mark
  const dateStr = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  ctx.fillText(`PUSHED: ${dateStr}`, width - 140, height - 24);

  // Apply Selected Dither Mode
  const rawImageData = ctx.getImageData(0, 0, width, height);
  if (card.ditherAlgorithm === "floyd-steinberg") {
    const dithered = applyFloydSteinbergDither(rawImageData, (card.contrastLevel || 50) * 2.5);
    ctx.putImageData(dithered, 0, 0);
  } else if (card.ditherAlgorithm === "bayer-ordered") {
    const dithered = applyBayerDither(rawImageData);
    ctx.putImageData(dithered, 0, 0);
  } else if (card.ditherAlgorithm === "threshold") {
    const threshold = (card.contrastLevel || 50) * 2.55;
    for (let i = 0; i < rawImageData.data.length; i += 4) {
      const g = 0.299 * rawImageData.data[i] + 0.587 * rawImageData.data[i + 1] + 0.114 * rawImageData.data[i + 2];
      const v = g < threshold ? 0 : 255;
      rawImageData.data[i] = v;
      rawImageData.data[i + 1] = v;
      rawImageData.data[i + 2] = v;
    }
    ctx.putImageData(rawImageData, 0, 0);
  }

  return canvas.toDataURL("image/png");
}

/**
 * Generate simulated BLE raw EPD packet stream bytes
 */
export function generateEpdRawBytes(canvas: HTMLCanvasElement): Uint8Array {
  const ctx = canvas.getContext("2d");
  if (!ctx) return new Uint8Array();
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const totalPixels = canvas.width * canvas.height;
  const byteCount = Math.ceil(totalPixels / 8);
  const buffer = new Uint8Array(byteCount);

  let byteIdx = 0;
  let bitIdx = 7;
  let currentByte = 0;

  for (let i = 0; i < totalPixels; i++) {
    const r = imgData.data[i * 4];
    // In standard E-ink: 1 is White, 0 is Black
    const bit = r > 127 ? 1 : 0;
    currentByte |= bit << bitIdx;
    bitIdx--;

    if (bitIdx < 0) {
      buffer[byteIdx] = currentByte;
      byteIdx++;
      bitIdx = 7;
      currentByte = 0;
    }
  }

  if (bitIdx < 7 && byteIdx < byteCount) {
    buffer[byteIdx] = currentByte;
  }

  return buffer;
}
