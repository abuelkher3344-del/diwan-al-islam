import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const root = process.cwd();
const iconsDir = path.join(root, 'public', 'icons');
const storeDir = path.join(root, 'store-assets');
fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(storeDir, { recursive: true });

function buildIconSvg(size, maskable = false) {
  const pad = maskable ? 56 : 16;
  const rx = maskable ? 0 : 112;
  const scale = maskable ? 0.78 : 0.94;
  const offset = (512 * (1 - scale)) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="38%" r="68%">
      <stop offset="0%" stop-color="#0A7B5C"/>
      <stop offset="60%" stop-color="#065F46"/>
      <stop offset="100%" stop-color="#022C22"/>
    </radialGradient>
    <linearGradient id="goldGrad" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="#F7E1A0"/>
      <stop offset="45%" stop-color="#D4AF37"/>
      <stop offset="100%" stop-color="#9B7226"/>
    </linearGradient>
    <linearGradient id="pageGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#EBDCC0"/>
    </linearGradient>
  </defs>

  <rect x="0" y="0" width="512" height="512" rx="${rx}" fill="url(#bgGrad)"/>

  <g transform="translate(${offset}, ${offset}) scale(${scale})">
    <!-- Outer ornamental border -->
    <rect x="${pad}" y="${pad}" width="${512 - pad * 2}" height="${512 - pad * 2}" rx="${maskable ? 40 : 96}" fill="none" stroke="url(#goldGrad)" stroke-width="5" stroke-opacity="0.55"/>

    <!-- 8-Point Islamic Geometric Rosette -->
    <g stroke="url(#goldGrad)" stroke-opacity="0.32" stroke-width="4" fill="none">
      <rect x="116" y="116" width="280" height="280" rx="18"/>
      <rect x="116" y="116" width="280" height="280" rx="18" transform="rotate(45 256 256)"/>
      <circle cx="256" cy="256" r="176" stroke-dasharray="10 10" stroke-width="2.5"/>
    </g>

    <!-- Golden Crescent Moon -->
    <path d="M294 96C260 103 235 133 235 169C235 209 267 242 308 242C328 242 346 234 359 220C342 249 310 268 273 268C218 268 174 224 174 169C174 119 211 78 259 71C273 77 284 85 294 96Z" fill="url(#goldGrad)"/>

    <!-- Small 4-point Star beside Crescent -->
    <path d="M312 132L318 148L334 154L318 160L312 176L306 160L290 154L306 148Z" fill="#F7E1A0"/>

    <!-- Open Book / Mushaf -->
    <g transform="translate(0, 14)">
      <!-- Book back cover -->
      <path d="M104 282C154 260 212 266 256 300C300 266 358 260 408 282V396C358 376 300 382 256 414C212 382 154 376 104 396V282Z" fill="#02241C" stroke="url(#goldGrad)" stroke-width="8" stroke-linejoin="round"/>
      <!-- Open pages -->
      <path d="M118 290C162 271 213 277 256 308C299 277 350 271 394 290V382C350 365 299 370 256 398C213 370 162 365 118 382V290Z" fill="url(#pageGrad)" fill-opacity="0.96"/>
      <!-- Center Spine -->
      <path d="M256 308V412" stroke="url(#goldGrad)" stroke-width="7" stroke-linecap="round"/>
      <!-- Decorative script lines on pages -->
      <path d="M144 316C174 307 205 310 232 324" stroke="#065F46" stroke-width="5.5" stroke-linecap="round" stroke-opacity="0.72"/>
      <path d="M144 338C174 329 205 332 232 346" stroke="#B48A3E" stroke-width="5.5" stroke-linecap="round" stroke-opacity="0.8"/>
      <path d="M144 360C174 351 205 354 232 368" stroke="#065F46" stroke-width="5.5" stroke-linecap="round" stroke-opacity="0.72"/>

      <path d="M368 316C338 307 307 310 280 324" stroke="#065F46" stroke-width="5.5" stroke-linecap="round" stroke-opacity="0.72"/>
      <path d="M368 338C338 329 307 332 280 346" stroke="#B48A3E" stroke-width="5.5" stroke-linecap="round" stroke-opacity="0.8"/>
      <path d="M368 360C338 351 307 354 280 368" stroke="#065F46" stroke-width="5.5" stroke-linecap="round" stroke-opacity="0.72"/>
    </g>
  </g>
</svg>`;
}

function buildFeatureBannerSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="fBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#065F46"/>
      <stop offset="55%" stop-color="#044432"/>
      <stop offset="100%" stop-color="#02241C"/>
    </linearGradient>
    <linearGradient id="fGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7E1A0"/>
      <stop offset="50%" stop-color="#D4AF37"/>
      <stop offset="100%" stop-color="#9B7226"/>
    </linearGradient>
  </defs>

  <rect width="1024" height="500" fill="url(#fBg)"/>

  <!-- Ornamental Double Frame -->
  <rect x="24" y="24" width="976" height="452" rx="26" fill="none" stroke="url(#fGold)" stroke-width="3" stroke-opacity="0.75"/>
  <rect x="36" y="36" width="952" height="428" rx="20" fill="none" stroke="url(#fGold)" stroke-width="1.2" stroke-opacity="0.45"/>

  <!-- Background Geometric Rosette Right -->
  <g transform="translate(820, 250)" stroke="url(#fGold)" stroke-opacity="0.18" stroke-width="2.5" fill="none">
    <circle cx="0" cy="0" r="180"/>
    <circle cx="0" cy="0" r="135"/>
    <rect x="-120" y="-120" width="240" height="240" rx="16"/>
    <rect x="-120" y="-120" width="240" height="240" rx="16" transform="rotate(45)"/>
  </g>

  <!-- Emblem on Left -->
  <g transform="translate(82, 92) scale(0.62)">
    <rect x="16" y="16" width="480" height="480" rx="100" fill="#022C22" stroke="url(#fGold)" stroke-width="6"/>
    <rect x="116" y="116" width="280" height="280" rx="18" fill="none" stroke="url(#fGold)" stroke-opacity="0.35" stroke-width="4"/>
    <rect x="116" y="116" width="280" height="280" rx="18" fill="none" stroke="url(#fGold)" stroke-opacity="0.35" stroke-width="4" transform="rotate(45 256 256)"/>
    <path d="M294 96C260 103 235 133 235 169C235 209 267 242 308 242C328 242 346 234 359 220C342 249 310 268 273 268C218 268 174 224 174 169C174 119 211 78 259 71C273 77 284 85 294 96Z" fill="url(#fGold)"/>
    <path d="M104 296C154 274 212 280 256 314C300 280 358 274 408 296V410C358 390 300 396 256 428C212 396 154 390 104 410V296Z" fill="#FAF6EE" fill-opacity="0.94" stroke="url(#fGold)" stroke-width="7" stroke-linejoin="round"/>
    <path d="M256 314V426" stroke="url(#fGold)" stroke-width="7"/>
  </g>

  <!-- Title & Badges on Right -->
  <g transform="translate(460, 128)">
    <rect x="0" y="0" width="290" height="38" rx="19" fill="#D4AF37" fill-opacity="0.22" stroke="#D4AF37" stroke-opacity="0.6"/>
    <text x="145" y="25" text-anchor="middle" fill="#F7E1A0" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700">ISLAMIC AUDIO &amp; READING LIBRARY</text>

    <text x="0" y="108" fill="#FAF6EE" font-family="Georgia, serif" font-size="52" font-weight="700">Diwan Al-Islam Pro</text>
    <text x="0" y="160" fill="#E8CC75" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600">Uthmani Quran • Tafsir • Bukhari &amp; Muslim • Fiqh • Tajweed</text>

    <!-- Feature Pills -->
    <g transform="translate(0, 196)">
      <rect x="0" y="0" width="150" height="44" rx="12" fill="#FAF6EE" fill-opacity="0.12" stroke="#D4AF37" stroke-opacity="0.5"/>
      <text x="75" y="28" text-anchor="middle" fill="#FAF6EE" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700">Offline Ready</text>

      <rect x="166" y="0" width="165" height="44" rx="12" fill="#FAF6EE" fill-opacity="0.12" stroke="#D4AF37" stroke-opacity="0.5"/>
      <text x="248" y="28" text-anchor="middle" fill="#FAF6EE" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700">Audio + Follow</text>

      <rect x="347" y="0" width="145" height="44" rx="12" fill="#FAF6EE" fill-opacity="0.12" stroke="#D4AF37" stroke-opacity="0.5"/>
      <text x="419" y="28" text-anchor="middle" fill="#FAF6EE" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700">3 Eye Themes</text>
    </g>
  </g>
</svg>`;
}

function renderSvgToPng(svg, outPath) {
  const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
  const pngData = resvg.render();
  fs.writeFileSync(outPath, pngData.asPng());
  console.log('Generated:', outPath);
}

renderSvgToPng(buildIconSvg(192, false), path.join(iconsDir, 'icon-192.png'));
renderSvgToPng(buildIconSvg(512, false), path.join(iconsDir, 'icon-512.png'));
renderSvgToPng(buildIconSvg(512, true), path.join(iconsDir, 'icon-512-maskable.png'));
renderSvgToPng(buildIconSvg(512, false), path.join(storeDir, 'icon-512x512.png'));
renderSvgToPng(buildFeatureBannerSvg(), path.join(storeDir, 'feature-graphic-1024x500.png'));
