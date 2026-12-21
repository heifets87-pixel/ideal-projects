# קוד המקור המלא של התוכנה — IDEAL

קובץ זה מכיל את כל קוד המקור וקובצי התצורה של המערכת (33 קבצים, סה"כ 13,170 שורות).

## תוכן עניינים (33 קבצים)

1. `package.json` (40 שורות, 967 bytes)
2. `tsconfig.json` (28 שורות, 564 bytes)
3. `vite.config.ts` (106 שורות, 3,262 bytes)
4. `index.html` (32 שורות, 2,134 bytes)
5. `metadata.json` (7 שורות, 402 bytes)
6. `.env.example` (10 שורות, 445 bytes)
7. `scripts/generate-icons.js` (222 שורות, 7,081 bytes)
8. `public/icon.svg` (106 שורות, 5,195 bytes)
9. `src/index.css` (49 שורות, 949 bytes)
10. `src/main.tsx` (35 שורות, 934 bytes)
11. `src/types/index.ts` (261 שורות, 8,910 bytes)
12. `src/utils/formatters.ts` (47 שורות, 1,507 bytes)
13. `src/utils/vat.ts` (40 שורות, 1,150 bytes)
14. `src/hooks/useOnlineStatus.ts` (23 שורות, 603 bytes)
15. `src/hooks/usePWAInstall.ts` (89 שורות, 2,717 bytes)
16. `src/services/sampleData.ts` (26 שורות, 805 bytes)
17. `src/services/storageService.ts` (871 שורות, 29,832 bytes)
18. `src/App.tsx` (612 שורות, 24,567 bytes)
19. `src/components/ErrorBoundary.tsx` (81 שורות, 2,849 bytes)
20. `src/components/Header.tsx` (266 שורות, 11,420 bytes)
21. `src/components/IdealLogo.tsx` (101 שורות, 3,192 bytes)
22. `src/components/PWAInstallButton.tsx` (482 שורות, 21,068 bytes)
23. `src/components/BudgetReport.tsx` (1244 שורות, 67,766 bytes)
24. `src/components/EstimatesManager.tsx` (960 שורות, 46,879 bytes)
25. `src/components/ContractsManager.tsx` (1526 שורות, 78,764 bytes)
26. `src/components/ScheduleManager.tsx` (1418 שורות, 61,405 bytes)
27. `src/components/PrintableReportModal.tsx` (1611 שורות, 90,362 bytes)
28. `src/components/PlansManager.tsx` (621 שורות, 28,604 bytes)
29. `src/components/ConsultantsManager.tsx` (619 שורות, 27,444 bytes)
30. `src/components/TasksManager.tsx` (497 שורות, 22,364 bytes)
31. `src/components/DocumentsManager.tsx` (535 שורות, 23,401 bytes)
32. `src/components/NewProjectModal.tsx` (399 שורות, 18,305 bytes)
33. `src/components/SyncBackupModal.tsx` (206 שורות, 8,946 bytes)

---

### 1. `package.json`

```json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "d3": "^7.9.0",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/d3": "^7.4.3",
    "@types/express": "^4.17.21",
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "vite-plugin-pwa": "^2.0.0"
  }
}
```

---

### 2. `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client", "vite-plugin-pwa/client"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  }
}
```

---

### 3. `vite.config.ts`

```ts
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg', 'pwa-192x192.png', 'pwa-512x512.png'],
        manifest: {
          id: '/',
          name: 'IDEAL - ניהול ופיקוח פרויקטים',
          short_name: 'IDEAL',
          description: 'מערכת ניהול תקציב, פיקוח הנדסי, לוחות זמנים ומסמכים לפרויקטים',
          theme_color: '#020617',
          background_color: '#020617',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          lang: 'he',
          dir: 'rtl',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'classic',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname || process.cwd(), '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

```

---

### 4. `index.html`

```html
<!doctype html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#020617" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="IDEAL" />
    <meta name="application-name" content="IDEAL" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="icon" type="image/png" sizes="192x192" href="/pwa-192x192.png" />
    <link rel="icon" type="image/png" sizes="512x512" href="/pwa-512x512.png" />
    <title>IDEAL - ניהול ופיקוח פרויקטים</title>
    <meta name="description" content="מערכת מקיפה לניהול פרויקטי בנייה, מעקב תקציב ועלויות בזמן אמת, תוכניות, קבלנים, מתכננים, מסמכים ומשימות דחופות" />
    <meta property="og:title" content="IDEAL - ניהול ופיקוח פרויקטים" />
    <meta property="og:description" content="מערכת מקיפה לניהול פרויקטי בנייה, מעקב תקציב ועלויות בזמן אמת, תוכניות, קבלנים, מתכננים, מסמכים ומשימות דחופות" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  </head>
  <body class="bg-slate-950 text-slate-100 font-sans antialiased selection:bg-amber-500/30 selection:text-amber-200">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

```

---

### 5. `metadata.json`

```json
{
  "name": "בנאיPro - ניהול פרויקטי בנייה ותקציב",
  "description": "מערכת מקיפה לניהול פרויקטי בנייה, מעקב תקציב ועלויות בזמן אמת, תוכניות, קבלנים, מתכננים, מסמכים ומשימות דחופות",
  "requestFramePermissions": [],
  "majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
}
```

---

### 6. `.env.example`

```env
# GEMINI_API_KEY: Required for Gemini AI API calls.
# AI Studio automatically injects this at runtime from user secrets.
# Users configure this via the Secrets panel in the AI Studio UI.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# APP_URL: The URL where this applet is hosted.
# AI Studio automatically injects this at runtime with the Cloud Run service URL.
# Used for self-referential links, OAuth callbacks, and API endpoints.
APP_URL="MY_APP_URL"
```

---

### 7. `scripts/generate-icons.js`

```js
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
```

---

### 8. `public/icon.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
    <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#0284c7" />
    </linearGradient>
  </defs>

  <!-- Background rounded squircle -->
  <rect width="512" height="512" rx="112" fill="url(#bgGrad)" />
  <rect x="16" y="16" width="480" height="480" rx="96" fill="none" stroke="#f59e0b" stroke-width="4" stroke-opacity="0.3" />

  <!-- Blueprint Subtle Grid Lines in Background -->
  <g opacity="0.12" stroke="#38bdf8" stroke-width="2">
    <line x1="64" y1="64" x2="448" y2="64" />
    <line x1="64" y1="128" x2="448" y2="128" />
    <line x1="64" y1="192" x2="448" y2="192" />
    <line x1="64" y1="256" x2="448" y2="256" />
    <line x1="64" y1="320" x2="448" y2="320" />
    <line x1="64" y1="384" x2="448" y2="384" />
    <line x1="128" y1="64" x2="128" y2="448" />
    <line x1="192" y1="64" x2="192" y2="448" />
    <line x1="256" y1="64" x2="256" y2="448" />
    <line x1="320" y1="64" x2="320" y2="448" />
    <line x1="384" y1="64" x2="384" y2="448" />
  </g>

  <!-- Tower Crane Structure in Gold/Amber -->
  <g stroke="url(#goldGrad)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <!-- Crane Vertical Mast -->
    <line x1="168" y1="390" x2="168" y2="130" stroke-width="8" />
    <line x1="192" y1="390" x2="192" y2="130" stroke-width="8" />
    <!-- Mast lattice bracing -->
    <line x1="168" y1="360" x2="192" y2="330" />
    <line x1="192" y1="330" x2="168" y2="300" />
    <line x1="168" y1="300" x2="192" y2="270" />
    <line x1="192" y1="270" x2="168" y2="240" />
    <line x1="168" y1="240" x2="192" y2="210" />
    <line x1="192" y1="210" x2="168" y2="180" />
    <line x1="168" y1="180" x2="192" y2="150" />
    <line x1="192" y1="150" x2="168" y2="130" />

    <!-- Crane Horizontal Jib -->
    <line x1="100" y1="130" x2="410" y2="130" stroke-width="8" />
    <!-- Jib Upper Peak and Cables -->
    <polyline points="180,130 180,80 340,130" stroke-width="5" />
    <line x1="180" y1="80" x2="120" y2="130" stroke-width="5" />
    <!-- Counterweight -->
    <rect x="90" y="122" width="30" height="20" fill="url(#goldGrad)" rx="3" />
    <!-- Trolley and Cable -->
    <rect x="300" y="126" width="16" height="10" fill="#f8fafc" rx="2" />
    <line x1="308" y1="136" x2="308" y2="200" stroke="#f8fafc" stroke-width="3" stroke-dasharray="4,2" />
    <!-- Hook & Load (Gold Concrete Bucket) -->
    <path d="M300,200 L316,200 L312,224 L304,224 Z" fill="url(#goldGrad)" stroke="none" />
  </g>

  <!-- High-Rise Construction Silhouettes -->
  <!-- Left Building -->
  <rect x="130" y="240" width="80" height="170" fill="#1e293b" stroke="#334155" stroke-width="4" rx="4" />
  <!-- Center Main Tower -->
  <rect x="230" y="170" width="130" height="240" fill="#0f172a" stroke="#475569" stroke-width="4" rx="6" />

  <!-- Architectural Glowing Windows Grid -->
  <g fill="url(#blueGrad)">
    <rect x="250" y="195" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="285" y="195" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="320" y="195" width="20" height="16" rx="2" opacity="0.9" />

    <rect x="250" y="225" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="285" y="225" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="320" y="225" width="20" height="16" rx="2" opacity="0.9" />

    <rect x="250" y="255" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="285" y="255" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="320" y="255" width="20" height="16" rx="2" opacity="0.9" />

    <rect x="250" y="285" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="285" y="285" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="320" y="285" width="20" height="16" rx="2" opacity="0.9" />

    <rect x="250" y="315" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="285" y="315" width="20" height="16" rx="2" opacity="0.9" />
    <rect x="320" y="315" width="20" height="16" rx="2" opacity="0.9" />
  </g>

  <!-- Right Building / Scaffolding -->
  <rect x="370" y="270" width="60" height="140" fill="#1e293b" stroke="#334155" stroke-width="4" rx="4" />

  <!-- Base Ground Foundation Line -->
  <line x1="60" y1="410" x2="452" y2="410" stroke="#f59e0b" stroke-width="8" stroke-linecap="round" />

  <!-- Brand Monogram Ribbon "IDEAL" -->
  <g transform="translate(256, 452)">
    <rect x="-70" y="-20" width="140" height="34" rx="8" fill="#f59e0b" />
    <text x="0" y="4" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'JetBrains Mono', Heebo, sans-serif" font-weight="900" font-size="22" fill="#020617" letter-spacing="2">IDEAL</text>
  </g>
</svg>
```

---

### 9. `src/index.css`

```css
@import "tailwindcss";

@layer base {
  body {
    font-family: 'Heebo', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  
  .font-mono, [data-mono] {
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
  }
}

/* Custom scrollbars */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.6);
}
::-webkit-scrollbar-thumb {
  background: rgba(100, 116, 139, 0.4);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.6);
}

/* Print styling for Real-time Budget Report */
@media print {
  body {
    background-color: #ffffff !important;
    color: #0f172a !important;
  }
  .no-print {
    display: none !important;
  }
  .print-only {
    display: block !important;
  }
  .print-break-inside-avoid {
    break-inside: avoid;
  }
  .print-page-break {
    page-break-after: always;
  }
}
```

---

### 10. `src/main.tsx`

```tsx
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register PWA service worker with automatic cache updates and safe reload on update
let isRefreshingForUpdate = false;
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!isRefreshingForUpdate) {
      isRefreshingForUpdate = true;
      window.location.reload();
    }
  });
}

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    updateSW(true).catch(() => {});
  },
  onRegisteredSW(_swUrl, registration) {
    if (registration) {
      registration.update().catch(() => {});
    }
  },
});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
```

---

### 11. `src/types/index.ts`

```ts
export type TradeCategory =
  | 'עבודות עפר ודיפון'
  | 'שלד ובטונים'
  | 'איטום ובידוד'
  | 'אינסטלציה וסניטריה'
  | 'חשמל ותקשורת'
  | 'מיזוג אוויר ואוורור'
  | 'אלומיניום וזכוכית'
  | 'טיח, גבס וצבע'
  | 'ריצוף וחיפויי אבן'
  | 'מסגרות וחרשות'
  | 'נגרות ומטבחים'
  | 'מעליות ומערכות שינוע'
  | 'פיתוח חוץ וגינון'
  | 'בטיחות וכיבוי אש'
  | 'פיקוח וניהול'
  | 'בצ"מ (בלתי צפוי מראש) ורזרבה'
  | (string & {});

export type PlanDiscipline =
  | 'אדריכלות'
  | 'קונסטרוקציה'
  | 'אינסטלציה וסניטרי'
  | 'חשמל ותקשורת'
  | 'מיזוג אוויר ונידוף'
  | 'בטיחות וכיבוי אש'
  | 'פיתוח נוף והסדרי תנועה'
  | 'תיאום מערכות (סופרפוזיציה)'
  | 'איטום וניקוז'
  | 'אלומיניום ופרטי חזית'
  | 'נגישות'
  | (string & {});

export type PlanStatus =
  | 'existing_approved' // יש תוכנית מאושרת לביצוע
  | 'existing_draft'    // יש תוכנית לעיון / הערות
  | 'missing_critical'  // תוכנית חסרה - עוצרת ביצוע בשטח!
  | 'missing_standard'; // תוכנית חסרה - לקראת השלב הבא

export interface BlueprintPlan {
  id: string;
  projectId: string;
  planNumber: string;
  title: string;
  discipline: PlanDiscipline;
  status: PlanStatus;
  version: string;
  plannerName: string;
  isMissing: boolean;
  targetDate?: string;      // תאריך יעד לקבלת התוכנית אם חסרה
  approvedDate?: string;    // תאריך אישור לביצוע
  impactOnSite: string;     // השפעה על האתר (למשל: "נדרש לקראת יציקת תקרה קומה 2")
  documentUrl?: string;
  documentName?: string;
  notes?: string;
  createdAt: string;
}

export type ContractStatus = 'signed' | 'in_progress' | 'completed' | 'on_hold';

export interface ContractChangeOrder {
  id: string;
  amount: number;
  reason: string;
  date: string;
  approvedBy?: string;
}

export interface ContractorContract {
  id: string;
  projectId: string;
  contractorName: string;
  contractorContact?: string;
  phone?: string;
  category: TradeCategory;
  contractNumber: string;
  signedDate: string;
  originalAmount: number;       // סכום חוזה מקורי ללא מע"מ
  approvedChangeOrders: number; // סה"כ חריגות / תוספות מאושרות
  changeOrders?: ContractChangeOrder[]; // פירוט כל החריגות המאושרות תחת החוזה
  paidToDate: number;           // שולם בפועל עד כה
  retainagePercent: number;     // אחוז עיכבון / ערבות ביצוע (בד"כ 5%)
  status: ContractStatus;
  paymentTerms: string;         // למשל: "שוטף+60", "לפי התקדמות אבני דרך"
  notes?: string;
  documentIds?: string[];
  createdAt: string;
}

export type EstimateStatus = 'draft' | 'tender_published' | 'bids_received' | 'negotiation';

export interface CostEstimate {
  id: string;
  projectId: string;
  title: string;
  category: TradeCategory;
  estimatedAmount: number;      // סכום אומדן מתוכנן
  minRange?: number;            // טווח מינימום
  maxRange?: number;            // טווח מקסימום
  status: EstimateStatus;
  targetClosingDate: string;    // תאריך יעד לסגירת הסכם
  biddersCount?: number;        // מספר הצעות מחיר שהתקבלו
  notes?: string;
  documentIds?: string[];
  createdAt: string;
}

export type ConsultantRole =
  | 'אדריכל ראשי'
  | 'מהנדס קונסטרוקציה'
  | 'יועץ קרקע וביסוס'
  | 'יועץ אינסטלציה וסניטריה'
  | 'יועץ חשמל ותאורה'
  | 'יועץ מיזוג אוויר (יועץ תרמי)'
  | 'יועץ בטיחות ואש'
  | 'מודד מוסמך'
  | 'יועץ אקוסטיקה'
  | 'אדריכל נוף ופיתוח'
  | 'יועץ נגישות'
  | 'יועץ אלומיניום וחיפויים'
  | 'יועץ איטום'
  | 'מפקח בנייה צמוד'
  | 'מעבדה לבדיקות בטון וחומרים'
  | (string & {});

export type ConsultantStatus = 'hired' | 'in_negotiation' | 'missing_to_hire';

export interface PlannerConsultant {
  id: string;
  projectId: string;
  name: string;
  role: ConsultantRole;
  company?: string;
  phone?: string;
  email?: string;
  status: ConsultantStatus;
  agreedFee: number;            // שכר טרחה סגור או משוער
  paidFee: number;              // סכום ששולם בפועל
  scopeDescription: string;     // היקף העבודה
  pendingDeliverables?: string; // מה נדרש להגיש כעת
  notes?: string;
  createdAt: string;
}

export type TaskPriority = 'urgent' | 'high' | 'medium';
export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'completed';

export interface UrgentTask {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  assigneeName: string;
  assigneeRole: string;
  relatedCategory: 'תקציב' | 'תוכניות' | 'קבלנים' | 'יועצים' | 'בטיחות' | 'שטח' | (string & {});
  notes?: string;
  createdAt: string;
}

export type DocumentCategory =
  | 'estimate'     // אומדן תקציבי
  | 'contract'     // חוזה חתום
  | 'plan'         // תוכנית עבודה
  | 'quote'        // הצעת מחיר
  | 'invoice'      // חשבון / חשבונית
  | 'protocol'     // פרוטוקול פיקוח / אתר
  | 'specification'// מפרט טכני / כתב כמויות
  | 'other'        // אחר
  | (string & {});

export interface ProjectDocument {
  id: string;
  projectId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: number; // bytes
  fileType: string;
  uploadedAt: string;
  dataUrl?: string; // base64 or object url
  linkedType?: 'contract' | 'estimate' | 'plan' | 'consultant';
  linkedId?: string;
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  location: string;
  clientName: string;
  description: string;
  targetBudget: number;       // תקציב יעד כולל מאושר
  isVatIncluded?: boolean;    // האם תקציב היעד כולל מע"מ (ברירת מחדל: לפני מע"מ)
  vatRate?: number;           // אחוז מע"מ מוגדר (למשל 18 או 17, ברירת מחדל 18%)
  contingencyBudget: number;  // רזרבה / בצ"מ כלול
  categoryAllocations?: Record<string, number>; // תקציבי יעד שהוקצו ידנית בלבד לפי ענף
  startDate: string;
  estimatedEndDate: string;
  status: 'planning' | 'tender' | 'construction' | 'finishes' | 'handover';
  managerName: string;
  inspectorName: string;
}

export interface BudgetSummaryItem {
  category: TradeCategory;
  targetBudget: number;         // תקציב יעד מוקצה
  signedContractsTotal: number; // סה"כ חוזים חתומים
  approvedChangesTotal: number; // סה"כ חריגות מאושרות
  totalCommitted: number;       // התחייבות כוללת (חוזים + חריגות)
  paidToDate: number;           // שולם בפועל
  pendingEstimatesTotal: number;// אומדנים שטרם נסגרו
  forecastTotal: number;        // צפי סופי לענף (התחייבות + אומדנים)
  variance: number;             // סטייה (חיסכון = חיובי, חריגה = שלילי)
  variancePercent: number;
  status: 'within_budget' | 'warning' | 'over_budget';
  contractsCount: number;
  estimatesCount: number;
}

export type MilestoneStatus = 'pending' | 'in_progress' | 'achieved' | 'delayed';

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  targetDate: string;
  completedDate?: string;
  status: MilestoneStatus;
  category: string;
  isCriticalPath: boolean;
  linkedBudget?: number;
  description?: string;
}

export type DependencyType = 'finish_to_start' | 'start_to_start'; // תלוי בסיום משימת הקדם (FS) או בתחילתה (SS)

export interface TimelineItem {
  id: string;
  projectId: string;
  title: string;
  type: 'milestone' | 'task' | 'phase';
  startDate: string;
  endDate: string;
  durationDays?: number;           // משך ביצוע בימים
  predecessorId?: string;          // מזהה משימת קדם
  dependencyType?: DependencyType; // סוג תלות
  progressPercent: number;
  assignee?: string;
  priority?: 'urgent' | 'high' | 'medium';
  status: 'todo' | 'in_progress' | 'completed' | 'delayed';
  category: string;
  isCriticalPath?: boolean;
  linkedContractId?: string;
  notes?: string;
}

```

---

### 12. `src/utils/formatters.ts`

```ts
export const formatCurrency = (amount: number | undefined | null): string => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₪ 0';
  return '₪ ' + Math.round(amount).toLocaleString('he-IL');
};

export const formatPercent = (value: number | undefined | null): string => {
  if (value === undefined || value === null || isNaN(value)) return '0%';
  return `${value.toFixed(1)}%`;
};

export const formatDate = (dateString?: string): string => {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('he-IL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateString;
  }
};

export const formatFileSize = (bytes?: number): string => {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const isOverdue = (dateString?: string): boolean => {
  if (!dateString) return false;
  const target = new Date(dateString).getTime();
  const now = new Date().setHours(0, 0, 0, 0);
  return target < now;
};

export const daysUntil = (dateString?: string): number => {
  if (!dateString) return 0;
  const target = new Date(dateString).getTime();
  const now = new Date().setHours(0, 0, 0, 0);
  const diffTime = target - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
```

---

### 13. `src/utils/vat.ts`

```ts
/**
 * Comprehensive VAT calculation utility for IDEAL construction management system.
 * Adheres strictly to project.isVatIncluded setting:
 * - If isVatIncluded is true: all user amounts are GROSS (כולל מע״מ).
 *   Net = Amount / (1 + vatRate / 100)
 *   VAT = Gross - Net
 * - If isVatIncluded is false: all user amounts are NET (לפני מע״מ).
 *   Net = Amount
 *   VAT = Amount * (vatRate / 100)
 *   Gross = Net + VAT
 */

export interface VatBreakdown {
  net: number;    // סכום לפני מע"מ (נטו)
  vat: number;    // סכום מע"מ
  gross: number;  // סכום כולל מע"מ (ברוטו)
}

export function calculateVat(
  amount: number,
  isVatIncluded: boolean = false,
  vatRate: number = 18
): VatBreakdown {
  const num = Number(amount) || 0;
  const rate = Number(vatRate) || 0;
  const factor = 1 + rate / 100;

  if (isVatIncluded) {
    const gross = num;
    const net = rate > 0 ? num / factor : num;
    const vat = gross - net;
    return { net, vat, gross };
  } else {
    const net = num;
    const vat = num * (rate / 100);
    const gross = net + vat;
    return { net, vat, gross };
  }
}
```

---

### 14. `src/hooks/useOnlineStatus.ts`

```ts
import { useEffect, useState } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
```

---

### 15. `src/hooks/usePWAInstall.ts`

```ts
import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type PlatformType = 'android' | 'desktop' | 'ios';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    // Detect standalone mode (already running installed on phone or desktop)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    // Detect user platform
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    const isAndroidDevice = /android/.test(userAgent);
    const isDesktopDevice = !isIOSDevice && !isAndroidDevice;

    setIsIOS(isIOSDevice);
    setIsAndroid(isAndroidDevice);
    setIsDesktop(isDesktopDevice);

    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        return true;
      }
    } catch (err) {
      console.warn('Installation prompt error:', err);
    }
    return false;
  };

  const detectedPlatform: PlatformType = isAndroid ? 'android' : isIOS ? 'ios' : 'desktop';

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    isAndroid,
    isDesktop,
    isInIframe,
    detectedPlatform,
    install,
  };
}
```

---

### 16. `src/services/sampleData.ts`

```ts
import {
  Project,
  ContractorContract,
  CostEstimate,
  BlueprintPlan,
  PlannerConsultant,
  UrgentTask,
  ProjectDocument,
  TimelineItem,
  ProjectMilestone,
} from '../types';

/**
 * Clean data arrays - All mock and sample projects have been removed
 * to allow entering clean project data from scratch.
 */
export const INITIAL_PROJECTS: Project[] = [];
export const INITIAL_CONTRACTS: ContractorContract[] = [];
export const INITIAL_ESTIMATES: CostEstimate[] = [];
export const INITIAL_PLANS: BlueprintPlan[] = [];
export const INITIAL_CONSULTANTS: PlannerConsultant[] = [];
export const INITIAL_TASKS: UrgentTask[] = [];
export const INITIAL_DOCUMENTS: ProjectDocument[] = [];
export const INITIAL_TIMELINE_ITEMS: TimelineItem[] = [];
export const INITIAL_MILESTONES: ProjectMilestone[] = [];
```

---

### 17. `src/services/storageService.ts`

```ts
import {
  Project,
  ContractorContract,
  CostEstimate,
  BlueprintPlan,
  PlannerConsultant,
  UrgentTask,
  ProjectDocument,
  TradeCategory,
  BudgetSummaryItem,
  TimelineItem,
} from '../types';
import { calculateVat } from '../utils/vat';
import {
  INITIAL_PROJECTS,
  INITIAL_CONTRACTS,
  INITIAL_ESTIMATES,
  INITIAL_PLANS,
  INITIAL_CONSULTANTS,
  INITIAL_TASKS,
  INITIAL_DOCUMENTS,
  INITIAL_TIMELINE_ITEMS,
} from './sampleData';

const KEYS = {
  PROJECTS: 'ideal_projects_v2',
  CURRENT_PROJECT: 'ideal_current_project_id_v2',
  CONTRACTS: 'ideal_contracts_v2',
  ESTIMATES: 'ideal_estimates_v2',
  PLANS: 'ideal_plans_v2',
  CONSULTANTS: 'ideal_consultants_v2',
  TASKS: 'ideal_tasks_v2',
  DOCUMENTS: 'ideal_documents_v2',
  TIMELINE: 'ideal_timeline_v2',
  CUSTOM_CATEGORIES: 'ideal_custom_categories_v2',
  CUSTOM_ROLES: 'ideal_custom_roles_v2',
  CUSTOM_DISCIPLINES: 'ideal_custom_disciplines_v2',
  CUSTOM_DOC_CATEGORIES: 'ideal_custom_doc_categories_v2',
  CUSTOM_TASK_CATEGORIES: 'ideal_custom_task_categories_v2',
  VERSION: 'ideal_storage_version_v2',
};

// Legacy keys from earlier version to purge
const LEGACY_KEYS = [
  'banaipro_projects_v1',
  'banaipro_current_project_id_v1',
  'banaipro_contracts_v1',
  'banaipro_estimates_v1',
  'banaipro_plans_v1',
  'banaipro_consultants_v1',
  'banaipro_tasks_v1',
  'banaipro_documents_v1',
  'banaipro_timeline_v1',
];

export const ALL_CATEGORIES: TradeCategory[] = [
  'עבודות עפר ודיפון',
  'שלד ובטונים',
  'איטום ובידוד',
  'אינסטלציה וסניטריה',
  'חשמל ותקשורת',
  'מיזוג אוויר ואוורור',
  'אלומיניום וזכוכית',
  'טיח, גבס וצבע',
  'ריצוף וחיפויי אבן',
  'מסגרות וחרשות',
  'נגרות ומטבחים',
  'מעליות ומערכות שינוע',
  'פיתוח חוץ וגינון',
  'בטיחות וכיבוי אש',
  'פיקוח וניהול',
  'בצ"מ (בלתי צפוי מראש) ורזרבה',
];

export const ALL_ROLES: string[] = [
  'אדריכל ראשי',
  'מהנדס קונסטרוקציה',
  'יועץ קרקע וביסוס',
  'יועץ אינסטלציה וסניטריה',
  'יועץ חשמל ותאורה',
  'יועץ מיזוג אוויר (יועץ תרמי)',
  'יועץ בטיחות ואש',
  'מודד מוסמך',
  'יועץ אקוסטיקה',
  'אדריכל נוף ופיתוח',
  'יועץ נגישות',
  'יועץ אלומיניום וחיפויים',
  'יועץ איטום',
  'מפקח בנייה צמוד',
  'מעבדה לבדיקות בטון וחומרים',
];

export const ALL_DISCIPLINES: string[] = [
  'אדריכלות',
  'קונסטרוקציה',
  'אינסטלציה וסניטרי',
  'חשמל ותקשורת',
  'מיזוג אוויר ונידוף',
  'תיאום מערכות (סופרפוזיציה)',
  'בטיחות וכיבוי אש',
  'פיתוח נוף והסדרי תנועה',
  'איטום וניקוז',
  'אלומיניום ופרטי חזית',
  'נגישות',
];

export const ALL_DOC_CATEGORIES = [
  { id: 'estimate', label: 'אומדן תקציבי' },
  { id: 'contract', label: 'חוזה חתום' },
  { id: 'specification', label: 'מפרט / כתב כמויות' },
  { id: 'plan', label: 'תוכנית עבודה' },
  { id: 'quote', label: 'הצעת מחיר' },
  { id: 'invoice', label: 'חשבון / חשבונית' },
  { id: 'protocol', label: 'פרוטוקול אתר / פיקוח' },
  { id: 'other', label: 'מסמך כללי' },
];

export const ALL_TASK_CATEGORIES = ['תוכניות', 'תקציב', 'קבלנים', 'יועצים', 'בטיחות', 'שטח'];

const memoryStorageFallback: Record<string, string> = {};

const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback for restricted iframe / incognito environments
    }
    return Object.prototype.hasOwnProperty.call(memoryStorageFallback, key)
      ? memoryStorageFallback[key]
      : null;
  },
  setItem(key: string, value: string): void {
    memoryStorageFallback[key] = value;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Ignore SecurityError / QuotaExceededError and keep in-memory copy
    }
  },
  removeItem(key: string): void {
    delete memoryStorageFallback[key];
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore restricted storage errors
    }
  },
};

function safeParseArray<T>(raw: string | null, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export class StorageService {
  /**
   * Automatically clears legacy mock data and ensures a clean slate
   */
  static purgeLegacySampleDataIfNeeded() {
    const version = safeStorage.getItem(KEYS.VERSION);
    if (version !== 'v2_clean') {
      // Purge all legacy keys
      LEGACY_KEYS.forEach((k) => safeStorage.removeItem(k));
      // Purge current keys once to wipe previous sample projects
      Object.values(KEYS).forEach((k) => safeStorage.removeItem(k));
      safeStorage.setItem(KEYS.VERSION, 'v2_clean');

      // Initialize empty arrays
      this.saveProjects([]);
      this.saveContracts([]);
      this.saveEstimates([]);
      this.savePlans([]);
      this.saveConsultants([]);
      this.saveTasks([]);
      this.saveDocuments([]);
      this.saveTimelineItems([]);
      safeStorage.removeItem(KEYS.CURRENT_PROJECT);
    }
  }

  static getProjects(): Project[] {
    this.purgeLegacySampleDataIfNeeded();
    const raw = safeStorage.getItem(KEYS.PROJECTS);
    if (!raw) {
      this.saveProjects(INITIAL_PROJECTS);
      return INITIAL_PROJECTS;
    }
    return safeParseArray<Project>(raw, INITIAL_PROJECTS);
  }

  static saveProjects(projects: Project[]) {
    safeStorage.setItem(KEYS.PROJECTS, JSON.stringify(projects));
  }

  static getCurrentProjectId(): string {
    this.purgeLegacySampleDataIfNeeded();
    const id = safeStorage.getItem(KEYS.CURRENT_PROJECT);
    const projects = this.getProjects();
    if (id && projects.some((p) => p && p.id === id)) {
      return id;
    }
    const firstId = projects[0]?.id || '';
    if (firstId) {
      safeStorage.setItem(KEYS.CURRENT_PROJECT, firstId);
    } else {
      safeStorage.removeItem(KEYS.CURRENT_PROJECT);
    }
    return firstId;
  }

  static setCurrentProjectId(id: string) {
    if (id) {
      safeStorage.setItem(KEYS.CURRENT_PROJECT, id);
    } else {
      safeStorage.removeItem(KEYS.CURRENT_PROJECT);
    }
  }

  static deleteProject(projectId: string): Project[] {
    const projects = this.getProjects().filter((p) => p.id !== projectId);
    this.saveProjects(projects);

    // Remove all associated project records
    const contracts = this.getContracts().filter((c) => c.projectId !== projectId);
    this.saveContracts(contracts);

    const estimates = this.getEstimates().filter((e) => e.projectId !== projectId);
    this.saveEstimates(estimates);

    const plans = this.getPlans().filter((p) => p.projectId !== projectId);
    this.savePlans(plans);

    const consultants = this.getConsultants().filter((c) => c.projectId !== projectId);
    this.saveConsultants(consultants);

    const tasks = this.getTasks().filter((t) => t.projectId !== projectId);
    this.saveTasks(tasks);

    const docs = this.getDocuments().filter((d) => d.projectId !== projectId);
    this.saveDocuments(docs);

    const timeline = this.getTimelineItems().filter((t) => t.projectId !== projectId);
    this.saveTimelineItems(timeline);

    const currentId = safeStorage.getItem(KEYS.CURRENT_PROJECT);
    if (currentId === projectId) {
      const nextId = projects[0]?.id || '';
      if (nextId) {
        this.setCurrentProjectId(nextId);
      } else {
        safeStorage.removeItem(KEYS.CURRENT_PROJECT);
      }
    }

    return projects;
  }

  static getContracts(projectId?: string): ContractorContract[] {
    const raw = safeStorage.getItem(KEYS.CONTRACTS);
    let items: ContractorContract[] = [];
    if (!raw) {
      items = INITIAL_CONTRACTS;
      this.saveContracts(items);
    } else {
      items = safeParseArray<ContractorContract>(raw, INITIAL_CONTRACTS);
    }
    return projectId ? items.filter((c) => c && c.projectId === projectId) : items;
  }

  static saveContracts(contracts: ContractorContract[]) {
    safeStorage.setItem(KEYS.CONTRACTS, JSON.stringify(contracts));
  }

  static getEstimates(projectId?: string): CostEstimate[] {
    const raw = safeStorage.getItem(KEYS.ESTIMATES);
    let items: CostEstimate[] = [];
    if (!raw) {
      items = INITIAL_ESTIMATES;
      this.saveEstimates(items);
    } else {
      items = safeParseArray<CostEstimate>(raw, INITIAL_ESTIMATES);
    }
    return projectId ? items.filter((e) => e && e.projectId === projectId) : items;
  }

  static saveEstimates(estimates: CostEstimate[]) {
    safeStorage.setItem(KEYS.ESTIMATES, JSON.stringify(estimates));
  }

  static getPlans(projectId?: string): BlueprintPlan[] {
    const raw = safeStorage.getItem(KEYS.PLANS);
    let items: BlueprintPlan[] = [];
    if (!raw) {
      items = INITIAL_PLANS;
      this.savePlans(items);
    } else {
      items = safeParseArray<BlueprintPlan>(raw, INITIAL_PLANS);
    }
    return projectId ? items.filter((p) => p && p.projectId === projectId) : items;
  }

  static savePlans(plans: BlueprintPlan[]) {
    safeStorage.setItem(KEYS.PLANS, JSON.stringify(plans));
  }

  static getConsultants(projectId?: string): PlannerConsultant[] {
    const raw = safeStorage.getItem(KEYS.CONSULTANTS);
    let items: PlannerConsultant[] = [];
    if (!raw) {
      items = INITIAL_CONSULTANTS;
      this.saveConsultants(items);
    } else {
      items = safeParseArray<PlannerConsultant>(raw, INITIAL_CONSULTANTS);
    }
    return projectId ? items.filter((c) => c && c.projectId === projectId) : items;
  }

  static saveConsultants(consultants: PlannerConsultant[]) {
    safeStorage.setItem(KEYS.CONSULTANTS, JSON.stringify(consultants));
  }

  static getTasks(projectId?: string): UrgentTask[] {
    const raw = safeStorage.getItem(KEYS.TASKS);
    let items: UrgentTask[] = [];
    if (!raw) {
      items = INITIAL_TASKS;
      this.saveTasks(items);
    } else {
      items = safeParseArray<UrgentTask>(raw, INITIAL_TASKS);
    }
    return projectId ? items.filter((t) => t && t.projectId === projectId) : items;
  }

  static saveTasks(tasks: UrgentTask[]) {
    safeStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  }

  static getDocuments(projectId?: string): ProjectDocument[] {
    const raw = safeStorage.getItem(KEYS.DOCUMENTS);
    let items: ProjectDocument[] = [];
    if (!raw) {
      items = INITIAL_DOCUMENTS;
      this.saveDocuments(items);
    } else {
      items = safeParseArray<ProjectDocument>(raw, INITIAL_DOCUMENTS);
    }
    return projectId ? items.filter((d) => d && d.projectId === projectId) : items;
  }

  static saveDocuments(docs: ProjectDocument[]) {
    safeStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(docs));
  }

  static getTimelineItems(projectId?: string): TimelineItem[] {
    const raw = safeStorage.getItem(KEYS.TIMELINE);
    let items: TimelineItem[] = [];
    if (!raw) {
      items = INITIAL_TIMELINE_ITEMS;
      this.saveTimelineItems(items);
    } else {
      items = safeParseArray<TimelineItem>(raw, INITIAL_TIMELINE_ITEMS);
    }
    return projectId ? items.filter((t) => t && t.projectId === projectId) : items;
  }

  static saveTimelineItems(items: TimelineItem[]) {
    safeStorage.setItem(KEYS.TIMELINE, JSON.stringify(items));
  }

  static resetAllData() {
    this.saveProjects([]);
    this.saveContracts([]);
    this.saveEstimates([]);
    this.savePlans([]);
    this.saveConsultants([]);
    this.saveTasks([]);
    this.saveDocuments([]);
    this.saveTimelineItems([]);
    safeStorage.removeItem(KEYS.CURRENT_PROJECT);
    safeStorage.removeItem(KEYS.CUSTOM_CATEGORIES);
    safeStorage.removeItem(KEYS.CUSTOM_ROLES);
    safeStorage.removeItem(KEYS.CUSTOM_DISCIPLINES);
    safeStorage.removeItem(KEYS.CUSTOM_DOC_CATEGORIES);
    safeStorage.removeItem(KEYS.CUSTOM_TASK_CATEGORIES);
  }

  // --- Dynamic Categories & Custom Manual Entries ---

  static getTradeCategories(projectId?: string): TradeCategory[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_CATEGORIES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }

    // Also pick any custom categories that already exist in contracts or estimates
    const contracts = projectId ? this.getContracts(projectId) : this.getContracts();
    const estimates = projectId ? this.getEstimates(projectId) : this.getEstimates();

    const fromContracts = contracts.map((c) => c.category).filter(Boolean);
    const fromEstimates = estimates.map((e) => e.category).filter(Boolean);

    const merged = Array.from(new Set([...ALL_CATEGORIES, ...customList, ...fromContracts, ...fromEstimates]));
    return merged as TradeCategory[];
  }

  static addCustomCategory(category: string): void {
    const trimmed = category.trim();
    if (!trimmed) return;
    const current = this.getTradeCategories();
    if (!current.includes(trimmed)) {
      const customRaw = safeStorage.getItem(KEYS.CUSTOM_CATEGORIES);
      let customList: string[] = [];
      if (customRaw) {
        try {
          customList = JSON.parse(customRaw);
        } catch {
          customList = [];
        }
      }
      if (!customList.includes(trimmed)) {
        customList.push(trimmed);
        safeStorage.setItem(KEYS.CUSTOM_CATEGORIES, JSON.stringify(customList));
      }
    }
  }

  static getConsultantRoles(projectId?: string): string[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_ROLES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    const consultants = projectId ? this.getConsultants(projectId) : this.getConsultants();
    const fromConsultants = consultants.map((c) => c.role).filter(Boolean);
    return Array.from(new Set([...ALL_ROLES, ...customList, ...fromConsultants]));
  }

  static addCustomRole(role: string): void {
    const trimmed = role.trim();
    if (!trimmed) return;
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_ROLES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    if (!ALL_ROLES.includes(trimmed) && !customList.includes(trimmed)) {
      customList.push(trimmed);
      safeStorage.setItem(KEYS.CUSTOM_ROLES, JSON.stringify(customList));
    }
  }

  static getPlanDisciplines(projectId?: string): string[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_DISCIPLINES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    const plans = projectId ? this.getPlans(projectId) : this.getPlans();
    const fromPlans = plans.map((p) => p.discipline).filter(Boolean);
    return Array.from(new Set([...ALL_DISCIPLINES, ...customList, ...fromPlans]));
  }

  static addCustomDiscipline(discipline: string): void {
    const trimmed = discipline.trim();
    if (!trimmed) return;
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_DISCIPLINES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    if (!ALL_DISCIPLINES.includes(trimmed) && !customList.includes(trimmed)) {
      customList.push(trimmed);
      safeStorage.setItem(KEYS.CUSTOM_DISCIPLINES, JSON.stringify(customList));
    }
  }

  static getDocumentCategories(): { id: string; label: string }[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_DOC_CATEGORIES);
    let customList: { id: string; label: string }[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    const all = [...ALL_DOC_CATEGORIES];
    customList.forEach((c) => {
      if (!all.some((a) => a.id === c.id)) {
        all.push(c);
      }
    });
    return all;
  }

  static addCustomDocumentCategory(label: string): string {
    const trimmed = label.trim();
    if (!trimmed) return 'other';
    const existing = this.getDocumentCategories();
    const found = existing.find((e) => e.label === trimmed || e.id === trimmed);
    if (found) return found.id;

    const id = `custom_${Date.now()}`;
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_DOC_CATEGORIES);
    let customList: { id: string; label: string }[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    customList.push({ id, label: trimmed });
    safeStorage.setItem(KEYS.CUSTOM_DOC_CATEGORIES, JSON.stringify(customList));
    return id;
  }

  static getTaskCategories(): string[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_TASK_CATEGORIES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    return Array.from(new Set([...ALL_TASK_CATEGORIES, ...customList]));
  }

  static addCustomTaskCategory(cat: string): void {
    const trimmed = cat.trim();
    if (!trimmed) return;
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_TASK_CATEGORIES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    if (!ALL_TASK_CATEGORIES.includes(trimmed) && !customList.includes(trimmed)) {
      customList.push(trimmed);
      safeStorage.setItem(KEYS.CUSTOM_TASK_CATEGORIES, JSON.stringify(customList));
    }
  }

  /**
   * Real-time Budget Calculation Engine
   */
  static calculateBudgetReport(projectId: string) {
    const projects = this.getProjects();
    const project = projects.find((p) => p.id === projectId);
    const contracts = projectId ? this.getContracts(projectId) : [];
    const estimates = projectId ? this.getEstimates(projectId) : [];

    // Grouping by Category: Only include categories where the user explicitly created a contract or estimate
    const categoryMap = new Map<TradeCategory, {
      signedTotal: number;
      approvedChanges: number;
      paidToDate: number;
      estimatesTotal: number;
      contractsCount: number;
      estimatesCount: number;
    }>();

    contracts.forEach((c) => {
      const cat = c.category?.trim();
      if (!cat) return;
      let entry = categoryMap.get(cat);
      if (!entry) {
        entry = {
          signedTotal: 0,
          approvedChanges: 0,
          paidToDate: 0,
          estimatesTotal: 0,
          contractsCount: 0,
          estimatesCount: 0,
        };
        categoryMap.set(cat, entry);
      }
      entry.signedTotal += Number(c.originalAmount) || 0;
      entry.approvedChanges += Number(c.approvedChangeOrders) || 0;
      entry.paidToDate += Number(c.paidToDate) || 0;
      entry.contractsCount += 1;
    });

    estimates.forEach((e) => {
      const cat = e.category?.trim();
      if (!cat) return;
      let entry = categoryMap.get(cat);
      if (!entry) {
        entry = {
          signedTotal: 0,
          approvedChanges: 0,
          paidToDate: 0,
          estimatesTotal: 0,
          contractsCount: 0,
          estimatesCount: 0,
        };
        categoryMap.set(cat, entry);
      }
      entry.estimatesTotal += Number(e.estimatedAmount) || 0;
      entry.estimatesCount += 1;
    });

    const totalTargetBudget = project?.targetBudget || 0;
    const contingency = project?.contingencyBudget || 0;
    const vatRate = project?.vatRate ?? 18;

    const items: BudgetSummaryItem[] = [];

    let totalSigned = 0;
    let totalApprovedChanges = 0;
    let totalCommitted = 0;
    let totalPaid = 0;
    let totalEstimates = 0;
    let totalForecast = 0;

    categoryMap.forEach((data, cat) => {
      // Only include categories that have at least one contract or estimate added by user
      if (data.contractsCount === 0 && data.estimatesCount === 0) {
        return;
      }

      // User requested: ONLY allocate a target budget if the user explicitly defined one for this specific category!
      // Do NOT auto-allocate percentages/weights automatically.
      const allocatedBudget = Number(project?.categoryAllocations?.[cat]) || 0;
      const committed = data.signedTotal + data.approvedChanges;
      const forecast = committed + data.estimatesTotal;
      const variance = allocatedBudget > 0 ? allocatedBudget - forecast : 0;

      totalSigned += data.signedTotal;
      totalApprovedChanges += data.approvedChanges;
      totalCommitted += committed;
      totalPaid += data.paidToDate;
      totalEstimates += data.estimatesTotal;
      totalForecast += forecast;

      let status: 'within_budget' | 'warning' | 'over_budget' = 'within_budget';
      if (allocatedBudget > 0) {
        if (forecast > allocatedBudget * 1.05) {
          status = 'over_budget';
        } else if (forecast > allocatedBudget * 0.95) {
          status = 'warning';
        }
      }

      items.push({
        category: cat,
        targetBudget: allocatedBudget,
        signedContractsTotal: data.signedTotal,
        approvedChangesTotal: data.approvedChanges,
        totalCommitted: committed,
        paidToDate: data.paidToDate,
        pendingEstimatesTotal: data.estimatesTotal,
        forecastTotal: forecast,
        variance,
        variancePercent: allocatedBudget > 0 ? (variance / allocatedBudget) * 100 : 0,
        contractsCount: data.contractsCount,
        estimatesCount: data.estimatesCount,
        status,
      });
    });

    // Contingency deduction calculation:
    // Base working budget excluding contingency reserve:
    const netBudgetBeforeContingency = Math.max(0, totalTargetBudget - contingency);
    // Remaining balance available for direct contracts before touching the contingency:
    const remainingBudgetNet = netBudgetBeforeContingency - totalForecast;
    // Total remaining balance including contingency reserve:
    const remainingBudgetWithContingency = totalTargetBudget - totalForecast;

    const netVariance = remainingBudgetNet;
    const netVariancePercent = netBudgetBeforeContingency > 0 ? (netVariance / netBudgetBeforeContingency) * 100 : 0;
    const executionPercent = totalCommitted > 0 ? (totalPaid / totalCommitted) * 100 : 0;
    const commitmentPercent = netBudgetBeforeContingency > 0 ? (totalCommitted / netBudgetBeforeContingency) * 100 : 0;

    // VAT calculations for totals
    const vatMultiplier = vatRate / 100;
    const isVatIncluded = Boolean(project?.isVatIncluded);

    return {
      project: project || {
        id: '',
        name: 'ללא פרויקט',
        code: '',
        location: '',
        clientName: '',
        targetBudget: 0,
        isVatIncluded: false,
        vatRate: 18,
        contingencyBudget: 0,
        startDate: '',
        estimatedEndDate: '',
        status: 'planning' as const,
        description: '',
        managerName: '',
        inspectorName: '',
      },
      items,
      totals: {
        targetBudget: totalTargetBudget,
        contingency,
        netBudgetBeforeContingency,
        remainingBudgetNet,
        remainingBudgetWithContingency,
        vatRate,
        isVatIncluded,
        signedContracts: totalSigned,
        approvedChanges: totalApprovedChanges,
        totalCommitted,
        paidToDate: totalPaid,
        pendingEstimates: totalEstimates,
        totalForecast,
        variance: netVariance,
        variancePercent: netVariancePercent,
        executionPercent,
        commitmentPercent,
        isOverBudget: totalForecast > netBudgetBeforeContingency,
        isOverContingency: totalForecast > totalTargetBudget,
        // VAT breakdown values conforming strictly to isVatIncluded
        targetBudgetBreakdown: calculateVat(totalTargetBudget, isVatIncluded, vatRate),
        contingencyBreakdown: calculateVat(contingency, isVatIncluded, vatRate),
        netBudgetBreakdown: calculateVat(netBudgetBeforeContingency, isVatIncluded, vatRate),
        forecastBreakdown: calculateVat(totalForecast, isVatIncluded, vatRate),
        committedBreakdown: calculateVat(totalCommitted, isVatIncluded, vatRate),
        signedBreakdown: calculateVat(totalSigned, isVatIncluded, vatRate),
        paidBreakdown: calculateVat(totalPaid, isVatIncluded, vatRate),
        remainingBudgetBreakdown: calculateVat(remainingBudgetNet, isVatIncluded, vatRate),
        // Direct field access:
        forecastVatAmount: calculateVat(totalForecast, isVatIncluded, vatRate).vat,
        forecastWithVat: calculateVat(totalForecast, isVatIncluded, vatRate).gross,
        forecastBeforeVat: calculateVat(totalForecast, isVatIncluded, vatRate).net,
        committedVatAmount: calculateVat(totalCommitted, isVatIncluded, vatRate).vat,
        committedWithVat: calculateVat(totalCommitted, isVatIncluded, vatRate).gross,
        committedBeforeVat: calculateVat(totalCommitted, isVatIncluded, vatRate).net,
        targetBudgetVatAmount: calculateVat(totalTargetBudget, isVatIncluded, vatRate).vat,
        targetBudgetWithVat: calculateVat(totalTargetBudget, isVatIncluded, vatRate).gross,
        targetBudgetBeforeVat: calculateVat(totalTargetBudget, isVatIncluded, vatRate).net,
      },
    };
  }

  static setCategoryAllocation(projectId: string, category: string, amount: number): Project | null {
    const projects = this.getProjects();
    const projIndex = projects.findIndex((p) => p.id === projectId);
    if (projIndex === -1) return null;
    const proj = projects[projIndex];
    const categoryAllocations = { ...(proj.categoryAllocations || {}) };
    if (amount > 0) {
      categoryAllocations[category] = amount;
    } else {
      delete categoryAllocations[category];
    }
    const updatedProj: Project = { ...proj, categoryAllocations };
    projects[projIndex] = updatedProj;
    this.saveProjects(projects);
    return updatedProj;
  }

  // Backup & Restore across devices
  static exportBackup(): string {
    const backupData = {
      version: 'ideal_backup_v1',
      exportedAt: new Date().toISOString(),
      projects: this.getProjects(),
      currentProjectId: this.getCurrentProjectId(),
      contracts: this.getContracts(),
      estimates: this.getEstimates(),
      plans: this.getPlans(),
      consultants: this.getConsultants(),
      tasks: this.getTasks(),
      documents: this.getDocuments(),
      timeline: this.getTimelineItems(),
      customCategories: safeStorage.getItem(KEYS.CUSTOM_CATEGORIES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_CATEGORIES)!) : [],
      customRoles: safeStorage.getItem(KEYS.CUSTOM_ROLES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_ROLES)!) : [],
      customDisciplines: safeStorage.getItem(KEYS.CUSTOM_DISCIPLINES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_DISCIPLINES)!) : [],
      customDocCategories: safeStorage.getItem(KEYS.CUSTOM_DOC_CATEGORIES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_DOC_CATEGORIES)!) : [],
      customTaskCategories: safeStorage.getItem(KEYS.CUSTOM_TASK_CATEGORIES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_TASK_CATEGORIES)!) : [],
    };
    return JSON.stringify(backupData, null, 2);
  }

  static importBackup(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data.projects)) {
        this.saveProjects(data.projects);
      }
      if (data.currentProjectId) {
        this.setCurrentProjectId(data.currentProjectId);
      }
      if (Array.isArray(data.contracts)) {
        this.saveContracts(data.contracts);
      }
      if (Array.isArray(data.estimates)) {
        this.saveEstimates(data.estimates);
      }
      if (Array.isArray(data.plans)) {
        this.savePlans(data.plans);
      }
      if (Array.isArray(data.consultants)) {
        this.saveConsultants(data.consultants);
      }
      if (Array.isArray(data.tasks)) {
        this.saveTasks(data.tasks);
      }
      if (Array.isArray(data.documents)) {
        this.saveDocuments(data.documents);
      }
      if (Array.isArray(data.timeline)) {
        this.saveTimelineItems(data.timeline);
      }
      if (Array.isArray(data.customCategories)) {
        safeStorage.setItem(KEYS.CUSTOM_CATEGORIES, JSON.stringify(data.customCategories));
      }
      if (Array.isArray(data.customRoles)) {
        safeStorage.setItem(KEYS.CUSTOM_ROLES, JSON.stringify(data.customRoles));
      }
      if (Array.isArray(data.customDisciplines)) {
        safeStorage.setItem(KEYS.CUSTOM_DISCIPLINES, JSON.stringify(data.customDisciplines));
      }
      if (Array.isArray(data.customDocCategories)) {
        safeStorage.setItem(KEYS.CUSTOM_DOC_CATEGORIES, JSON.stringify(data.customDocCategories));
      }
      if (Array.isArray(data.customTaskCategories)) {
        safeStorage.setItem(KEYS.CUSTOM_TASK_CATEGORIES, JSON.stringify(data.customTaskCategories));
      }
      return true;
    } catch (err) {
      console.error('Failed to import backup:', err);
      return false;
    }
  }
}
```

---

### 18. `src/App.tsx`

```tsx
import React, { useState, useEffect, useMemo } from 'react';
import { StorageService } from './services/storageService';
import {
  Project,
  ContractorContract,
  CostEstimate,
  BlueprintPlan,
  PlannerConsultant,
  UrgentTask,
  ProjectDocument,
  TradeCategory,
  TimelineItem,
} from './types';
import { Header, ActiveTab } from './components/Header';
import { BudgetReport } from './components/BudgetReport';
import { ScheduleManager } from './components/ScheduleManager';
import { PlansManager } from './components/PlansManager';
import { ContractsManager } from './components/ContractsManager';
import { EstimatesManager } from './components/EstimatesManager';
import { ConsultantsManager } from './components/ConsultantsManager';
import { TasksManager } from './components/TasksManager';
import { DocumentsManager } from './components/DocumentsManager';
import { PrintableReportModal } from './components/PrintableReportModal';
import { NewProjectModal } from './components/NewProjectModal';
import { SyncBackupModal } from './components/SyncBackupModal';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { Building2, Plus, Sparkles, FolderPlus } from 'lucide-react';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string>('');
  const [contracts, setContracts] = useState<ContractorContract[]>([]);
  const [estimates, setEstimates] = useState<CostEstimate[]>([]);
  const [plans, setPlans] = useState<BlueprintPlan[]>([]);
  const [consultants, setConsultants] = useState<PlannerConsultant[]>([]);
  const [tasks, setTasks] = useState<UrgentTask[]>([]);
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('budget');
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [isPrintReportModalOpen, setIsPrintReportModalOpen] = useState(false);
  const [isSyncBackupModalOpen, setIsSyncBackupModalOpen] = useState(false);
  const [navCategoryFilter, setNavCategoryFilter] = useState<TradeCategory | undefined>(undefined);

  // Load all data on mount
  useEffect(() => {
    const loadedProjects = StorageService.getProjects();
    const activeId = StorageService.getCurrentProjectId();
    setProjects(loadedProjects);
    setCurrentProjectId(activeId);

    setContracts(StorageService.getContracts(activeId));
    setEstimates(StorageService.getEstimates(activeId));
    setPlans(StorageService.getPlans(activeId));
    setConsultants(StorageService.getConsultants(activeId));
    setTasks(StorageService.getTasks(activeId));
    setDocuments(StorageService.getDocuments(activeId));
    setTimelineItems(StorageService.getTimelineItems(activeId));
  }, []);

  // Sync data when currentProjectId changes
  const handleSelectProject = (projectId: string) => {
    setCurrentProjectId(projectId);
    StorageService.setCurrentProjectId(projectId);
    setContracts(StorageService.getContracts(projectId));
    setEstimates(StorageService.getEstimates(projectId));
    setPlans(StorageService.getPlans(projectId));
    setConsultants(StorageService.getConsultants(projectId));
    setTasks(StorageService.getTasks(projectId));
    setDocuments(StorageService.getDocuments(projectId));
    setTimelineItems(StorageService.getTimelineItems(projectId));
  };

  const currentProject = useMemo(() => {
    return projects.find((p) => p.id === currentProjectId) || projects[0] || null;
  }, [projects, currentProjectId]);

  // Real-time calculation
  const reportData = useMemo(() => {
    if (!currentProjectId) {
      return {
        project: currentProject,
        items: [],
        totals: {
          targetBudget: 0,
          contingency: 0,
          signedContracts: 0,
          approvedChanges: 0,
          totalCommitted: 0,
          paidToDate: 0,
          pendingEstimates: 0,
          totalForecast: 0,
          variance: 0,
          variancePercent: 0,
          executionPercent: 0,
          commitmentPercent: 0,
          isOverBudget: false,
        },
      };
    }
    return StorageService.calculateBudgetReport(currentProjectId);
  }, [currentProjectId, contracts, estimates, currentProject]);

  // Handlers for Projects
  const handleCreateProject = (newProj: Project) => {
    const updated = [newProj, ...projects];
    setProjects(updated);
    StorageService.saveProjects(updated);
    handleSelectProject(newProj.id);
  };

  const handleUpdateProject = (updatedProj: Project) => {
    const updated = projects.map((p) => (p.id === updatedProj.id ? updatedProj : p));
    setProjects(updated);
    StorageService.saveProjects(updated);
  };

  const handleUpdateCategoryAllocation = (category: string, amount: number) => {
    if (!currentProjectId) return;
    const updated = StorageService.setCategoryAllocation(currentProjectId, category, amount);
    if (updated) {
      setProjects(projects.map((p) => (p.id === updated.id ? updated : p)));
    }
  };

  // Handlers for Plans
  const handleAddPlan = (planData: Omit<BlueprintPlan, 'id' | 'createdAt'>) => {
    const newPlan: BlueprintPlan = {
      ...planData,
      id: `plan-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allPlans = StorageService.getPlans();
    const updated = [newPlan, ...allPlans];
    StorageService.savePlans(updated);
    setPlans(updated.filter((p) => p.projectId === currentProjectId));
  };

  const handleUpdatePlan = (updatedPlan: BlueprintPlan) => {
    const allPlans = StorageService.getPlans();
    const updated = allPlans.map((p) => (p.id === updatedPlan.id ? updatedPlan : p));
    StorageService.savePlans(updated);
    setPlans(updated.filter((p) => p.projectId === currentProjectId));
  };

  const handleDeletePlan = (id: string) => {
    const allPlans = StorageService.getPlans();
    const updated = allPlans.filter((p) => p.id !== id);
    StorageService.savePlans(updated);
    setPlans(updated.filter((p) => p.projectId === currentProjectId));
  };

  // Handlers for Contracts
  const handleAddContract = (contractData: Omit<ContractorContract, 'id' | 'createdAt'>) => {
    const newContract: ContractorContract = {
      ...contractData,
      id: `cont-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allContracts = StorageService.getContracts();
    const updated = [newContract, ...allContracts];
    StorageService.saveContracts(updated);
    setContracts(updated.filter((c) => c.projectId === currentProjectId));
  };

  const handleUpdateContract = (updatedContract: ContractorContract) => {
    const allContracts = StorageService.getContracts();
    const updated = allContracts.map((c) => (c.id === updatedContract.id ? updatedContract : c));
    StorageService.saveContracts(updated);
    setContracts(updated.filter((c) => c.projectId === currentProjectId));
  };

  const handleDeleteContract = (id: string) => {
    const allContracts = StorageService.getContracts();
    const updated = allContracts.filter((c) => c.id !== id);
    StorageService.saveContracts(updated);
    setContracts(updated.filter((c) => c.projectId === currentProjectId));
  };

  // Handlers for Estimates
  const handleAddEstimate = (estimateData: Omit<CostEstimate, 'id' | 'createdAt'>) => {
    const newEstimate: CostEstimate = {
      ...estimateData,
      id: `est-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allEstimates = StorageService.getEstimates();
    const updated = [newEstimate, ...allEstimates];
    StorageService.saveEstimates(updated);
    setEstimates(updated.filter((e) => e.projectId === currentProjectId));
  };

  const handleUpdateEstimate = (updatedEstimate: CostEstimate) => {
    const allEstimates = StorageService.getEstimates();
    const updated = allEstimates.map((e) => (e.id === updatedEstimate.id ? updatedEstimate : e));
    StorageService.saveEstimates(updated);
    setEstimates(updated.filter((e) => e.projectId === currentProjectId));
  };

  const handleDeleteEstimate = (id: string) => {
    const allEstimates = StorageService.getEstimates();
    const updated = allEstimates.filter((e) => e.id !== id);
    StorageService.saveEstimates(updated);
    setEstimates(updated.filter((e) => e.projectId === currentProjectId));
  };

  const handleConvertEstimateToContract = (
    contractData: Omit<ContractorContract, 'id' | 'createdAt'>,
    estimateId: string
  ) => {
    // 1. Add new contract
    handleAddContract(contractData);
    // 2. Remove converted estimate
    handleDeleteEstimate(estimateId);
  };

  // Handlers for Consultants
  const handleAddConsultant = (data: Omit<PlannerConsultant, 'id' | 'createdAt'>) => {
    const newConsultant: PlannerConsultant = {
      ...data,
      id: `cons-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allConsultants = StorageService.getConsultants();
    const updated = [newConsultant, ...allConsultants];
    StorageService.saveConsultants(updated);
    setConsultants(updated.filter((c) => c.projectId === currentProjectId));
  };

  const handleUpdateConsultant = (updated: PlannerConsultant) => {
    const allConsultants = StorageService.getConsultants();
    const list = allConsultants.map((c) => (c.id === updated.id ? updated : c));
    StorageService.saveConsultants(list);
    setConsultants(list.filter((c) => c.projectId === currentProjectId));
  };

  const handleDeleteConsultant = (id: string) => {
    const allConsultants = StorageService.getConsultants();
    const updated = allConsultants.filter((c) => c.id !== id);
    StorageService.saveConsultants(updated);
    setConsultants(updated.filter((c) => c.projectId === currentProjectId));
  };

  // Handlers for Tasks
  const handleAddTask = (data: Omit<UrgentTask, 'id' | 'createdAt'>) => {
    const newTask: UrgentTask = {
      ...data,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allTasks = StorageService.getTasks();
    const updated = [newTask, ...allTasks];
    StorageService.saveTasks(updated);
    setTasks(updated.filter((t) => t.projectId === currentProjectId));
  };

  const handleUpdateTask = (updated: UrgentTask) => {
    const allTasks = StorageService.getTasks();
    const list = allTasks.map((t) => (t.id === updated.id ? updated : t));
    StorageService.saveTasks(list);
    setTasks(list.filter((t) => t.projectId === currentProjectId));
  };

  const handleDeleteTask = (id: string) => {
    const allTasks = StorageService.getTasks();
    const updated = allTasks.filter((t) => t.id !== id);
    StorageService.saveTasks(updated);
    setTasks(updated.filter((t) => t.projectId === currentProjectId));
  };

  // Handlers for Documents
  const handleAddDocument = (data: Omit<ProjectDocument, 'id' | 'uploadedAt'>) => {
    const newDoc: ProjectDocument = {
      ...data,
      id: `doc-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    const allDocs = StorageService.getDocuments();
    const updated = [newDoc, ...allDocs];
    StorageService.saveDocuments(updated);
    setDocuments(updated.filter((d) => d.projectId === currentProjectId));
  };

  const handleDeleteDocument = (id: string) => {
    const allDocs = StorageService.getDocuments();
    const updated = allDocs.filter((d) => d.id !== id);
    StorageService.saveDocuments(updated);
    setDocuments(updated.filter((d) => d.projectId === currentProjectId));
  };

  // Handlers for Timeline Items (Schedule & Gantt)
  const handleAddTimelineItem = (data: Omit<TimelineItem, 'id'>) => {
    const newItem: TimelineItem = {
      ...data,
      id: `tl-${Date.now()}`,
    };
    const allItems = StorageService.getTimelineItems();
    const updated = [newItem, ...allItems];
    StorageService.saveTimelineItems(updated);
    setTimelineItems(updated.filter((t) => t.projectId === currentProjectId));
  };

  const handleUpdateTimelineItem = (updatedItem: TimelineItem) => {
    const allItems = StorageService.getTimelineItems();
    const list = allItems.map((t) => (t.id === updatedItem.id ? updatedItem : t));
    StorageService.saveTimelineItems(list);
    setTimelineItems(list.filter((t) => t.projectId === currentProjectId));
  };

  const handleDeleteTimelineItem = (id: string) => {
    const allItems = StorageService.getTimelineItems();
    const updated = allItems.filter((t) => t.id !== id);
    StorageService.saveTimelineItems(updated);
    setTimelineItems(updated.filter((t) => t.projectId === currentProjectId));
  };

  const handleResetData = () => {
    if (window.confirm('האם אתה בטוח שברצונך לאפס ולמחוק את כל הפרויקטים והנתונים כדי להישאר עם מערכת נקייה לחלוטין?')) {
      StorageService.resetAllData();
      setProjects([]);
      setCurrentProjectId('');
      setContracts([]);
      setEstimates([]);
      setPlans([]);
      setConsultants([]);
      setTasks([]);
      setDocuments([]);
      setTimelineItems([]);
    }
  };

  const handleDeleteProject = (projectId: string) => {
    const projToDelete = projects.find((p) => p.id === projectId);
    const projName = projToDelete?.name || 'הפרויקט';
    if (window.confirm(`האם אתה בטוח שברצונך למחוק את "${projName}" ואת כל הנתונים שלו?`)) {
      const remaining = StorageService.deleteProject(projectId);
      setProjects(remaining);
      const nextId = StorageService.getCurrentProjectId();
      setCurrentProjectId(nextId);
      if (nextId) {
        handleSelectProject(nextId);
      } else {
        setContracts([]);
        setEstimates([]);
        setPlans([]);
        setConsultants([]);
        setTasks([]);
        setDocuments([]);
        setTimelineItems([]);
      }
    }
  };

  const handleCreateDefaultCleanProject = () => {
    const cleanProject: Project = {
      id: `proj-${Date.now()}`,
      name: 'הפרויקט שלי',
      code: 'PRJ-01',
      location: 'ישראל',
      clientName: 'מזמין הפרויקט',
      description: 'פרויקט חדש ונקי להזנת תוכניות, חוזים ועלויות',
      targetBudget: 10000000,
      contingencyBudget: 500000,
      startDate: new Date().toISOString().split('T')[0],
      estimatedEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'planning',
      managerName: '',
      inspectorName: '',
    };
    handleCreateProject(cleanProject);
  };

  const handleNavigateFromBudget = (tab: ActiveTab, category?: TradeCategory) => {
    setNavCategoryFilter(category);
    setActiveTab(tab);
  };

  const missingPlansCount = plans.filter((p) => p.isMissing).length;
  const urgentTasksCount = tasks.filter((t) => t.priority === 'urgent' && t.status !== 'completed').length;
  const criticalMissingPlans = plans.filter((p) => p.status === 'missing_critical');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* Top Header & Navigation */}
      <Header
        currentTab={activeTab}
        onTabChange={(tab) => {
          setNavCategoryFilter(undefined);
          setActiveTab(tab);
        }}
        projects={projects}
        currentProject={currentProject}
        onSelectProject={handleSelectProject}
        onOpenNewProject={() => {
          setProjectToEdit(null);
          setIsProjectModalOpen(true);
        }}
        onEditProject={() => {
          setProjectToEdit(currentProject);
          setIsProjectModalOpen(true);
        }}
        onDeleteProject={handleDeleteProject}
        onOpenPrintReport={() => setIsPrintReportModalOpen(true)}
        onResetData={handleResetData}
        onOpenSyncBackup={() => setIsSyncBackupModalOpen(true)}
        missingPlansCount={missingPlansCount}
        urgentTasksCount={urgentTasksCount}
      />

      {/* Main Workspace Viewport */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 ${isPrintReportModalOpen ? 'no-print' : ''}`}>
        {/* Mobile PWA Install Banner */}
        <PWAInstallButton variant="banner" className="mb-4 sm:hidden" />

        {projects.length === 0 || !currentProject ? (
          <div className="py-12 sm:py-20 flex flex-col items-center justify-center text-center max-w-xl mx-auto px-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-6 shadow-xl shadow-amber-500/5">
              <Building2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">
              המערכת נקייה ומוכנה להזנת נתונים
            </h2>
            <p className="text-sm text-slate-400 mb-8 leading-relaxed">
              כל פרויקטי הדוגמה נמחקו ואופסו בהצלחה. כעת תוכל להקים את הפרויקט שלך, להגדיר תקציב יעד, ולהזין תוכניות, חוזים, אומדנים ומשימות.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center">
              <button
                onClick={() => {
                  setProjectToEdit(null);
                  setIsProjectModalOpen(true);
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" />
                הקם פרויקט חדש עכשיו
              </button>
              <button
                onClick={handleCreateDefaultCleanProject}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <FolderPlus className="w-4 h-4 text-amber-400" />
                הקם פרויקט בסיסי בלחיצה
              </button>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'budget' && (
              <BudgetReport
                project={currentProject}
                reportData={reportData}
                contracts={contracts}
                estimates={estimates}
                onNavigateToTab={handleNavigateFromBudget}
                onOpenNewContract={() => setActiveTab('contracts')}
                onOpenNewEstimate={() => setActiveTab('estimates')}
                onOpenEditProject={() => {
                  setProjectToEdit(currentProject);
                  setIsProjectModalOpen(true);
                }}
                onOpenPrintReport={() => setIsPrintReportModalOpen(true)}
                onUpdateCategoryAllocation={handleUpdateCategoryAllocation}
                onUpdateProject={handleUpdateProject}
              />
            )}

            {activeTab === 'schedule' && (
              <ScheduleManager
                project={currentProject}
                timelineItems={timelineItems}
                budgetTotals={reportData.totals}
                onAddTimelineItem={handleAddTimelineItem}
                onUpdateTimelineItem={handleUpdateTimelineItem}
                onDeleteTimelineItem={handleDeleteTimelineItem}
              />
            )}

            {activeTab === 'plans' && (
              <PlansManager
                project={currentProject}
                plans={plans}
                onAddPlan={handleAddPlan}
                onUpdatePlan={handleUpdatePlan}
                onDeletePlan={handleDeletePlan}
              />
            )}

            {activeTab === 'contracts' && (
              <ContractsManager
                project={currentProject}
                contracts={contracts}
                onAddContract={handleAddContract}
                onUpdateContract={handleUpdateContract}
                onDeleteContract={handleDeleteContract}
                initialCategoryFilter={navCategoryFilter}
              />
            )}

            {activeTab === 'estimates' && (
              <EstimatesManager
                project={currentProject}
                estimates={estimates}
                onAddEstimate={handleAddEstimate}
                onUpdateEstimate={handleUpdateEstimate}
                onDeleteEstimate={handleDeleteEstimate}
                onConvertToContract={handleConvertEstimateToContract}
                initialCategoryFilter={navCategoryFilter}
              />
            )}

            {activeTab === 'consultants' && (
              <ConsultantsManager
                project={currentProject}
                consultants={consultants}
                onAddConsultant={handleAddConsultant}
                onUpdateConsultant={handleUpdateConsultant}
                onDeleteConsultant={handleDeleteConsultant}
              />
            )}

            {activeTab === 'tasks' && (
              <TasksManager
                project={currentProject}
                tasks={tasks}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {activeTab === 'documents' && (
              <DocumentsManager
                project={currentProject}
                documents={documents}
                onAddDocument={handleAddDocument}
                onDeleteDocument={handleDeleteDocument}
              />
            )}
          </>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="no-print border-t border-slate-900 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {currentProject ? `${currentProject.name} · קוד פרויקט ${currentProject.code || 'ללא קוד'} · מנהל פרויקט: ${currentProject.managerName || 'טרם הוגדר'}` : 'IDEAL · ניהול פרויקטי בנייה ותקציב'}
          </span>
          <span className="font-mono text-[11px] text-slate-600">
            IDEAL © {new Date().getFullYear()} · מערכת בקרה תקציבית והנדסית שוטפת
          </span>
        </div>
      </footer>

      {/* Printable Report Modal */}
      <PrintableReportModal
        isOpen={isPrintReportModalOpen}
        onClose={() => setIsPrintReportModalOpen(false)}
        project={currentProject}
        reportData={reportData}
        contracts={contracts}
        estimates={estimates}
        missingPlans={criticalMissingPlans}
        urgentTasks={tasks.filter((t) => t.priority === 'urgent')}
        allTasks={tasks}
        timelineItems={timelineItems}
      />

      {/* Project Modal (Create / Edit) */}
      <NewProjectModal
        isOpen={isProjectModalOpen}
        projectToEdit={projectToEdit}
        onClose={() => {
          setIsProjectModalOpen(false);
          setProjectToEdit(null);
        }}
        onSave={(proj) => {
          if (projectToEdit) {
            handleUpdateProject(proj);
          } else {
            handleCreateProject(proj);
          }
        }}
      />

      {/* Sync & Backup Modal */}
      <SyncBackupModal
        isOpen={isSyncBackupModalOpen}
        onClose={() => setIsSyncBackupModalOpen(false)}
        onDataRestored={() => {
          const loadedProjects = StorageService.getProjects();
          const activeId = StorageService.getCurrentProjectId();
          setProjects(loadedProjects);
          setCurrentProjectId(activeId);
          setContracts(StorageService.getContracts(activeId));
          setEstimates(StorageService.getEstimates(activeId));
          setPlans(StorageService.getPlans(activeId));
          setConsultants(StorageService.getConsultants(activeId));
          setTasks(StorageService.getTasks(activeId));
          setDocuments(StorageService.getDocuments(activeId));
          setTimelineItems(StorageService.getTimelineItems(activeId));
        }}
      />

      {/* Offline Status Indicator */}
      <OfflineIndicator />
    </div>
  );
}
```

---

### 19. `src/components/ErrorBoundary.tsx`

```tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in IDEAL app:', error, errorInfo);
  }

  private handleReset = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // Ignore cleanup errors and force reload
    }
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              התרחשה שגיאה בעת טעינת התצוגה
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              הנתונים שלך שמורים ומאובטחים. לחץ על הכפתור למטה כדי לרענן את התצוגה ולנקות מטמון ישן.
            </p>
            {this.state.error?.message && (
              <div
                dir="ltr"
                className="p-2.5 bg-slate-950 rounded-lg text-[11px] font-mono text-rose-400/90 overflow-x-auto text-left"
              >
                {this.state.error.message}
              </div>
            )}
            <button
              onClick={this.handleReset}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              נקה מטמון ורענן תצוגה
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

### 20. `src/components/Header.tsx`

```tsx
import React from 'react';
import {
  Building2,
  PieChart,
  Layers,
  FileCheck2,
  Calculator,
  Users2,
  CheckSquare2,
  FolderOpen,
  Printer,
  Plus,
  ChevronDown,
  RotateCcw,
  Calendar,
  Trash2,
  ArrowLeftRight,
  Pencil,
} from 'lucide-react';
import { Project } from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { IdealLogoIcon } from './IdealLogo';

export type ActiveTab =
  | 'budget'
  | 'schedule'
  | 'plans'
  | 'contracts'
  | 'estimates'
  | 'consultants'
  | 'tasks'
  | 'documents';

interface HeaderProps {
  currentTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  projects: Project[];
  currentProject: Project | null;
  onSelectProject: (projectId: string) => void;
  onOpenNewProject: () => void;
  onEditProject?: () => void;
  onDeleteProject?: (projectId: string) => void;
  onOpenPrintReport: () => void;
  onResetData: () => void;
  onOpenSyncBackup: () => void;
  missingPlansCount: number;
  urgentTasksCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  projects,
  currentProject,
  onSelectProject,
  onOpenNewProject,
  onEditProject,
  onDeleteProject,
  onOpenPrintReport,
  onResetData,
  onOpenSyncBackup,
  missingPlansCount,
  urgentTasksCount,
}) => {
  const [projectDropdownOpen, setProjectDropdownOpen] = React.useState(false);

  const navItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'budget', label: 'דוח תקציבי בזמן אמת', icon: PieChart },
    { id: 'schedule', label: 'לו״ז וגאנט פרויקט', icon: Calendar },
    { id: 'plans', label: 'תוכניות (יש / חסר)', icon: Layers, badge: missingPlansCount > 0 ? missingPlansCount : undefined },
    { id: 'contracts', label: 'חוזים וקבלנים', icon: FileCheck2 },
    { id: 'estimates', label: 'אומדנים לסגירה', icon: Calculator },
    { id: 'consultants', label: 'מתכננים ויועצים', icon: Users2 },
    { id: 'tasks', label: 'משימות דחופות', icon: CheckSquare2, badge: urgentTasksCount > 0 ? urgentTasksCount : undefined },
    { id: 'documents', label: 'מסמכים וקבצים', icon: FolderOpen },
  ];

  return (
    <header className="no-print sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      {/* Top Bar Contract: 3 zones */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 h-16">
        {/* Zone 1: Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="shrink-0 flex items-center justify-center">
            <IdealLogoIcon className="w-10 h-10 shadow-lg shadow-amber-500/10" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-wider text-white whitespace-nowrap block leading-none font-mono">
              IDEAL
            </span>
            <span className="text-[10px] font-semibold text-amber-400 tracking-wider leading-tight mt-0.5">
              ניהול ופיקוח פרויקטים
            </span>
          </div>
        </div>

        {/* Zone 2: Project Switcher & Edit */}
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <button
              onClick={() => {
                if (projects.length === 0) {
                  onOpenNewProject();
                } else {
                  setProjectDropdownOpen(!projectDropdownOpen);
                }
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-slate-600 text-xs font-medium text-slate-200 transition-colors"
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${currentProject ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span className="max-w-[140px] sm:max-w-[220px] truncate">
                {currentProject ? currentProject.name : 'הקם פרויקט חדש +'}
              </span>
              {currentProject && (
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-medium hidden sm:inline border ${
                    currentProject.isVatIncluded
                      ? 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                  }`}
                >
                  {currentProject.isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

          {projectDropdownOpen && (
            <div className="absolute left-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-lg shadow-xl py-1 z-50">
              <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800 flex items-center justify-between">
                <span>בחר פרויקט לניהול</span>
                <span className="text-[10px] text-slate-500 font-mono font-normal">{projects.length} פרויקטים</span>
              </div>
              <div className="max-h-60 overflow-y-auto py-1">
                {projects.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">אין פרויקטים במערכת</div>
                ) : (
                  projects.map((p) => (
                    <div
                      key={p.id}
                      className={`group flex items-center justify-between px-3 py-2 text-xs hover:bg-slate-800 transition-colors ${
                        p.id === currentProject?.id ? 'bg-amber-500/10 text-amber-300 font-semibold' : 'text-slate-300'
                      }`}
                    >
                      <button
                        onClick={() => {
                          onSelectProject(p.id);
                          setProjectDropdownOpen(false);
                        }}
                        className="flex-1 text-right flex flex-col gap-0.5 truncate"
                      >
                        <span className="truncate">{p.name}</span>
                        <span className="text-[10px] text-slate-500 truncate">{p.location || p.clientName || 'ללא מיקום'}</span>
                      </button>
                      {onDeleteProject && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteProject(p.id);
                          }}
                          title="מחק פרויקט זה"
                          className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-70 group-hover:opacity-100 transition-all mr-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
              <div className="p-2 border-t border-slate-800">
                <button
                  onClick={() => {
                    setProjectDropdownOpen(false);
                    onOpenNewProject();
                  }}
                  className="w-full py-1.5 px-3 rounded bg-amber-500 hover:bg-amber-400 text-xs text-slate-950 font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  הקמת פרויקט חדש
                </button>
              </div>
            </div>
          )}
        </div>

        {currentProject && onEditProject && (
          <button
            onClick={onEditProject}
            title="ערוך תקציב יעד ופרטי פרויקט"
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-amber-400 text-slate-400 hover:text-amber-400 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton variant="header" />

          <button
            onClick={onOpenSyncBackup}
            title="סנכרון והעברת נתונים בין המחשב לטלפון"
            className="p-2 text-slate-300 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors text-xs flex items-center gap-1.5 border border-slate-700/60"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden xl:inline text-xs font-medium">סנכרון והעברה</span>
          </button>

          <button
            onClick={onResetData}
            title="איפוס וניקוי כל הנתונים והפרויקטים"
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden lg:inline text-xs">איפוס וניקוי נתונים</span>
          </button>

          <button
            onClick={onOpenPrintReport}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">דוח מנהלים (PDF)</span>
            <span className="sm:hidden">דוח</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-bar / Tabs */}
      <div className="border-t border-slate-800/80 bg-slate-950/60 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 sm:gap-2 py-1.5 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      item.id === 'plans' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
```

---

### 21. `src/components/IdealLogo.tsx`

```tsx
import React from 'react';

interface IdealLogoProps {
  className?: string;
  size?: number;
}

export const IdealLogoIcon: React.FC<IdealLogoProps> = ({ className = 'w-9 h-9', size = 36 }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Amber / Gold gradient */}
        <linearGradient id="idealGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="40%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>

        {/* Blueprint Cyan / Sky gradient */}
        <linearGradient id="idealCyan" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="60%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>

        {/* Deep Slate structure facet */}
        <linearGradient id="idealDark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        {/* Subtle glow filter */}
        <filter id="idealGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#f59e0b" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Rounded container with dark slate fill & subtle border */}
      <rect x="2" y="2" width="44" height="44" rx="10" fill="url(#idealDark)" stroke="#334155" strokeWidth="1.5" />

      {/* Geometric 'I' Architectural Tower Logo */}
      {/* Top Cap / Beam */}
      <path
        d="M12 11h24v4.5H12z"
        fill="url(#idealGold)"
        filter="url(#idealGlow)"
        rx="2"
      />

      {/* Isometric left column facet */}
      <path
        d="M19 18h5v12h-5z"
        fill="url(#idealCyan)"
      />

      {/* Isometric right column facet with gold accent */}
      <path
        d="M24 18h5v12h-5z"
        fill="url(#idealGold)"
      />

      {/* Architectural Cross Beams / Milestone Level lines */}
      <line x1="16" y1="21.5" x2="32" y2="21.5" stroke="#f8fafc" strokeWidth="1" strokeOpacity="0.8" />
      <line x1="16" y1="26.5" x2="32" y2="26.5" stroke="#f8fafc" strokeWidth="1" strokeOpacity="0.8" />

      {/* Base Foundation Beam */}
      <path
        d="M12 32.5h24v4.5H12z"
        fill="url(#idealGold)"
        rx="2"
      />

      {/* Center dynamic diamond node */}
      <polygon
        points="24,22 26.5,24 24,26 21.5,24"
        fill="#ffffff"
      />
    </svg>
  );
};

export const IdealBrandText: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`flex flex-col ${className}`}>
      <span className="text-xl font-black tracking-wider text-white whitespace-nowrap block leading-none font-mono">
        IDEAL
      </span>
      <span className="text-[9px] font-bold tracking-widest text-amber-400 uppercase leading-tight mt-0.5">
        ניהול ופיקוח פרויקטים
      </span>
    </div>
  );
};
```

---

### 22. `src/components/PWAInstallButton.tsx`

```tsx
import React, { useState } from 'react';
import {
  Smartphone,
  Monitor,
  Download,
  Share,
  PlusSquare,
  X,
  Check,
  ExternalLink,
  Copy,
  CheckCheck,
  Laptop,
  WifiOff,
  HelpCircle,
} from 'lucide-react';
import { usePWAInstall, PlatformType } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { IdealLogoIcon } from './IdealLogo';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner' | 'card';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  className = '',
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isAndroid,
    isDesktop,
    isInIframe,
    detectedPlatform,
    install,
  } = usePWAInstall();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PlatformType>(detectedPlatform);
  const [copied, setCopied] = useState(false);

  // Sync tab with detected platform if modal opens
  const openModal = (defaultTab?: PlatformType) => {
    setActiveTab(defaultTab || detectedPlatform);
    setIsModalOpen(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
      const textArea = document.createElement('textarea');
      textArea.value = window.location.href;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleOpenInNewTab = () => {
    window.open(window.location.href, '_blank', 'noopener,noreferrer');
  };

  const handleDirectInstall = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (!outcome) {
        openModal();
      }
    } else {
      openModal();
    }
  };

  // If already running installed in standalone mode
  if (isInstalled) {
    if (variant === 'banner') return null;
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
        <Check className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">IDEAL מותקנת במכשיר</span>
      </div>
    );
  }

  // Header Button Variant
  if (variant === 'header') {
    return (
      <>
        <div className="flex items-center gap-1">
          <button
            onClick={handleDirectInstall}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-amber-600/20 hover:from-amber-500/30 hover:to-amber-600/30 text-amber-300 border border-amber-500/40 text-xs font-semibold shadow-sm transition-all whitespace-nowrap active:scale-95 ${className}`}
            title="התקנת IDEAL כאפליקציה למחשב או לטלפון אנדרואיד"
          >
            {isDesktop ? (
              <Monitor className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span className="hidden md:inline">
              {isInstallable ? 'התקן אפליקציה' : isDesktop ? 'התקנה למחשב' : 'התקן באנדרואיד'}
            </span>
            <span className="md:hidden">התקנה</span>
            <Download className="w-3 h-3 text-amber-400 opacity-80" />
          </button>

          <button
            onClick={() => openModal()}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-800 transition-colors"
            title="מדריך הורדה והתקנה למחשב ולאנדרואיד"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Unified Installation Modal */}
        {isModalOpen && (
          <InstallModal
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isInstallable={isInstallable}
            isInIframe={isInIframe}
            copied={copied}
            onClose={() => setIsModalOpen(false)}
            onDirectInstall={handleDirectInstall}
            onCopyLink={handleCopyLink}
            onOpenInNewTab={handleOpenInNewTab}
          />
        )}
      </>
    );
  }

  // Mobile Floating / Banner Variant
  return (
    <>
      <div
        className={`p-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 border border-amber-500/30 flex items-center justify-between gap-3 text-xs shadow-lg ${className}`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-sm">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-white text-xs sm:text-sm">
              התקנת IDEAL במחשב או בטלפון
            </div>
            <div className="text-[11px] text-slate-400">
              פועל כאפליקציה עצמאית ומהירה, עם אייקון על מסך הבית ותמיכה במצב לא מקוון
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDirectInstall}
            className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>התקנה</span>
          </button>
          <button
            onClick={() => openModal()}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs"
            title="מדריך התקנה מלא"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isModalOpen && (
        <InstallModal
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isInstallable={isInstallable}
          isInIframe={isInIframe}
          copied={copied}
          onClose={() => setIsModalOpen(false)}
          onDirectInstall={handleDirectInstall}
          onCopyLink={handleCopyLink}
          onOpenInNewTab={handleOpenInNewTab}
        />
      )}
    </>
  );
};

interface InstallModalProps {
  activeTab: PlatformType;
  setActiveTab: (tab: PlatformType) => void;
  isInstallable: boolean;
  isInIframe: boolean;
  copied: boolean;
  onClose: () => void;
  onDirectInstall: () => void;
  onCopyLink: () => void;
  onOpenInNewTab: () => void;
}

const InstallModal: React.FC<InstallModalProps> = ({
  activeTab,
  setActiveTab,
  isInstallable,
  isInIframe,
  copied,
  onClose,
  onDirectInstall,
  onCopyLink,
  onOpenInNewTab,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100 space-y-4 text-right animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center font-bold">
              <IdealLogoIcon className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">הורדה והתקנה של IDEAL</h3>
              <p className="text-[11px] text-slate-400">
                התקנה כאפליקציה עצמאית במחשב (Windows/Mac) או בטלפון (אנדרואיד/iOS)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Platform Selection Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button
            onClick={() => setActiveTab('desktop')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'desktop'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Laptop className="w-4 h-4" />
            <span>מחשב (PC/Mac)</span>
          </button>

          <button
            onClick={() => setActiveTab('android')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'android'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>אנדרואיד (Android)</span>
          </button>

          <button
            onClick={() => setActiveTab('ios')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'ios'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Share className="w-4 h-4" />
            <span>אייפון (iOS)</span>
          </button>
        </div>

        {/* Tab 1: Desktop (PC / Windows / Mac) */}
        {activeTab === 'desktop' && (
          <div className="space-y-3.5 text-xs text-slate-300">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                <Download className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <strong className="text-white block">שיטה 1: דרך שורת הכתובת בדפדפן (Chrome / Edge)</strong>
                <p className="text-slate-300 leading-relaxed">
                  הבט בקצה <strong>שורת הכתובת (URL)</strong> למעלה. בצד שמאל/ימין יופיע אייקון של{' '}
                  <strong>מחשב עם חץ למטה 💻⬇️</strong> או סמל <strong>"+"</strong>.
                </p>
                <p className="text-amber-300/90 font-medium">
                  לחץ על האייקון ➔ בחר <strong>"התקן"</strong> (Install). האפליקציה תותקן מיד על המחשב עם קיצור דרך בשולחן העבודה!
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Monitor className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <strong className="text-white block">שיטה 2: דרך תפריט הדפדפן (3 נקודות ⋮)</strong>
                <p className="text-slate-300 leading-relaxed">
                  1. לחץ על תפריט 3 הנקודות <strong>(⋮)</strong> בפינה העליונה של Chrome או Edge.
                </p>
                <p className="text-slate-300 leading-relaxed">
                  2. בחר <strong>"שמור ושתף"</strong> (Cast, save and share) ➔ לחץ על <strong>"התקנת IDEAL..."</strong>.
                </p>
              </div>
            </div>

            {isInIframe && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <ExternalLink className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>נמצא בתוך חלונית התצוגה?</span>
                </div>
                <p className="text-[11px] text-amber-200/80 leading-relaxed">
                  דפדפנים מציגים את כפתור ההתקנה בשורת הכתובת רק כאשר האתר פתוח ישירות בכרטיסייה נפרדת.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={onOpenInNewTab}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    פתח בלשונית נפרדת להתקנה
                  </button>
                  <button
                    onClick={onCopyLink}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs flex items-center gap-1.5 transition-colors"
                  >
                    {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'הקישור הועתק!' : 'העתק כתובת'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Android */}
        {activeTab === 'android' && (
          <div className="space-y-3.5 text-xs text-slate-300">
            {isInstallable && (
              <button
                onClick={onDirectInstall}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 active:scale-[0.99] transition-all"
              >
                <Download className="w-4 h-4" />
                לחץ כאן להתקנה ישירה באנדרואיד
              </button>
            )}

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                1
              </div>
              <div>
                <strong className="text-white block mb-0.5">פתיחה ב-Google Chrome בנייד</strong>
                <span className="leading-relaxed">
                  פתח את הקישור בדפדפן Chrome במכשיר האנדרואיד שלך (ניתן להעתיק את הקישור למטה).
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                2
              </div>
              <div>
                <strong className="text-white block mb-0.5">תפריט הדפדפן (3 נקודות ⋮)</strong>
                <span className="leading-relaxed">
                  לחץ על תפריט 3 הנקודות <strong>(⋮)</strong> בפינה העליונה של המסך בדפדפן.
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                3
              </div>
              <div>
                <strong className="text-white block mb-0.5">בחירת "התקנת אפליקציה"</strong>
                <span className="leading-relaxed">
                  בחר באפשרות <strong>"התקנת אפליקציה"</strong> (או "הוסף למסך הבית") ולחץ <strong>"התקן"</strong>.
                  האפליקציה תותקן עם סמל IDEAL ותפתח במסך מלא בדיוק כמו אפליקציה מ-Google Play!
                </span>
              </div>
            </div>

            {/* Quick Share / Copy URL button */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
              <div className="truncate">
                <span className="text-[11px] text-slate-400 block">קישור ישיר לפתיחה באנדרואיד:</span>
                <span className="font-mono text-[10px] text-slate-300 truncate block dir-ltr text-left">
                  {window.location.href}
                </span>
              </div>
              <button
                onClick={onCopyLink}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors shadow-sm"
              >
                {copied ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'הועתק!' : 'העתק קישור'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: iOS */}
        {activeTab === 'ios' && (
          <div className="space-y-3 text-xs text-slate-300">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                <Share className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block mb-0.5">שלב 1: פתח ב-Safari ולחץ 'שתף'</strong>
                <span>בסרגל התחתון של דפדפן Safari לחץ על כפתור השיתוף (ריבוע עם חץ כלפי מעלה).</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <PlusSquare className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block mb-0.5">שלב 2: 'הוסף למסך הבית'</strong>
                <span>גלול מעט מטה ובחר באפשרות <strong>"הוסף למסך הבית" (Add to Home Screen)</strong>.</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block mb-0.5">שלב 3: אישור</strong>
                <span>לחץ על <strong>"הוסף"</strong> בפינה העליונה. אייקון IDEAL יתווסף למסך הבית של האייפון.</span>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500">
            IDEAL פועלת גם במצב ללא אינטרנט (Offline) ושומרת את כל הנתונים במכשיר
          </span>
          <button
            onClick={onClose}
            className="py-2 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors shrink-0"
          >
            סגור
          </button>
        </div>
      </div>
    </div>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-xl border border-amber-400 animate-bounce">
      <WifiOff className="w-4 h-4 text-slate-950" />
      <span>מצב לא מקוון (Offline) — הנתונים שמורים וזמינים לעבודה</span>
    </div>
  );
};
```

---

### 23. `src/components/BudgetReport.tsx`

```tsx
import React, { useState } from 'react';
import {
  TrendingUp,
  AlertOctagon,
  FileSpreadsheet,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Briefcase,
  ChevronRight,
  ChevronDown,
  FileCheck2,
  Calculator,
  Pencil,
  X,
  Percent,
  Coins,
  ShieldAlert,
  ArrowDownRight,
  Printer,
} from 'lucide-react';
import { Project, BudgetSummaryItem, TradeCategory, ContractorContract, CostEstimate } from '../types';
import { formatCurrency, formatPercent, formatDate } from '../utils/formatters';
import { calculateVat } from '../utils/vat';

interface BudgetReportProps {
  project: Project;
  reportData: {
    items: BudgetSummaryItem[];
    totals: any;
  };
  contracts?: ContractorContract[];
  estimates?: CostEstimate[];
  onNavigateToTab: (tab: any, categoryFilter?: TradeCategory) => void;
  onOpenNewContract: () => void;
  onOpenNewEstimate: () => void;
  onOpenEditProject?: () => void;
  onOpenPrintReport?: () => void;
  onUpdateCategoryAllocation?: (category: string, amount: number) => void;
  onUpdateProject?: (project: Project) => void;
}

export const BudgetReport: React.FC<BudgetReportProps> = ({
  project,
  reportData,
  contracts = [],
  estimates = [],
  onNavigateToTab,
  onOpenNewContract,
  onOpenNewEstimate,
  onOpenEditProject,
  onOpenPrintReport,
  onUpdateCategoryAllocation,
  onUpdateProject,
}) => {
  const { items, totals } = reportData;
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'warning' | 'over_budget' | 'within_budget'>('all');
  const [showVatColumns, setShowVatColumns] = useState(false);
  const [isEditingVatRate, setIsEditingVatRate] = useState(false);
  const [customVatRate, setCustomVatRate] = useState(project.vatRate ?? 18);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleCategoryExpand = (cat: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (expandedCategories.size === items.length) {
      setExpandedCategories(new Set());
    } else {
      setExpandedCategories(new Set(items.map((i) => i.category)));
    }
  };

  // Allocation Modal State
  const [allocationModalCategory, setAllocationModalCategory] = useState<string | null>(null);
  const [allocationInputAmount, setAllocationInputAmount] = useState<number>(0);

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExportCsv = () => {
    const headers = ['קטגוריה', 'תקציב יעד מוקצה', 'חוזים חתומים', 'חריגות מאושרות', 'סה״כ התחייבות', 'שולם בפועל', 'אומדן יתרה', 'צפי לסיום', 'סטייה תקציבית'];
    const rows = filteredItems.map((it) => [
      `"${it.category}"`,
      it.targetBudget > 0 ? it.targetBudget : 'לא הוקצה',
      it.signedContractsTotal,
      it.approvedChangesTotal,
      it.totalCommitted,
      it.paidToDate,
      it.pendingEstimatesTotal,
      it.forecastTotal,
      it.targetBudget > 0 ? it.variance : '-',
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `בקרה_תקציבית_${project.name}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const vatRate = Number(project.vatRate ?? 18);

  // Helper to calculate VAT breakdown strictly adhering to project.isVatIncluded
  const getVatBreakdown = (amount: number) => {
    return calculateVat(amount, Boolean(project.isVatIncluded), vatRate);
  };

  const handleUpdateVatRate = (newRate: number) => {
    if (newRate < 0 || newRate > 100) return;
    setCustomVatRate(newRate);
    if (onUpdateProject) {
      onUpdateProject({
        ...project,
        vatRate: newRate,
      });
    }
    setIsEditingVatRate(false);
  };

  const handleToggleVatIncluded = () => {
    if (onUpdateProject) {
      onUpdateProject({
        ...project,
        isVatIncluded: !project.isVatIncluded,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>דוח סיכום תקציבי בזמן אמת</span>
            <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
              חישוב חי
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב שוטף: תקציב מאושר מול חוזים סגורים, תשלומים שבוצעו, רזרבת בצ״מ וחישובי מע״מ אוטומטיים.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onOpenEditProject && (
            <button
              onClick={onOpenEditProject}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
              title="ערוך תקציב יעד, בצ״מ ופרטי הפרויקט"
            >
              <Pencil className="w-3.5 h-3.5 text-amber-400" />
              ערוך תקציב ופרויקט
            </button>
          )}
          <button
            onClick={onOpenNewContract}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            הוסף חוזה סגור
          </button>
          <button
            onClick={onOpenNewEstimate}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-blue-400" />
            הוסף אומדן חדש
          </button>
          <button
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            ייצוא Excel
          </button>
          {onOpenPrintReport && (
            <button
              onClick={onOpenPrintReport}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
              title="הפק דוח מנהלים מפורט ומותאם אישית (הדפסה ושמירה כ-PDF)"
            >
              <Printer className="w-3.5 h-3.5" />
              דוח מנהלים (PDF)
            </button>
          )}
        </div>
      </div>

      {/* VAT Definition & Quick Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded bg-amber-500/10 text-amber-400 font-bold">
              <Percent className="w-4 h-4" />
            </span>
            <span className="font-semibold text-slate-200">הגדרת שיעור מע״מ:</span>
          </div>

          {isEditingVatRate ? (
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={customVatRate}
                onChange={(e) => setCustomVatRate(Number(e.target.value))}
                className="w-16 px-2 py-1 bg-slate-800 border border-amber-400 rounded text-center font-mono font-bold text-white text-xs"
              />
              <span className="text-slate-400">%</span>
              <button
                onClick={() => handleUpdateVatRate(customVatRate)}
                className="px-2 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] transition-colors"
              >
                שמור
              </button>
              <button
                onClick={() => setIsEditingVatRate(false)}
                className="px-2 py-1 rounded bg-slate-800 text-slate-400 hover:text-white text-[11px]"
              >
                ביטול
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono font-bold text-xs">
                {vatRate}% מע״מ
              </span>
              <button
                onClick={() => setIsEditingVatRate(true)}
                className="p-1 text-slate-400 hover:text-amber-400 transition-colors"
                title="שנה אחוז מע״מ לפרויקט"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleUpdateVatRate(18)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-colors ${
                    vatRate === 18
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  18%
                </button>
                <button
                  onClick={() => handleUpdateVatRate(17)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-colors ${
                    vatRate === 17
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  17%
                </button>
              </div>
            </div>
          )}

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          {/* Target budget VAT status note with one-click toggle */}
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <span>מצב הזנת סכומים בפרויקט:</span>
            <button
              type="button"
              onClick={handleToggleVatIncluded}
              className={`font-semibold px-2.5 py-0.5 rounded border transition-colors flex items-center gap-1.5 cursor-pointer ${
                project.isVatIncluded
                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 hover:bg-blue-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
              }`}
              title="לחץ כאן כדי להחליף האם כל הסכומים מוזנים כולל מע״מ או לפני מע״מ"
            >
              <span>{project.isVatIncluded ? '✓ סכומים מוזנים כולל מע״מ (ברוטו)' : '✓ סכומים מוזנים לפני מע״מ (נטו)'}</span>
              <span className="text-[10px] text-slate-400 underline font-normal">(לחץ להחלפה)</span>
            </button>
          </div>
        </div>

        {/* VAT Columns Toggle Button */}
        <button
          onClick={() => setShowVatColumns(!showVatColumns)}
          className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all ${
            showVatColumns
              ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
              : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700'
          }`}
        >
          <Coins className="w-3.5 h-3.5" />
          <span>{showVatColumns ? '✓ מוצגות עמודות מע״מ מלאות' : 'הצג פירוט מע״מ בטבלה (לפני מע״מ / מע״מ / כולל)'}</span>
        </button>
      </div>

      {/* Top 4 Real-time Metric Cards */}
      {(() => {
        const targetVat = getVatBreakdown(totals.targetBudget);
        const committedVat = getVatBreakdown(totals.totalCommitted);
        const paidVat = getVatBreakdown(totals.paidToDate);
        const forecastVat = getVatBreakdown(totals.totalForecast);

        return (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Target Budget & Contingency Breakdown */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 relative group">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <div className="flex items-center gap-1.5">
                    <span>תקציב יעד כולל מאושר</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-semibold border ${
                        project.isVatIncluded
                          ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {project.isVatIncluded ? 'מוזן כולל מע״מ' : 'מוזן לפני מע״מ'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {onOpenEditProject && (
                      <button
                        onClick={onOpenEditProject}
                        title="ערוך תקציב יעד ובצ״מ"
                        className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <Briefcase className="w-4 h-4 text-slate-500" />
                  </div>
                </div>
                <div className="text-2xl font-bold font-mono text-white tracking-tight">
                  {formatCurrency(totals.targetBudget)}
                </div>

                {/* VAT 3-way breakdown */}
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>לפני: <strong className="text-slate-200">{formatCurrency(targetVat.net)}</strong></span>
                  <span>·</span>
                  <span>מע״מ: <strong className="text-amber-400">{formatCurrency(targetVat.vat)}</strong></span>
                  <span>·</span>
                  <span>כולל: <strong className="text-emerald-400">{formatCurrency(targetVat.gross)}</strong></span>
                </div>

                {/* Contingency deduction breakdown */}
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <span className="flex items-center gap-1 text-amber-400/90">
                      <ShieldAlert className="w-3 h-3" />
                      רזרבת בצ״מ שמורה (מנוכה):
                    </span>
                    <span className="font-mono text-amber-300 font-semibold">
                      -{formatCurrency(totals.contingency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300 text-xs font-medium">
                    <span>תקציב נטו לעבודות (ללא בצ״מ):</span>
                    <span className="font-mono text-white font-bold">
                      {formatCurrency(totals.netBudgetBeforeContingency)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: Committed (Signed Contracts + Changes) */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>חוזים חתומים והתחייבויות</span>
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
                  {formatCurrency(totals.totalCommitted)}
                </div>

                {/* VAT 3-way breakdown */}
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>לפני: <strong className="text-slate-200">{formatCurrency(committedVat.net)}</strong></span>
                  <span>·</span>
                  <span>מע״מ: <strong className="text-amber-400">{formatCurrency(committedVat.vat)}</strong></span>
                  <span>·</span>
                  <span>כולל: <strong className="text-emerald-400">{formatCurrency(committedVat.gross)}</strong></span>
                </div>

                <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
                  <span>מתוך תקציב נטו לעבודות:</span>
                  <span className="font-mono font-semibold text-amber-300">{formatPercent(totals.commitmentPercent)}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
                  <div
                    className="bg-amber-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, totals.commitmentPercent)}%` }}
                  />
                </div>
              </div>

              {/* Card 3: Paid To Date */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>שולם בפועל לקבלנים</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
                  {formatCurrency(totals.paidToDate)}
                </div>

                {/* VAT 3-way breakdown */}
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>לפני: <strong className="text-slate-200">{formatCurrency(paidVat.net)}</strong></span>
                  <span>·</span>
                  <span>מע״מ: <strong className="text-amber-400">{formatCurrency(paidVat.vat)}</strong></span>
                  <span>·</span>
                  <span>כולל: <strong className="text-emerald-400">{formatCurrency(paidVat.gross)}</strong></span>
                </div>

                <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
                  <span>ביצוע כספי שולם:</span>
                  <span className="font-mono font-semibold text-emerald-300">{formatPercent(totals.executionPercent)}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, totals.executionPercent)}%` }}
                  />
                </div>
              </div>

              {/* Card 4: Forecast vs Budget (Contingency Deducted) */}
              <div
                className={`p-4 rounded-xl border ${
                  totals.isOverContingency
                    ? 'bg-rose-950/25 border-rose-800/50'
                    : totals.isOverBudget
                    ? 'bg-amber-950/25 border-amber-800/50'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>צפי סופי לסיום (חוזים + אומדנים)</span>
                  {totals.isOverContingency ? (
                    <AlertOctagon className="w-4 h-4 text-rose-400" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <div className="text-2xl font-bold font-mono text-white tracking-tight">
                  {formatCurrency(totals.totalForecast)}
                </div>

                {/* VAT 3-way breakdown */}
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>לפני: <strong className="text-slate-200">{formatCurrency(forecastVat.net)}</strong></span>
                  <span>·</span>
                  <span>מע״מ: <strong className="text-amber-400">{formatCurrency(forecastVat.vat)}</strong></span>
                  <span>·</span>
                  <span>כולל: <strong className="text-emerald-400">{formatCurrency(forecastVat.gross)}</strong></span>
                </div>

                {/* Contingency-deducted remaining balance */}
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300 font-medium text-[11px]">
                      יתרה פנויה (בניכוי בצ״מ):
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        totals.remainingBudgetNet >= 0
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                      title={`תקציב נטו (${formatCurrency(totals.netBudgetBeforeContingency)}) פחות צפי (${formatCurrency(totals.totalForecast)})`}
                    >
                      {totals.remainingBudgetNet >= 0
                        ? `+${formatCurrency(totals.remainingBudgetNet)}`
                        : `-${formatCurrency(Math.abs(totals.remainingBudgetNet))}`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>יתרה כוללת (כולל בצ״מ):</span>
                    <span
                      className={`font-mono font-semibold ${
                        totals.remainingBudgetWithContingency >= 0
                          ? 'text-slate-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {totals.remainingBudgetWithContingency >= 0
                        ? formatCurrency(totals.remainingBudgetWithContingency)
                        : `חריגה של ${formatCurrency(Math.abs(totals.remainingBudgetWithContingency))}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick 3-Block VAT Overview Banner */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800/90">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-white text-sm">
                    סיכום כספי כולל: לפני מע״מ, סכום מע״מ ({vatRate}%) וסכום כולל מע״מ
                  </span>
                </div>
                <span className="text-slate-400 text-[11px]">
                  הסכומים המוזנים מחושבים כ-{project.isVatIncluded ? 'כולל מע״מ (ערך ברוטו)' : 'לפני מע״מ (ערך נטו)'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3">
                {/* Box 1: Before VAT */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <div className="text-[11px] text-slate-400 mb-1 font-medium">1. סה״כ צפי לפני מע״מ (ערך נטו)</div>
                  <div className="text-lg font-bold font-mono text-slate-200">
                    {formatCurrency(forecastVat.net)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                    <span>חוזים והתחייבויות נטו:</span>
                    <span className="font-mono text-slate-300">{formatCurrency(committedVat.net)}</span>
                  </div>
                </div>

                {/* Box 2: VAT Amount */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <div className="text-[11px] text-amber-400 mb-1 font-medium">2. סה״כ סכום מע״מ ({vatRate}%)</div>
                  <div className="text-lg font-bold font-mono text-amber-400">
                    +{formatCurrency(forecastVat.vat)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                    <span>מע״מ חוזים חתומים:</span>
                    <span className="font-mono text-amber-400/90">
                      +{formatCurrency(committedVat.vat)}
                    </span>
                  </div>
                </div>

                {/* Box 3: Total With VAT */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <div className="text-[11px] text-emerald-400 mb-1 font-medium">3. סה״כ צפי כולל מע״מ (ברוטו לתשלום)</div>
                  <div className="text-lg font-bold font-mono text-emerald-400">
                    {formatCurrency(forecastVat.gross)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                    <span>התחייבות כולל מע״מ:</span>
                    <span className="font-mono text-emerald-400/90 font-medium">
                      {formatCurrency(committedVat.gross)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      })()}

      {/* Visual Budget Progress Bar breakdown */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="font-semibold text-slate-200">
            פילוח תקציב כולל ({formatCurrency(totals.targetBudget)}) בניכוי בצ״מ ({formatCurrency(totals.contingency)})
          </div>
          <div className="flex items-center gap-4 text-slate-400 text-[11px] flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> שולם בפועל ({formatCurrency(totals.paidToDate)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> יתרת חוזים חתומים ({formatCurrency(totals.totalCommitted - totals.paidToDate)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" /> אומדנים שטרם נסגרו ({formatCurrency(totals.pendingEstimates)})
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/50 border border-amber-400" /> רזרבת בצ״מ ({formatCurrency(totals.contingency)})
            </span>
          </div>
        </div>

        {/* Stacked Bar */}
        <div className="w-full bg-slate-800 rounded-lg h-3 overflow-hidden flex">
          <div
            className="bg-emerald-400 h-full transition-all duration-500"
            style={{ width: `${Math.min(100, totals.executionPercent)}%` }}
            title={`שולם בפועל: ${formatPercent(totals.executionPercent)}`}
          />
          <div
            className="bg-amber-400 h-full transition-all duration-500"
            style={{
              width: `${Math.min(
                100 - totals.executionPercent,
                totals.targetBudget > 0
                  ? ((totals.totalCommitted - totals.paidToDate) / totals.targetBudget) * 100
                  : 0
              )}%`,
            }}
            title="יתרת חוזים חתומים"
          />
          <div
            className="bg-blue-400 h-full transition-all duration-500"
            style={{
              width: `${Math.min(
                100,
                totals.targetBudget > 0 ? (totals.pendingEstimates / totals.targetBudget) * 100 : 0
              )}%`,
            }}
            title="אומדנים פתוחים"
          />
        </div>
      </div>

      {/* Main Budget Breakdown Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              placeholder="חפש ענף בנייה..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-9 pl-3 py-1.5 bg-slate-800/80 border border-slate-700/80 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={toggleExpandAll}
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
              title="הרחב או כווץ את כל פירוטי החוזים והחריגות"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expandedCategories.size === items.length && items.length > 0 ? 'rotate-180' : ''}`} />
              <span>{expandedCategories.size === items.length && items.length > 0 ? 'כווץ את כל שורות החוזים' : 'הרחב שורות חוזים וחריגות'}</span>
            </button>

            <button
              onClick={() => setShowVatColumns(!showVatColumns)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                showVatColumns
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{showVatColumns ? 'הסתר עמודות מע״מ' : 'הצג עמודות מע״מ מפורטות'}</span>
            </button>

            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-400">סינון:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-400"
              >
                <option value="all">כל הענפים ({items.length})</option>
                <option value="within_budget">בתקציב תקין</option>
                <option value="warning">התקרבות לחריגה</option>
                <option value="over_budget">חריגה מתקציב</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 font-semibold">
              <tr>
                <th className="py-3 px-4">ענף / תחום ביצוע</th>
                <th className="py-3 px-4 text-left">תקציב יעד מוקצה</th>
                {showVatColumns ? (
                  <>
                    <th className="py-3 px-3 text-left text-slate-300 font-medium">חוזים לפני מע״מ</th>
                    <th className="py-3 px-3 text-left text-amber-400 font-medium">מע״מ חוזים ({vatRate}%)</th>
                    <th className="py-3 px-3 text-left text-emerald-400 font-medium">חוזים כולל מע״מ</th>
                  </>
                ) : (
                  <th className="py-3 px-4 text-left">
                    חוזים חתומים ({project.isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})
                  </th>
                )}
                <th className="py-3 px-4 text-left">חריגות מאושרות</th>
                <th className="py-3 px-4 text-left">שולם בפועל</th>
                <th className="py-3 px-4 text-left">אומדן יתרה</th>
                {showVatColumns ? (
                  <>
                    <th className="py-3 px-3 text-left text-slate-300 font-medium">צפי לפני מע״מ</th>
                    <th className="py-3 px-3 text-left text-amber-400 font-medium">מע״מ צפי ({vatRate}%)</th>
                    <th className="py-3 px-3 text-left text-emerald-400 font-medium">צפי כולל מע״מ</th>
                  </>
                ) : (
                  <th className="py-3 px-4 text-left">
                    צפי לסיום ({project.isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})
                  </th>
                )}
                <th className="py-3 px-4 text-left">סטייה</th>
                <th className="py-3 px-4 text-center">פעולות ופרטים</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={showVatColumns ? 13 : 9} className="py-12 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-amber-400">
                        <FileSpreadsheet className="w-6 h-6" />
                      </div>
                      <p className="text-slate-200 font-semibold text-sm">
                        טרם הוזנו חוזים סגורים או אומדנים לפרויקט זה
                      </p>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        סעיפי התקציב יופיעו בדוח רק כאשר תזין חוזה סגור או אומדן תקציבי. אין סעיפי ברירת מחדל ריקים.
                      </p>
                      <div className="flex items-center justify-center gap-3 pt-2">
                        <button
                          onClick={onOpenNewContract}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-medium text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          הוסף חוזה סגור
                        </button>
                        <button
                          onClick={onOpenNewEstimate}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5 text-blue-400" />
                          הוסף אומדן חדש
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={showVatColumns ? 13 : 9} className="py-8 text-center text-slate-400">
                    לא נמצאו ענפי בנייה התואמים לחיפוש או הסינון.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const hasContracts = item.contractsCount > 0;
                  const hasEstimates = item.estimatesCount > 0;
                  const signedVat = getVatBreakdown(item.signedContractsTotal);
                  const forecastVat = getVatBreakdown(item.forecastTotal);
                  const categoryContracts = contracts.filter((c) => c.category === item.category);
                  const categoryEstimates = estimates.filter((e) => e.category === item.category);
                  const totalChangeOrdersCount = categoryContracts.reduce((sum, c) => sum + (c.changeOrders?.length || 0), 0);
                  const isExpanded = expandedCategories.has(item.category);

                  return (
                    <React.Fragment key={item.category}>
                      <tr className="hover:bg-slate-800/30 transition-colors group">
                        {/* Category */}
                        <td className="py-3 px-4 font-medium text-slate-100">
                          <div className="flex items-center gap-2">
                            {(categoryContracts.length > 0 || categoryEstimates.length > 0) && (
                              <button
                                type="button"
                                onClick={() => toggleCategoryExpand(item.category)}
                                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
                                title={isExpanded ? 'כווץ פירוט שורות חוזים וחריגות' : 'הרחב פירוט שורות חוזים וחריגות'}
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-3.5 h-3.5 text-amber-400" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                            <span className="font-semibold text-white">{item.category}</span>
                            {item.contractsCount > 0 && (
                              <button
                                type="button"
                                onClick={() => toggleCategoryExpand(item.category)}
                                className="text-[10px] text-amber-400/90 font-mono hover:underline cursor-pointer"
                                title="לחץ להצגת פירוט שורות החוזים והחריגות"
                              >
                                ({item.contractsCount} חוזים{totalChangeOrdersCount > 0 ? `, ${totalChangeOrdersCount} חריגות` : ''})
                              </button>
                            )}
                            {item.estimatesCount > 0 && (
                              <button
                                type="button"
                                onClick={() => toggleCategoryExpand(item.category)}
                                className="text-[10px] text-blue-400/90 font-mono hover:underline cursor-pointer"
                              >
                                ({item.estimatesCount} אומדנים)
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Target budget (Manually assigned only!) */}
                        <td className="py-3 px-4 font-mono text-left">
                          <div className="flex items-center justify-start gap-1.5 group/alloc">
                            {item.targetBudget > 0 ? (
                              <span className="font-semibold text-slate-200">
                                {formatCurrency(item.targetBudget)}
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  setAllocationModalCategory(item.category);
                                  setAllocationInputAmount(0);
                                }}
                                className="text-slate-500 hover:text-amber-400 text-xs italic transition-colors flex items-center gap-1"
                                title="לחץ להגדרת תקציב יעד מוקצה ספציפי לענף זה"
                              >
                                <span>ללא הקצאה</span>
                                <Plus className="w-3 h-3 text-slate-500 hover:text-amber-400" />
                              </button>
                            )}
                            {item.targetBudget > 0 && onUpdateCategoryAllocation && (
                              <button
                                onClick={() => {
                                  setAllocationModalCategory(item.category);
                                  setAllocationInputAmount(item.targetBudget);
                                }}
                                className="opacity-0 group-hover/alloc:opacity-100 p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-all text-xs"
                                title="ערוך תקציב יעד מוקצה לענף זה"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Signed contracts */}
                        {showVatColumns ? (
                          <>
                            <td className="py-3 px-3 font-mono text-left text-slate-300">
                              {item.signedContractsTotal > 0 ? formatCurrency(signedVat.net) : '-'}
                            </td>
                            <td className="py-3 px-3 font-mono text-left text-amber-400">
                              {item.signedContractsTotal > 0 ? formatCurrency(signedVat.vat) : '-'}
                            </td>
                            <td className="py-3 px-3 font-mono text-left text-emerald-400 font-medium">
                              {item.signedContractsTotal > 0 ? formatCurrency(signedVat.gross) : '-'}
                            </td>
                          </>
                        ) : (
                          <td className="py-3 px-4 font-mono text-left font-semibold text-slate-100">
                            {item.signedContractsTotal > 0 ? (
                              formatCurrency(item.signedContractsTotal)
                            ) : (
                              <span className="text-slate-500 font-normal">טרם נסגר</span>
                            )}
                          </td>
                        )}

                        {/* Approved change orders */}
                        <td className="py-3 px-4 font-mono text-left">
                          {item.approvedChangesTotal > 0 ? (
                            <span className="text-amber-400 font-semibold">+{formatCurrency(item.approvedChangesTotal)}</span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </td>

                        {/* Paid to date */}
                        <td className="py-3 px-4 font-mono text-left">
                          {item.paidToDate > 0 ? (
                            <span className="text-emerald-400 font-medium">
                              {formatCurrency(item.paidToDate)}
                            </span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </td>

                        {/* Pending estimates */}
                        <td className="py-3 px-4 font-mono text-left">
                          {item.pendingEstimatesTotal > 0 ? (
                            <span className="text-blue-400 font-medium">
                              {formatCurrency(item.pendingEstimatesTotal)}
                            </span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </td>

                        {/* Forecast at completion */}
                        {showVatColumns ? (
                          <>
                            <td className="py-3 px-3 font-mono text-left text-slate-300">
                              {item.forecastTotal > 0 ? formatCurrency(forecastVat.net) : '-'}
                            </td>
                            <td className="py-3 px-3 font-mono text-left text-amber-400 font-medium">
                              {item.forecastTotal > 0 ? formatCurrency(forecastVat.vat) : '-'}
                            </td>
                            <td className="py-3 px-3 font-mono text-left text-emerald-400 font-bold">
                              {item.forecastTotal > 0 ? formatCurrency(forecastVat.gross) : '-'}
                            </td>
                          </>
                        ) : (
                          <td className="py-3 px-4 font-mono text-left font-bold text-white">
                            {formatCurrency(item.forecastTotal)}
                          </td>
                        )}

                        {/* Variance - only calculated if target budget was defined */}
                        <td className="py-3 px-4 font-mono text-left font-semibold">
                          {item.targetBudget > 0 ? (
                            item.variance >= 0 ? (
                              <span className="text-emerald-400">
                                +{formatCurrency(item.variance)}
                              </span>
                            ) : (
                              <span className="text-rose-400">
                                -{formatCurrency(Math.abs(item.variance))}
                              </span>
                            )
                          ) : (
                            <span className="text-slate-600 font-normal text-xs" title="לא הוגדר תקציב יעד מוקצה לענף זה">-</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {hasContracts && (
                              <button
                                onClick={() => onNavigateToTab('contracts', item.category)}
                                title="צפה בחוזי קבלנים בענף זה"
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors"
                              >
                                חוזים
                              </button>
                            )}
                            {hasEstimates && (
                              <button
                                onClick={() => onNavigateToTab('estimates', item.category)}
                                title="צפה באומדנים פתוחים בענף זה"
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 text-[11px] transition-colors"
                              >
                                אומדן
                              </button>
                            )}
                            {!hasContracts && !hasEstimates && (
                              <button
                                onClick={onOpenNewContract}
                                className="text-[11px] text-amber-400 hover:underline"
                              >
                                + הוסף
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Detailed Expandable Sub-Rows: Contracts and their Approved Change Orders */}
                      {isExpanded && (
                        <tr className="bg-slate-950/70 border-b border-slate-800">
                          <td colSpan={showVatColumns ? 13 : 9} className="py-3 px-6">
                            <div className="space-y-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
                              <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                                <div className="flex items-center gap-2 font-bold text-slate-200">
                                  <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                                  <span>פירוט שורות חוזים וחריגות מאושרות בענף: {item.category}</span>
                                </div>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {categoryContracts.length} חוזים | {totalChangeOrdersCount} שורות חריגה מאושרת
                                </span>
                              </div>

                              {categoryContracts.length === 0 && categoryEstimates.length === 0 ? (
                                <p className="text-xs text-slate-500 py-2 text-center">אין שורות חוזים או אומדנים בענף זה.</p>
                              ) : null}

                              {categoryContracts.map((c) => {
                                const cVat = getVatBreakdown(c.originalAmount);
                                const cCommitted = (c.originalAmount || 0) + (c.approvedChangeOrders || 0);
                                const cos = c.changeOrders || [];

                                return (
                                  <div key={c.id} className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-3 space-y-2 text-xs">
                                    {/* Main Contract Row Header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-bold border border-slate-700">
                                          {c.contractNumber}
                                        </span>
                                        <span className="text-white font-bold text-sm">{c.contractorName}</span>
                                        {c.contractorContact && (
                                          <span className="text-slate-400 text-xs">({c.contractorContact})</span>
                                        )}
                                        <span className="text-[11px] text-slate-500">נחתם: {formatDate(c.signedDate)}</span>
                                      </div>

                                      <div className="flex items-center gap-4 font-mono text-xs flex-wrap">
                                        <div>
                                          <span className="text-slate-500 text-[10px] block">סכום חוזה בסיס:</span>
                                          <span className="text-white font-bold">{formatCurrency(c.originalAmount)}</span>
                                          <span className="text-[10px] text-slate-400 block">
                                            (לפני: {formatCurrency(cVat.net)} | מע״מ: {formatCurrency(cVat.vat)} | כולל: {formatCurrency(cVat.gross)})
                                          </span>
                                        </div>

                                        <div>
                                          <span className="text-slate-500 text-[10px] block">סה״כ התחייבות:</span>
                                          <span className="text-amber-400 font-bold">{formatCurrency(cCommitted)}</span>
                                        </div>

                                        <div>
                                          <span className="text-slate-500 text-[10px] block">שולם בפועל:</span>
                                          <span className="text-emerald-400 font-bold">{formatCurrency(c.paidToDate)}</span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Sub-rows for each approved change order under this contract */}
                                    {cos.length > 0 ? (
                                      <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1">
                                        <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
                                          <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                                          <span>שורות חריגה מאושרות תחת חוזה זה ({cos.length}):</span>
                                        </div>

                                        <div className="divide-y divide-slate-800/60 rounded-lg border border-slate-800/80 overflow-hidden bg-slate-900/90">
                                          {cos.map((co, idx) => {
                                            const coVat = getVatBreakdown(co.amount);
                                            return (
                                              <div
                                                key={co.id || idx}
                                                className="px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] hover:bg-slate-800/40 font-mono transition-colors"
                                              >
                                                <div className="flex items-center gap-2 flex-wrap">
                                                  <span className="text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                                                    ↳ שורת חריגה #{idx + 1}
                                                  </span>
                                                  <span className="text-slate-200 font-sans font-semibold text-xs">{co.reason}</span>
                                                  <span className="text-slate-500">תאריך אישור: {formatDate(co.date)}</span>
                                                  {co.approvedBy && (
                                                    <span className="text-slate-400 font-sans bg-slate-800/70 px-1.5 py-0.5 rounded">
                                                      מאושר ע״י: {co.approvedBy}
                                                    </span>
                                                  )}
                                                </div>
                                                <div className="flex items-center gap-3 shrink-0">
                                                  <span className="text-amber-400 font-bold text-xs">+{formatCurrency(co.amount)}</span>
                                                  <span className="text-slate-400 text-[10px]">
                                                    (לפני מע״מ: {formatCurrency(coVat.net)} · מע״מ: {formatCurrency(coVat.vat)} · כולל מע״מ: {formatCurrency(coVat.gross)})
                                                  </span>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="text-[11px] text-slate-500 italic pt-1">
                                        אין חריגות מאושרות בחוזה זה
                                      </div>
                                    )}
                                  </div>
                                );
                              })}

                              {/* Pending Estimates in this category */}
                              {categoryEstimates.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1.5">
                                  <div className="text-[11px] font-semibold text-blue-300 flex items-center gap-1.5">
                                    <Calculator className="w-3.5 h-3.5 text-blue-400" />
                                    <span>אומדנים פתוחים בענף זה ({categoryEstimates.length}):</span>
                                  </div>
                                  <div className="divide-y divide-slate-800/60 rounded-lg border border-slate-800/80 overflow-hidden bg-slate-900/90">
                                    {categoryEstimates.map((e) => {
                                      const eVat = getVatBreakdown(e.estimatedAmount);
                                      return (
                                        <div key={e.id} className="px-3 py-2 flex items-center justify-between text-[11px] hover:bg-slate-800/40 font-mono">
                                          <span className="text-slate-200 font-sans font-medium text-xs">{e.title}</span>
                                          <div className="flex items-center gap-3">
                                            <span className="text-blue-400 font-bold">{formatCurrency(e.estimatedAmount)}</span>
                                            <span className="text-slate-400 text-[10px]">
                                              (לפני מע״מ: {formatCurrency(eVat.net)} · מע״מ: {formatCurrency(eVat.vat)} · כולל מע״מ: {formatCurrency(eVat.gross)})
                                            </span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
            {/* Table Footer Totals */}
            <tfoot className="bg-slate-950/80 font-bold border-t border-slate-700 text-slate-100">
              <tr>
                <td className="py-3.5 px-4 text-white">סה״כ כולל פרויקט</td>
                <td className="py-3.5 px-4 font-mono text-left">{formatCurrency(totals.targetBudget)}</td>
                {showVatColumns ? (
                  <>
                    <td className="py-3.5 px-3 font-mono text-left text-slate-300">
                      {formatCurrency(getVatBreakdown(totals.signedContracts).net)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-left text-amber-400">
                      {formatCurrency(getVatBreakdown(totals.signedContracts).vat)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-left text-emerald-400">
                      {formatCurrency(getVatBreakdown(totals.signedContracts).gross)}
                    </td>
                  </>
                ) : (
                  <td className="py-3.5 px-4 font-mono text-left text-amber-300">{formatCurrency(totals.signedContracts)}</td>
                )}
                <td className="py-3.5 px-4 font-mono text-left text-amber-400">+{formatCurrency(totals.approvedChanges)}</td>
                <td className="py-3.5 px-4 font-mono text-left text-emerald-400">{formatCurrency(totals.paidToDate)}</td>
                <td className="py-3.5 px-4 font-mono text-left text-blue-400">{formatCurrency(totals.pendingEstimates)}</td>
                {showVatColumns ? (
                  <>
                    <td className="py-3.5 px-3 font-mono text-left text-slate-300">
                      {formatCurrency(getVatBreakdown(totals.totalForecast).net)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-left text-amber-400">
                      {formatCurrency(getVatBreakdown(totals.totalForecast).vat)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-left text-emerald-400">
                      {formatCurrency(getVatBreakdown(totals.totalForecast).gross)}
                    </td>
                  </>
                ) : (
                  <td className="py-3.5 px-4 font-mono text-left text-white">{formatCurrency(totals.totalForecast)}</td>
                )}
                <td className={`py-3.5 px-4 font-mono text-left ${totals.variance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {totals.variance >= 0 ? `+${formatCurrency(totals.variance)}` : `-${formatCurrency(Math.abs(totals.variance))}`}
                </td>
                <td className="py-3.5 px-4 text-center text-slate-400 font-normal text-[11px]">
                  {items.length} ענפים פעילים
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Category Allocation Modal */}
      {allocationModalCategory && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-xl p-5 text-slate-100 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-amber-400" />
                הגדרת תקציב יעד מוקצה לענף
              </h3>
              <button
                onClick={() => setAllocationModalCategory(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-2">
              <p className="text-slate-300">
                ענף ביצוע: <span className="font-semibold text-amber-300">{allocationModalCategory}</span>
              </p>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                התוכנה אינה מקצה תקציב אוטומטית. באפשרותך להגדיר תקציב יעד ספציפי לענף זה, או להשאיר ללא הקצאה.
              </p>
              <div>
                <label className="block text-slate-300 mb-1">סכום תקציב יעד מוקצה (₪)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={allocationInputAmount || ''}
                  onChange={(e) => setAllocationInputAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => {
                  if (onUpdateCategoryAllocation) {
                    onUpdateCategoryAllocation(allocationModalCategory, 0);
                  }
                  setAllocationModalCategory(null);
                }}
                className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors"
              >
                הסר הקצאה
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllocationModalCategory(null)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  ביטול
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onUpdateCategoryAllocation) {
                      onUpdateCategoryAllocation(allocationModalCategory, Number(allocationInputAmount) || 0);
                    }
                    setAllocationModalCategory(null);
                  }}
                  className="px-3 py-1.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shadow-sm"
                >
                  שמור תקציב
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 24. `src/components/EstimatesManager.tsx`

```tsx
import React, { useState } from 'react';
import {
  Calculator,
  Plus,
  Search,
  Calendar,
  CheckCircle,
  FileCheck2,
  X,
  ArrowRight,
  TrendingUp,
  Pencil,
} from 'lucide-react';
import { CostEstimate, Project, TradeCategory, EstimateStatus, ContractorContract } from '../types';
import { ALL_CATEGORIES, StorageService } from '../services/storageService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { calculateVat } from '../utils/vat';

interface EstimatesManagerProps {
  project: Project;
  estimates: CostEstimate[];
  onAddEstimate: (estimate: Omit<CostEstimate, 'id' | 'createdAt'>) => void;
  onUpdateEstimate: (estimate: CostEstimate) => void;
  onDeleteEstimate: (id: string) => void;
  onConvertToContract: (contract: Omit<ContractorContract, 'id' | 'createdAt'>, estimateId: string) => void;
  initialCategoryFilter?: TradeCategory;
}

const STATUS_LABELS: Record<EstimateStatus, { label: string; color: string }> = {
  draft: { label: 'טיוטת אומדן', color: 'bg-slate-800 text-slate-300 border-slate-700' },
  tender_published: { label: 'מכרז באוויר', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  bids_received: { label: 'התקבלו הצעות מחיר', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  negotiation: { label: 'משא ומתן לסגירה', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
};

export const EstimatesManager: React.FC<EstimatesManagerProps> = ({
  project,
  estimates,
  onAddEstimate,
  onUpdateEstimate,
  onDeleteEstimate,
  onConvertToContract,
  initialCategoryFilter,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategoryFilter || 'all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Edit Estimate Modal State
  const [selectedEstimateForEdit, setSelectedEstimateForEdit] = useState<CostEstimate | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TradeCategory>('אלומיניום וזכוכית');
  const [editIsCustomCategory, setEditIsCustomCategory] = useState(false);
  const [editCustomCategoryInput, setEditCustomCategoryInput] = useState('');
  const [editAmount, setEditAmount] = useState<number>(0);
  const [editMinRange, setEditMinRange] = useState<number>(0);
  const [editMaxRange, setEditMaxRange] = useState<number>(0);
  const [editStatus, setEditStatus] = useState<EstimateStatus>('draft');
  const [editClosingDate, setEditClosingDate] = useState('');
  const [editBiddersCount, setEditBiddersCount] = useState<number>(0);
  const [editNotes, setEditNotes] = useState('');

  // Conversion Modal State
  const [convertingEstimate, setConvertingEstimate] = useState<CostEstimate | null>(null);
  const [contractorName, setContractorName] = useState('');
  const [signedAmount, setSignedAmount] = useState<number>(0);
  const [phone, setPhone] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('שוטף+60');

  // Form State for New Estimate
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TradeCategory>('אלומיניום וזכוכית');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [newAmount, setNewAmount] = useState<number>(0);
  const [newMinRange, setNewMinRange] = useState<number>(0);
  const [newMaxRange, setNewMaxRange] = useState<number>(0);
  const [newStatus, setNewStatus] = useState<EstimateStatus>('draft');
  const [newClosingDate, setNewClosingDate] = useState('');
  const [newBiddersCount, setNewBiddersCount] = useState<number>(0);
  const [newNotes, setNewNotes] = useState('');

  const availableCategories = StorageService.getTradeCategories(project.id);
  const isVatIncluded = Boolean(project.isVatIncluded);
  const vatRate = Number(project.vatRate ?? 18);
  const totalEstimates = estimates.reduce((acc, e) => acc + (e.estimatedAmount || 0), 0);
  const totalEstimatesVat = calculateVat(totalEstimates, isVatIncluded, vatRate);

  const filteredEstimates = estimates.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.notes && e.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = categoryFilter === 'all' || e.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleCreateEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = isCustomCategory ? customCategoryInput.trim() : newCategory;
    if (!newTitle.trim() || newAmount <= 0 || !finalCategory) return;

    if (isCustomCategory) {
      StorageService.addCustomCategory(finalCategory);
    }

    onAddEstimate({
      projectId: project.id,
      title: newTitle.trim(),
      category: finalCategory,
      estimatedAmount: Number(newAmount),
      minRange: Number(newMinRange) || undefined,
      maxRange: Number(newMaxRange) || undefined,
      status: newStatus,
      targetClosingDate: newClosingDate || new Date().toISOString().split('T')[0],
      biddersCount: Number(newBiddersCount) || 0,
      notes: newNotes.trim(),
    });

    // Reset Form
    setNewTitle('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setNewAmount(0);
    setNewMinRange(0);
    setNewMaxRange(0);
    setNewNotes('');
    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (est: CostEstimate) => {
    setSelectedEstimateForEdit(est);
    setEditTitle(est.title);
    if (availableCategories.includes(est.category)) {
      setEditCategory(est.category);
      setEditIsCustomCategory(false);
      setEditCustomCategoryInput('');
    } else {
      setEditIsCustomCategory(true);
      setEditCustomCategoryInput(est.category);
    }
    setEditAmount(est.estimatedAmount || 0);
    setEditMinRange(est.minRange || 0);
    setEditMaxRange(est.maxRange || 0);
    setEditStatus(est.status || 'draft');
    setEditClosingDate(est.targetClosingDate || '');
    setEditBiddersCount(est.biddersCount || 0);
    setEditNotes(est.notes || '');
  };

  const handleSaveEditedEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEstimateForEdit || !editTitle.trim() || editAmount <= 0) return;

    const finalCategory = editIsCustomCategory ? editCustomCategoryInput.trim() : editCategory;
    if (!finalCategory) return;

    if (editIsCustomCategory) {
      StorageService.addCustomCategory(finalCategory);
    }

    const updated: CostEstimate = {
      ...selectedEstimateForEdit,
      title: editTitle.trim(),
      category: finalCategory,
      estimatedAmount: Number(editAmount),
      minRange: Number(editMinRange) || undefined,
      maxRange: Number(editMaxRange) || undefined,
      status: editStatus,
      targetClosingDate: editClosingDate || selectedEstimateForEdit.targetClosingDate,
      biddersCount: Number(editBiddersCount) || 0,
      notes: editNotes.trim(),
    };

    onUpdateEstimate(updated);
    setSelectedEstimateForEdit(null);
  };

  const handleOpenConvert = (estimate: CostEstimate) => {
    setConvertingEstimate(estimate);
    setContractorName('');
    setSignedAmount(estimate.estimatedAmount);
    setPhone('');
  };

  const handleExecuteConvert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertingEstimate || !contractorName.trim() || signedAmount <= 0) return;

    onConvertToContract(
      {
        projectId: project.id,
        contractorName: contractorName.trim(),
        phone: phone.trim(),
        category: convertingEstimate.category,
        contractNumber: `CNT-2026-${Math.floor(100 + Math.random() * 900)}`,
        signedDate: new Date().toISOString().split('T')[0],
        originalAmount: Number(signedAmount),
        approvedChangeOrders: 0,
        paidToDate: 0,
        retainagePercent: 5,
        status: 'signed',
        paymentTerms,
        notes: `נסגר מתוך אומדן: "${convertingEstimate.title}". אומדן מקורי: ${formatCurrency(
          convertingEstimate.estimatedAmount
        )}.`,
      },
      convertingEstimate.id
    );

    setConvertingEstimate(null);
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>אומדנים לעבודות שטרם נסגרו</span>
            <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
              {estimates.length} אומדנים פתוחים
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר מכרזים עתידיים, הצעות מחיר מספקים, תקציבי מקסימום ואפשרות המרה מהירה לחוזה סגור.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף אומדן עבודה חדש
        </button>
      </div>

      {/* Top Banner Metric */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs text-slate-400">סה״כ אומדני יתרה לעבודות עתידיות שטרם נסגרו</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                isVatIncluded
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              }`}
            >
              הסכומים מוזנים {isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'} ({vatRate}%)
            </span>
          </div>
          <span className="text-3xl font-extrabold font-mono text-blue-400 tracking-tight mt-1 block">
            {formatCurrency(totalEstimates)}
          </span>
          <div className="flex items-center gap-3 mt-2 text-xs font-mono flex-wrap">
            <span className="text-slate-400">
              לפני מע״מ (נטו): <strong className="text-slate-200">{formatCurrency(totalEstimatesVat.net)}</strong>
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-amber-400/90">
              מע״מ ({vatRate}%): <strong className="text-amber-300">{formatCurrency(totalEstimatesVat.vat)}</strong>
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400/90">
              כולל מע״מ (ברוטו): <strong className="text-emerald-300">{formatCurrency(totalEstimatesVat.gross)}</strong>
            </span>
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            סכום זה מתווסף לחוזים הסגורים בדוח הבקרה התקציבית בזמן אמת
          </span>
        </div>

        <div className="text-xs text-slate-400 sm:text-left space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-800 shrink-0">
          <div>מכרזים פעילים: <span className="font-semibold text-white">{estimates.filter((e) => e.status !== 'draft').length}</span></div>
          <div>במשא ומתן לסגירה: <span className="font-semibold text-emerald-400">{estimates.filter((e) => e.status === 'negotiation').length}</span></div>
          <div>ממתינים להכנת מפרט: <span className="font-semibold text-amber-400">{estimates.filter((e) => e.status === 'draft').length}</span></div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי שם עבודה או אומדן..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">ענף ביצוע:</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-400"
          >
            <option value="all">כל הענפים ({estimates.length})</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Estimates Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEstimates.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <Calculator className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">לא נמצאו אומדנים התואמים לחיפוש.</p>
            <p className="text-xs text-slate-500 mt-1">לחץ על ״הוסף אומדן עבודה חדש״ כדי לתקצב עבודה עתידית.</p>
          </div>
        ) : (
          filteredEstimates.map((est) => {
            const statusConfig = STATUS_LABELS[est.status] || STATUS_LABELS.draft;
            return (
              <div
                key={est.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs text-slate-400 font-medium">
                      {est.category}
                    </span>
                    <span className={`text-[11px] px-2 py-0.5 rounded border font-semibold ${statusConfig.color}`}>
                      {statusConfig.label}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white tracking-tight">
                    {est.title}
                  </h3>

                  {/* Financial Estimate */}
                  {(() => {
                    const estVat = calculateVat(est.estimatedAmount || 0, isVatIncluded, vatRate);
                    return (
                      <div className="mt-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-400">סכום אומדן תקציבי:</span>
                          <span className="text-lg font-bold font-mono text-blue-400">
                            {formatCurrency(est.estimatedAmount)}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] bg-slate-900/80 p-2 rounded border border-slate-800">
                          <div>
                            <span className="text-slate-400 block">לפני מע״מ</span>
                            <span className="font-mono text-slate-200 font-semibold">{formatCurrency(estVat.net)}</span>
                          </div>
                          <div>
                            <span className="text-amber-400 block">מע״מ ({vatRate}%)</span>
                            <span className="font-mono text-amber-300 font-semibold">{formatCurrency(estVat.vat)}</span>
                          </div>
                          <div>
                            <span className="text-emerald-400 block">כולל מע״מ</span>
                            <span className="font-mono text-emerald-300 font-bold">{formatCurrency(estVat.gross)}</span>
                          </div>
                        </div>
                        {(est.minRange || est.maxRange) && (
                          <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/80 pt-1">
                            <span>טווח הערכה:</span>
                            <span className="font-mono">
                              {formatCurrency(est.minRange)} — {formatCurrency(est.maxRange)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Meta: Target date & bidders */}
                  <div className="text-xs text-slate-400 mt-3 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>יעד לסגירת הסכם: {formatDate(est.targetClosingDate)}</span>
                    </div>
                    {est.biddersCount !== undefined && est.biddersCount > 0 && (
                      <div className="flex items-center gap-1.5 text-amber-300">
                        <span>התקבלו {est.biddersCount} הצעות מחיר להשוואה</span>
                      </div>
                    )}
                  </div>

                  {est.notes && (
                    <p className="text-xs text-slate-400 mt-2 bg-slate-800/20 p-2 rounded">
                      {est.notes}
                    </p>
                  )}
                </div>

                {/* Card Action Row: 1-click Convert to Contract! */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleOpenConvert(est)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    המר לחוזה סגור (סגור עם קבלן)
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditModal(est)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="ערוך פרטי אומדן"
                    >
                      <Pencil className="w-3.5 h-3.5 text-blue-400" />
                      ערוך אומדן
                    </button>
                    <button
                      onClick={() => onDeleteEstimate(est.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors text-xs"
                      title="מחק אומדן"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Convert Estimate to Contract Modal */}
      {convertingEstimate && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-emerald-400" />
                  המרת אומדן לחוזה סגור
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">עבודה: {convertingEstimate.title}</p>
              </div>
              <button
                onClick={() => setConvertingEstimate(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteConvert} className="text-xs space-y-3">
              <div className="p-3 bg-slate-950 rounded-lg text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>ענף:</span>
                  <span className="text-white font-medium">{convertingEstimate.category}</span>
                </div>
                <div className="flex justify-between">
                  <span>אומדן מקורי:</span>
                  <span className="font-mono text-blue-400">{formatCurrency(convertingEstimate.estimatedAmount)}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">שם הקבלן שנבחר *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: אלום פאר המרכז בע״מ"
                  value={contractorName}
                  onChange={(e) => setContractorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">טלפון נייד / איש קשר</label>
                <input
                  type="text"
                  placeholder="05X-XXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">
                  סכום חוזה סגור שנחתם ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={signedAmount || ''}
                  onChange={(e) => setSignedAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              {signedAmount > 0 && (() => {
                const vb = calculateVat(signedAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-emerald-500/30 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">לפני מע״מ (נטו)</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">כולל מע״מ (ברוטו)</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div>
                <label className="block text-slate-300 mb-1">תנאי תשלום</label>
                <input
                  type="text"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setConvertingEstimate(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                >
                  אשר וסגור חוזה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Estimate Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-400" />
                הוספת אומדן לעבודה עתידית
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEstimate} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם העבודה / תיאור האומדן *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: מעליות נוסעים מהירות 2 יח׳"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">ענף ביצוע *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(!isCustomCategory);
                        if (!isCustomCategory) {
                          setCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] text-blue-400 hover:text-blue-300 underline font-medium"
                    >
                      {isCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן ענף (למשל: חיפוי לוחות, עבודות אומנות)"
                      value={customCategoryInput}
                      onChange={(e) => setCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-blue-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  ) : (
                    <select
                      value={newCategory}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomCategory(true);
                          setCustomCategoryInput('');
                        } else {
                          setNewCategory(e.target.value as TradeCategory);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד ענף ידנית שלא ברשימה...</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">סטטוס מכרז / הצעות</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as EstimateStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                  >
                    <option value="draft">טיוטת אומדן (לפני הפצה)</option>
                    <option value="tender_published">מכרז באוויר לספקים</option>
                    <option value="bids_received">התקבלו הצעות מחיר</option>
                    <option value="negotiation">משא ומתן מתקדם לסגירה</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    סכום אומדן ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="850000"
                    value={newAmount || ''}
                    onChange={(e) => setNewAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טווח מינימום</label>
                  <input
                    type="number"
                    placeholder="800000"
                    value={newMinRange || ''}
                    onChange={(e) => setNewMinRange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טווח מקסימום</label>
                  <input
                    type="number"
                    placeholder="920000"
                    value={newMaxRange || ''}
                    onChange={(e) => setNewMaxRange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              {newAmount > 0 && (() => {
                const vb = calculateVat(newAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-blue-500/30 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">לפני מע״מ (נטו)</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">כולל מע״מ (ברוטו)</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">תאריך יעד לסגירת הסכם</label>
                  <input
                    type="date"
                    value={newClosingDate}
                    onChange={(e) => setNewClosingDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">מספר הצעות שהתקבלו</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={newBiddersCount || ''}
                    onChange={(e) => setNewBiddersCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות, שמות ספקים פוטנציאליים וכו׳</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-blue-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold"
                >
                  שמור אומדן
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Estimate Modal */}
      {selectedEstimateForEdit && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-blue-400" />
                עריכת אומדן עבודה - {selectedEstimateForEdit.title}
              </h3>
              <button
                onClick={() => setSelectedEstimateForEdit(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedEstimate} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם / תיאור חבילת העבודה *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: עבודות אלומיניום, חלונות ומערכות הצללה"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">ענף / תחום ביצוע *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setEditIsCustomCategory(!editIsCustomCategory);
                        if (!editIsCustomCategory) {
                          setEditCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] text-blue-400 hover:text-blue-300 underline font-medium"
                    >
                      {editIsCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {editIsCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן ענף (למשל: דלתות פנים מיוחדות)"
                      value={editCustomCategoryInput}
                      onChange={(e) => setEditCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-blue-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  ) : (
                    <select
                      value={editCategory}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setEditIsCustomCategory(true);
                          setEditCustomCategoryInput('');
                        } else {
                          setEditCategory(e.target.value as TradeCategory);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד ענף ידנית שלא ברשימה...</option>
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">סטטוס מכרז / קידום</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as EstimateStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                  >
                    <option value="draft">טיוטת אומדן ראשונית</option>
                    <option value="tender_published">מכרז פורסם לקבלנים</option>
                    <option value="bids_received">התקבלו הצעות מחיר</option>
                    <option value="negotiation">משא ומתן סופי לקראת חתימה</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">
                  סכום אומדן תקציבי מתוכנן ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="לדוגמה: 450000"
                  value={editAmount || ''}
                  onChange={(e) => setEditAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                />
              </div>

              {editAmount > 0 && (() => {
                const vb = calculateVat(editAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-blue-500/30 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">לפני מע״מ (נטו)</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">כולל מע״מ (ברוטו)</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">טווח הערכה מינימום (₪)</label>
                  <input
                    type="number"
                    min="0"
                    value={editMinRange || ''}
                    onChange={(e) => setEditMinRange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טווח הערכה מקסימום (₪)</label>
                  <input
                    type="number"
                    min="0"
                    value={editMaxRange || ''}
                    onChange={(e) => setEditMaxRange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">תאריך יעד לסגירת הסכם</label>
                  <input
                    type="date"
                    value={editClosingDate}
                    onChange={(e) => setEditClosingDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">כמות הצעות מחיר שהתקבלו</label>
                  <input
                    type="number"
                    min="0"
                    value={editBiddersCount || ''}
                    onChange={(e) => setEditBiddersCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות, שמות ספקים פוטנציאליים וכו׳</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-blue-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedEstimateForEdit(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold transition-colors shadow-sm"
                >
                  שמור שינויים באומדן
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 25. `src/components/ContractsManager.tsx`

```tsx
import React, { useState } from 'react';
import {
  FileCheck2,
  Plus,
  Search,
  Phone,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  X,
  CreditCard,
  AlertCircle,
  FileText,
  Pencil,
  List,
  LayoutGrid,
} from 'lucide-react';
import { ContractorContract, Project, TradeCategory, ContractStatus, ContractChangeOrder } from '../types';
import { ALL_CATEGORIES, StorageService } from '../services/storageService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { calculateVat } from '../utils/vat';

interface ContractsManagerProps {
  project: Project;
  contracts: ContractorContract[];
  onAddContract: (contract: Omit<ContractorContract, 'id' | 'createdAt'>) => void;
  onUpdateContract: (contract: ContractorContract) => void;
  onDeleteContract: (id: string) => void;
  initialCategoryFilter?: TradeCategory;
}

export const ContractsManager: React.FC<ContractsManagerProps> = ({
  project,
  contracts,
  onAddContract,
  onUpdateContract,
  onDeleteContract,
  initialCategoryFilter,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategoryFilter || 'all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const vatRate = Number(project.vatRate ?? 18);
  const isVatIncluded = Boolean(project.isVatIncluded);
  const getVatBreakdown = (amount: number) => calculateVat(amount, isVatIncluded, vatRate);

  // Edit Contract Modal State
  const [selectedContractForEdit, setSelectedContractForEdit] = useState<ContractorContract | null>(null);
  const [editContractorName, setEditContractorName] = useState('');
  const [editContractorContact, setEditContractorContact] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCategory, setEditCategory] = useState<TradeCategory>('שלד ובטונים');
  const [editIsCustomCategory, setEditIsCustomCategory] = useState(false);
  const [editCustomCategoryInput, setEditCustomCategoryInput] = useState('');
  const [editContractNumber, setEditContractNumber] = useState('');
  const [editSignedDate, setEditSignedDate] = useState('');
  const [editOriginalAmount, setEditOriginalAmount] = useState<number>(0);
  const [editApprovedChangeOrders, setEditApprovedChangeOrders] = useState<number>(0);
  const [editPaidToDate, setEditPaidToDate] = useState<number>(0);
  const [editRetainagePercent, setEditRetainagePercent] = useState<number>(5);
  const [editPaymentTerms, setEditPaymentTerms] = useState('');
  const [editStatus, setEditStatus] = useState<ContractStatus>('in_progress');
  const [editNotes, setEditNotes] = useState('');

  // Quick Payment / Change Order Modal State
  const [selectedContractForPayment, setSelectedContractForPayment] = useState<ContractorContract | null>(null);
  const [additionalPaymentAmount, setAdditionalPaymentAmount] = useState<number>(0);
  const [paymentNote, setPaymentNote] = useState('');

  const [selectedContractForChange, setSelectedContractForChange] = useState<ContractorContract | null>(null);
  const [changeOrderAmount, setChangeOrderAmount] = useState<number>(0);
  const [changeOrderReason, setChangeOrderReason] = useState('');
  const [changeOrderDate, setChangeOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [changeOrderApprovedBy, setChangeOrderApprovedBy] = useState('');

  // Form State for New Contract
  const [contractorName, setContractorName] = useState('');
  const [contractorContact, setContractorContact] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<TradeCategory>('שלד ובטונים');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [contractNumber, setContractNumber] = useState('');
  const [signedDate, setSignedDate] = useState(new Date().toISOString().split('T')[0]);
  const [originalAmount, setOriginalAmount] = useState<number>(0);
  const [approvedChangeOrders, setApprovedChangeOrders] = useState<number>(0);
  const [paidToDate, setPaidToDate] = useState<number>(0);
  const [retainagePercent, setRetainagePercent] = useState<number>(5);
  const [paymentTerms, setPaymentTerms] = useState('שוטף+60 מאישור חשבון');
  const [notes, setNotes] = useState('');

  const availableCategories = StorageService.getTradeCategories(project.id);

  const filteredContracts = contracts.filter((c) => {
    const matchesSearch =
      c.contractorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contractNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.contractorContact && c.contractorContact.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = categoryFilter === 'all' || c.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // Calculate Totals
  const totalSigned = contracts.reduce((acc, c) => acc + (c.originalAmount || 0), 0);
  const totalChanges = contracts.reduce((acc, c) => acc + (c.approvedChangeOrders || 0), 0);
  const totalCommitted = totalSigned + totalChanges;
  const totalPaid = contracts.reduce((acc, c) => acc + (c.paidToDate || 0), 0);
  const totalRemaining = totalCommitted - totalPaid;

  const handleCreateContract = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = isCustomCategory ? customCategoryInput.trim() : category;
    if (!contractorName.trim() || originalAmount <= 0 || !finalCategory) return;

    if (isCustomCategory) {
      StorageService.addCustomCategory(finalCategory);
    }

    onAddContract({
      projectId: project.id,
      contractorName: contractorName.trim(),
      contractorContact: contractorContact.trim(),
      phone: phone.trim(),
      category: finalCategory,
      contractNumber: contractNumber.trim() || `CNT-2026-${Math.floor(10 + Math.random() * 90)}`,
      signedDate,
      originalAmount: Number(originalAmount),
      approvedChangeOrders: Number(approvedChangeOrders) || 0,
      paidToDate: Number(paidToDate) || 0,
      retainagePercent: Number(retainagePercent) || 5,
      status: 'in_progress',
      paymentTerms: paymentTerms.trim() || 'שוטף+60',
      notes: notes.trim(),
    });

    // Reset Form
    setContractorName('');
    setContractorContact('');
    setPhone('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setOriginalAmount(0);
    setApprovedChangeOrders(0);
    setPaidToDate(0);
    setNotes('');
    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (contract: ContractorContract) => {
    setSelectedContractForEdit(contract);
    setEditContractorName(contract.contractorName);
    setEditContractorContact(contract.contractorContact || '');
    setEditPhone(contract.phone || '');
    if (availableCategories.includes(contract.category)) {
      setEditCategory(contract.category);
      setEditIsCustomCategory(false);
      setEditCustomCategoryInput('');
    } else {
      setEditIsCustomCategory(true);
      setEditCustomCategoryInput(contract.category);
    }
    setEditContractNumber(contract.contractNumber || '');
    setEditSignedDate(contract.signedDate || '');
    setEditOriginalAmount(contract.originalAmount || 0);
    setEditApprovedChangeOrders(contract.approvedChangeOrders || 0);
    setEditPaidToDate(contract.paidToDate || 0);
    setEditRetainagePercent(contract.retainagePercent || 5);
    setEditPaymentTerms(contract.paymentTerms || '');
    setEditStatus(contract.status || 'in_progress');
    setEditNotes(contract.notes || '');
  };

  const handleSaveEditedContract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractForEdit || !editContractorName.trim()) return;

    const finalCategory = editIsCustomCategory ? editCustomCategoryInput.trim() : editCategory;
    if (!finalCategory) return;

    if (editIsCustomCategory) {
      StorageService.addCustomCategory(finalCategory);
    }

    const updated: ContractorContract = {
      ...selectedContractForEdit,
      contractorName: editContractorName.trim(),
      contractorContact: editContractorContact.trim(),
      phone: editPhone.trim(),
      category: finalCategory,
      contractNumber: editContractNumber.trim() || selectedContractForEdit.contractNumber,
      signedDate: editSignedDate,
      originalAmount: Number(editOriginalAmount) || 0,
      approvedChangeOrders: Number(editApprovedChangeOrders) || 0,
      paidToDate: Number(editPaidToDate) || 0,
      retainagePercent: Number(editRetainagePercent) || 5,
      status: editStatus,
      paymentTerms: editPaymentTerms.trim() || 'שוטף+60',
      notes: editNotes.trim(),
    };

    onUpdateContract(updated);
    setSelectedContractForEdit(null);
  };

  const handleConfirmPayment = () => {
    if (!selectedContractForPayment || additionalPaymentAmount <= 0) return;
    const updated: ContractorContract = {
      ...selectedContractForPayment,
      paidToDate: (selectedContractForPayment.paidToDate || 0) + Number(additionalPaymentAmount),
      notes: paymentNote
        ? `${selectedContractForPayment.notes ? selectedContractForPayment.notes + ' | ' : ''}תשלום נוסף של ${formatCurrency(additionalPaymentAmount)}: ${paymentNote}`
        : selectedContractForPayment.notes,
    };
    onUpdateContract(updated);
    setSelectedContractForPayment(null);
    setAdditionalPaymentAmount(0);
    setPaymentNote('');
  };

  const handleConfirmChangeOrder = () => {
    if (!selectedContractForChange || changeOrderAmount === 0) return;

    const newCO: ContractChangeOrder = {
      id: `co-${Date.now()}`,
      amount: Number(changeOrderAmount),
      reason: changeOrderReason.trim() || 'חריגה / תוספת מאושרת',
      date: changeOrderDate || new Date().toISOString().split('T')[0],
      approvedBy: changeOrderApprovedBy.trim() || undefined,
    };

    const existingCOs = selectedContractForChange.changeOrders || [];
    const updatedCOs = [...existingCOs, newCO];
    const totalApprovedChanges = updatedCOs.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const updated: ContractorContract = {
      ...selectedContractForChange,
      approvedChangeOrders: totalApprovedChanges,
      changeOrders: updatedCOs,
    };

    onUpdateContract(updated);
    setSelectedContractForChange(null);
    setChangeOrderAmount(0);
    setChangeOrderReason('');
    setChangeOrderApprovedBy('');
    setChangeOrderDate(new Date().toISOString().split('T')[0]);
  };

  const handleDeleteChangeOrder = (contract: ContractorContract, changeOrderId: string) => {
    const existingCOs = contract.changeOrders || [];
    const updatedCOs = existingCOs.filter((co) => co.id !== changeOrderId);
    const totalApprovedChanges = updatedCOs.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const updated: ContractorContract = {
      ...contract,
      approvedChangeOrders: totalApprovedChanges,
      changeOrders: updatedCOs,
    };

    onUpdateContract(updated);
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>חוזים סגורים ועלויות עבודות</span>
            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
              {contracts.length} חוזים חתומים
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded border font-medium ${
                isVatIncluded
                  ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              {isVatIncluded ? `הסכומים מוזנים כולל מע״מ (${vatRate}%)` : `הסכומים מוזנים לפני מע״מ (${vatRate}%)`}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר הסכמים סגורים מול קבלני ביצוע, שורות חריגות מאושרות, תשלומי חשבונות חלקיים וערבויות.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף חוזה סגור חדש
        </button>
      </div>

      {/* Financial Metrics Summary with full VAT Breakdown */}
      {(() => {
        const signedVat = getVatBreakdown(totalSigned);
        const changesVat = getVatBreakdown(totalChanges);
        const paidVat = getVatBreakdown(totalPaid);
        const remainingVat = getVatBreakdown(totalRemaining);

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">סה״כ סכום חוזים מקורי</div>
              <div className="text-2xl font-bold font-mono text-white tracking-tight">
                {formatCurrency(totalSigned)}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-1.5">
                <span>לפני: <strong className="text-slate-200">{formatCurrency(signedVat.net)}</strong></span>
                <span>·</span>
                <span>מע״מ: <strong className="text-amber-400">{formatCurrency(signedVat.vat)}</strong></span>
                <span>·</span>
                <span>כולל: <strong className="text-emerald-400">{formatCurrency(signedVat.gross)}</strong></span>
              </div>
              <div className="text-xs text-slate-500 mt-2">{contracts.length} הסכמים חתומים</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">חריגות ותוספות מאושרות</div>
              <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
                +{formatCurrency(totalChanges)}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-1.5">
                <span>לפני: <strong className="text-slate-200">{formatCurrency(changesVat.net)}</strong></span>
                <span>·</span>
                <span>מע״מ: <strong className="text-amber-400">{formatCurrency(changesVat.vat)}</strong></span>
                <span>·</span>
                <span>כולל: <strong className="text-emerald-400">{formatCurrency(changesVat.gross)}</strong></span>
              </div>
              <div className="text-xs text-slate-500 mt-2">
                סה״כ התחייבות: <span className="font-mono text-slate-300 font-semibold">{formatCurrency(totalCommitted)}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">שולם בפועל לקבלנים</div>
              <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
                {formatCurrency(totalPaid)}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-1.5">
                <span>לפני: <strong className="text-slate-200">{formatCurrency(paidVat.net)}</strong></span>
                <span>·</span>
                <span>מע״מ: <strong className="text-amber-400">{formatCurrency(paidVat.vat)}</strong></span>
                <span>·</span>
                <span>כולל: <strong className="text-emerald-400">{formatCurrency(paidVat.gross)}</strong></span>
              </div>
              <div className="text-xs text-slate-500 mt-2">
                {totalCommitted > 0 ? Math.round((totalPaid / totalCommitted) * 100) : 0}% מההתחייבות שולם
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">יתרה פתוחה לתשלום</div>
              <div className="text-2xl font-bold font-mono text-blue-400 tracking-tight">
                {formatCurrency(totalRemaining)}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-1.5">
                <span>לפני: <strong className="text-slate-200">{formatCurrency(remainingVat.net)}</strong></span>
                <span>·</span>
                <span>מע״מ: <strong className="text-amber-400">{formatCurrency(remainingVat.vat)}</strong></span>
                <span>·</span>
                <span>כולל: <strong className="text-emerald-400">{formatCurrency(remainingVat.gross)}</strong></span>
              </div>
              <div className="text-xs text-slate-500 mt-2">חשבונות עתידיים עד גמר עבודות</div>
            </div>
          </div>
        );
      })()}

      {/* Filter and Search Bar with View Mode Switch */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי שם קבלן, מספר חוזה או איש קשר..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'table'
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="תצוגת שורות טבלה של כל החוזים ושורות החריגות"
            >
              <List className="w-3.5 h-3.5" />
              <span>שורות כל החוזים</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'cards'
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="תצוגת כרטיסים מורחבים"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>כרטיסים</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">סינון ענף:</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            >
              <option value="all">כל הענפים ({contracts.length})</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Contracts View (Table Rows or Cards) */}
      {filteredContracts.length === 0 ? (
        <div className="py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
          <FileCheck2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-medium">לא נמצאו חוזים סגורים התואמים לחיפוש.</p>
          <p className="text-xs text-slate-500 mt-1">לחץ על ״הוסף חוזה סגור חדש״ כדי להזין הסכם קבלן.</p>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View: Full Rows of Contracts with Sub-Rows for Change Orders */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950/70 text-slate-400 border-b border-slate-800 font-semibold">
                <tr>
                  <th className="py-3 px-4">מספר חוזה</th>
                  <th className="py-3 px-4">קבלן ואיש קשר</th>
                  <th className="py-3 px-4">ענף</th>
                  <th className="py-3 px-3">נחתם</th>
                  <th className="py-3 px-4 text-left">חוזה בסיס ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})</th>
                  <th className="py-3 px-4 text-left">חריגות (+₪)</th>
                  <th className="py-3 px-4 text-left">סה״כ התחייבות</th>
                  <th className="py-3 px-4 text-left">שולם בפועל</th>
                  <th className="py-3 px-4 text-left">יתרה לתשלום</th>
                  <th className="py-3 px-4 text-center">פעולות</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredContracts.map((contract) => {
                  const committed = (contract.originalAmount || 0) + (contract.approvedChangeOrders || 0);
                  const paid = contract.paidToDate || 0;
                  const remaining = committed - paid;
                  const origVat = getVatBreakdown(contract.originalAmount);
                  const changesVat = getVatBreakdown(contract.approvedChangeOrders);
                  const committedVat = getVatBreakdown(committed);
                  const cos = contract.changeOrders || [];

                  return (
                    <React.Fragment key={contract.id}>
                      <tr className="hover:bg-slate-800/40 transition-colors group">
                        <td className="py-3 px-4 font-mono font-bold text-amber-400">
                          {contract.contractNumber}
                        </td>
                        <td className="py-3 px-4 font-medium text-white">
                          <div className="font-bold">{contract.contractorName}</div>
                          {contract.contractorContact && (
                            <div className="text-[11px] text-slate-400 font-normal">
                              {contract.contractorContact} {contract.phone ? `· ${contract.phone}` : ''}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-300 font-medium">
                          {contract.category}
                        </td>
                        <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                          {formatDate(contract.signedDate)}
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-bold text-slate-100">
                          <div>{formatCurrency(contract.originalAmount)}</div>
                          <div className="text-[10px] text-slate-400 font-normal">
                            לפני: {formatCurrency(origVat.net)} | מע״מ: {formatCurrency(origVat.vat)}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-bold text-amber-400">
                          {contract.approvedChangeOrders > 0 ? (
                            <span>+{formatCurrency(contract.approvedChangeOrders)}</span>
                          ) : (
                            <span className="text-slate-600 font-normal">-</span>
                          )}
                          {cos.length > 0 && (
                            <div className="text-[10px] text-amber-400/80 font-normal">
                              {cos.length} שורות חריגה
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-bold text-white">
                          <div>{formatCurrency(committed)}</div>
                          <div className="text-[10px] text-emerald-400 font-normal">
                            כולל מע״מ: {formatCurrency(committedVat.gross)}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-semibold text-emerald-400">
                          {formatCurrency(paid)}
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-semibold text-blue-400">
                          {formatCurrency(remaining)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedContractForChange(contract)}
                              className="px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[11px] font-medium transition-colors"
                              title="הוסף שורת חריגה מאושרת לחוזה זה"
                            >
                              + חריגה
                            </button>
                            <button
                              onClick={() => setSelectedContractForPayment(contract)}
                              className="px-2 py-1 rounded bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium transition-colors"
                              title="הזן תשלום חשבון"
                            >
                              תשלום
                            </button>
                            <button
                              onClick={() => handleOpenEditModal(contract)}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
                              title="ערוך חוזה"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteContract(contract.id)}
                              className="p-1 rounded hover:bg-slate-800 text-slate-500 hover:text-rose-400 transition-colors"
                              title="מחק חוזה"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Sub-rows for each approved change order under this contract */}
                      {cos.map((co, idx) => {
                        const coVat = getVatBreakdown(co.amount);
                        return (
                          <tr
                            key={co.id || idx}
                            className="bg-amber-950/15 border-b border-amber-900/30 text-xs font-mono hover:bg-amber-950/25 transition-colors"
                          >
                            <td className="py-2 px-4 text-amber-400 font-bold text-center">
                              ↳ חריגה #{idx + 1}
                            </td>
                            <td colSpan={2} className="py-2 px-4 font-sans text-slate-200">
                              <span className="font-semibold text-white">{co.reason}</span>
                              {co.approvedBy && (
                                <span className="text-[10px] text-slate-400 font-sans mr-2 bg-slate-800/80 px-1.5 py-0.5 rounded">
                                  אושר ע״י: {co.approvedBy}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-slate-400 text-[11px]">
                              {formatDate(co.date)}
                            </td>
                            <td className="py-2 px-4 text-slate-500 text-left">-</td>
                            <td className="py-2 px-4 font-bold text-amber-400 text-left">
                              +{formatCurrency(co.amount)}
                            </td>
                            <td colSpan={3} className="py-2 px-4 text-left text-[11px] text-slate-400">
                              לפני מע״מ: <strong className="text-slate-200">{formatCurrency(coVat.net)}</strong> · מע״מ ({vatRate}%): <strong className="text-amber-400">{formatCurrency(coVat.vat)}</strong> · כולל מע״מ: <strong className="text-emerald-400">{formatCurrency(coVat.gross)}</strong>
                            </td>
                            <td className="py-2 px-4 text-center">
                              <button
                                onClick={() => handleDeleteChangeOrder(contract, co.id)}
                                className="text-slate-500 hover:text-rose-400 p-1 transition-colors text-xs"
                                title="מחק שורת חריגה זו"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Cards View */
        <div className="space-y-4">
          {filteredContracts.map((contract) => {
            const committed = (contract.originalAmount || 0) + (contract.approvedChangeOrders || 0);
            const paid = contract.paidToDate || 0;
            const remaining = committed - paid;
            const paidPercent = committed > 0 ? Math.min(100, Math.round((paid / committed) * 100)) : 0;
            const origVat = getVatBreakdown(contract.originalAmount);
            const changesVat = getVatBreakdown(contract.approvedChangeOrders);
            const paidVat = getVatBreakdown(paid);
            const remVat = getVatBreakdown(remaining);

            return (
              <div
                key={contract.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition-all space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                        {contract.contractNumber}
                      </span>
                      <span className="text-xs text-amber-400 font-medium">
                        {contract.category}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-xs text-slate-400">
                        נחתם: {formatDate(contract.signedDate)}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {contract.contractorName}
                    </h3>

                    {contract.contractorContact && (
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                        <span>איש קשר: {contract.contractorContact}</span>
                        {contract.phone && (
                          <a
                            href={`tel:${contract.phone}`}
                            className="text-amber-400 hover:underline flex items-center gap-1 font-mono"
                          >
                            <Phone className="w-3 h-3" />
                            {contract.phone}
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-start">
                    <button
                      onClick={() => setSelectedContractForPayment(contract)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      הזן תשלום חשבון
                    </button>
                    <button
                      onClick={() => setSelectedContractForChange(contract)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      הזן חריגה / שינוי
                    </button>
                    <button
                      onClick={() => handleOpenEditModal(contract)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="ערוך את כל פרטי החוזה"
                    >
                      <Pencil className="w-3.5 h-3.5 text-amber-400" />
                      ערוך חוזה
                    </button>
                    <button
                      onClick={() => onDeleteContract(contract.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors text-xs"
                      title="מחק חוזה"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Financial breakdown mini-grid with VAT Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/50 p-3.5 rounded-lg border border-slate-800/80 text-xs">
                  <div>
                    <span className="text-slate-500 block">סכום חוזה מקורי ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})</span>
                    <span className="text-sm font-bold font-mono text-slate-200 mt-0.5 block">
                      {formatCurrency(contract.originalAmount)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      לפני: {formatCurrency(origVat.net)} | מע״מ: {formatCurrency(origVat.vat)}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">חריגות מאושרות</span>
                    <span className="text-sm font-bold font-mono text-amber-400 mt-0.5 block">
                      {contract.approvedChangeOrders > 0 ? `+${formatCurrency(contract.approvedChangeOrders)}` : 'אין חריגות'}
                    </span>
                    {contract.approvedChangeOrders > 0 && (
                      <span className="text-[10px] text-amber-400/80 font-mono block mt-0.5">
                        לפני: {formatCurrency(changesVat.net)} | מע״מ: {formatCurrency(changesVat.vat)}
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-slate-500 block">שולם בפועל</span>
                    <span className="text-sm font-bold font-mono text-emerald-400 mt-0.5 block">
                      {formatCurrency(paid)}
                    </span>
                    <span className="text-[10px] text-emerald-400/80 font-mono block mt-0.5">
                      לפני: {formatCurrency(paidVat.net)} | מע״מ: {formatCurrency(paidVat.vat)}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">יתרה לתשלום</span>
                    <span className="text-sm font-bold font-mono text-white mt-0.5 block">
                      {formatCurrency(remaining)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      כולל: {formatCurrency(remVat.gross)}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>ביצוע תשלומים: {paidPercent}% מתוך ההתחייבות</span>
                    <span>תנאי תשלום: {contract.paymentTerms} (עיכבון ערבות: {contract.retainagePercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-400 h-full rounded-full transition-all duration-300"
                      style={{ width: `${paidPercent}%` }}
                    />
                  </div>
                </div>

                {contract.notes && (
                  <p className="text-xs text-slate-400 bg-slate-800/30 p-2.5 rounded-lg">
                    <span className="text-slate-500 font-semibold">סטטוס והערות פיקוח: </span>
                    {contract.notes}
                  </p>
                )}

                {/* Approved Variations & Change Orders Breakdown Section */}
                <div className="border-t border-slate-800/80 pt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                        פירוט חריגות ותוספות מאושרות לחוזה
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {contract.changeOrders && contract.changeOrders.length > 0
                          ? `${contract.changeOrders.length} חריגות (סה״כ ${formatCurrency(contract.approvedChangeOrders)})`
                          : contract.approvedChangeOrders > 0
                          ? `סה״כ ${formatCurrency(contract.approvedChangeOrders)}`
                          : 'ללא חריגות'}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedContractForChange(contract);
                        setChangeOrderAmount(0);
                        setChangeOrderReason('');
                        setChangeOrderApprovedBy('');
                        setChangeOrderDate(new Date().toISOString().split('T')[0]);
                      }}
                      className="text-amber-400 hover:text-amber-300 text-xs font-medium flex items-center gap-1 hover:underline"
                    >
                      <Plus className="w-3 h-3" />
                      הוסף חריגה מאושרת
                    </button>
                  </div>

                  {/* List of individual change orders */}
                  {contract.changeOrders && contract.changeOrders.length > 0 ? (
                    <div className="bg-slate-950/60 rounded-lg border border-slate-800/80 divide-y divide-slate-800/60 overflow-hidden">
                      {contract.changeOrders.map((co, index) => {
                        const coVat = getVatBreakdown(co.amount);
                        return (
                          <div
                            key={co.id || index}
                            className="p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-800/30 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 flex-1 min-w-0 flex-wrap">
                              <span className="text-slate-500 font-mono text-[11px] shrink-0">
                                #{index + 1}
                              </span>
                              <span className="text-slate-400 font-mono text-[11px] shrink-0 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                                {formatDate(co.date)}
                              </span>
                              <span className="text-slate-200 font-medium truncate" title={co.reason}>
                                {co.reason}
                              </span>
                              {co.approvedBy && (
                                <span className="text-[10px] text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded shrink-0">
                                  אושר ע״י: {co.approvedBy}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-mono font-bold text-amber-400 text-sm">
                                +{formatCurrency(co.amount)}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                (לפני: {formatCurrency(coVat.net)} | מע״מ: {formatCurrency(coVat.vat)} | כולל: {formatCurrency(coVat.gross)})
                              </span>
                              <button
                                onClick={() => handleDeleteChangeOrder(contract, co.id)}
                                className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                                title="מחק חריגה זו מהחוזה"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : contract.approvedChangeOrders > 0 ? (
                    <div className="p-2.5 bg-slate-950/40 rounded-lg border border-slate-800/60 text-xs flex items-center justify-between">
                      <span className="text-slate-400">
                        סכום חריגות קיים: <span className="font-semibold text-amber-300 font-mono">+{formatCurrency(contract.approvedChangeOrders)}</span> (לחץ על &quot;הוסף חריגה מאושרת&quot; להזנת פירוט שורות).
                      </span>
                    </div>
                  ) : (
                    <div className="p-2 bg-slate-950/30 rounded-lg border border-dashed border-slate-800/60 text-slate-500 text-[11px] flex items-center justify-between">
                      <span>טרם נרשמו חריגות מאושרות לחוזה זה.</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Record Payment Modal */}
      {selectedContractForPayment && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">הזנת תשלום חשבון לקבלן</h3>
                <p className="text-xs text-slate-400">{selectedContractForPayment.contractorName}</p>
              </div>
              <button
                onClick={() => setSelectedContractForPayment(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-3">
              <div className="p-3 bg-slate-950 rounded-lg space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>סך חוזה כולל:</span>
                  <span className="font-mono text-white">
                    {formatCurrency(
                      (selectedContractForPayment.originalAmount || 0) +
                        (selectedContractForPayment.approvedChangeOrders || 0)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>שולם עד כה:</span>
                  <span className="font-mono text-emerald-400">
                    {formatCurrency(selectedContractForPayment.paidToDate)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">סכום התשלום החדש (₪) *</label>
                <input
                  type="number"
                  min="1"
                  placeholder="לדוגמה: 250000"
                  value={additionalPaymentAmount || ''}
                  onChange={(e) => setAdditionalPaymentAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">מספר חשבון חלקי / הערות</label>
                <input
                  type="text"
                  placeholder="למשל: חשבון חלקי מס׳ 4 בגין יציקת קומה 3"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedContractForPayment(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                >
                  אשר תשלום
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Record Change Order Modal */}
      {selectedContractForChange && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">הזנת חריגה / תוספת מאושרת לחוזה</h3>
                <p className="text-xs text-slate-400">{selectedContractForChange.contractorName}</p>
              </div>
              <button
                onClick={() => setSelectedContractForChange(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    סכום חריגה / תוספת ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="לדוגמה: 45000"
                    value={changeOrderAmount || ''}
                    onChange={(e) => setChangeOrderAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך אישור השינוי *</label>
                  <input
                    type="date"
                    required
                    value={changeOrderDate}
                    onChange={(e) => setChangeOrderDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {changeOrderAmount > 0 && (() => {
                const vb = calculateVat(changeOrderAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-amber-500/30 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">לפני מע״מ (נטו)</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">כולל מע״מ (ברוטו)</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div>
                <label className="block text-slate-300 mb-1">נימוק / תיאור מפורט של החריגה *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="לדוגמה: הגדלת קוטר זיון ברזל עקב הנחיות מהנדס קונסטרוקציה"
                  value={changeOrderReason}
                  onChange={(e) => setChangeOrderReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">אושר ע״י (אופציונלי)</label>
                <input
                  type="text"
                  placeholder="למשל: מהנדס קונסטרוקציה / מפקח צמוד / מזמין"
                  value={changeOrderApprovedBy}
                  onChange={(e) => setChangeOrderApprovedBy(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedContractForChange(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-750"
                >
                  ביטול
                </button>
                <button
                  type="button"
                  onClick={handleConfirmChangeOrder}
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold shadow-sm"
                >
                  אשר והוסף חריגה לחוזה
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Contract Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הזנת חוזה סגור עם קבלן
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateContract} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם חברת הקבלן *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: סולל ובונה תשתיות בע״מ"
                  value={contractorName}
                  onChange={(e) => setContractorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">ענף / תחום ביצוע *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(!isCustomCategory);
                        if (!isCustomCategory) {
                          setCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {isCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן ענף (למשל: חיפוי HPL, בית חכם)"
                      value={customCategoryInput}
                      onChange={(e) => setCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={category}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomCategory(true);
                          setCustomCategoryInput('');
                        } else {
                          setCategory(e.target.value as TradeCategory);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד ענף ידנית שלא ברשימה...</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">מספר חוזה</label>
                  <input
                    type="text"
                    placeholder="למשל: CNT-2026-08"
                    value={contractNumber}
                    onChange={(e) => setContractNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">איש קשר קבלן</label>
                  <input
                    type="text"
                    placeholder="שם מנהל עבודה / מנכ״ל"
                    value={contractorContact}
                    onChange={(e) => setContractorContact(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טלפון נייד</label>
                  <input
                    type="text"
                    placeholder="05X-XXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    סכום חוזה מקורי ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="לדוגמה: 1500000"
                    value={originalAmount || ''}
                    onChange={(e) => setOriginalAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">
                    שולם עד כה ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={paidToDate || ''}
                    onChange={(e) => setPaidToDate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {originalAmount > 0 && (() => {
                const vb = calculateVat(originalAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-slate-700/60 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">לפני מע״מ (נטו)</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">כולל מע״מ (ברוטו)</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">תאריך חתימת חוזה</label>
                  <input
                    type="date"
                    value={signedDate}
                    onChange={(e) => setSignedDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">אחוז עיכבון / ערבות (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={retainagePercent}
                    onChange={(e) => setRetainagePercent(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">תנאי תשלום</label>
                <input
                  type="text"
                  placeholder="שוטף+60 מאישור חשבון פיקוח"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות ודגשים</label>
                <textarea
                  rows={2}
                  placeholder="תנאים מיוחדים, לוחות זמנים, שלבי מסירה..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  שמור חוזה סגור
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Contract Modal */}
      {selectedContractForEdit && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-amber-400" />
                עריכת פרטי חוזה - {selectedContractForEdit.contractorName}
              </h3>
              <button
                onClick={() => setSelectedContractForEdit(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedContract} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם חברת הקבלן *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: סולל ובונה תשתיות בע״מ"
                  value={editContractorName}
                  onChange={(e) => setEditContractorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">ענף / תחום ביצוע *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setEditIsCustomCategory(!editIsCustomCategory);
                        if (!editIsCustomCategory) {
                          setEditCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {editIsCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {editIsCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן ענף (למשל: חיפוי HPL, בית חכם)"
                      value={editCustomCategoryInput}
                      onChange={(e) => setEditCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={editCategory}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setEditIsCustomCategory(true);
                          setEditCustomCategoryInput('');
                        } else {
                          setEditCategory(e.target.value as TradeCategory);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד ענף ידנית שלא ברשימה...</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">מספר חוזה</label>
                  <input
                    type="text"
                    placeholder="למשל: CNT-2026-08"
                    value={editContractNumber}
                    onChange={(e) => setEditContractNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">איש קשר קבלן</label>
                  <input
                    type="text"
                    placeholder="שם מנהל עבודה / מנכ״ל"
                    value={editContractorContact}
                    onChange={(e) => setEditContractorContact(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טלפון נייד</label>
                  <input
                    type="text"
                    placeholder="05X-XXXXXXX"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    חוזה מקורי ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editOriginalAmount || ''}
                    onChange={(e) => setEditOriginalAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">
                    חריגות ({isVatIncluded ? 'כולל' : 'לפני'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editApprovedChangeOrders || ''}
                    onChange={(e) => setEditApprovedChangeOrders(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">
                    שולם ({isVatIncluded ? 'כולל' : 'לפני'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editPaidToDate || ''}
                    onChange={(e) => setEditPaidToDate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {editOriginalAmount > 0 && (() => {
                const totalGrossOrNet = editOriginalAmount + (editApprovedChangeOrders || 0);
                const vb = calculateVat(totalGrossOrNet, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-slate-700/60 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">סה״כ חוזה לפני מע״מ</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">סה״כ חוזה כולל מע״מ</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">תאריך חתימה</label>
                  <input
                    type="date"
                    value={editSignedDate}
                    onChange={(e) => setEditSignedDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">עיכבון / ערבות (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={editRetainagePercent}
                    onChange={(e) => setEditRetainagePercent(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">סטטוס חוזה</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ContractStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="signed">נחתם (טרם החל)</option>
                    <option value="in_progress">בביצוע פעיל באתר</option>
                    <option value="completed">הושלם ומסר עבודה</option>
                    <option value="on_hold">מושהה / בהקפאה</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">תנאי תשלום</label>
                <input
                  type="text"
                  placeholder="שוטף+60 מאישור חשבון פיקוח"
                  value={editPaymentTerms}
                  onChange={(e) => setEditPaymentTerms(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות ודגשים</label>
                <textarea
                  rows={2}
                  placeholder="תנאים מיוחדים, לוחות זמנים, שלבי מסירה..."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedContractForEdit(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shadow-sm"
                >
                  שמור שינויים בחוזה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 26. `src/components/ScheduleManager.tsx`

```tsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import {
  Calendar,
  Clock,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Flag,
  Layers,
  TrendingUp,
  X,
  ChevronRight,
  ChevronLeft,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Briefcase,
  User,
  Link2,
  ArrowRight,
  GitBranch,
} from 'lucide-react';
import { Project, TimelineItem, TradeCategory, DependencyType } from '../types';
import { ALL_CATEGORIES } from '../services/storageService';
import { formatDate, formatCurrency, daysUntil, isOverdue } from '../utils/formatters';

// Helper: Calculate inclusive calendar days duration
export const calculateDurationInDays = (start: string, end: string): number => {
  if (!start || !end) return 1;
  const dStart = new Date(start);
  const dEnd = new Date(end);
  if (Number.isNaN(dStart.getTime()) || Number.isNaN(dEnd.getTime())) return 1;
  const diffTime = dEnd.getTime() - dStart.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
};

// Helper: Calculate end date from start date and duration (days)
export const calculateEndDateFromDuration = (start: string, duration: number): string => {
  if (!start || duration <= 0) return start;
  const dStart = new Date(start);
  if (Number.isNaN(dStart.getTime())) return start;
  dStart.setDate(dStart.getDate() + Math.max(0, duration - 1));
  return dStart.toISOString().split('T')[0];
};

// Helper: Calculate next calendar day
export const getNextDay = (dateStr: string): string => {
  if (!dateStr) return dateStr;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

interface ScheduleManagerProps {
  project: Project;
  timelineItems: TimelineItem[];
  budgetTotals: any;
  onAddTimelineItem: (item: Omit<TimelineItem, 'id'>) => void;
  onUpdateTimelineItem: (item: TimelineItem) => void;
  onDeleteTimelineItem: (id: string) => void;
}

type ViewMode = 'weeks' | 'months' | 'quarters';

export const ScheduleManager: React.FC<ScheduleManagerProps> = ({
  project,
  timelineItems,
  budgetTotals,
  onAddTimelineItem,
  onUpdateTimelineItem,
  onDeleteTimelineItem,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('months');
  const [filterType, setFilterType] = useState<'all' | 'milestones' | 'phases' | 'critical' | 'in_progress'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedItemForEdit, setSelectedItemForEdit] = useState<TimelineItem | null>(null);
  const [editDurationDays, setEditDurationDays] = useState<number>(1);

  // New Item Form State
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'task' | 'phase' | 'milestone'>('task');
  const [newStartDate, setNewStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDurationDays, setNewDurationDays] = useState<number>(30);
  const [newEndDate, setNewEndDate] = useState(
    calculateEndDateFromDuration(new Date().toISOString().split('T')[0], 30)
  );
  const [newPredecessorId, setNewPredecessorId] = useState<string>('');
  const [newDependencyType, setNewDependencyType] = useState<DependencyType>('finish_to_start');
  const [newProgress, setNewProgress] = useState<number>(0);
  const [newAssignee, setNewAssignee] = useState('');
  const [newCategory, setNewCategory] = useState<string>('שלד ובטונים');
  const [newIsCritical, setNewIsCritical] = useState<boolean>(false);
  const [newNotes, setNewNotes] = useState('');

  // Filter items
  const filteredItems = useMemo(() => {
    return timelineItems.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.assignee && item.assignee.toLowerCase().includes(searchTerm.toLowerCase()));

      let matchesFilter = true;
      if (filterType === 'milestones') matchesFilter = item.type === 'milestone';
      if (filterType === 'phases') matchesFilter = item.type === 'phase';
      if (filterType === 'critical') matchesFilter = !!item.isCriticalPath;
      if (filterType === 'in_progress') matchesFilter = item.status === 'in_progress';

      const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;

      return matchesSearch && matchesFilter && matchesCat;
    });
  }, [timelineItems, searchTerm, filterType, categoryFilter]);

  // Key KPI stats
  const totalItems = timelineItems.length;
  const milestones = timelineItems.filter((t) => t.type === 'milestone');
  const achievedMilestones = milestones.filter((t) => t.status === 'completed' || t.progressPercent === 100).length;
  const criticalItems = timelineItems.filter((t) => t.isCriticalPath);

  // Safe Date parser to prevent NaN/Invalid Date in D3 scaleTime()
  const safeDate = (val?: string, fallback?: Date): Date => {
    const fb = fallback || new Date();
    if (!val) return fb;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? fb : d;
  };

  // Calculate project schedule timeline elapsed %
  const fallbackStart = new Date();
  const fallbackEnd = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000);
  const projectStart = safeDate(project.startDate, fallbackStart).getTime();
  const projectEnd = safeDate(project.estimatedEndDate, fallbackEnd).getTime();
  const now = new Date().getTime();
  const totalDuration = Math.max(1, projectEnd - projectStart);
  const elapsedDuration = Math.max(0, Math.min(totalDuration, now - projectStart));
  const timeProgressPercent = Math.min(100, Math.round((elapsedDuration / totalDuration) * 100));
  const daysLeftToHandover = Math.max(0, Math.ceil((projectEnd - now) / (1000 * 60 * 60 * 24)));

  // Render D3 Gantt Chart
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = Math.max(900, container.clientWidth);
    const rowHeight = 38;
    const margin = { top: 60, right: 280, bottom: 40, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = Math.max(260, filteredItems.length * rowHeight);
    const totalHeight = innerHeight + margin.top + margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    svg.attr('width', width).attr('height', totalHeight);

    // Calculate overall time domain safely
    let minDate = safeDate(project.startDate, new Date());
    let maxDate = safeDate(project.estimatedEndDate, new Date(minDate.getTime() + 180 * 24 * 60 * 60 * 1000));
    if (maxDate <= minDate) {
      maxDate = new Date(minDate.getTime() + 90 * 24 * 60 * 60 * 1000);
    }

    if (filteredItems.length > 0) {
      const dates = filteredItems.flatMap((d) => [
        safeDate(d.startDate, minDate),
        safeDate(d.endDate, safeDate(d.startDate, minDate)),
      ]);
      const itemMin = d3.min(dates);
      const itemMax = d3.max(dates);
      if (itemMin && itemMin < minDate) minDate = itemMin;
      if (itemMax && itemMax > maxDate) maxDate = itemMax;
    }

    // Add padding to time domain
    minDate = d3.timeMonth.offset(minDate, -1);
    maxDate = d3.timeMonth.offset(maxDate, 1);

    // X Scale (Time Scale)
    const xScale = d3.scaleTime().domain([minDate, maxDate]).range([0, innerWidth]);

    // Create main chart group
    const g = svg.append('g').attr('transform', `translate(${margin.right},${margin.top})`);

    // Grid lines & Time axis
    let timeInterval = d3.timeMonth.every(1);
    let timeFormat = d3.timeFormat('%m/%Y');

    if (viewMode === 'weeks') {
      timeInterval = d3.timeWeek.every(2);
      timeFormat = d3.timeFormat('%d/%m');
    } else if (viewMode === 'quarters') {
      timeInterval = d3.timeMonth.every(3);
      timeFormat = d3.timeFormat('Q%q %Y');
    }

    const xAxis = d3
      .axisTop(xScale)
      .ticks(timeInterval as any)
      .tickFormat((d) => timeFormat(d as Date))
      .tickSize(-innerHeight);

    const axisG = g.append('g').attr('class', 'timeline-axis').call(xAxis);

    // Style axis & grid lines
    axisG.select('.domain').attr('stroke', '#334155');
    axisG
      .selectAll('.tick line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '2,2')
      .attr('stroke-width', 1);

    axisG
      .selectAll('.tick text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '11px')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('dy', '-10px');

    // Zebra row backgrounds
    g.selectAll('.row-bg')
      .data(filteredItems)
      .enter()
      .append('rect')
      .attr('class', 'row-bg')
      .attr('x', 0)
      .attr('y', (_, i) => i * rowHeight)
      .attr('width', innerWidth)
      .attr('height', rowHeight)
      .attr('fill', (_, i) => (i % 2 === 0 ? 'rgba(30, 41, 59, 0.2)' : 'rgba(15, 23, 42, 0.4)'))
      .attr('rx', 4);

    // Draw Left/RTL labels column (Task Title, Assignee, Dates)
    const labelColumn = svg
      .append('g')
      .attr('class', 'labels-column')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Column header for labels
    labelColumn
      .append('text')
      .attr('x', margin.right - margin.left - 10)
      .attr('y', -16)
      .attr('text-anchor', 'end')
      .attr('fill', '#94a3b8')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .text('משימה / אבן דרך בלו״ז');

    labelColumn
      .append('text')
      .attr('x', 10)
      .attr('y', -16)
      .attr('text-anchor', 'start')
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .attr('font-family', 'JetBrains Mono, monospace')
      .text('ביצוע %');

    // Arrowhead marker definition for task dependencies
    const defs = svg.append('defs');
    defs
      .append('marker')
      .attr('id', 'dep-arrow')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 8)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 1.5 L 8 5 L 0 8.5 z')
      .attr('fill', '#38bdf8');

    // Label rows
    const labelGroups = labelColumn
      .selectAll('.label-row')
      .data(filteredItems)
      .enter()
      .append('g')
      .attr('class', 'label-row cursor-pointer')
      .attr('transform', (_, i) => `translate(0, ${i * rowHeight})`)
      .on('click', (_, d) => handleOpenEditItem(d));

    // Item title
    labelGroups
      .append('text')
      .attr('x', margin.right - margin.left - 10)
      .attr('y', rowHeight / 2 - 2)
      .attr('text-anchor', 'end')
      .attr('fill', (d) => (d.isCriticalPath ? '#fbbf24' : '#f1f5f9'))
      .attr('font-size', '12px')
      .attr('font-weight', (d) => (d.type === 'milestone' || d.isCriticalPath ? '700' : '500'))
      .text((d) => {
        const prefix = d.type === 'milestone' ? '◆ ' : d.isCriticalPath ? '⚡ ' : '';
        const rawTitle = d.title || '';
        const title = rawTitle.length > 28 ? rawTitle.substring(0, 26) + '...' : rawTitle;
        return `${prefix}${title}`;
      });

    // Subtitle: Category & Assignee & Duration & Predecessor
    labelGroups
      .append('text')
      .attr('x', margin.right - margin.left - 10)
      .attr('y', rowHeight / 2 + 13)
      .attr('text-anchor', 'end')
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .text((d) => {
        const dur = calculateDurationInDays(d.startDate, d.endDate);
        const durText = d.type === 'milestone' ? 'אבן דרך' : `${dur} ימים`;
        const pred = d.predecessorId ? timelineItems.find((p) => p.id === d.predecessorId) : null;
        const predText = pred ? ` · 🔗 ${d.dependencyType === 'start_to_start' ? 'SS' : 'FS'}` : '';
        return `${d.category} · ${d.assignee || 'ללא אחראי'} · ${durText}${predText}`;
      });

    // Progress % text badge on left
    labelGroups
      .append('text')
      .attr('x', 12)
      .attr('y', rowHeight / 2 + 4)
      .attr('text-anchor', 'start')
      .attr('fill', (d) => (d.progressPercent === 100 ? '#34d399' : d.progressPercent > 0 ? '#38bdf8' : '#94a3b8'))
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('font-family', 'JetBrains Mono, monospace')
      .text((d) => `${d.progressPercent}%`);

    // Divider line between label column and Gantt bars
    svg
      .append('line')
      .attr('x1', margin.right - 8)
      .attr('y1', margin.top - 30)
      .attr('x2', margin.right - 8)
      .attr('y2', totalHeight - margin.bottom)
      .attr('stroke', '#334155')
      .attr('stroke-width', 1.5);

    // Draw dependency lines between linked tasks before drawing bars
    const linksGroup = g.append('g').attr('class', 'dependency-links-layer pointer-events-none');
    filteredItems.forEach((item, itemIdx) => {
      if (!item.predecessorId) return;
      const predIdx = filteredItems.findIndex((p) => p.id === item.predecessorId);
      if (predIdx === -1) return;
      const pred = filteredItems[predIdx];

      const isSS = item.dependencyType === 'start_to_start';
      const sourceDate = isSS ? safeDate(pred.startDate, minDate) : safeDate(pred.endDate, minDate);
      const targetDate = safeDate(item.startDate, minDate);

      const sourceX = xScale(sourceDate);
      const sourceY = predIdx * rowHeight + rowHeight / 2;
      const targetX = xScale(targetDate);
      const targetY = itemIdx * rowHeight + rowHeight / 2;

      if (!Number.isFinite(sourceX) || !Number.isFinite(targetX)) return;

      const path = d3.path();
      path.moveTo(sourceX, sourceY);
      const midX = sourceX + (targetX > sourceX ? 14 : -14);
      path.lineTo(midX, sourceY);
      path.lineTo(midX, targetY);
      path.lineTo(targetX - 2, targetY);

      linksGroup
        .append('path')
        .attr('d', path.toString())
        .attr('fill', 'none')
        .attr('stroke', '#38bdf8')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', isSS ? '3,3' : 'none')
        .attr('marker-end', 'url(#dep-arrow)')
        .attr('opacity', 0.85);
    });

    // Tooltip handler
    const tooltip = d3.select(tooltipRef.current);

    // Draw Gantt Bars & Milestone Diamonds
    const rows = g
      .selectAll('.gantt-row')
      .data(filteredItems)
      .enter()
      .append('g')
      .attr('class', 'gantt-row')
      .attr('transform', (_, i) => `translate(0, ${i * rowHeight})`);

    rows.each(function (d) {
      const node = d3.select(this);
      const sDate = safeDate(d.startDate, minDate);
      const eDate = safeDate(d.endDate, sDate);
      const startX = xScale(sDate);
      const endX = xScale(eDate);
      const barWidth = Math.max(14, (Number.isFinite(endX) && Number.isFinite(startX)) ? endX - startX : 14);
      const barHeight = d.type === 'phase' ? 22 : 18;
      const barY = (rowHeight - barHeight) / 2;

      if (d.type === 'milestone') {
        // Milestone Diamond
        const diamondSize = 13;
        const diamondGroup = node
          .append('g')
          .attr('class', 'milestone-node cursor-pointer')
          .attr('transform', `translate(${startX}, ${rowHeight / 2})`);

        // Glow halo for critical milestones
        if (d.isCriticalPath) {
          diamondGroup
            .append('path')
            .attr('d', d3.symbol().type(d3.symbolDiamond).size(260)())
            .attr('fill', 'rgba(245, 158, 11, 0.25)')
            .attr('stroke', '#f59e0b')
            .attr('stroke-width', 1.5);
        }

        diamondGroup
          .append('path')
          .attr('d', d3.symbol().type(d3.symbolDiamond).size(150)())
          .attr('fill', d.progressPercent === 100 ? '#10b981' : d.isCriticalPath ? '#f59e0b' : '#38bdf8')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.5);

        // Milestone date label
        diamondGroup
          .append('text')
          .attr('x', 14)
          .attr('y', 4)
          .attr('fill', '#cbd5e1')
          .attr('font-size', '10px')
          .attr('font-family', 'JetBrains Mono, monospace')
          .text(formatDate(d.startDate));
      } else {
        // Task / Phase Gantt Bar
        const barGroup = node.append('g').attr('class', 'task-bar-group cursor-pointer');

        // Background Bar
        barGroup
          .append('rect')
          .attr('x', startX)
          .attr('y', barY)
          .attr('width', barWidth)
          .attr('height', barHeight)
          .attr('rx', 4)
          .attr('fill', d.isCriticalPath ? 'rgba(245, 158, 11, 0.2)' : 'rgba(51, 65, 85, 0.5)')
          .attr('stroke', d.isCriticalPath ? '#f59e0b' : '#475569')
          .attr('stroke-width', d.isCriticalPath ? 1.5 : 1);

        // Progress Fill
        if (d.progressPercent > 0) {
          const progressWidth = Math.max(0, (barWidth * d.progressPercent) / 100);
          barGroup
            .append('rect')
            .attr('x', startX)
            .attr('y', barY)
            .attr('width', progressWidth)
            .attr('height', barHeight)
            .attr('rx', 4)
            .attr(
              'fill',
              d.progressPercent === 100
                ? '#10b981'
                : d.isCriticalPath
                ? '#f59e0b'
                : '#3b82f6'
            );
        }

        // Inline text label on bar if width allows
        if (barWidth > 70) {
          barGroup
            .append('text')
            .attr('x', startX + 8)
            .attr('y', barY + barHeight / 2 + 4)
            .attr('fill', '#ffffff')
            .attr('font-size', '10px')
            .attr('font-weight', '500')
            .text(d.title.length > 20 ? d.title.substring(0, 18) + '...' : d.title);
        }
      }

      // Tooltip Events
      node
        .on('mouseenter', (event) => {
          const durationDays = calculateDurationInDays(d.startDate, d.endDate);
          const pred = d.predecessorId ? timelineItems.find((p) => p.id === d.predecessorId) : null;

          tooltip.style('opacity', 1).html(`
            <div class="p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs space-y-1.5 text-right font-sans">
              <div class="flex items-center justify-between gap-3 border-b border-slate-800 pb-1.5">
                <span class="font-bold text-white">${d.title}</span>
                <span class="px-1.5 py-0.5 rounded text-[10px] ${
                  d.type === 'milestone' ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-500/20 text-blue-300'
                }">
                  ${d.type === 'milestone' ? 'אבן דרך' : d.type === 'phase' ? 'שלב ראשי' : 'משימה'}
                </span>
              </div>
              <div class="flex justify-between gap-4 text-slate-400">
                <span>תחום / ענף:</span>
                <span class="text-slate-200 font-medium">${d.category}</span>
              </div>
              <div class="flex justify-between gap-4 text-slate-400">
                <span>לו״ז ביצוע:</span>
                <span class="font-mono text-slate-200">${formatDate(d.startDate)} — ${formatDate(d.endDate)}</span>
              </div>
              <div class="flex justify-between gap-4 text-slate-400">
                <span>משך זמן ביצוע:</span>
                <span class="font-mono text-amber-300 font-semibold">${durationDays} ימים</span>
              </div>
              ${
                pred
                  ? `<div class="flex justify-between gap-4 text-slate-400">
                      <span>תלוי במשימת קדם:</span>
                      <span class="text-blue-300 font-medium">
                        ${pred.title} (${d.dependencyType === 'start_to_start' ? 'התחלה להתחלה SS' : 'סיום להתחלה FS'})
                      </span>
                    </div>`
                  : ''
              }
              <div class="flex justify-between gap-4 text-slate-400">
                <span>באחריות:</span>
                <span class="text-amber-300">${d.assignee || 'טרם שובץ'}</span>
              </div>
              <div class="flex justify-between gap-4 text-slate-400">
                <span>התקדמות ביצוע:</span>
                <span class="font-mono font-bold text-emerald-400">${d.progressPercent}%</span>
              </div>
              ${d.isCriticalPath ? '<div class="text-[11px] text-amber-400 font-semibold">⚡ נמצא על הנתיב הקריטי של הפרויקט</div>' : ''}
              ${d.notes ? `<div class="text-[11px] text-slate-400 italic pt-1 border-t border-slate-800">${d.notes}</div>` : ''}
            </div>
          `);
        })
        .on('mousemove', (event) => {
          tooltip
            .style('left', `${event.pageX + 15}px`)
            .style('top', `${event.pageY - 20}px`);
        })
        .on('mouseleave', () => {
          tooltip.style('opacity', 0);
        })
        .on('click', () => {
          handleOpenEditItem(d);
        });
    });

    // "TODAY" Line Marker
    const todayX = xScale(new Date());
    if (todayX >= 0 && todayX <= innerWidth) {
      const todayG = g.append('g').attr('class', 'today-marker');

      todayG
        .append('line')
        .attr('x1', todayX)
        .attr('y1', -24)
        .attr('x2', todayX)
        .attr('y2', innerHeight)
        .attr('stroke', '#ef4444')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '4,3');

      // Today Header Tag
      const todayBadge = todayG.append('g').attr('transform', `translate(${todayX}, -24)`);

      todayBadge
        .append('rect')
        .attr('x', -24)
        .attr('y', -16)
        .attr('width', 48)
        .attr('height', 16)
        .attr('rx', 4)
        .attr('fill', '#ef4444');

      todayBadge
        .append('text')
        .attr('x', 0)
        .attr('y', -4)
        .attr('text-anchor', 'middle')
        .attr('fill', '#ffffff')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .text('היום');
    }
  }, [filteredItems, viewMode, project]);

  // Add Modal Date & Predecessor Handlers
  const handlePredecessorChange = (predId: string, depType: DependencyType) => {
    setNewPredecessorId(predId);
    setNewDependencyType(depType);
    if (!predId) return;
    const pred = timelineItems.find((t) => t.id === predId);
    if (!pred) return;
    let targetStart = newStartDate;
    if (depType === 'finish_to_start') {
      targetStart = getNextDay(pred.endDate);
    } else {
      targetStart = pred.startDate;
    }
    setNewStartDate(targetStart);
    setNewEndDate(calculateEndDateFromDuration(targetStart, newDurationDays));
  };

  const handleDurationChange = (days: number) => {
    const valid = Math.max(1, days);
    setNewDurationDays(valid);
    setNewEndDate(calculateEndDateFromDuration(newStartDate, valid));
  };

  const handleStartDateChange = (start: string) => {
    setNewStartDate(start);
    setNewEndDate(calculateEndDateFromDuration(start, newDurationDays));
  };

  const handleEndDateChange = (end: string) => {
    setNewEndDate(end);
    const days = calculateDurationInDays(newStartDate, end);
    setNewDurationDays(days);
  };

  const handleCreateTimelineItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTimelineItem({
      projectId: project.id,
      title: newTitle.trim(),
      type: newType,
      startDate: newStartDate,
      endDate: newType === 'milestone' ? newStartDate : newEndDate,
      durationDays: newType === 'milestone' ? 1 : newDurationDays,
      predecessorId: newPredecessorId || undefined,
      dependencyType: newPredecessorId ? newDependencyType : undefined,
      progressPercent: Number(newProgress) || 0,
      assignee: newAssignee.trim(),
      status: Number(newProgress) === 100 ? 'completed' : Number(newProgress) > 0 ? 'in_progress' : 'todo',
      category: newCategory,
      isCriticalPath: newIsCritical,
      notes: newNotes.trim(),
    });

    // Reset Form
    setNewTitle('');
    setNewAssignee('');
    setNewProgress(0);
    setNewNotes('');
    setNewPredecessorId('');
    setNewDurationDays(30);
    setIsAddModalOpen(false);
  };

  // Edit Modal Date & Predecessor Handlers
  const handleOpenEditItem = (item: TimelineItem) => {
    const duration = item.durationDays || calculateDurationInDays(item.startDate, item.endDate);
    setEditDurationDays(duration);
    setSelectedItemForEdit({
      ...item,
      durationDays: duration,
      dependencyType: item.dependencyType || 'finish_to_start',
    });
  };

  const handleEditPredecessorChange = (predId: string, depType: DependencyType) => {
    if (!selectedItemForEdit) return;
    if (!predId) {
      setSelectedItemForEdit({
        ...selectedItemForEdit,
        predecessorId: undefined,
        dependencyType: undefined,
      });
      return;
    }
    const pred = timelineItems.find((t) => t.id === predId);
    let targetStart = selectedItemForEdit.startDate;
    if (pred) {
      if (depType === 'finish_to_start') {
        targetStart = getNextDay(pred.endDate);
      } else {
        targetStart = pred.startDate;
      }
    }
    const targetEnd = calculateEndDateFromDuration(targetStart, editDurationDays);
    setSelectedItemForEdit({
      ...selectedItemForEdit,
      predecessorId: predId,
      dependencyType: depType,
      startDate: targetStart,
      endDate: targetEnd,
    });
  };

  const handleEditDurationChange = (days: number) => {
    if (!selectedItemForEdit) return;
    const valid = Math.max(1, days);
    setEditDurationDays(valid);
    const targetEnd = calculateEndDateFromDuration(selectedItemForEdit.startDate, valid);
    setSelectedItemForEdit({
      ...selectedItemForEdit,
      durationDays: valid,
      endDate: targetEnd,
    });
  };

  const handleEditStartDateChange = (start: string) => {
    if (!selectedItemForEdit) return;
    const targetEnd = calculateEndDateFromDuration(start, editDurationDays);
    setSelectedItemForEdit({
      ...selectedItemForEdit,
      startDate: start,
      endDate: targetEnd,
    });
  };

  const handleEditEndDateChange = (end: string) => {
    if (!selectedItemForEdit) return;
    const days = calculateDurationInDays(selectedItemForEdit.startDate, end);
    setEditDurationDays(days);
    setSelectedItemForEdit({
      ...selectedItemForEdit,
      endDate: end,
      durationDays: days,
    });
  };

  const handleSaveEditedItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForEdit) return;

    onUpdateTimelineItem({
      ...selectedItemForEdit,
      durationDays: selectedItemForEdit.type === 'milestone' ? 1 : editDurationDays,
    });
    setSelectedItemForEdit(null);
  };

  return (
    <div className="space-y-6">
      {/* Title & Top Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>לו״ז וגאנט פרויקט</span>
            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
              תרשים גאנט D3 אינטראקטיבי
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר התקדמות לוחות הזמנים, אבני דרך מרכזיות, שלבי ביצוע ונתיב קריטי לצד תקציב הפרויקט.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף משימה / אבן דרך ללו״ז
        </button>
      </div>

      {/* Top 4 Timeline vs Budget Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Schedule Progress */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>זמן פרויקט שחלף (לו״ז)</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-blue-400 tracking-tight">
            {timeProgressPercent}%
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between">
            <span>נותרו למסירת מפתח:</span>
            <span className="font-mono text-white font-semibold">{daysLeftToHandover} ימים</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
            <div
              className="bg-blue-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${timeProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Card 2: Budget Execution Comparison */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>ביצוע תקציבי מול לוח זמנים</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {budgetTotals?.executionPercent ?? 0}%
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between">
            <span>שולם בפועל לקבלנים:</span>
            <span className="font-mono text-white font-semibold">{formatCurrency(budgetTotals?.paidToDate ?? 0)}</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
            <div
              className="bg-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${budgetTotals?.executionPercent ?? 0}%` }}
            />
          </div>
        </div>

        {/* Card 3: Milestones Achieved */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>אבני דרך שהושגו</span>
            <Flag className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
            {achievedMilestones} מתוך {milestones.length}
          </div>
          <div className="text-xs text-slate-500 mt-2 flex justify-between">
            <span>אבני דרך קריטיות:</span>
            <span className="font-mono text-slate-300">
              {milestones.filter((m) => m.isCriticalPath).length} נקודות מפתח
            </span>
          </div>
        </div>

        {/* Card 4: Critical Path Items */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>משימות בנתיב הקריטי</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            {criticalItems.length} משימות
          </div>
          <div className="text-xs text-slate-500 mt-2">
            עיכוב במשימות אלו ידחה ישירות את מועד המסירה
          </div>
        </div>
      </div>

      {/* Gantt Control Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Search & Category */}
        <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="חפש משימה, אבן דרך או קבלן..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label className="text-xs text-slate-400 shrink-0">ענף:</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            >
              <option value="all">כל הענפים</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Type Filters & Time Scale Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                filterType === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              הכל ({timelineItems.length})
            </button>
            <button
              onClick={() => setFilterType('milestones')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                filterType === 'milestones' ? 'bg-slate-800 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              אבני דרך ({milestones.length})
            </button>
            <button
              onClick={() => setFilterType('critical')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                filterType === 'critical' ? 'bg-slate-800 text-rose-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              נתיב קריטי ({criticalItems.length})
            </button>
          </div>

          {/* Time View Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
            <button
              onClick={() => setViewMode('weeks')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'weeks' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              שבועי
            </button>
            <button
              onClick={() => setViewMode('months')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'months' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              חודשי
            </button>
            <button
              onClick={() => setViewMode('quarters')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'quarters' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              רבעוני
            </button>
          </div>
        </div>
      </div>

      {/* Main D3 Gantt Visualization Container */}
      <div
        ref={containerRef}
        className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto relative shadow-inner"
      >
        {/* Gantt Legend Header */}
        <div className="p-3 border-b border-slate-800/80 bg-slate-950/60 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-blue-500 inline-block" /> שלב עבודה פעיל
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> הושלם 100%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded border-2 border-amber-500 bg-amber-500/20 inline-block" /> נתיב קריטי (⚡)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rotate-45 bg-amber-400 inline-block" /> אבן דרך מרכזית (◆)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-rose-500 inline-block" /> קו היום הנוכחי
            </span>
          </div>

          <span className="text-[11px] text-slate-500">
            * לחץ על כל משימה או אבן דרך לעדכון אחוז התקדמות ופרטי לו״ז
          </span>
        </div>

        {/* SVG Drawing Surface */}
        <div className="min-w-[900px]">
          <svg ref={svgRef} className="w-full select-none" />
        </div>

        {/* Floating Tooltip */}
        <div
          ref={tooltipRef}
          className="pointer-events-none fixed z-50 opacity-0 transition-opacity duration-150"
        />
      </div>

      {/* Add Timeline Item Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הוספת משימה או אבן דרך ללו״ז (גאנט)
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTimelineItem} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם המשימה / אבן הדרך *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: יציקת תקרת קומה 5 ובדיקת ברזל"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">סוג פריט בלו״ז *</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="phase">שלב ראשי (Phase)</option>
                    <option value="task">משימת עבודה (Task)</option>
                    <option value="milestone">אבן דרך (Milestone ◆)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">ענף / תחום ביצוע *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    {ALL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Duration and Date Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-slate-300 mb-1">משך ביצוע (בימים) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newDurationDays}
                    onChange={(e) => handleDurationChange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך התחלה *</label>
                  <input
                    type="date"
                    required
                    value={newStartDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                {newType !== 'milestone' ? (
                  <div>
                    <label className="block text-slate-300 mb-1">תאריך סיום (מחושב) *</label>
                    <input
                      type="date"
                      required
                      value={newEndDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-400 mb-1">תאריך אבן הדרך</label>
                    <div className="px-3 py-2 bg-slate-800/60 border border-slate-700 rounded-lg text-slate-400 font-mono text-xs">
                      {newStartDate}
                    </div>
                  </div>
                )}
              </div>

              {/* Predecessor Task & Dependency Type Selection */}
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                  <GitBranch className="w-4 h-4 text-amber-400" />
                  <span>תלות במשימת קדם (קשר בלו״ז וסנכרון תאריכים)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">בחר משימת קדם</label>
                    <select
                      value={newPredecessorId}
                      onChange={(e) => handlePredecessorChange(e.target.value, newDependencyType)}
                      className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-amber-400"
                    >
                      <option value="">ללא משימת קדם (משימה עצמאית)</option>
                      {timelineItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title} ({formatDate(item.startDate)} - {formatDate(item.endDate)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">סוג תלות בביצוע</label>
                    <select
                      disabled={!newPredecessorId}
                      value={newDependencyType}
                      onChange={(e) => handlePredecessorChange(newPredecessorId, e.target.value as DependencyType)}
                      className={`w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs focus:outline-none focus:border-amber-400 ${
                        !newPredecessorId ? 'text-slate-500 cursor-not-allowed' : 'text-slate-100'
                      }`}
                    >
                      <option value="finish_to_start">סיום להתחלה (FS) - ביצוע מתחיל בסיום הקודמת</option>
                      <option value="start_to_start">התחלה להתחלה (SS) - ביצוע מתחיל יחד עם הקודמת</option>
                    </select>
                  </div>
                </div>
                {newPredecessorId && (
                  <p className="text-[11px] text-amber-400/90 pt-1">
                    ✓ תאריך התחלה וסיום מתעדכנים אוטומטית לפי משימת הקדם ומשך הביצוע ({newDurationDays} ימים).
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">אחראי / קבלן מבצע</label>
                  <input
                    type="text"
                    placeholder="שם הקבלן או האחראי"
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">אחוז התקדמות נוכחי (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newProgress}
                    onChange={(e) => setNewProgress(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-slate-950 rounded-lg border border-slate-800">
                <input
                  type="checkbox"
                  id="criticalCheckbox"
                  checked={newIsCritical}
                  onChange={(e) => setNewIsCritical(e.target.checked)}
                  className="rounded border-slate-700 text-amber-400 focus:ring-amber-400"
                />
                <label htmlFor="criticalCheckbox" className="text-xs text-slate-200 cursor-pointer">
                  סמן כפריט על <strong>הנתיב הקריטי</strong> של הפרויקט (קריטי לסיום בזמן)
                </label>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות ודגשים הנדסיים</label>
                <textarea
                  rows={2}
                  placeholder="הערות לגבי אישורים, בדיקות מעבדה וכו׳..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  שמור בלו״ז
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Timeline Item Modal */}
      {selectedItemForEdit && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-white">עדכון התקדמות בלו״ז</h3>
                <p className="text-xs text-slate-400">{selectedItemForEdit.title}</p>
              </div>
              <button onClick={() => setSelectedItemForEdit(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedItem} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם הפריט</label>
                <input
                  type="text"
                  required
                  value={selectedItemForEdit.title}
                  onChange={(e) => setSelectedItemForEdit({ ...selectedItemForEdit, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Edit Duration and Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-slate-300 mb-1">משך ביצוע (בימים) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editDurationDays}
                    onChange={(e) => handleEditDurationChange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך התחלה *</label>
                  <input
                    type="date"
                    required
                    value={selectedItemForEdit.startDate}
                    onChange={(e) => handleEditStartDateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך סיום (מחושב) *</label>
                  <input
                    type="date"
                    required
                    value={selectedItemForEdit.endDate}
                    onChange={(e) => handleEditEndDateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Edit Predecessor Task & Dependency Type */}
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                  <GitBranch className="w-4 h-4 text-amber-400" />
                  <span>תלות במשימת קדם</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">בחר משימת קדם</label>
                    <select
                      value={selectedItemForEdit.predecessorId || ''}
                      onChange={(e) =>
                        handleEditPredecessorChange(
                          e.target.value,
                          selectedItemForEdit.dependencyType || 'finish_to_start'
                        )
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-amber-400"
                    >
                      <option value="">ללא משימת קדם (עצמאית)</option>
                      {timelineItems
                        .filter((item) => item.id !== selectedItemForEdit.id)
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title} ({formatDate(item.startDate)} - {formatDate(item.endDate)})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">סוג תלות בביצוע</label>
                    <select
                      disabled={!selectedItemForEdit.predecessorId}
                      value={selectedItemForEdit.dependencyType || 'finish_to_start'}
                      onChange={(e) =>
                        handleEditPredecessorChange(
                          selectedItemForEdit.predecessorId || '',
                          e.target.value as DependencyType
                        )
                      }
                      className={`w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs focus:outline-none focus:border-amber-400 ${
                        !selectedItemForEdit.predecessorId ? 'text-slate-500 cursor-not-allowed' : 'text-slate-100'
                      }`}
                    >
                      <option value="finish_to_start">סיום להתחלה (FS) - ביצוע מתחיל בסיום הקודמת</option>
                      <option value="start_to_start">התחלה להתחלה (SS) - ביצוע מתחיל יחד עם הקודמת</option>
                    </select>
                  </div>
                </div>
                {selectedItemForEdit.predecessorId && (
                  <p className="text-[11px] text-amber-400/90 pt-1">
                    ✓ תאריכי הביצוע מתעדכנים אוטומטית לפי משימת הקדם ומשך הביצוע ({editDurationDays} ימים).
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">אחוז התקדמות בפועל (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={selectedItemForEdit.progressPercent}
                    onChange={(e) => {
                      const prog = Number(e.target.value);
                      setSelectedItemForEdit({
                        ...selectedItemForEdit,
                        progressPercent: prog,
                        status: prog === 100 ? 'completed' : prog > 0 ? 'in_progress' : 'todo',
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">אחראי / קבלן</label>
                  <input
                    type="text"
                    value={selectedItemForEdit.assignee || ''}
                    onChange={(e) => setSelectedItemForEdit({ ...selectedItemForEdit, assignee: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Slider for progress */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>עדכון מהיר בסרגל:</span>
                  <span className="font-mono font-bold text-emerald-400">{selectedItemForEdit.progressPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedItemForEdit.progressPercent}
                  onChange={(e) => {
                    const prog = Number(e.target.value);
                    setSelectedItemForEdit({
                      ...selectedItemForEdit,
                      progressPercent: prog,
                      status: prog === 100 ? 'completed' : prog > 0 ? 'in_progress' : 'todo',
                    });
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 p-3 bg-slate-950 rounded-lg border border-slate-800">
                <input
                  type="checkbox"
                  id="editCriticalCheckbox"
                  checked={!!selectedItemForEdit.isCriticalPath}
                  onChange={(e) => setSelectedItemForEdit({ ...selectedItemForEdit, isCriticalPath: e.target.checked })}
                  className="rounded border-slate-700 text-amber-400 focus:ring-amber-400"
                />
                <label htmlFor="editCriticalCheckbox" className="text-xs text-slate-200 cursor-pointer">
                  פריט בנתיב הקריטי של הפרויקט
                </label>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות נוספות</label>
                <textarea
                  rows={2}
                  value={selectedItemForEdit.notes || ''}
                  onChange={(e) => setSelectedItemForEdit({ ...selectedItemForEdit, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTimelineItem(selectedItemForEdit.id);
                    setSelectedItemForEdit(null);
                  }}
                  className="text-rose-400 hover:text-rose-300 text-xs"
                >
                  מחק פריט מהלו״ז
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItemForEdit(null)}
                    className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                  >
                    ביטול
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                  >
                    עדכן שינויים
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 27. `src/components/PrintableReportModal.tsx`

```tsx
import React, { useState, useMemo } from 'react';
import {
  X,
  Printer,
  Download,
  CheckCircle,
  AlertTriangle,
  FileText,
  Flag,
  Layers,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  Calculator,
  Sliders,
  Sparkles,
  Clock,
  User,
  Phone,
  Link2,
} from 'lucide-react';
import {
  Project,
  BudgetSummaryItem,
  BlueprintPlan,
  CostEstimate,
  UrgentTask,
  TimelineItem,
  ContractorContract,
  EstimateStatus,
} from '../types';
import { formatCurrency, formatDate, formatPercent } from '../utils/formatters';
import { calculateVat } from '../utils/vat';

interface PrintableReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  reportData: {
    items: BudgetSummaryItem[];
    totals: any;
  };
  contracts?: ContractorContract[];
  estimates?: CostEstimate[];
  missingPlans?: BlueprintPlan[];
  urgentTasks?: UrgentTask[];
  allTasks?: UrgentTask[];
  timelineItems?: TimelineItem[];
}

const ESTIMATE_STATUS_LABELS: Record<EstimateStatus, string> = {
  draft: 'טיוטת אומדן',
  tender_published: 'מכרז באוויר',
  bids_received: 'התקבלו הצעות',
  negotiation: 'משא ומתן לסגירה',
};

const PROJECT_STATUS_LABELS: Record<Project['status'], string> = {
  planning: 'תכנון ורישוי',
  tender: 'מכרזים ותמחור',
  construction: 'ביצוע פעיל (שלד ומערכות)',
  finishes: 'עבודות גמר',
  handover: 'מסירה ואכלוס',
};

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  project,
  reportData,
  contracts = [],
  estimates = [],
  missingPlans = [],
  urgentTasks = [],
  allTasks = [],
  timelineItems = [],
}) => {
  // Preset selections
  const [activePreset, setActivePreset] = useState<'full' | 'summary' | 'financial' | 'schedule'>('full');

  // Modular Section Toggles
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeBudgetTable, setIncludeBudgetTable] = useState(true);
  const [includeDetailedRows, setIncludeDetailedRows] = useState(true); // sub-rows of contracts & change orders in budget table
  const [includeContractsSection, setIncludeContractsSection] = useState(true);
  const [includeChangeOrders, setIncludeChangeOrders] = useState(true); // dedicated change order rows under contracts
  const [includeEstimatesSection, setIncludeEstimatesSection] = useState(true);
  const [includeGanttSection, setIncludeGanttSection] = useState(true);
  const [includeMissingPlans, setIncludeMissingPlans] = useState(true);
  const [includeUrgentTasks, setIncludeUrgentTasks] = useState(true);
  const [includeSignatures, setIncludeSignatures] = useState(true);

  // Additional options
  const [showVatColumns, setShowVatColumns] = useState(true);
  const [showCustomNotes, setShowCustomNotes] = useState(false);
  const [customNotes, setCustomNotes] = useState('');
  const [showControls, setShowControls] = useState(true);

  // Group contracts by category for nested rows (Called unconditionally before early return)
  const contractsByCategory = useMemo(() => {
    const map = new Map<string, ContractorContract[]>();
    (contracts || []).forEach((c) => {
      const cat = c.category || 'כללי';
      const list = map.get(cat) || [];
      list.push(c);
      map.set(cat, list);
    });
    return map;
  }, [contracts]);

  // Group estimates by category for nested rows (Called unconditionally before early return)
  const estimatesByCategory = useMemo(() => {
    const map = new Map<string, CostEstimate[]>();
    (estimates || []).forEach((e) => {
      const cat = e.category || 'כללי';
      const list = map.get(cat) || [];
      list.push(e);
      map.set(cat, list);
    });
    return map;
  }, [estimates]);

  if (!isOpen || !project) return null;

  const items = reportData?.items || [];
  const totals = reportData?.totals || {};
  const isVatIncluded = Boolean(project.isVatIncluded);
  const vatRate = Number(project.vatRate ?? 18);

  const targetBudgetNum = Number(totals.targetBudget) || 0;
  const contingencyNum = Number(totals.contingency) || 0;
  const netBudgetValue = Math.max(0, targetBudgetNum - contingencyNum);
  const totalCommittedNum = Number(totals.totalCommitted) || 0;
  const paidToDateNum = Number(totals.paidToDate) || 0;
  const totalForecastNum = Number(totals.totalForecast) || 0;
  const signedContractsNum = Number(totals.signedContracts) || 0;
  const approvedChangesNum = Number(totals.approvedChanges) || 0;
  const pendingEstimatesNum = Number(totals.pendingEstimates) || 0;
  const varianceNum = totals.variance !== undefined ? Number(totals.variance) : (netBudgetValue - totalForecastNum);
  const executionPercentNum = totals.executionPercent !== undefined ? Number(totals.executionPercent) : (totalCommittedNum > 0 ? (paidToDateNum / totalCommittedNum) * 100 : 0);

  const todayStr = new Date().toLocaleDateString('he-IL', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Apply Quick Presets
  const applyPreset = (preset: 'full' | 'summary' | 'financial' | 'schedule') => {
    setActivePreset(preset);
    if (preset === 'full') {
      setIncludeSummary(true);
      setIncludeBudgetTable(true);
      setIncludeDetailedRows(true);
      setIncludeContractsSection(true);
      setIncludeChangeOrders(true);
      setIncludeEstimatesSection(true);
      setIncludeGanttSection(true);
      setIncludeMissingPlans(true);
      setIncludeUrgentTasks(true);
      setIncludeSignatures(true);
      setShowVatColumns(true);
    } else if (preset === 'summary') {
      setIncludeSummary(true);
      setIncludeBudgetTable(true);
      setIncludeDetailedRows(false);
      setIncludeContractsSection(false);
      setIncludeChangeOrders(false);
      setIncludeEstimatesSection(false);
      setIncludeGanttSection(false);
      setIncludeMissingPlans(false);
      setIncludeUrgentTasks(false);
      setIncludeSignatures(true);
      setShowVatColumns(false);
    } else if (preset === 'financial') {
      setIncludeSummary(true);
      setIncludeBudgetTable(true);
      setIncludeDetailedRows(true);
      setIncludeContractsSection(true);
      setIncludeChangeOrders(true);
      setIncludeEstimatesSection(true);
      setIncludeGanttSection(false);
      setIncludeMissingPlans(false);
      setIncludeUrgentTasks(false);
      setIncludeSignatures(true);
      setShowVatColumns(true);
    } else if (preset === 'schedule') {
      setIncludeSummary(true);
      setIncludeBudgetTable(false);
      setIncludeDetailedRows(false);
      setIncludeContractsSection(false);
      setIncludeChangeOrders(false);
      setIncludeEstimatesSection(false);
      setIncludeGanttSection(true);
      setIncludeMissingPlans(true);
      setIncludeUrgentTasks(true);
      setIncludeSignatures(true);
      setShowVatColumns(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    const csvRows: string[][] = [];

    // Header metadata
    csvRows.push(['דוח מנהלים ובקרה הנדסית תקציבית', `פרויקט: ${project.name}`, `קוד: ${project.code}`]);
    csvRows.push([`תאריך הפקה: ${new Date().toISOString().split('T')[0]}`, `מנהל פרויקט: ${project.managerName}`, `מע״מ: ${vatRate}% (${isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})`]);
    csvRows.push([]);

    // Budget Summary Table
    csvRows.push(['--- בקרה תקציבית לפי ענפים ---']);
    csvRows.push([
      'ענף / קטגוריה',
      'תקציב יעד',
      'חוזים חתומים',
      'חריגות מאושרות',
      'סה״כ התחייבות',
      'שולם בפועל',
      'אומדן יתרה',
      'צפי לסיום',
      'סטייה תקציבית',
    ]);

    items.forEach((it) => {
      csvRows.push([
        `"${it.category}"`,
        String(it.targetBudget),
        String(it.signedContractsTotal),
        String(it.approvedChangesTotal),
        String(it.totalCommitted),
        String(it.paidToDate),
        String(it.pendingEstimatesTotal),
        String(it.forecastTotal),
        String(it.variance),
      ]);
    });

    csvRows.push([
      '"סה״כ פרויקט"',
      String(totals.targetBudget),
      String(totals.signedContracts),
      String(totals.approvedChanges),
      String(totals.totalCommitted),
      String(totals.paidToDate),
      String(totals.pendingEstimates),
      String(totals.totalForecast),
      String(totals.variance),
    ]);

    csvRows.push([]);

    // Contracts & Change orders
    if (contracts.length > 0) {
      csvRows.push(['--- חוזי ביצוע ושורות חריגות מאושרות ---']);
      csvRows.push([
        'מספר חוזה',
        'שם קבלן',
        'ענף',
        'תאריך חתימה',
        'סכום חוזה בסיס',
        'חריגות מאושרות',
        'סה״כ התחייבות',
        'שולם בפועל',
        'יתרה לתשלום',
      ]);

      contracts.forEach((c) => {
        const committed = (c.originalAmount || 0) + (c.approvedChangeOrders || 0);
        const rem = committed - (c.paidToDate || 0);
        csvRows.push([
          `"${c.contractNumber}"`,
          `"${c.contractorName}"`,
          `"${c.category}"`,
          c.signedDate || '',
          String(c.originalAmount),
          String(c.approvedChangeOrders),
          String(committed),
          String(c.paidToDate || 0),
          String(rem),
        ]);

        if (Array.isArray(c.changeOrders) && c.changeOrders.length > 0) {
          c.changeOrders.forEach((co, idx) => {
            csvRows.push([
              `"  ↳ חריגה #${idx + 1}"`,
              `"נימוק: ${co.reason || ''}"`,
              `"מאשר: ${co.approvedBy || '-'}"`,
              co.date || '',
              '',
              `+${co.amount || 0}`,
              '',
              '',
              '',
            ]);
          });
        }
      });
    }

    const csvContent = '\uFEFF' + csvRows.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `דוח_מנהלים_${(project.name || 'פרויקט').replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Pre-calculate VAT metrics safely using sanitized numeric values
  const targetVat = calculateVat(targetBudgetNum, isVatIncluded, vatRate);
  const contingencyVat = calculateVat(contingencyNum, isVatIncluded, vatRate);
  const netBudgetVat = calculateVat(netBudgetValue, isVatIncluded, vatRate);
  const committedVat = calculateVat(totalCommittedNum, isVatIncluded, vatRate);
  const paidVat = calculateVat(paidToDateNum, isVatIncluded, vatRate);
  const forecastVat = calculateVat(totalForecastNum, isVatIncluded, vatRate);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-6 print:static print:block print:p-0 print:bg-white print:overflow-visible">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-6xl max-h-[92vh] print:max-h-none rounded-xl shadow-2xl flex flex-col text-slate-100 overflow-hidden print:overflow-visible print:border-none print:shadow-none print:bg-white print:text-black print:max-w-none print:w-full print:rounded-none">
        
        {/* ========================================================= */}
        {/* INTERACTIVE CONTROLS BAR (HIDDEN IN PRINT)                */}
        {/* ========================================================= */}
        <div className="no-print bg-slate-950/90 border-b border-slate-800 text-slate-100 shrink-0 z-20 backdrop-blur-md">
          {/* Top Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-3.5 gap-3 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-md shadow-amber-400/20 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-base">מחולל דוח מנהלים מותאם אישית</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    PDF / הדפסה
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  בחר אילו פרקים לכלול, הגדר רמת פירוט שורות וחריגות, והפק דוח מנהלים רשמי
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 rounded-lg flex items-center gap-1.5 transition-colors border border-slate-700"
                title="ייצוא נתוני הדוח לקובץ Excel / CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ייצוא ל-Excel</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg flex items-center gap-1.5 shadow-md shadow-amber-400/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                title="פתח חלון הדפסה ושמירה כ-PDF"
              >
                <Printer className="w-4 h-4" />
                <span>הדפס דוח / שמור כ-PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors mr-1"
                title="סגור חלון"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Presets and Customization Toggle Strip */}
          <div className="px-6 py-3 bg-slate-900/90 border-b border-slate-800 space-y-3">
            {/* Quick Presets Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-400 font-medium">תבניות דוח מהירות:</span>
                <button
                  type="button"
                  onClick={() => applyPreset('full')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                    activePreset === 'full'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>🌟 דוח מלא ומפורט (הכל)</span>
                </button>

                <button
                  type="button"
                  onClick={() => applyPreset('summary')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                    activePreset === 'summary'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>📊 דוח כללי ותמצית מנהלים</span>
                </button>

                <button
                  type="button"
                  onClick={() => applyPreset('financial')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                    activePreset === 'financial'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>💰 דוח כספי (חוזים, חריגות ואומדנים)</span>
                </button>

                <button
                  type="button"
                  onClick={() => applyPreset('schedule')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                    activePreset === 'schedule'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>⏱️ דוח לו״ז וגאנט</span>
                </button>
              </div>

              <div className="flex items-center gap-2 self-end md:self-auto">
                <button
                  type="button"
                  onClick={() => setShowControls(!showControls)}
                  className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium underline"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{showControls ? 'הסתר בחירת פרקים' : 'הצג בחירת פרקים מותאמת'}</span>
                  {showControls ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Granular Section Checkboxes (Collapsible) */}
            {showControls && (
              <div className="pt-2 border-t border-slate-800/80 space-y-3">
                <div className="text-[11px] text-slate-400 font-medium">סמן את הפרקים שברצונך להציג בדוח:</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
                  {/* Summary */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeSummary}
                      onChange={(e) => {
                        setIncludeSummary(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">תמצית מנהלים ומדדי KPI</span>
                  </label>

                  {/* Budget Table */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeBudgetTable}
                      onChange={(e) => {
                        setIncludeBudgetTable(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">טבלת בקרה תקציבית</span>
                  </label>

                  {/* Detailed Rows inside budget table */}
                  <label
                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                      includeBudgetTable
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'opacity-40 bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!includeBudgetTable}
                      checked={includeDetailedRows && includeBudgetTable}
                      onChange={(e) => setIncludeDetailedRows(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span>פירוט שורות חוזים וחריגות בטבלה</span>
                  </label>

                  {/* Contracts & Change Orders */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeContractsSection}
                      onChange={(e) => {
                        setIncludeContractsSection(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">פירוט חוזים מלא ({contracts.length})</span>
                  </label>

                  {/* Change orders rows */}
                  <label
                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                      includeContractsSection
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'opacity-40 bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!includeContractsSection}
                      checked={includeChangeOrders && includeContractsSection}
                      onChange={(e) => setIncludeChangeOrders(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span>שורות חריגות מאושרות מפורטות</span>
                  </label>

                  {/* Estimates */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeEstimatesSection}
                      onChange={(e) => {
                        setIncludeEstimatesSection(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">אומדנים ומכרזים ({estimates.length})</span>
                  </label>

                  {/* Gantt & Schedule */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeGanttSection}
                      onChange={(e) => {
                        setIncludeGanttSection(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">לוח זמנים ותרשים גאנט ({timelineItems.length})</span>
                  </label>

                  {/* Missing Plans */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeMissingPlans}
                      onChange={(e) => {
                        setIncludeMissingPlans(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">תוכניות חסרות ({missingPlans.length})</span>
                  </label>

                  {/* Urgent Tasks */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeUrgentTasks}
                      onChange={(e) => {
                        setIncludeUrgentTasks(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">משימות דחופות ({urgentTasks.length})</span>
                  </label>

                  {/* Signatures */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeSignatures}
                      onChange={(e) => setIncludeSignatures(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">בלוק חתימות רשמי</span>
                  </label>

                  {/* VAT Columns */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={showVatColumns}
                      onChange={(e) => setShowVatColumns(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">עמודות מע״מ מלאות</span>
                  </label>

                  {/* Custom Notes Toggle */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={showCustomNotes}
                      onChange={(e) => setShowCustomNotes(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">הוסף הערות מנהל פרויקט</span>
                  </label>
                </div>

                {/* Optional Custom Notes Input */}
                {showCustomNotes && (
                  <div className="pt-2">
                    <textarea
                      rows={2}
                      placeholder="הקלד כאן הערות מנהל פרויקט, דגשים מיוחדים לישיבת הנהלה או סיכום מנהלים שיופיעו בראש הדוח..."
                      value={customNotes}
                      onChange={(e) => setCustomNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-amber-500/40 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* PRINTABLE REPORT DOCUMENT BODY (ON-SCREEN + PAPER PRINT)  */}
        {/* ========================================================= */}
        <div
          id="printable-report"
          className="flex-1 overflow-y-auto overflow-x-auto print:overflow-visible p-6 sm:p-10 space-y-8 print:p-4 print:space-y-6 text-slate-200 print:text-black bg-slate-900 print:bg-white"
        >
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between pb-6 border-b-2 border-slate-700 print:border-black gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono uppercase tracking-wider text-amber-400 print:text-amber-900 font-bold">
                  IDEAL · דוח מנהלים ובקרה הנדסית תקציבית
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold border ${
                    isVatIncluded
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 print:border-black print:text-black'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40 print:border-black print:text-black'
                  }`}
                >
                  {isVatIncluded ? `הסכומים מוזנים כולל מע״מ (${vatRate}%)` : `הסכומים מוזנים לפני מע״מ (${vatRate}%)`}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white print:text-black tracking-tight">
                {project.name}
              </h1>
              <p className="text-sm text-slate-300 print:text-gray-800 mt-1">
                מיקום: <strong>{project.location}</strong> · יזם / מזמין: <strong>{project.clientName}</strong>
              </p>
              <p className="text-xs text-slate-400 print:text-gray-600 mt-0.5">
                קוד פרויקט: <span className="font-mono font-semibold">{project.code}</span> · מנהל פרויקט: <strong>{project.managerName}</strong> · מפקח: <strong>{project.inspectorName}</strong>
              </p>
            </div>

            <div className="text-right sm:text-left print:text-left text-xs text-slate-300 print:text-gray-700 font-mono space-y-0.5 shrink-0 bg-slate-950/40 print:bg-gray-50 p-3 rounded-lg border border-slate-800 print:border-gray-300">
              <div>תאריך הפקה: <strong>{todayStr}</strong></div>
              <div>לו״ז פרויקט: <strong>{formatDate(project.startDate)} — {formatDate(project.estimatedEndDate)}</strong></div>
              <div>סטטוס: <strong>{PROJECT_STATUS_LABELS[project.status] || 'שלב ביצוע פעיל'}</strong></div>
            </div>
          </div>

          {/* Optional Executive Notes */}
          {customNotes.trim() && (
            <div className="p-4 rounded-lg bg-amber-500/10 print:bg-amber-50/50 border border-amber-500/30 print:border-amber-400/50 print-break-inside-avoid">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 print:text-amber-900 mb-1 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                דגשי מנהל הפרויקט והערות הנהלה
              </h3>
              <p className="text-xs text-slate-200 print:text-gray-900 whitespace-pre-wrap leading-relaxed">
                {customNotes.trim()}
              </p>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 1: EXECUTIVE SUMMARY & FINANCIAL KPIS             */}
          {/* ========================================================= */}
          {includeSummary && (
            <div className="space-y-4 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  <span>תמצית מנהלים וסיכום פיננסי מרכזי</span>
                </h2>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {isVatIncluded ? `בסיס חישוב: כולל מע״מ (${vatRate}%)` : `בסיס חישוב: לפני מע״מ (${vatRate}%)`}
                </span>
              </div>

              {/* 4 Main Financial KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 print:grid-cols-4">
                {/* 1. Target Budget & Contingency */}
                <div className="p-4 bg-slate-800/80 print:bg-gray-100 rounded-lg border border-slate-700 print:border-gray-300 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 print:text-gray-600">
                    <span>תקציב יעד כולל מאושר</span>
                    <span className="font-semibold text-amber-400 print:text-black font-mono">
                      {isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}
                    </span>
                  </div>
                  <span className="text-xl font-extrabold font-mono text-white print:text-black block">
                    {formatCurrency(totals.targetBudget)}
                  </span>
                  <div className="text-[11px] text-slate-400 print:text-gray-600 border-t border-slate-700/60 print:border-gray-300 pt-1 space-y-0.5 font-mono">
                    <div className="flex justify-between">
                      <span>רזרבת בצ״מ:</span>
                      <span className="text-amber-400 print:text-black font-semibold">
                        {formatCurrency(totals.contingency)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-500 print:text-gray-500">
                      <span>תקציב פעילות נטו:</span>
                      <span>{formatCurrency(netBudgetValue)}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Committed Contracts */}
                <div className="p-4 bg-slate-800/80 print:bg-gray-100 rounded-lg border border-slate-700 print:border-gray-300 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 print:text-gray-600">
                    <span>חוזים והתחייבויות</span>
                    <span className="text-[10px] text-slate-400 font-mono">{contracts.length} חוזים</span>
                  </div>
                  <span className="text-xl font-extrabold font-mono text-amber-400 print:text-amber-900 block">
                    {formatCurrency(totals.totalCommitted)}
                  </span>
                  <div className="text-[11px] text-slate-400 print:text-gray-600 border-t border-slate-700/60 print:border-gray-300 pt-1 space-y-0.5 font-mono">
                    <div className="flex justify-between">
                      <span>חוזים מקוריים:</span>
                      <span>{formatCurrency(totals.signedContracts)}</span>
                    </div>
                    <div className="flex justify-between text-amber-400 print:text-amber-900">
                      <span>חריגות מאושרות:</span>
                      <span>+{formatCurrency(totals.approvedChanges)}</span>
                    </div>
                  </div>
                </div>

                {/* 3. Paid to date */}
                <div className="p-4 bg-slate-800/80 print:bg-gray-100 rounded-lg border border-slate-700 print:border-gray-300 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 print:text-gray-600">
                    <span>שולם בפועל לקבלנים</span>
                    <span className="font-semibold text-emerald-400 print:text-emerald-900 font-mono">
                      {formatPercent(executionPercentNum)}
                    </span>
                  </div>
                  <span className="text-xl font-extrabold font-mono text-emerald-400 print:text-emerald-900 block">
                    {formatCurrency(paidToDateNum)}
                  </span>
                  <div className="text-[11px] text-slate-400 print:text-gray-600 border-t border-slate-700/60 print:border-gray-300 pt-1 space-y-0.5 font-mono">
                    <div className="flex justify-between">
                      <span>יתרה לתשלום:</span>
                      <span>{formatCurrency(totalCommittedNum - paidToDateNum)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>אומדנים פתוחים:</span>
                      <span>{formatCurrency(pendingEstimatesNum)}</span>
                    </div>
                  </div>
                </div>

                {/* 4. Forecast and Variance */}
                <div className="p-4 bg-slate-800/80 print:bg-gray-100 rounded-lg border border-slate-700 print:border-gray-300 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 print:text-gray-600">
                    <span>צפי עלות כולל לסיום</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                        varianceNum >= 0
                          ? 'bg-emerald-500/20 text-emerald-300 print:text-emerald-900'
                          : 'bg-rose-500/20 text-rose-300 print:text-rose-900'
                      }`}
                    >
                      {varianceNum >= 0 ? 'במסגרת התקציב' : 'חריגה צפויה'}
                    </span>
                  </div>
                  <span className="text-xl font-extrabold font-mono text-white print:text-black block">
                    {formatCurrency(totalForecastNum)}
                  </span>
                  <div className="text-[11px] border-t border-slate-700/60 print:border-gray-300 pt-1 space-y-0.5 font-mono">
                    <div className="flex justify-between">
                      <span>סטייה צפויה:</span>
                      <span
                        className={`font-bold ${
                          varianceNum >= 0
                            ? 'text-emerald-400 print:text-emerald-900'
                            : 'text-rose-400 print:text-rose-900'
                        }`}
                      >
                        {varianceNum >= 0 ? `+${formatCurrency(varianceNum)}` : `-${formatCurrency(Math.abs(varianceNum))}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400 print:text-gray-600">
                      <span>שיעור ביצוע מצפי:</span>
                      <span>{formatPercent(totalForecastNum > 0 ? (paidToDateNum / totalForecastNum) * 100 : 0)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* VAT Breakdown 3-Box Overview (Detailed Breakdown) */}
              <div className="grid grid-cols-3 gap-2.5 p-3 rounded-lg bg-slate-950/60 print:bg-gray-50 border border-slate-800 print:border-gray-300 text-xs font-mono text-center">
                <div>
                  <span className="text-slate-400 print:text-gray-600 block text-[11px]">תקציב יעד לפני מע״מ (נטו)</span>
                  <span className="font-bold text-slate-200 print:text-black text-sm">{formatCurrency(targetVat.net)}</span>
                </div>
                <div>
                  <span className="text-amber-400 print:text-amber-900 block text-[11px]">סכום מע״מ ({vatRate}%)</span>
                  <span className="font-bold text-amber-300 print:text-amber-800 text-sm">{formatCurrency(targetVat.vat)}</span>
                </div>
                <div>
                  <span className="text-emerald-400 print:text-emerald-900 block text-[11px]">תקציב יעד כולל מע״מ (ברוטו)</span>
                  <span className="font-bold text-emerald-300 print:text-emerald-800 text-sm">{formatCurrency(targetVat.gross)}</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 2: BUDGET ALLOCATION TABLE & NESTED ROWS          */}
          {/* ========================================================= */}
          {includeBudgetTable && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    <span>בקרה תקציבית מפורטת לפי ענפי בנייה</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    {includeDetailedRows
                      ? 'כולל שורות פירוט של כל החוזים שנחתמו ושורות החריגות המאושרות תחת כל חוזה'
                      : 'סיכום לפי ענפי ביצוע'}
                  </p>
                </div>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {items.length} ענפים
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-700 print:border-gray-400 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800/90 print:bg-gray-200 text-slate-300 print:text-black border-b border-slate-700 print:border-gray-400 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">ענף / קבלן / שורת חריגה</th>
                      <th className="py-2.5 px-3 text-left">תקציב יעד</th>
                      <th className="py-2.5 px-3 text-left">חוזים חתומים</th>
                      <th className="py-2.5 px-3 text-left">חריגות מאושרות</th>
                      <th className="py-2.5 px-3 text-left">סה״כ התחייבות</th>
                      <th className="py-2.5 px-3 text-left">שולם בפועל</th>
                      <th className="py-2.5 px-3 text-left">אומדן יתרה</th>
                      <th className="py-2.5 px-3 text-left">צפי לסיום</th>
                      {showVatColumns && <th className="py-2.5 px-3 text-left">מע״מ ({vatRate}%)</th>}
                      <th className="py-2.5 px-3 text-left">סטייה תקציבית</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={showVatColumns ? 10 : 9} className="py-6 text-center text-slate-400 print:text-gray-600">
                          טרם הוזנו נתונים תקציביים לפרויקט זה.
                        </td>
                      </tr>
                    ) : (
                      items.map((row, idx) => {
                        const catContracts = contractsByCategory.get(row.category) || [];
                        const catEstimates = estimatesByCategory.get(row.category) || [];
                        const catVat = calculateVat(row.forecastTotal, isVatIncluded, vatRate);

                        return (
                          <React.Fragment key={idx}>
                            {/* Main Category Row */}
                            <tr className={idx % 2 === 0 ? 'bg-slate-900/60 print:bg-white' : 'bg-slate-850/40 print:bg-gray-50'}>
                              <td className="py-2.5 px-3 font-sans font-bold text-slate-100 print:text-black">
                                {row.category}
                              </td>
                              <td className="py-2.5 px-3 text-left text-slate-300 print:text-gray-800">
                                {row.targetBudget > 0 ? formatCurrency(row.targetBudget) : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-left text-slate-200 print:text-black font-semibold">
                                {formatCurrency(row.signedContractsTotal)}
                              </td>
                              <td className="py-2.5 px-3 text-left text-amber-400 print:text-amber-900 font-semibold">
                                {row.approvedChangesTotal > 0 ? `+${formatCurrency(row.approvedChangesTotal)}` : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-left text-white print:text-black font-bold">
                                {formatCurrency(row.totalCommitted)}
                              </td>
                              <td className="py-2.5 px-3 text-left text-emerald-400 print:text-emerald-900 font-semibold">
                                {formatCurrency(row.paidToDate)}
                              </td>
                              <td className="py-2.5 px-3 text-left text-slate-400 print:text-gray-700">
                                {row.pendingEstimatesTotal > 0 ? formatCurrency(row.pendingEstimatesTotal) : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-left text-white print:text-black font-extrabold">
                                {formatCurrency(row.forecastTotal)}
                              </td>
                              {showVatColumns && (
                                <td className="py-2.5 px-3 text-left text-amber-400/90 print:text-amber-900 text-[11px]">
                                  {formatCurrency(catVat.vat)}
                                </td>
                              )}
                              <td
                                className={`py-2.5 px-3 text-left font-bold ${
                                  row.targetBudget > 0
                                    ? row.variance >= 0
                                      ? 'text-emerald-400 print:text-emerald-900'
                                      : 'text-rose-400 print:text-rose-900'
                                    : 'text-slate-500'
                                }`}
                              >
                                {row.targetBudget > 0
                                  ? row.variance >= 0
                                    ? `+${formatCurrency(row.variance)}`
                                    : `-${formatCurrency(Math.abs(row.variance))}`
                                  : '-'}
                              </td>
                            </tr>

                            {/* Detailed Sub-Rows under this Category */}
                            {includeDetailedRows && (catContracts.length > 0 || catEstimates.length > 0) && (
                              <>
                                {/* Nested Contracts */}
                                {catContracts.map((c) => {
                                  const cCommitted = (c.originalAmount || 0) + (c.approvedChangeOrders || 0);
                                  const cVat = calculateVat(cCommitted, isVatIncluded, vatRate);
                                  const changeOrdersList = Array.isArray(c.changeOrders) ? c.changeOrders : [];

                                  return (
                                    <React.Fragment key={c.id}>
                                      {/* Contract Row */}
                                      <tr className="bg-slate-950/40 print:bg-gray-100 text-[11px] border-b border-slate-800/50 print:border-gray-200">
                                        <td className="py-1.5 px-3 pr-7 font-sans text-slate-300 print:text-gray-900">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-amber-400 font-mono font-bold">↳ חוזה:</span>
                                            <strong className="text-white print:text-black">{c.contractorName}</strong>
                                            <span className="text-[10px] text-slate-500 font-mono">({c.contractNumber})</span>
                                          </div>
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-slate-500">-</td>
                                        <td className="py-1.5 px-3 text-left text-slate-300 print:text-gray-900 font-semibold">
                                          {formatCurrency(c.originalAmount)}
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-amber-400 print:text-amber-900">
                                          {c.approvedChangeOrders > 0 ? `+${formatCurrency(c.approvedChangeOrders)}` : '-'}
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-slate-200 print:text-black font-semibold">
                                          {formatCurrency(cCommitted)}
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-emerald-400 print:text-emerald-900">
                                          {formatCurrency(c.paidToDate || 0)}
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-slate-500">-</td>
                                        <td className="py-1.5 px-3 text-left text-slate-300 print:text-gray-900 font-semibold">
                                          {formatCurrency(cCommitted)}
                                        </td>
                                        {showVatColumns && (
                                          <td className="py-1.5 px-3 text-left text-amber-400/80 print:text-amber-900">
                                            {formatCurrency(cVat.vat)}
                                          </td>
                                        )}
                                        <td className="py-1.5 px-3 text-left text-slate-500">-</td>
                                      </tr>

                                      {/* Sub-Rows: Approved Change Orders under this Contract */}
                                      {changeOrdersList.map((co, coIdx) => {
                                        const coVat = calculateVat(co.amount, isVatIncluded, vatRate);
                                        return (
                                          <tr
                                            key={co.id || coIdx}
                                            className="bg-amber-950/20 print:bg-amber-50/50 text-[10px] border-b border-amber-900/30 print:border-amber-200"
                                          >
                                            <td
                                              colSpan={3}
                                              className="py-1 px-3 pr-12 font-sans text-amber-300 print:text-amber-900"
                                            >
                                              <span className="font-bold">↳ חריגה מאושרת #{coIdx + 1}: </span>
                                              <span className="text-slate-200 print:text-black">{co.reason}</span>
                                              <span className="text-slate-400 print:text-gray-600 mr-2">
                                                (תאריך: {formatDate(co.date)}{co.approvedBy ? ` · מאשר: ${co.approvedBy}` : ''})
                                              </span>
                                            </td>
                                            <td className="py-1 px-3 text-left font-mono font-bold text-amber-400 print:text-amber-900">
                                              +{formatCurrency(co.amount)}
                                            </td>
                                            <td className="py-1 px-3 text-left font-mono text-slate-300 print:text-gray-800">
                                              +{formatCurrency(co.amount)}
                                            </td>
                                            <td colSpan={2} className="py-1 px-3 text-slate-500">-</td>
                                            <td className="py-1 px-3 text-left font-mono text-amber-300 print:text-amber-900">
                                              +{formatCurrency(co.amount)}
                                            </td>
                                            {showVatColumns && (
                                              <td className="py-1 px-3 text-left font-mono text-amber-400/90 print:text-amber-900">
                                                {formatCurrency(coVat.vat)}
                                              </td>
                                            )}
                                            <td className="py-1 px-3 text-slate-500">-</td>
                                          </tr>
                                        );
                                      })}
                                    </React.Fragment>
                                  );
                                })}

                                {/* Nested Estimates */}
                                {catEstimates.map((est) => {
                                  const estVat = calculateVat(est.estimatedAmount, isVatIncluded, vatRate);
                                  return (
                                    <tr
                                      key={est.id}
                                      className="bg-blue-950/20 print:bg-blue-50/40 text-[11px] border-b border-blue-900/30 print:border-blue-200"
                                    >
                                      <td className="py-1.5 px-3 pr-7 font-sans text-blue-300 print:text-blue-900">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-blue-400 font-mono font-bold">↳ אומדן:</span>
                                          <span className="text-slate-200 print:text-black">{est.title}</span>
                                          <span className="text-[10px] text-slate-400 print:text-gray-600">
                                            ({ESTIMATE_STATUS_LABELS[est.status] || est.status} · יעד: {formatDate(est.targetClosingDate)})
                                          </span>
                                        </div>
                                      </td>
                                      <td colSpan={5} className="py-1.5 px-3 text-slate-500">-</td>
                                      <td className="py-1.5 px-3 text-left text-blue-400 print:text-blue-900 font-semibold">
                                        {formatCurrency(est.estimatedAmount)}
                                      </td>
                                      <td className="py-1.5 px-3 text-left text-blue-300 print:text-blue-900 font-semibold">
                                        {formatCurrency(est.estimatedAmount)}
                                      </td>
                                      {showVatColumns && (
                                        <td className="py-1.5 px-3 text-left text-amber-400/80 print:text-amber-900">
                                          {formatCurrency(estVat.vat)}
                                        </td>
                                      )}
                                      <td className="py-1.5 px-3 text-slate-500">-</td>
                                    </tr>
                                  );
                                })}
                              </>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                  {/* Table Footer Totals */}
                  <tfoot className="bg-slate-800 print:bg-gray-200 font-extrabold border-t-2 border-slate-700 print:border-gray-400 font-mono">
                    <tr>
                      <td className="py-3 px-3 font-sans text-white print:text-black text-sm">
                        סה״כ פרויקט
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(targetBudgetNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(signedContractsNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-amber-400 print:text-amber-900">
                        +{formatCurrency(approvedChangesNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(totalCommittedNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-emerald-400 print:text-emerald-900">
                        {formatCurrency(paidToDateNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-slate-300 print:text-gray-800">
                        {formatCurrency(pendingEstimatesNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black text-sm">
                        {formatCurrency(totalForecastNum)}
                      </td>
                      {showVatColumns && (
                        <td className="py-3 px-3 text-left text-amber-400 print:text-amber-900">
                          {formatCurrency(forecastVat.vat)}
                        </td>
                      )}
                      <td
                        className={`py-3 px-3 text-left text-sm ${
                          varianceNum >= 0
                            ? 'text-emerald-400 print:text-emerald-900'
                            : 'text-rose-400 print:text-rose-900'
                        }`}
                      >
                        {varianceNum >= 0
                          ? `+${formatCurrency(varianceNum)}`
                          : `-${formatCurrency(Math.abs(varianceNum))}`}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 3: CONTRACTS & APPROVED CHANGE ORDERS SECTION    */}
          {/* ========================================================= */}
          {includeContractsSection && contracts.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4" />
                    <span>פירוט חוזי ביצוע ושורות חריגה מאושרות</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    מעקב מפורט: חוזה בסיס, תוספות וחריגות מאושרות, סה״כ התחייבות, תשלומים שבוצעו ויתרות
                  </p>
                </div>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {contracts.length} חוזים חתומים
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-700 print:border-gray-400 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800/90 print:bg-gray-200 text-slate-300 print:text-black border-b border-slate-700 print:border-gray-400 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">מספר חוזה</th>
                      <th className="py-2.5 px-3">שם קבלן ואיש קשר</th>
                      <th className="py-2.5 px-3">ענף</th>
                      <th className="py-2.5 px-3">נחתם</th>
                      <th className="py-2.5 px-3 text-left">חוזה בסיס</th>
                      <th className="py-2.5 px-3 text-left">חריגות מאושרות</th>
                      <th className="py-2.5 px-3 text-left">סה״כ התחייבות</th>
                      <th className="py-2.5 px-3 text-left">שולם בפועל</th>
                      <th className="py-2.5 px-3 text-left">יתרה לתשלום</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono">
                    {contracts.map((c, idx) => {
                      const committed = (c.originalAmount || 0) + (c.approvedChangeOrders || 0);
                      const paid = c.paidToDate || 0;
                      const remaining = Math.max(0, committed - paid);
                      const cos = Array.isArray(c.changeOrders) ? c.changeOrders : [];

                      return (
                        <React.Fragment key={c.id}>
                          {/* Main Contract Row */}
                          <tr className={idx % 2 === 0 ? 'bg-slate-900/60 print:bg-white' : 'bg-slate-850/40 print:bg-gray-50'}>
                            <td className="py-2.5 px-3 font-mono font-semibold text-amber-400 print:text-black">
                              {c.contractNumber}
                            </td>
                            <td className="py-2.5 px-3 font-sans">
                              <strong className="text-white print:text-black block">{c.contractorName}</strong>
                              {c.contractorContact && (
                                <span className="text-[11px] text-slate-400 print:text-gray-600 block">
                                  איש קשר: {c.contractorContact} {c.phone ? `(${c.phone})` : ''}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-sans text-slate-300 print:text-gray-700">
                              {c.category}
                            </td>
                            <td className="py-2.5 px-3 text-slate-400 print:text-gray-600">
                              {formatDate(c.signedDate)}
                            </td>
                            <td className="py-2.5 px-3 text-left text-slate-200 print:text-black font-semibold">
                              {formatCurrency(c.originalAmount)}
                            </td>
                            <td className="py-2.5 px-3 text-left text-amber-400 print:text-amber-900 font-semibold">
                              {c.approvedChangeOrders > 0 ? `+${formatCurrency(c.approvedChangeOrders)}` : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-left text-white print:text-black font-bold">
                              {formatCurrency(committed)}
                            </td>
                            <td className="py-2.5 px-3 text-left text-emerald-400 print:text-emerald-900 font-semibold">
                              {formatCurrency(paid)}
                            </td>
                            <td className="py-2.5 px-3 text-left text-blue-400 print:text-blue-900 font-bold">
                              {formatCurrency(remaining)}
                            </td>
                          </tr>

                          {/* Dedicated Sub-rows for Change Orders */}
                          {includeChangeOrders && cos.length > 0 && (
                            <>
                              {cos.map((co, coIdx) => {
                                const coVat = calculateVat(co.amount, isVatIncluded, vatRate);
                                return (
                                  <tr
                                    key={co.id || coIdx}
                                    className="bg-amber-950/25 print:bg-amber-50/60 text-[11px] border-b border-amber-900/30 print:border-amber-200"
                                  >
                                    <td className="py-1.5 px-3 pr-6 text-amber-400 print:text-amber-900 font-bold">
                                      ↳ חריגה #{coIdx + 1}
                                    </td>
                                    <td colSpan={2} className="py-1.5 px-3 font-sans text-slate-200 print:text-black">
                                      <span className="font-semibold">{co.reason}</span>
                                      {co.approvedBy && (
                                        <span className="text-slate-400 print:text-gray-600 mr-2 text-[10px]">
                                          (אושר ע״י: {co.approvedBy})
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-1.5 px-3 text-slate-400 print:text-gray-600">
                                      {formatDate(co.date)}
                                    </td>
                                    <td className="py-1.5 px-3 text-slate-500">-</td>
                                    <td className="py-1.5 px-3 text-left text-amber-400 print:text-amber-900 font-bold">
                                      +{formatCurrency(co.amount)}
                                    </td>
                                    <td className="py-1.5 px-3 text-left text-slate-300 print:text-gray-800">
                                      +{formatCurrency(co.amount)}
                                    </td>
                                    <td colSpan={2} className="py-1.5 px-3 font-sans text-left text-[10px] text-slate-400 print:text-gray-600">
                                      לפני מע״מ: {formatCurrency(coVat.net)} · מע״מ: {formatCurrency(coVat.vat)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                  {/* Contracts Table Footer */}
                  <tfoot className="bg-slate-800 print:bg-gray-200 font-extrabold border-t-2 border-slate-700 print:border-gray-400 font-mono">
                    <tr>
                      <td colSpan={4} className="py-3 px-3 font-sans text-white print:text-black text-sm">
                        סה״כ חוזי ביצוע חתומים ({contracts.length})
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(signedContractsNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-amber-400 print:text-amber-900">
                        +{formatCurrency(approvedChangesNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(totalCommittedNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-emerald-400 print:text-emerald-900">
                        {formatCurrency(paidToDateNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-blue-400 print:text-blue-900">
                        {formatCurrency(totalCommittedNum - paidToDateNum)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 4: COST ESTIMATES & OPEN TENDERS                 */}
          {/* ========================================================= */}
          {includeEstimatesSection && estimates.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400 print:text-black flex items-center gap-2">
                    <Calculator className="w-4 h-4" />
                    <span>אומדנים לעבודות עתידיות שטרם נסגרו (מכרזים פתוחים)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    תקציבים צפויים להשלמת חבילות עבודה עתידיות המתווספים לצפי לסיום הפרויקט
                  </p>
                </div>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {estimates.length} אומדנים · סה״כ: {formatCurrency(totals.pendingEstimates)}
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-700 print:border-gray-400 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800/90 print:bg-gray-200 text-slate-300 print:text-black border-b border-slate-700 print:border-gray-400 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">שם העבודה / חבילת ביצוע</th>
                      <th className="py-2.5 px-3">ענף</th>
                      <th className="py-2.5 px-3">סטטוס מכרז</th>
                      <th className="py-2.5 px-3">יעד לסגירה</th>
                      <th className="py-2.5 px-3">הצעות מחיר</th>
                      <th className="py-2.5 px-3 text-left">טווח הערכה</th>
                      <th className="py-2.5 px-3 text-left">סכום אומדן מתוכנן</th>
                      <th className="py-2.5 px-3 text-left">פירוט מע״מ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono">
                    {estimates.map((est, idx) => {
                      const estVat = calculateVat(est.estimatedAmount, isVatIncluded, vatRate);
                      return (
                        <tr
                          key={est.id}
                          className={idx % 2 === 0 ? 'bg-slate-900/60 print:bg-white' : 'bg-slate-850/40 print:bg-gray-50'}
                        >
                          <td className="py-2 px-3 font-sans font-bold text-white print:text-black">
                            {est.title}
                          </td>
                          <td className="py-2 px-3 font-sans text-slate-300 print:text-gray-700">
                            {est.category}
                          </td>
                          <td className="py-2 px-3 font-sans">
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 print:bg-gray-200 text-slate-300 print:text-black">
                              {ESTIMATE_STATUS_LABELS[est.status] || est.status}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-slate-400 print:text-gray-600">
                            {formatDate(est.targetClosingDate)}
                          </td>
                          <td className="py-2 px-3 text-slate-300 print:text-gray-700">
                            {est.biddersCount ? `${est.biddersCount} הצעות` : '-'}
                          </td>
                          <td className="py-2 px-3 text-left text-slate-400 print:text-gray-600 text-[11px]">
                            {est.minRange || est.maxRange ? `${formatCurrency(est.minRange)} - ${formatCurrency(est.maxRange)}` : '-'}
                          </td>
                          <td className="py-2 px-3 text-left font-bold text-blue-400 print:text-blue-900">
                            {formatCurrency(est.estimatedAmount)}
                          </td>
                          <td className="py-2 px-3 font-sans text-left text-[10px] text-slate-400 print:text-gray-600">
                            לפני: {formatCurrency(estVat.net)} · מע״מ: {formatCurrency(estVat.vat)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-800 print:bg-gray-200 font-bold border-t-2 border-slate-700 print:border-gray-400 font-mono">
                    <tr>
                      <td colSpan={6} className="py-2.5 px-3 font-sans text-white print:text-black">
                        סה״כ אומדני יתרה לעבודות עתידיות
                      </td>
                      <td className="py-2.5 px-3 text-left text-blue-400 print:text-blue-900 text-sm">
                        {formatCurrency(pendingEstimatesNum)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">-</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 5: SCHEDULE & GANTT TASKS (WITH DEPENDENCIES)     */}
          {/* ========================================================= */}
          {includeGanttSection && timelineItems.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                    <Flag className="w-4 h-4" />
                    <span>לוח זמנים ותרשים גאנט (משימות, משכי ביצוע ותלויות)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    מעקב אחר אבני דרך, נתיב קריטי, משכי ביצוע בימים ותלויות קדם (FS / SS)
                  </p>
                </div>
                <div className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {timelineItems.filter((t) => t.progressPercent === 100).length} / {timelineItems.length} הושלמו
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-700 print:border-gray-400 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800/90 print:bg-gray-200 text-slate-300 print:text-black border-b border-slate-700 print:border-gray-400 font-semibold">
                    <tr>
                      <th className="py-2 px-3">משימה / אבן דרך</th>
                      <th className="py-2 px-3">ענף / אחראי</th>
                      <th className="py-2 px-3">תאריך התחלה</th>
                      <th className="py-2 px-3">תאריך סיום</th>
                      <th className="py-2 px-3 text-center">משך (ימים)</th>
                      <th className="py-2 px-3">משימת קדם ותלות</th>
                      <th className="py-2 px-3 text-center">התקדמות ביצוע</th>
                      <th className="py-2 px-3 text-center">נתיב קריטי</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono">
                    {timelineItems.map((item, idx) => {
                      const predItem = item.predecessorId
                        ? timelineItems.find((t) => t.id === item.predecessorId)
                        : null;

                      return (
                        <tr
                          key={item.id}
                          className={idx % 2 === 0 ? 'bg-slate-900/60 print:bg-white' : 'bg-slate-850/40 print:bg-gray-50'}
                        >
                          <td className="py-2 px-3 font-sans">
                            <div className="flex items-center gap-1.5">
                              {item.type === 'milestone' ? (
                                <Flag className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              ) : (
                                <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                              )}
                              <span className="font-bold text-white print:text-black">{item.title}</span>
                            </div>
                          </td>
                          <td className="py-2 px-3 font-sans text-slate-300 print:text-gray-700">
                            {item.category} {item.assignee ? `(${item.assignee})` : ''}
                          </td>
                          <td className="py-2 px-3 text-slate-300 print:text-gray-800">
                            {formatDate(item.startDate)}
                          </td>
                          <td className="py-2 px-3 text-slate-300 print:text-gray-800">
                            {formatDate(item.endDate)}
                          </td>
                          <td className="py-2 px-3 text-center font-bold text-slate-200 print:text-black">
                            {item.durationDays || '-'}
                          </td>
                          <td className="py-2 px-3 font-sans text-[11px] text-slate-400 print:text-gray-700">
                            {predItem ? (
                              <span className="flex items-center gap-1">
                                <Link2 className="w-3 h-3 text-amber-400 shrink-0" />
                                <span>{predItem.title}</span>
                                <span className="font-mono text-[10px] text-amber-400 print:text-black font-semibold">
                                  ({item.dependencyType === 'start_to_start' ? 'תחילה-לתחילה SS' : 'סיום-לתחילה FS'})
                                </span>
                              </span>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <div className="w-16 h-2 rounded-full bg-slate-800 print:bg-gray-300 overflow-hidden">
                                <div
                                  className={`h-full ${
                                    item.progressPercent === 100
                                      ? 'bg-emerald-400'
                                      : item.progressPercent > 50
                                      ? 'bg-blue-400'
                                      : 'bg-amber-400'
                                  }`}
                                  style={{ width: `${item.progressPercent}%` }}
                                />
                              </div>
                              <span
                                className={`text-[11px] font-bold ${
                                  item.progressPercent === 100
                                    ? 'text-emerald-400 print:text-emerald-900'
                                    : 'text-amber-400 print:text-amber-900'
                                }`}
                              >
                                {item.progressPercent}%
                              </span>
                            </div>
                          </td>
                          <td className="py-2 px-3 text-center">
                            {item.isCriticalPath ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 print:border-black print:text-black">
                                קריטי
                              </span>
                            ) : (
                              <span className="text-slate-500">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 6: MISSING PLANS & CRITICAL SITE OBSTACLES        */}
          {/* ========================================================= */}
          {includeMissingPlans && missingPlans.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-rose-400 print:text-black flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 print:text-rose-800" />
                    <span>תוכניות עבודה חסרות הדורשות טיפול הנדסי דחוף</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    תוכניות הנדסיות החסרות לשלבי הביצוע הקרובים באתר ועלולות לגרום לעיכובים
                  </p>
                </div>
                <span className="text-xs text-rose-400 print:text-rose-900 font-mono font-bold">
                  {missingPlans.length} תוכניות חסרות
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {missingPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-3 rounded-lg bg-slate-800/60 print:bg-gray-100 border border-slate-700 print:border-gray-300 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-white print:text-black text-sm">{plan.title}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 print:border-gray-400 print:text-black shrink-0">
                        {plan.discipline}
                      </span>
                    </div>
                    <div className="text-slate-400 print:text-gray-700 text-[11px]">
                      מתכנן אחראי: <strong>{plan.plannerName}</strong> · יעד למסירה: <strong>{formatDate(plan.targetDate)}</strong>
                    </div>
                    {plan.impactOnSite && (
                      <div className="text-rose-400 print:text-rose-900 text-[11px] font-medium bg-rose-500/10 p-1.5 rounded">
                        השפעה על האתר: {plan.impactOnSite}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 7: URGENT TASKS & SITE HIGHLIGHTS                 */}
          {/* ========================================================= */}
          {includeUrgentTasks && urgentTasks.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-amber-400" />
                  <span>משימות דחופות ודגשי אתר לביצוע מיידי</span>
                </h2>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {urgentTasks.length} משימות בטיפול
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
                {urgentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-2.5 rounded-lg bg-slate-800/60 print:bg-gray-100 border border-slate-700 print:border-gray-300 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 print:border-gray-400 print:text-black">
                        {task.relatedCategory}
                      </span>
                      <span className="text-slate-400 print:text-gray-600 text-[10px] font-mono">
                        יעד: {formatDate(task.dueDate)}
                      </span>
                    </div>
                    <div className="font-bold text-white print:text-black">{task.title}</div>
                    <div className="text-[11px] text-slate-400 print:text-gray-700">
                      אחראי: {task.assigneeName} ({task.assigneeRole})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 8: OFFICIAL SIGNATURES BLOCK                     */}
          {/* ========================================================= */}
          {includeSignatures && (
            <div className="pt-8 border-t-2 border-slate-700 print:border-black grid grid-cols-3 gap-6 text-center text-xs print-break-inside-avoid">
              <div>
                <div className="h-14 border-b border-dashed border-slate-600 print:border-black mb-2 flex items-end justify-center pb-1">
                  <span className="text-[10px] text-slate-500 print:text-gray-400 font-mono">חתימה וחותמת</span>
                </div>
                <strong className="text-sm text-slate-100 print:text-black block">{project.managerName}</strong>
                <span className="block text-[11px] text-slate-400 print:text-gray-600">מנהל פרויקט הנדסי</span>
              </div>
              <div>
                <div className="h-14 border-b border-dashed border-slate-600 print:border-black mb-2 flex items-end justify-center pb-1">
                  <span className="text-[10px] text-slate-500 print:text-gray-400 font-mono">חתימה וחותמת</span>
                </div>
                <strong className="text-sm text-slate-100 print:text-black block">{project.inspectorName}</strong>
                <span className="block text-[11px] text-slate-400 print:text-gray-600">מפקח בנייה צמוד</span>
              </div>
              <div>
                <div className="h-14 border-b border-dashed border-slate-600 print:border-black mb-2 flex items-end justify-center pb-1">
                  <span className="text-[10px] text-slate-500 print:text-gray-400 font-mono">חתימה וחותמת</span>
                </div>
                <strong className="text-sm text-slate-100 print:text-black block">{project.clientName}</strong>
                <span className="block text-[11px] text-slate-400 print:text-gray-600">נציג מזמין / יזם הפרויקט</span>
              </div>
            </div>
          )}

          {/* Report Footer Note */}
          <div className="pt-4 border-t border-slate-800 print:border-gray-300 text-center text-[10px] text-slate-500 print:text-gray-500 font-mono print-break-inside-avoid">
            דוח זה הופק באופן ממוחשב ממערכת IDEAL לבקרה תקציבית והנדסית שוטפת · {todayStr} · עותק רשמי להנהלה
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

### 28. `src/components/PlansManager.tsx`

```tsx
import React, { useState } from 'react';
import {
  Layers,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  FileText,
  UploadCloud,
  Check,
  Calendar,
  X,
  FileCheck,
  AlertCircle,
} from 'lucide-react';
import { BlueprintPlan, PlanDiscipline, PlanStatus, Project } from '../types';
import { StorageService } from '../services/storageService';
import { formatDate } from '../utils/formatters';

interface PlansManagerProps {
  project: Project;
  plans: BlueprintPlan[];
  onAddPlan: (plan: Omit<BlueprintPlan, 'id' | 'createdAt'>) => void;
  onUpdatePlan: (plan: BlueprintPlan) => void;
  onDeletePlan: (id: string) => void;
}

const ALL_DISCIPLINES: PlanDiscipline[] = [
  'אדריכלות',
  'קונסטרוקציה',
  'אינסטלציה וסניטרי',
  'חשמל ותקשורת',
  'מיזוג אוויר ונידוף',
  'תיאום מערכות (סופרפוזיציה)',
  'בטיחות וכיבוי אש',
  'פיתוח נוף והסדרי תנועה',
  'איטום וניקוז',
  'אלומיניום ופרטי חזית',
  'נגישות',
];

export const PlansManager: React.FC<PlansManagerProps> = ({
  project,
  plans,
  onAddPlan,
  onUpdatePlan,
  onDeletePlan,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'existing' | 'missing' | 'critical'>('all');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Plan Form State
  const [newTitle, setNewTitle] = useState('');
  const [newPlanNumber, setNewPlanNumber] = useState('');
  const [newDiscipline, setNewDiscipline] = useState<PlanDiscipline>('אדריכלות');
  const [isCustomDiscipline, setIsCustomDiscipline] = useState(false);
  const [customDisciplineInput, setCustomDisciplineInput] = useState('');
  const [newStatus, setNewStatus] = useState<PlanStatus>('missing_critical');
  const [newVersion, setNewVersion] = useState('ר-01');
  const [newPlannerName, setNewPlannerName] = useState('');
  const [newTargetDate, setNewTargetDate] = useState('');
  const [newImpact, setNewImpact] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const availableDisciplines = StorageService.getPlanDisciplines(project.id);

  // Counters
  const existingCount = plans.filter((p) => !p.isMissing).length;
  const missingCount = plans.filter((p) => p.isMissing).length;
  const criticalMissingCount = plans.filter((p) => p.status === 'missing_critical').length;

  const filteredPlans = plans.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.planNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.plannerName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDiscipline = selectedDiscipline === 'all' || p.discipline === selectedDiscipline;

    let matchesFilter = true;
    if (filterType === 'existing') matchesFilter = !p.isMissing;
    if (filterType === 'missing') matchesFilter = p.isMissing;
    if (filterType === 'critical') matchesFilter = p.status === 'missing_critical';

    return matchesSearch && matchesDiscipline && matchesFilter;
  });

  const handleTogglePlanReceived = (plan: BlueprintPlan) => {
    if (plan.isMissing) {
      // Mark as received/approved
      onUpdatePlan({
        ...plan,
        isMissing: false,
        status: 'existing_approved',
        approvedDate: new Date().toISOString().split('T')[0],
        impactOnSite: 'התוכנית התקבלה ואושרה לביצוע באתר',
      });
    } else {
      // Mark as missing
      onUpdatePlan({
        ...plan,
        isMissing: true,
        status: 'missing_standard',
      });
    }
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const finalDiscipline = isCustomDiscipline ? customDisciplineInput.trim() : newDiscipline;
    if (!newTitle.trim() || !finalDiscipline) return;

    if (isCustomDiscipline) {
      StorageService.addCustomDiscipline(finalDiscipline);
    }

    const isMissing = newStatus.startsWith('missing');

    onAddPlan({
      projectId: project.id,
      title: newTitle.trim(),
      planNumber: newPlanNumber.trim() || `PLN-${Math.floor(100 + Math.random() * 900)}`,
      discipline: finalDiscipline,
      status: newStatus,
      version: newVersion.trim() || 'טיוטה א-01',
      plannerName: newPlannerName.trim() || 'אדריכל/מתכנן הפרויקט',
      isMissing,
      targetDate: isMissing ? newTargetDate : undefined,
      approvedDate: !isMissing ? new Date().toISOString().split('T')[0] : undefined,
      impactOnSite: newImpact.trim() || (isMissing ? 'נדרש לצורך התקדמות השלב הבא' : 'מאושר לביצוע'),
      notes: newNotes.trim(),
    });

    // Reset Form
    setNewTitle('');
    setNewPlanNumber('');
    setIsCustomDiscipline(false);
    setCustomDisciplineInput('');
    setNewImpact('');
    setNewNotes('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Title & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>סטטוס תוכניות אדריכליות והנדסיות</span>
            <span className="text-xs text-slate-400 font-normal">
              (איזה תוכניות יש ואיזה תוכניות חסרות)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר תוכניות מאושרות לביצוע מול תוכניות חסרות המעכבות יציקות, עבודות שטח ומכרזי קבלנים.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף תוכנית (קיימת / חסרה)
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setFilterType('existing')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            filterType === 'existing'
              ? 'bg-emerald-950/20 border-emerald-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>תוכניות קיימות ומאושרות (יש)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {existingCount} תוכניות
          </div>
          <div className="text-xs text-slate-500 mt-1">
            תוכניות עבודה מאושרות חתומות לביצוע באתר
          </div>
        </div>

        <div
          onClick={() => setFilterType('critical')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            filterType === 'critical'
              ? 'bg-rose-950/30 border-rose-500/50'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>תוכניות חסרות קריטיות (עוצרות שטח!)</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            {criticalMissingCount} חסרות בדחיפות
          </div>
          <div className="text-xs text-rose-400/80 mt-1">
            חסרות המעכבות יציקות תקרה או סגירת ספקים
          </div>
        </div>

        <div
          onClick={() => setFilterType('missing')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            filterType === 'missing'
              ? 'bg-amber-950/20 border-amber-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>סה״כ תוכניות חסרות וממתינות</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
            {missingCount} תוכניות חסרות
          </div>
          <div className="text-xs text-slate-500 mt-1">
            ממתינות לעדכון אדריכל, מהנדס או יועץ
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="חפש לפי שם תוכנית, מספר תוכנית או מתכנן..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Segmented Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800 overflow-x-auto">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              כל התוכניות ({plans.length})
            </button>
            <button
              onClick={() => setFilterType('existing')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === 'existing' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              קיימות (יש {existingCount})
            </button>
            <button
              onClick={() => setFilterType('missing')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === 'missing' ? 'bg-slate-800 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              חסרות ({missingCount})
            </button>
            <button
              onClick={() => setFilterType('critical')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === 'critical' ? 'bg-slate-800 text-rose-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              חסרות קריטיות ({criticalMissingCount})
            </button>
          </div>
        </div>

        {/* Discipline pill filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 text-xs text-slate-400">
          <span className="shrink-0 text-[11px] text-slate-500 ml-1">דיסציפלינה:</span>
          <button
            onClick={() => setSelectedDiscipline('all')}
            className={`px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap ${
              selectedDiscipline === 'all' ? 'bg-amber-400/20 text-amber-300 font-semibold' : 'hover:text-slate-200'
            }`}
          >
            הכל
          </button>
          {availableDisciplines.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDiscipline(d)}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap ${
                selectedDiscipline === d ? 'bg-amber-400/20 text-amber-300 font-semibold' : 'hover:text-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPlans.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <Layers className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">לא נמצאו תוכניות התואמות לחיפוש או הסינון.</p>
            <p className="text-xs text-slate-500 mt-1">לחץ על ״הוסף תוכנית״ כדי להזין תוכנית קיימת או חסרה.</p>
          </div>
        ) : (
          filteredPlans.map((plan) => {
            const isCritical = plan.status === 'missing_critical';
            const isMissing = plan.isMissing;

            return (
              <div
                key={plan.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  isCritical
                    ? 'bg-rose-950/20 border-rose-700/40 hover:border-rose-600'
                    : isMissing
                    ? 'bg-slate-900 border-amber-800/40 hover:border-amber-600/50'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Card Header: Badges & Number */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                        {plan.planNumber}
                      </span>
                      <span className="text-xs text-slate-400">
                        {plan.discipline}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-xs font-mono text-slate-400">
                        גרסה {plan.version}
                      </span>
                    </div>

                    {/* Status Indicator */}
                    {isMissing ? (
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-semibold flex items-center gap-1 ${
                          isCritical
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {isCritical ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {isCritical ? 'חסר קריטי לביצוע' : 'חסר לשלב הבא'}
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        מאושרת לביצוע (יש)
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-100 text-sm sm:text-base leading-snug">
                    {plan.title}
                  </h3>

                  {/* Planner & Date */}
                  <div className="text-xs text-slate-400 mt-2 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">מתכנן אחראי:</span>
                      <span className="text-slate-300 font-medium">{plan.plannerName}</span>
                    </div>
                    {isMissing && plan.targetDate && (
                      <div className="flex items-center gap-1.5 text-amber-300">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>יעד נדרש לקבלה: {formatDate(plan.targetDate)}</span>
                      </div>
                    )}
                    {!isMissing && plan.approvedDate && (
                      <div className="flex items-center gap-1.5 text-emerald-400/90">
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>אושרה בתאריך: {formatDate(plan.approvedDate)}</span>
                      </div>
                    )}
                  </div>

                  {/* Impact on Site */}
                  <div className="mt-3 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                    <span className="text-slate-400 font-medium block mb-0.5">השפעה בשטח:</span>
                    <span className={isCritical ? 'text-rose-300 font-medium' : 'text-slate-300'}>
                      {plan.impactOnSite}
                    </span>
                  </div>

                  {plan.notes && (
                    <p className="text-[11px] text-slate-400 mt-2 italic">
                      הערות: {plan.notes}
                    </p>
                  )}
                </div>

                {/* Card Bottom Actions */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    onClick={() => handleTogglePlanReceived(plan)}
                    className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      isMissing
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {isMissing ? 'סמן כתוכנית שהתקבלה' : 'העבר לרשימת חסרות'}
                  </button>

                  <button
                    onClick={() => onDeletePlan(plan.id)}
                    className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    מחק
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Plan Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הוספת תוכנית חדשה (קיימת או חסרה)
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם התוכנית / תיאור *</label>
                <input
                  type="text"
                  required
                  placeholder="לדוגמה: תוכנית תיאום מערכות סופרפוזיציה קומת קרקע"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">מספר תוכנית / קוד</label>
                  <input
                    type="text"
                    placeholder="לדוגמה: ARC-02-B"
                    value={newPlanNumber}
                    onChange={(e) => setNewPlanNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">דיסציפלינה *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomDiscipline(!isCustomDiscipline);
                        if (!isCustomDiscipline) {
                          setCustomDisciplineInput('');
                        }
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {isCustomDiscipline ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomDiscipline ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן דיסציפלינה (למשל: מיגון, חשמל חכם)"
                      value={customDisciplineInput}
                      onChange={(e) => setCustomDisciplineInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={newDiscipline}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomDiscipline(true);
                          setCustomDisciplineInput('');
                        } else {
                          setNewDiscipline(e.target.value as PlanDiscipline);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                    >
                      {availableDisciplines.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד דיסציפלינה שלא ברשימה...</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">סטטוס תוכנית *</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as PlanStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="missing_critical">תוכנית חסרה - קריטית לעבודה בשטח!</option>
                    <option value="missing_standard">תוכנית חסרה - לקראת השלב הבא</option>
                    <option value="existing_approved">תוכנית קיימת - מאושרת לביצוע (יש)</option>
                    <option value="existing_draft">תוכנית קיימת - טיוטה לעיון/הערות</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">גרסת תוכנית</label>
                  <input
                    type="text"
                    placeholder="ר-01, ק-03 וכו׳"
                    value={newVersion}
                    onChange={(e) => setNewVersion(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">מתכנן / יועץ אחראי</label>
                  <input
                    type="text"
                    placeholder="שם משרד האדריכלים / המהנדס"
                    value={newPlannerName}
                    onChange={(e) => setNewPlannerName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך יעד לקבלה (אם חסרה)</label>
                  <input
                    type="date"
                    value={newTargetDate}
                    onChange={(e) => setNewTargetDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">השפעה על התקדמות האתר</label>
                <input
                  type="text"
                  placeholder="למשל: נדרש לצורך יציקת תקרה קומה 2 ומניעת קידוחים בדיעבד"
                  value={newImpact}
                  onChange={(e) => setNewImpact(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות נוספות</label>
                <textarea
                  rows={2}
                  placeholder="דגשים מיוחדים, הוראות מהפיקוח וכו׳"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shadow-sm"
                >
                  שמור תוכנית
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 29. `src/components/ConsultantsManager.tsx`

```tsx
import React, { useState } from 'react';
import {
  Users2,
  Plus,
  Search,
  Phone,
  Mail,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  Building,
  Check,
} from 'lucide-react';
import { PlannerConsultant, Project, ConsultantRole, ConsultantStatus } from '../types';
import { StorageService } from '../services/storageService';
import { formatCurrency } from '../utils/formatters';

interface ConsultantsManagerProps {
  project: Project;
  consultants: PlannerConsultant[];
  onAddConsultant: (consultant: Omit<PlannerConsultant, 'id' | 'createdAt'>) => void;
  onUpdateConsultant: (consultant: PlannerConsultant) => void;
  onDeleteConsultant: (id: string) => void;
}

const ALL_ROLES: ConsultantRole[] = [
  'אדריכל ראשי',
  'מהנדס קונסטרוקציה',
  'יועץ קרקע וביסוס',
  'יועץ אינסטלציה וסניטריה',
  'יועץ חשמל ותאורה',
  'יועץ מיזוג אוויר (יועץ תרמי)',
  'יועץ בטיחות ואש',
  'מודד מוסמך',
  'יועץ אקוסטיקה',
  'אדריכל נוף ופיתוח',
  'יועץ נגישות',
  'יועץ אלומיניום וחיפויים',
  'יועץ איטום',
  'מפקח בנייה צמוד',
  'מעבדה לבדיקות בטון וחומרים',
];

export const ConsultantsManager: React.FC<ConsultantsManagerProps> = ({
  project,
  consultants,
  onAddConsultant,
  onUpdateConsultant,
  onDeleteConsultant,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'hired' | 'missing' | 'negotiation'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [role, setRole] = useState<ConsultantRole>('אדריכל ראשי');
  const [isCustomRole, setIsCustomRole] = useState(false);
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<ConsultantStatus>('hired');
  const [agreedFee, setAgreedFee] = useState<number>(0);
  const [paidFee, setPaidFee] = useState<number>(0);
  const [scopeDescription, setScopeDescription] = useState('');
  const [pendingDeliverables, setPendingDeliverables] = useState('');
  const [notes, setNotes] = useState('');

  const availableRoles = StorageService.getConsultantRoles(project.id);

  const hiredCount = consultants.filter((c) => c.status === 'hired').length;
  const missingCount = consultants.filter((c) => c.status === 'missing_to_hire').length;
  const negotiationCount = consultants.filter((c) => c.status === 'in_negotiation').length;

  const totalFees = consultants.reduce((acc, c) => acc + (c.agreedFee || 0), 0);
  const totalPaid = consultants.reduce((acc, c) => acc + (c.paidFee || 0), 0);

  const filteredConsultants = consultants.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.company && c.company.toLowerCase().includes(searchTerm.toLowerCase()));

    let matchesStatus = true;
    if (statusFilter === 'hired') matchesStatus = c.status === 'hired';
    if (statusFilter === 'missing') matchesStatus = c.status === 'missing_to_hire';
    if (statusFilter === 'negotiation') matchesStatus = c.status === 'in_negotiation';

    return matchesSearch && matchesStatus;
  });

  const handleCreateConsultant = (e: React.FormEvent) => {
    e.preventDefault();
    const finalRole = isCustomRole ? customRoleInput.trim() : role;
    if (!name.trim() || !finalRole) return;

    if (isCustomRole) {
      StorageService.addCustomRole(finalRole);
    }

    onAddConsultant({
      projectId: project.id,
      name: name.trim(),
      role: finalRole,
      company: company.trim(),
      phone: phone.trim(),
      email: email.trim(),
      status,
      agreedFee: Number(agreedFee) || 0,
      paidFee: Number(paidFee) || 0,
      scopeDescription: scopeDescription.trim() || 'ייעוץ ותכנון הנדסי',
      pendingDeliverables: pendingDeliverables.trim(),
      notes: notes.trim(),
    });

    // Reset Form
    setName('');
    setIsCustomRole(false);
    setCustomRoleInput('');
    setCompany('');
    setPhone('');
    setEmail('');
    setAgreedFee(0);
    setPaidFee(0);
    setScopeDescription('');
    setPendingDeliverables('');
    setNotes('');
    setIsAddModalOpen(false);
  };

  const handleToggleStatus = (consultant: PlannerConsultant) => {
    if (consultant.status !== 'hired') {
      onUpdateConsultant({
        ...consultant,
        status: 'hired',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>מתכננים ויועצים</span>
            <span className="text-xs text-slate-400 font-normal">
              (איזה מתכננים יש ואיזה עוד צריך לסגור)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר צוות המתכננים הסגור מול יועצים הדרושים לסגירה בדחיפות (שכ״ט, סטטוס ומסירות).
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף מתכנן / יועץ
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setStatusFilter('hired')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            statusFilter === 'hired'
              ? 'bg-emerald-950/20 border-emerald-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>מתכננים סגורים (יש בצוות)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {hiredCount} יועצים
          </div>
          <div className="text-xs text-slate-500 mt-1">
            הסכמים סגורים, מלווים את הפרויקט והאתר
          </div>
        </div>

        <div
          onClick={() => setStatusFilter('missing')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            statusFilter === 'missing'
              ? 'bg-rose-950/20 border-rose-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>יועצים שצריך לסגור בדחיפות!</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            {missingCount} חסרים לסגירה
          </div>
          <div className="text-xs text-rose-400/80 mt-1">
            תחומים ללא יועץ סגור הנדרשים לשלב הקרוב
          </div>
        </div>

        <div
          onClick={() => setStatusFilter('negotiation')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            statusFilter === 'negotiation'
              ? 'bg-amber-950/20 border-amber-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>במשא ומתן / הצעות מחיר</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
            {negotiationCount} בהליך סגירה
          </div>
          <div className="text-xs text-slate-500 mt-1">
            בדיקת הצעות שכ״ט טרם חתימת הסכם
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי שם מתכנן, תחום או משרד..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Segmented Filter */}
        <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              statusFilter === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            כל הצוות ({consultants.length})
          </button>
          <button
            onClick={() => setStatusFilter('hired')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              statusFilter === 'hired' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            סגורים ({hiredCount})
          </button>
          <button
            onClick={() => setStatusFilter('missing')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              statusFilter === 'missing' ? 'bg-slate-800 text-rose-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            חסרים לסגירה ({missingCount})
          </button>
          <button
            onClick={() => setStatusFilter('negotiation')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              statusFilter === 'negotiation' ? 'bg-slate-800 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            במשא ומתן ({negotiationCount})
          </button>
        </div>
      </div>

      {/* Consultants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredConsultants.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <Users2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">לא נמצאו יועצים התואמים לחיפוש.</p>
          </div>
        ) : (
          filteredConsultants.map((c) => {
            const isHired = c.status === 'hired';
            const isMissing = c.status === 'missing_to_hire';
            const isNegotiation = c.status === 'in_negotiation';

            return (
              <div
                key={c.id}
                className={`p-5 rounded-xl border transition-all flex flex-col justify-between ${
                  isMissing
                    ? 'bg-rose-950/20 border-rose-700/40 hover:border-rose-600'
                    : isNegotiation
                    ? 'bg-amber-950/20 border-amber-800/40 hover:border-amber-600'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Status header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                      {c.role}
                    </span>

                    {isHired && (
                      <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        סגור ומלווה
                      </span>
                    )}
                    {isMissing && (
                      <span className="text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1 font-semibold">
                        <AlertTriangle className="w-3 h-3" />
                        נדרש לסגור בדחיפות!
                      </span>
                    )}
                    {isNegotiation && (
                      <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 font-semibold">
                        <Clock className="w-3 h-3" />
                        במשא ומתן
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white tracking-tight">
                    {c.name}
                  </h3>

                  {c.company && (
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Building className="w-3.5 h-3.5 text-slate-500" />
                      <span>{c.company}</span>
                    </div>
                  )}

                  {/* Contact Info */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-2.5">
                    {c.phone && (
                      <a
                        href={`tel:${c.phone}`}
                        className="flex items-center gap-1 text-slate-400 hover:text-amber-400 font-mono transition-colors"
                      >
                        <Phone className="w-3 h-3" />
                        {c.phone}
                      </a>
                    )}
                    {c.email && (
                      <a
                        href={`mailto:${c.email}`}
                        className="flex items-center gap-1 text-slate-400 hover:text-amber-400 transition-colors"
                      >
                        <Mail className="w-3 h-3" />
                        {c.email}
                      </a>
                    )}
                  </div>

                  {/* Fee Breakdown */}
                  <div className="mt-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-slate-500 block">שכר טרחה סגור / משוער</span>
                      <span className="font-mono font-bold text-slate-100 text-sm mt-0.5 block">
                        {c.agreedFee > 0 ? formatCurrency(c.agreedFee) : 'טרם סוכם'}
                      </span>
                    </div>
                    {isHired && (
                      <div className="text-left">
                        <span className="text-slate-500 block">שולם עד כה</span>
                        <span className="font-mono font-semibold text-emerald-400 text-sm mt-0.5 block">
                          {formatCurrency(c.paidFee)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Deliverables / Scope */}
                  <div className="mt-3 text-xs space-y-1">
                    <p className="text-slate-400">
                      <span className="text-slate-500">היקף: </span>
                      {c.scopeDescription}
                    </p>
                    {c.pendingDeliverables && (
                      <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
                        <span className="font-semibold">נדרש כעת להגשה: </span>
                        {c.pendingDeliverables}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  {!isHired ? (
                    <button
                      onClick={() => handleToggleStatus(c)}
                      className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      סמן כסגור בהסכם
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500">הסכם פעיל</span>
                  )}

                  <button
                    onClick={() => onDeleteConsultant(c.id)}
                    className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    מחק
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Consultant Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הוספת מתכנן / יועץ לפרויקט
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateConsultant} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם היועץ / המתכנן *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: אינג׳ רונן שפירא"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">תפקיד / דיסציפלינה *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomRole(!isCustomRole);
                        if (!isCustomRole) {
                          setCustomRoleInput('');
                        }
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {isCustomRole ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomRole ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן תפקיד (למשל: יועץ מעליות, שמאי)"
                      value={customRoleInput}
                      onChange={(e) => setCustomRoleInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={role}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomRole(true);
                          setCustomRoleInput('');
                        } else {
                          setRole(e.target.value as ConsultantRole);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                    >
                      {availableRoles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד תפקיד ידנית שלא ברשימה...</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">סטטוס *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ConsultantStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="hired">סגור ומלווה (יש)</option>
                    <option value="missing_to_hire">נדרש לסגור בדחיפות (חסר!)</option>
                    <option value="in_negotiation">במשא ומתן / הצעת מחיר</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">שם המשרד / חברה</label>
                <input
                  type="text"
                  placeholder="למשל: שפירא הנדסת מבנים בע״מ"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">טלפון נייד</label>
                  <input
                    type="text"
                    placeholder="05X-XXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">כתובת אימייל</label>
                  <input
                    type="email"
                    placeholder="engineer@office.co.il"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">שכר טרחה סגור / אומדן (₪)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="120000"
                    value={agreedFee || ''}
                    onChange={(e) => setAgreedFee(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">שולם עד כה (₪)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={paidFee || ''}
                    onChange={(e) => setPaidFee(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">היקף עבודה והגדרת אחריות</label>
                <input
                  type="text"
                  placeholder="תכנון, פיקוח עליון, אישורים לרשויות..."
                  value={scopeDescription}
                  onChange={(e) => setScopeDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">מה נדרש להגיש כעת (מסירות פתוחות)</label>
                <input
                  type="text"
                  placeholder="למשל: תוכנית זיון לקומה 5 ואישור עומסים"
                  value={pendingDeliverables}
                  onChange={(e) => setPendingDeliverables(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  שמור יועץ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 30. `src/components/TasksManager.tsx`

```tsx
import React, { useState } from 'react';
import {
  CheckSquare2,
  Plus,
  Search,
  Calendar,
  AlertTriangle,
  User,
  Clock,
  CheckCircle2,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';
import { UrgentTask, Project, TaskPriority, TaskStatus } from '../types';
import { StorageService } from '../services/storageService';
import { formatDate, isOverdue, daysUntil } from '../utils/formatters';

interface TasksManagerProps {
  project: Project;
  tasks: UrgentTask[];
  onAddTask: (task: Omit<UrgentTask, 'id' | 'createdAt'>) => void;
  onUpdateTask: (task: UrgentTask) => void;
  onDeleteTask: (id: string) => void;
}

export const TasksManager: React.FC<TasksManagerProps> = ({
  project,
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('pending');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('urgent');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [assigneeName, setAssigneeName] = useState('');
  const [assigneeRole, setAssigneeRole] = useState('מנהל פרויקט');
  const [relatedCategory, setRelatedCategory] = useState<string>('תוכניות');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [notes, setNotes] = useState('');

  const availableTaskCategories = StorageService.getTaskCategories();

  const urgentPendingCount = tasks.filter((t) => t.priority === 'urgent' && t.status !== 'completed').length;
  const overdueCount = tasks.filter((t) => t.status !== 'completed' && isOverdue(t.dueDate)).length;

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      t.assigneeName.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesStatus = true;
    if (statusFilter === 'pending') matchesStatus = t.status !== 'completed';
    if (statusFilter === 'completed') matchesStatus = t.status === 'completed';

    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleToggleComplete = (task: UrgentTask) => {
    onUpdateTask({
      ...task,
      status: task.status === 'completed' ? 'todo' : 'completed',
    });
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalCategory = isCustomCategory ? customCategoryInput.trim() : relatedCategory;
    if (!finalCategory) return;

    if (isCustomCategory) {
      StorageService.addCustomTaskCategory(finalCategory);
    }

    onAddTask({
      projectId: project.id,
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      assigneeName: assigneeName.trim() || 'אינג׳ ערן כהן',
      assigneeRole: assigneeRole.trim() || 'מנהל פרויקט',
      relatedCategory: finalCategory as any,
      notes: notes.trim(),
    });

    // Reset Form
    setTitle('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setDescription('');
    setDueDate('');
    setAssigneeName('');
    setNotes('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>משימות דחופות ולו״ז לביצוע</span>
            <span className="text-xs text-slate-400 font-normal">
              (באחריות מי ומועד סיום)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר משימות קריטיות, תיאומים דחופים, אישורי חשבונות והסרת חסמים בשטח.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף משימה דחופה
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>משימות בעדיפות דחופה / קריטית</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
            {urgentPendingCount} לטיפול מיידי
          </div>
          <div className="text-xs text-slate-500 mt-1">עשויות לעכב התקדמות עבודה או תשלומים</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>משימות באיחור מלו״ז</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            {overdueCount} באיחור
          </div>
          <div className="text-xs text-slate-500 mt-1">עבר מועד היעד לביצוע</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>משימות שהושלמו</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {tasks.filter((t) => t.status === 'completed').length} בוצעו
          </div>
          <div className="text-xs text-slate-500 mt-1">מתוך {tasks.length} משימות שנרשמו</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי משימה או שם אחראי..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Status buttons */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === 'pending' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              לביצוע פעיל ({tasks.filter((t) => t.status !== 'completed').length})
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === 'completed' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              הושלמו ({tasks.filter((t) => t.status === 'completed').length})
            </button>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              הכל ({tasks.length})
            </button>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <CheckSquare2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">אין משימות להצגה.</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isTaskOverdue = task.status !== 'completed' && isOverdue(task.dueDate);
            const daysLeft = daysUntil(task.dueDate);
            const isCompleted = task.status === 'completed';

            return (
              <div
                key={task.id}
                className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCompleted
                    ? 'bg-slate-900/40 border-slate-800/60 opacity-70'
                    : isTaskOverdue
                    ? 'bg-rose-950/20 border-rose-800/40 hover:border-rose-600'
                    : task.priority === 'urgent'
                    ? 'bg-slate-900 border-amber-800/40 hover:border-amber-600'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Left side: Checkbox + details */}
                <div className="flex items-start gap-3 flex-1">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'border-slate-600 hover:border-amber-400 bg-slate-800'
                    }`}
                  >
                    {isCompleted && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                          task.priority === 'urgent'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : task.priority === 'high'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {task.priority === 'urgent' ? 'דחוף ביותר' : task.priority === 'high' ? 'עדיפות גבוהה' : 'רגיל'}
                      </span>

                      <span className="text-xs text-slate-400">
                        נושא: {task.relatedCategory}
                      </span>

                      {isTaskOverdue && (
                        <span className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          באיחור!
                        </span>
                      )}
                    </div>

                    <h3
                      className={`text-sm sm:text-base font-bold tracking-tight ${
                        isCompleted ? 'line-through text-slate-400' : 'text-white'
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-xs text-slate-400">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <User className="w-3.5 h-3.5 text-amber-400" />
                        <span>באחריות: <strong className="text-white">{task.assigneeName}</strong> ({task.assigneeRole})</span>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>לו״ז יעד: {formatDate(task.dueDate)}</span>
                        {!isCompleted && daysLeft >= 0 && daysLeft <= 5 && (
                          <span className="text-amber-400 font-sans font-semibold">({daysLeft} ימים נותרו)</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right side: Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
                  >
                    {isCompleted ? 'החזר לביצוע' : 'סמן כבוצע'}
                  </button>

                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="text-xs text-slate-500 hover:text-rose-400 transition-colors p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Task Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הוספת משימה דחופה
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">נושא המשימה *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: סגירת הסכם קבלן מעליות והעברת שרטוט פיר"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">תיאור ופירוט מה נדרש</label>
                <textarea
                  rows={2}
                  placeholder="פירוט הצעדים הנדרשים..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">עדיפות ודחיפות *</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="urgent">דחוף ביותר / קריטי</option>
                    <option value="high">עדיפות גבוהה</option>
                    <option value="medium">עדיפות רגילה</option>
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">תחום מקושר</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(!isCustomCategory);
                        if (!isCustomCategory) {
                          setCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {isCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן תחום (למשל: רישוי, בדיקות מעבדה)"
                      value={customCategoryInput}
                      onChange={(e) => setCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={relatedCategory}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomCategory(true);
                          setCustomCategoryInput('');
                        } else {
                          setRelatedCategory(e.target.value);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                    >
                      {availableTaskCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד תחום שלא ברשימה...</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">באחריות מי (שם אחראי) *</label>
                  <input
                    type="text"
                    required
                    placeholder="שם האחראי לביצוע"
                    value={assigneeName}
                    onChange={(e) => setAssigneeName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תפקיד האחראי</label>
                  <input
                    type="text"
                    placeholder="מנהל פרויקט, מפקח, אדריכל..."
                    value={assigneeRole}
                    onChange={(e) => setAssigneeRole(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">לו״ז יעד לביצוע (תאריך יעד) *</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  שמור משימה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 31. `src/components/DocumentsManager.tsx`

```tsx
import React, { useState, useRef } from 'react';
import {
  FolderOpen,
  UploadCloud,
  FileText,
  FileCheck,
  Download,
  Eye,
  Trash2,
  Search,
  Filter,
  Plus,
  X,
  FileSpreadsheet,
  FileCode,
  File,
} from 'lucide-react';
import { ProjectDocument, Project, DocumentCategory } from '../types';
import { StorageService } from '../services/storageService';
import { formatDate, formatFileSize } from '../utils/formatters';

interface DocumentsManagerProps {
  project: Project;
  documents: ProjectDocument[];
  onAddDocument: (doc: Omit<ProjectDocument, 'id' | 'uploadedAt'>) => void;
  onDeleteDocument: (id: string) => void;
}

const CATEGORY_MAP: Record<string, { label: string; color: string }> = {
  estimate: { label: 'אומדן תקציבי', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  contract: { label: 'חוזה חתום', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  specification: { label: 'מפרט / כתב כמויות', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  plan: { label: 'תוכנית עבודה', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  quote: { label: 'הצעת מחיר', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
  invoice: { label: 'חשבון / חשבונית', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' },
  protocol: { label: 'פרוטוקול אתר / פיקוח', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  other: { label: 'מסמך כללי', color: 'bg-slate-700 text-slate-300 border-slate-600' },
};

const getDocCategoryBadge = (cat: string) => {
  if (CATEGORY_MAP[cat]) return CATEGORY_MAP[cat];
  return { label: cat, color: 'bg-violet-500/20 text-violet-300 border-violet-500/30' };
};

export const DocumentsManager: React.FC<DocumentsManagerProps> = ({
  project,
  documents,
  onAddDocument,
  onDeleteDocument,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<ProjectDocument | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('estimate');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableDocCategories = StorageService.getDocumentCategories();

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.notes && doc.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }

      // Read file as Data URL
      const reader = new FileReader();
      reader.onload = () => {
        setFileBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let finalCategory = category;
    if (isCustomCategory) {
      const customLabel = customCategoryInput.trim();
      if (!customLabel) return;
      finalCategory = StorageService.addCustomDocumentCategory(customLabel);
    }

    const fileName = selectedFile ? selectedFile.name : `${title}.pdf`;
    const fileSize = selectedFile ? selectedFile.size : 1024 * 1024 * 1.5;
    const fileType = selectedFile ? selectedFile.type : 'application/pdf';

    onAddDocument({
      projectId: project.id,
      title: title.trim(),
      category: finalCategory,
      fileName,
      fileSize,
      fileType,
      dataUrl: fileBase64 || undefined,
      notes: notes.trim(),
    });

    // Reset Form
    setTitle('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setNotes('');
    setSelectedFile(null);
    setFileBase64('');
    setIsUploadModalOpen(false);
  };

  const handleDownload = (doc: ProjectDocument) => {
    const link = document.createElement('a');
    if (doc.dataUrl) {
      link.href = doc.dataUrl;
    } else {
      // Create text simulation content for sample files
      const blob = new Blob(
        [
          `מסמך פרויקט: ${doc.title}\nפרויקט: ${project.name}\nקובץ: ${doc.fileName}\nסוג: ${doc.category}\nתאריך: ${formatDate(
            doc.uploadedAt
          )}\nהערות: ${doc.notes || 'אין הערות'}`,
        ],
        { type: 'text/plain;charset=utf-8' }
      );
      link.href = URL.createObjectURL(blob);
    }
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = (fileName: string, category: DocumentCategory) => {
    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
      return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    }
    if (fileName.endsWith('.pdf')) {
      return <FileText className="w-5 h-5 text-rose-400" />;
    }
    if (category === 'contract') {
      return <FileCheck className="w-5 h-5 text-amber-400" />;
    }
    return <File className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>מאגר מסמכים וקבצי פרויקט</span>
            <span className="text-xs text-slate-400 font-normal">
              (אומדנים, חוזים, מפרטים, תוכניות ופרוטוקולים)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            העלאה, צפייה והורדה של מסמכי פרויקט: אומדנים תקציביים, הסכמים סגורים, כתבי כמויות ודוחות פיקוח.
          </p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <UploadCloud className="w-3.5 h-3.5" />
          העלה מסמך / קובץ חדש
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי שם מסמך, סוג או שם קובץ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">קטגוריית מסמך:</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-400"
          >
            <option value="all">כל המסמכים ({documents.length})</option>
            {availableDocCategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <FolderOpen className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">לא נמצאו מסמכים.</p>
            <p className="text-xs text-slate-500 mt-1">לחץ על ״העלה מסמך / קובץ חדש״ להעלאת אומדן או חוזה.</p>
          </div>
        ) : (
          filteredDocs.map((doc) => {
            const cat = getDocCategoryBadge(doc.category);
            return (
              <div
                key={doc.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
                        {getFileIcon(doc.fileName, doc.category)}
                      </div>
                      <div>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${cat.color}`}>
                          {cat.label}
                        </span>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {formatFileSize(doc.fileSize)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <h3 className="font-bold text-slate-100 text-sm leading-snug">
                    {doc.title}
                  </h3>

                  <p className="text-xs font-mono text-slate-400 truncate mt-1" title={doc.fileName}>
                    {doc.fileName}
                  </p>

                  {doc.notes && (
                    <p className="text-xs text-slate-400 mt-2 bg-slate-950/60 p-2 rounded border border-slate-800">
                      {doc.notes}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">
                    הועלה: {formatDate(doc.uploadedAt)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPreviewDocument(doc)}
                      title="צפייה בפרטים"
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownload(doc)}
                      title="הורד קובץ"
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      הורד
                    </button>
                    <button
                      onClick={() => onDeleteDocument(doc.id)}
                      title="מחק מסמך"
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Upload Document Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-amber-400" />
                העלאת מסמך או אומדן לפרויקט
              </h3>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5 text-xs">
              {/* Drag & Drop File Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-amber-400/60 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-950/40"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <UploadCloud className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                {selectedFile ? (
                  <div>
                    <span className="font-bold text-white block">{selectedFile.name}</span>
                    <span className="text-[11px] text-slate-400 font-mono mt-0.5 block">
                      {formatFileSize(selectedFile.size)}
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="font-medium text-slate-200 block">
                      לחץ לבחירת קובץ מהמחשב (PDF, Excel, Word, DWG, תמונה)
                    </span>
                    <span className="text-[11px] text-slate-500 mt-1 block">
                      הקובץ יישמר במאגר הפרויקט ויהיה זמין לצפייה והורדה
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-300 mb-1">כותרת המסמך *</label>
                <input
                  type="text"
                  required
                  placeholder="לדוגמה: אומדן מפורט לעבודות אינסטלציה שלב ב׳"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300">סיווג קטגוריה *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomCategory(!isCustomCategory);
                      if (!isCustomCategory) {
                        setCustomCategoryInput('');
                      }
                    }}
                    className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                  >
                    {isCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                  </button>
                </div>
                {isCustomCategory ? (
                  <input
                    type="text"
                    required
                    placeholder="הזן סיווג מסמך (למשל: טופס 4, אישור כיבוי אש, בדיקת בטון)"
                    value={customCategoryInput}
                    onChange={(e) => setCustomCategoryInput(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                ) : (
                  <select
                    value={category}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setIsCustomCategory(true);
                        setCustomCategoryInput('');
                      } else {
                        setCategory(e.target.value as DocumentCategory);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    {availableDocCategories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                    <option value="__custom__">➕ הקלד סיווג ידנית שלא ברשימה...</option>
                  </select>
                )}
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות ודגשים לגבי המסמך</label>
                <textarea
                  rows={2}
                  placeholder="הערות שיופיעו בכרטיסיית המסמך..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  העלה ושמור במאגר
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Document Modal */}
      {previewDocument && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-white text-base truncate max-w-xs">{previewDocument.title}</h3>
              </div>
              <button
                onClick={() => setPreviewDocument(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">שם קובץ מקורי:</span>
                  <span className="font-mono text-slate-200">{previewDocument.fileName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">סיווג מסמך:</span>
                  <span className="font-medium text-amber-300">{getDocCategoryBadge(previewDocument.category).label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">גודל קובץ:</span>
                  <span className="font-mono text-slate-300">{formatFileSize(previewDocument.fileSize)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">תאריך העלאה:</span>
                  <span className="text-slate-300">{formatDate(previewDocument.uploadedAt)}</span>
                </div>
                {previewDocument.notes && (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-slate-500 block mb-1">הערות:</span>
                    <span className="text-slate-300">{previewDocument.notes}</span>
                  </div>
                )}
              </div>

              {previewDocument.dataUrl && previewDocument.dataUrl.startsWith('data:image') && (
                <div className="max-h-60 overflow-hidden rounded-lg border border-slate-800">
                  <img
                    src={previewDocument.dataUrl}
                    alt={previewDocument.title}
                    className="w-full object-contain"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                onClick={() => {
                  onDeleteDocument(previewDocument.id);
                  setPreviewDocument(null);
                }}
                className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"
              >
                <Trash2 className="w-4 h-4" />
                מחק מסמך
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDocument(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
                >
                  סגור
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(previewDocument)}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  הורד קובץ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 32. `src/components/NewProjectModal.tsx`

```tsx
import React, { useState, useEffect } from 'react';
import { Plus, X, Building2, Pencil } from 'lucide-react';
import { Project } from '../types';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Project) => void;
  projectToEdit?: Project | null;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onSave,
  projectToEdit,
}) => {
  const isEditing = Boolean(projectToEdit);

  const [name, setName] = useState('');
  const [code, setCode] = useState(`PRJ-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 90)}`);
  const [location, setLocation] = useState('');
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [targetBudget, setTargetBudget] = useState<number>(10000000);
  const [isVatIncluded, setIsVatIncluded] = useState<boolean>(false);
  const [vatRate, setVatRate] = useState<number>(18);
  const [contingencyBudget, setContingencyBudget] = useState<number>(500000);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [estimatedEndDate, setEstimatedEndDate] = useState(
    new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [managerName, setManagerName] = useState('');
  const [inspectorName, setInspectorName] = useState('');
  const [status, setStatus] = useState<Project['status']>('construction');

  useEffect(() => {
    if (isOpen) {
      if (projectToEdit) {
        setName(projectToEdit.name);
        setCode(projectToEdit.code);
        setLocation(projectToEdit.location || '');
        setClientName(projectToEdit.clientName || '');
        setDescription(projectToEdit.description || '');
        setTargetBudget(projectToEdit.targetBudget || 0);
        setIsVatIncluded(Boolean(projectToEdit.isVatIncluded));
        setVatRate(projectToEdit.vatRate ?? 18);
        setContingencyBudget(projectToEdit.contingencyBudget || 0);
        setStartDate(projectToEdit.startDate || new Date().toISOString().split('T')[0]);
        setEstimatedEndDate(projectToEdit.estimatedEndDate || new Date().toISOString().split('T')[0]);
        setManagerName(projectToEdit.managerName || '');
        setInspectorName(projectToEdit.inspectorName || '');
        setStatus(projectToEdit.status || 'construction');
      } else {
        setName('');
        setCode(`PRJ-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 90)}`);
        setLocation('');
        setClientName('');
        setDescription('');
        setTargetBudget(10000000);
        setIsVatIncluded(false);
        setVatRate(18);
        setContingencyBudget(500000);
        setStartDate(new Date().toISOString().split('T')[0]);
        setEstimatedEndDate(
          new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        );
        setManagerName('');
        setInspectorName('');
        setStatus('construction');
      }
    }
  }, [isOpen, projectToEdit]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (isEditing && projectToEdit) {
      const updatedProject: Project = {
        ...projectToEdit,
        name: name.trim(),
        code: code.trim() || projectToEdit.code,
        location: location.trim() || 'ישראל',
        clientName: clientName.trim() || 'יזם פרטי',
        description: description.trim(),
        targetBudget: Number(targetBudget) || 0,
        isVatIncluded,
        vatRate: Number(vatRate) || 18,
        contingencyBudget: Number(contingencyBudget) || 0,
        startDate,
        estimatedEndDate,
        status,
        managerName: managerName.trim() || 'מנהל פרויקט',
        inspectorName: inspectorName.trim() || 'פיקוח הנדסי',
      };
      onSave(updatedProject);
    } else {
      const newProject: Project = {
        id: `proj-${Date.now()}`,
        name: name.trim(),
        code: code.trim() || `PRJ-${Date.now()}`,
        location: location.trim() || 'ישראל',
        clientName: clientName.trim() || 'יזם פרטי',
        description: description.trim(),
        targetBudget: Number(targetBudget) || 10000000,
        isVatIncluded,
        vatRate: Number(vatRate) || 18,
        contingencyBudget: Number(contingencyBudget) || 500000,
        startDate,
        estimatedEndDate,
        status: 'construction',
        managerName: managerName.trim() || 'מנהל פרויקט',
        inspectorName: inspectorName.trim() || 'פיקוח הנדסי',
      };
      onSave(newProject);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Pencil className="w-5 h-5 text-amber-400" />
            ) : (
              <Building2 className="w-5 h-5 text-amber-400" />
            )}
            <h3 className="font-bold text-base text-white">
              {isEditing ? 'עריכת פרטי פרויקט ותקציב יעד' : 'הקמת פרויקט בנייה חדש'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-300 mb-1">שם הפרויקט *</label>
            <input
              type="text"
              required
              placeholder="למשל: מגדל רמת גן סיטי - מגורים ומשרדים"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400 text-sm font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">קוד פרויקט / מספר מזהה</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">מיקום / כתובת האתר</label>
              <input
                type="text"
                placeholder="עיר, רחוב ומספר"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1">שם המזמין / חברת היזמות</label>
            <input
              type="text"
              placeholder="שם החברה המזמינה או היזם"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">תקציב יעד כולל מאושר (₪) *</label>
              <input
                type="number"
                required
                min="0"
                value={targetBudget || ''}
                onChange={(e) => setTargetBudget(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">בצ״מ / רזרבה תקציבית (₪)</label>
              <input
                type="number"
                min="0"
                value={contingencyBudget || ''}
                onChange={(e) => setContingencyBudget(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

            {/* Contingency Deduction Explanation */}
            <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300 space-y-1">
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-400">תקציב יעד כולל:</span>
                <span className="text-white font-bold">{targetBudget ? Number(targetBudget).toLocaleString() : 0} ₪</span>
              </div>
              <div className="flex items-center justify-between font-mono text-amber-400">
                <span>רזרבת בצ״מ שמורה (מנוכה מהתקציב):</span>
                <span>-{contingencyBudget ? Number(contingencyBudget).toLocaleString() : 0} ₪</span>
              </div>
              <div className="flex items-center justify-between font-mono text-emerald-400 font-semibold border-t border-slate-800 pt-1">
                <span>תקציב נטו ישיר לעבודות והתקשרויות:</span>
                <span>{Math.max(0, (Number(targetBudget) || 0) - (Number(contingencyBudget) || 0)).toLocaleString()} ₪</span>
              </div>
            </div>

          {/* VAT Selection and Rate */}
          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-slate-300 font-medium text-xs">
                הגדרת מע״מ לתקציב היעד
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400">שיעור מע״מ:</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={vatRate}
                  onChange={(e) => setVatRate(Number(e.target.value))}
                  className="w-14 px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs text-slate-400">%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsVatIncluded(false)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  !isVatIncluded
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                <span>לפני מע״מ (ללא מע״מ)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsVatIncluded(true)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  isVatIncluded
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/50 shadow-sm'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                <span>כולל מע״מ (ברוטו)</span>
              </button>
            </div>

            {/* Live VAT Breakdown Calculation */}
            <div className="grid grid-cols-3 gap-2 bg-slate-900/90 p-2 rounded border border-slate-800 text-[11px] text-center font-mono">
              <div>
                <span className="text-slate-400 block text-[10px]">סכום לפני מע״מ</span>
                <span className="text-slate-200 font-semibold">
                  {isVatIncluded
                    ? Math.round((Number(targetBudget) || 0) / (1 + vatRate / 100)).toLocaleString()
                    : (Number(targetBudget) || 0).toLocaleString()} ₪
                </span>
              </div>
              <div>
                <span className="text-amber-400 block text-[10px]">סכום מע״מ ({vatRate}%)</span>
                <span className="text-amber-300 font-semibold">
                  {isVatIncluded
                    ? Math.round(
                        (Number(targetBudget) || 0) -
                          (Number(targetBudget) || 0) / (1 + vatRate / 100)
                      ).toLocaleString()
                    : Math.round(((Number(targetBudget) || 0) * vatRate) / 100).toLocaleString()} ₪
                </span>
              </div>
              <div>
                <span className="text-emerald-400 block text-[10px]">סכום כולל מע״מ</span>
                <span className="text-emerald-300 font-bold">
                  {isVatIncluded
                    ? (Number(targetBudget) || 0).toLocaleString()
                    : Math.round((Number(targetBudget) || 0) * (1 + vatRate / 100)).toLocaleString()} ₪
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">תאריך תחילת ביצוע</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">צפי סיום / מסירה</label>
              <input
                type="date"
                value={estimatedEndDate}
                onChange={(e) => setEstimatedEndDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">מנהל פרויקט</label>
              <input
                type="text"
                placeholder="שם מנהל הפרויקט"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">חברת פיקוח הנדסי</label>
              <input
                type="text"
                placeholder="שם המפקח הצמוד"
                value={inspectorName}
                onChange={(e) => setInspectorName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {isEditing && (
            <div>
              <label className="block text-slate-300 mb-1">סטטוס פרויקט</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              >
                <option value="planning">תכנון ורישוי</option>
                <option value="tender">מכרזים והתקשרויות</option>
                <option value="construction">ביצוע בשטח</option>
                <option value="finishes">עבודות גמרים</option>
                <option value="handover">מסירות וטופס 4</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-slate-300 mb-1">תיאור הפרויקט והיקפו</label>
            <textarea
              rows={2}
              placeholder="מספר קומות, ייעוד, מפרט כללי..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              ביטול
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shadow-sm"
            >
              {isEditing ? 'שמור שינויים' : 'צור פרויקט'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
```

---

### 33. `src/components/SyncBackupModal.tsx`

```tsx
import React, { useRef, useState } from 'react';
import {
  X,
  Download,
  Upload,
  Cloud,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Laptop,
  ArrowLeftRight,
} from 'lucide-react';
import { StorageService } from '../services/storageService';

interface SyncBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataRestored: () => void;
}

export const SyncBackupModal: React.FC<SyncBackupModalProps> = ({
  isOpen,
  onClose,
  onDataRestored,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    try {
      const dataStr = StorageService.exportBackup();
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `IDEAL_backup_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccessMessage('קובץ הגיבוי הורד בהצלחה! תוכל להעבירו לטלפון ולטעון אותו שם.');
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch {
      setErrorMessage('אירעה שגיאה ביצוא הגיבוי');
      setTimeout(() => setErrorMessage(null), 4000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const success = StorageService.importBackup(content);
        if (success) {
          setSuccessMessage('הנתונים יובאו ושוחזרו בהצלחה!');
          onDataRestored();
          setTimeout(() => {
            setSuccessMessage(null);
            onClose();
          }, 1500);
        } else {
          setErrorMessage('קובץ הגיבוי אינו תקין או פגום');
          setTimeout(() => setErrorMessage(null), 4000);
        }
      } catch {
        setErrorMessage('שגיאה בקריאת הקובץ');
        setTimeout(() => setErrorMessage(null), 4000);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6 text-slate-100 space-y-5 text-right animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">סנכרון והעברת נתונים בין מכשירים</h3>
              <p className="text-[11px] text-slate-400">העברת פרויקטים ונתונים בין המחשב לטלפון הנייד</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Callout: Offline Local Storage */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <HardDrive className="w-4 h-4 text-amber-400 shrink-0" />
            <span>איך שמירת הנתונים פועלת כרגע?</span>
          </div>
          <p className="text-slate-300 leading-relaxed text-[11px]">
            נכון לעכשיו, הנתונים נשמרים <strong>מקומית בזיכרון של כל מכשיר בנפרד (Offline-First)</strong>.
            היתרון הוא מהירות עבודה מקסימלית ועבודה מלאה ללא תלות באינטרנט, אך שינוי שתבצע במחשב <strong>לא ישתקף אוטומטית בטלפון</strong> ללא העברת גיבוי או חיבור מסד נתונים בענן.
          </p>
        </div>

        {/* Transfer Tools: Export & Import */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Export Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-bold text-white mb-1">
                <Laptop className="w-4 h-4 text-amber-400" />
                <span>יצוא גיבוי להעברה</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                מוריד את כל הפרויקטים, התקציבים והחוזים לקובץ שניתן לשלוח בוואטסאפ או במייל לטלפון.
              </p>
            </div>
            <button
              onClick={handleExport}
              className="w-full py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>הורד קובץ גיבוי</span>
            </button>
          </div>

          {/* Import Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-bold text-white mb-1">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>יבוא גיבוי במכשיר</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                טוען קובץ גיבוי שהועבר מהמחשב ומעדכן את כל הפרויקטים במכשיר זה.
              </p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,application/json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>בחר קובץ לטעינה</span>
            </button>
          </div>
        </div>

        {/* Feedback Messages */}
        {successMessage && (
          <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Cloud Sync info */}
        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-start gap-2.5 text-[11px] text-blue-200">
          <Cloud className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-white block mb-0.5">מעוניין בסנכרון ענן אוטומטי בזמן אמת?</strong>
            <span>
              אם תרצה שכל עדכון במחשב יסונכרן אוטומטית ובשבריר שנייה לטלפון (ללא צורך בקבצים), נוכל לחבר עבורך מסד נתונים בענן (Firebase Cloud).
            </span>
          </div>
        </div>

        {/* Close Button */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            סגור
          </button>
        </div>
      </div>
    </div>
  );
};
```
