import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function createPNG(width, height, drawFn) {
  // 1. Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // CRC32 Table
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) c = 0xedb88320 ^ (c >>> 1);
      else c = c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function createChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const check = crc32(Buffer.concat([typeBuf, data]));
    crcBuf.writeUInt32BE(check, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  // 2. IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0; // deflate
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // no interlace
  const ihdr = createChunk('IHDR', ihdrData);

  // 3. Raw Scanlines
  // Each scanline: 1 filter byte (0) + width * 4 bytes (RGBA)
  const rowStride = 1 + width * 4;
  const rawData = Buffer.alloc(height * rowStride);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowStride;
    rawData[rowOffset] = 0; // Filter: None
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = drawFn(x, y, width, height);
      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = a;
    }
  }

  // 4. IDAT
  const compressed = zlib.deflateSync(rawData);
  const idat = createChunk('IDAT', compressed);

  // 5. IEND
  const iend = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdr, idat, iend]);
}

// Construction Icon Drawing Algorithm
function renderAppIcon(x, y, w, h, isMaskable = false) {
  // Normalize coordinates 0.0 to 1.0
  let nx = x / w;
  let ny = y / h;

  // For maskable icon, apply a 15% safe-zone margin (scale down towards center)
  if (isMaskable) {
    const margin = 0.12;
    nx = (nx - margin) / (1 - 2 * margin);
    ny = (ny - margin) / (1 - 2 * margin);
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
      // Background fill for outer bleed
      return [2, 6, 23, 255]; // #020617
    }
  }

  // Background Dark Slate Gradient
  let r = 2;
  let g = 6;
  let b = 23;
  let a = 255;

  // Slightly lighter gradient toward top
  const bgGrad = Math.max(0, 1 - ny);
  r = Math.min(255, Math.round(2 + bgGrad * 14));
  g = Math.min(255, Math.round(6 + bgGrad * 18));
  b = Math.min(255, Math.round(23 + bgGrad * 24));

  // Outer border if not maskable
  if (!isMaskable) {
    const distFromCenter = Math.hypot(nx - 0.5, ny - 0.5);
    if (distFromCenter > 0.47 && distFromCenter < 0.49) {
      return [245, 158, 11, 140]; // Amber outer ring
    }
  }

  // Tower Crane
  // Vertical mast: nx between 0.35 and 0.40, ny between 0.24 and 0.82
  if (nx >= 0.35 && nx <= 0.40 && ny >= 0.24 && ny <= 0.82) {
    // Mast lattice structure
    const inMastLeg = (nx >= 0.35 && nx <= 0.365) || (nx >= 0.385 && nx <= 0.40);
    const inCross = Math.abs(((ny * 24) % 1) - ((nx - 0.35) / 0.05)) < 0.25;
    if (inMastLeg || inCross) {
      return [245, 158, 11, 255]; // Amber Gold
    }
  }

  // Horizontal Crane Jib: ny between 0.22 and 0.25, nx between 0.20 and 0.82
  if (ny >= 0.22 && ny <= 0.25 && nx >= 0.20 && nx <= 0.82) {
    return [245, 158, 11, 255];
  }

  // Crane Counterweight: nx between 0.17 and 0.21, ny between 0.21 and 0.26
  if (nx >= 0.17 && nx <= 0.21 && ny >= 0.21 && ny <= 0.26) {
    return [217, 119, 6, 255]; // Dark amber
  }

  // Crane Cables / Peak:
  if (ny < 0.22 && ny >= 0.14) {
    // Peak triangle at nx = 0.375
    const peakDist = Math.abs(nx - 0.375) - (0.22 - ny) * 1.5;
    if (Math.abs(peakDist) < 0.015) {
      return [251, 191, 36, 255];
    }
  }

  // Main High-rise Building Silhouette: nx between 0.46 and 0.72, ny between 0.32 and 0.82
  if (nx >= 0.46 && nx <= 0.72 && ny >= 0.32 && ny <= 0.82) {
    // Building body
    r = 15;
    g = 23;
    b = 42; // #0f172a

    // Glowing cyan/blue windows
    const colIdx = Math.floor((nx - 0.48) / 0.075);
    const rowIdx = Math.floor((ny - 0.35) / 0.065);
    const inCol = ((nx - 0.48) % 0.075) > 0.015 && ((nx - 0.48) % 0.075) < 0.06;
    const inRow = ((ny - 0.35) % 0.065) > 0.015 && ((ny - 0.35) % 0.065) < 0.05;

    if (inCol && inRow && colIdx >= 0 && colIdx < 3 && rowIdx >= 0 && rowIdx < 7) {
      return [56, 189, 248, 230]; // Sky blue #38bdf8
    }

    // Outer edge border
    if (nx <= 0.47 || nx >= 0.71 || ny <= 0.33) {
      return [51, 65, 85, 255]; // #334155
    }
  }

  // Left Building Silhouette: nx between 0.26 and 0.44, ny between 0.50 and 0.82
  if (nx >= 0.26 && nx <= 0.44 && ny >= 0.50 && ny <= 0.82) {
    r = 30;
    g = 41;
    b = 59; // #1e293b
    if (nx <= 0.27 || nx >= 0.43 || ny <= 0.51) {
      return [51, 65, 85, 255];
    }
  }

  // Ground Baseline: ny between 0.82 and 0.84, nx between 0.12 and 0.88
  if (ny >= 0.82 && ny <= 0.84 && nx >= 0.12 && nx <= 0.88) {
    return [245, 158, 11, 255]; // Amber beam
  }

  // Hebrew Text Banner at Bottom: nx between 0.30 and 0.70, ny between 0.87 and 0.94
  if (nx >= 0.30 && nx <= 0.70 && ny >= 0.87 && ny <= 0.94) {
    return [245, 158, 11, 255]; // Solid amber badge
  }

  return [r, g, b, a];
}

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

console.log('Generating PWA icons in /public...');

// 1. 192x192 PNG
const png192 = createPNG(192, 192, (x, y, w, h) => renderAppIcon(x, y, w, h, false));
fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), png192);
console.log('✓ Created pwa-192x192.png');

// 2. 512x512 PNG
const png512 = createPNG(512, 512, (x, y, w, h) => renderAppIcon(x, y, w, h, false));
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), png512);
console.log('✓ Created pwa-512x512.png');

// 3. 512x512 Maskable PNG
const pngMaskable = createPNG(512, 512, (x, y, w, h) => renderAppIcon(x, y, w, h, true));
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), pngMaskable);
console.log('✓ Created pwa-maskable-512x512.png');

// 4. Apple Touch Icon 180x180 PNG
const appleIcon = createPNG(180, 180, (x, y, w, h) => renderAppIcon(x, y, w, h, false));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), appleIcon);
console.log('✓ Created apple-touch-icon.png');

// 5. Favicon ICO (16x16 / 32x32 wrapped PNG)
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), appleIcon);
console.log('✓ Created favicon.ico');

console.log('All PWA icons generated successfully!');
