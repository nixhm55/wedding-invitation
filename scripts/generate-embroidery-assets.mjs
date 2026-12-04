import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'assets');
const TMP_DIR = path.join(ROOT, '.tmp-assets');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

const PATH_ENV = `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || ''}`;

function run(cmd, args) {
  execFileSync(cmd, args, {
    env: { ...process.env, PATH: PATH_ENV },
    stdio: 'pipe',
  });
}

function renderSvgToWebp(name, svgContent, width, height, { quality = 88, alpha = true, weaveOverlay = false } = {}) {
  const pngPath = path.join(TMP_DIR, `${name}.png`);
  const webpPath = path.join(OUT_DIR, `${name}.webp`);

  const resvg = new Resvg(svgContent, {
    fitTo: { mode: 'width', value: width },
    background: alpha ? undefined : '#F3EDE4',
  });
  const pngBuffer = resvg.render().asPng();
  fs.writeFileSync(pngPath, pngBuffer);

  if (weaveOverlay && !alpha) {
    const texturedPath = path.join(TMP_DIR, `${name}-tex.png`);
    run('magick', [
      pngPath,
      '(',
      '-size',
      `${width}x${height}`,
      'xc:gray50',
      '-attenuate',
      '0.24',
      '+noise',
      'Gaussian',
      '-colorspace',
      'Gray',
      ')',
      '-compose',
      'Overlay',
      '-define',
      'compose:args=16',
      '-composite',
      texturedPath,
    ]);
    fs.renameSync(texturedPath, pngPath);
  }

  run('cwebp', [
    '-q',
    String(quality),
    '-m',
    '6',
    ...(alpha ? ['-alpha_q', '95'] : []),
    pngPath,
    '-o',
    webpPath,
  ]);

  const kb = (fs.statSync(webpPath).size / 1024).toFixed(1);
  console.log(`Generated ${name}.webp (${width}x${height}, ${kb} KB)`);
}

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sharedDefs() {
  return `
    <defs>
      <radialGradient id="pearlGrad" cx="34%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="42%" stop-color="#F8F4ED"/>
        <stop offset="80%" stop-color="#DDD3C5"/>
        <stop offset="100%" stop-color="#B0A393"/>
      </radialGradient>

      <linearGradient id="antiqueGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#EED596"/>
        <stop offset="28%" stop-color="#CFA85E"/>
        <stop offset="65%" stop-color="#A87E39"/>
        <stop offset="100%" stop-color="#E1C078"/>
      </linearGradient>

      <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="3.2" stdDeviation="3.4" flood-color="#352B22" flood-opacity="0.26"/>
      </filter>

      <filter id="stitchShadow" x="-12%" y="-12%" width="124%" height="124%">
        <feDropShadow dx="0.6" dy="2.2" stdDeviation="1.6" flood-color="#2D241C" flood-opacity="0.34"/>
      </filter>

      <filter id="deepShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="9" stdDeviation="9.5" flood-color="#1E1813" flood-opacity="0.32"/>
      </filter>

      <pattern id="linenWeave" width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill="#F3EDE4"/>
        <path d="M0 2 H10 M0 6 H10 M0 9 H10" stroke="#E5DCD0" stroke-width="0.9" opacity="0.78"/>
        <path d="M2 0 V10 M6 0 V10 M9 0 V10" stroke="#E9E0D3" stroke-width="0.85" opacity="0.72"/>
        <path d="M0 4 H10 M0 8 H10" stroke="#FCF9F4" stroke-width="0.6" opacity="0.6"/>
        <path d="M4 0 V10 M8 0 V10" stroke="#FCF9F4" stroke-width="0.55" opacity="0.55"/>
      </pattern>

      <pattern id="satinStitchV" width="6" height="12" patternUnits="userSpaceOnUse">
        <line x1="1.5" y1="0" x2="1.5" y2="12" stroke="#FFFFFF" stroke-width="1.2" opacity="0.32"/>
        <line x1="4.5" y1="0" x2="4.5" y2="12" stroke="#C5B6A2" stroke-width="1.1" opacity="0.28"/>
      </pattern>

      <pattern id="satinStitchH" width="12" height="6" patternUnits="userSpaceOnUse">
        <line x1="0" y1="1.5" x2="12" y2="1.5" stroke="#FFFFFF" stroke-width="1.1" opacity="0.34"/>
        <line x1="0" y1="4.5" x2="12" y2="4.5" stroke="#BCA994" stroke-width="1.1" opacity="0.3"/>
      </pattern>

      <pattern id="sageWeaveLeft" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#637163"/>
        <path d="M0 2 H14 M0 6 H14 M0 10 H14 M0 13 H14" stroke="#546254" stroke-width="0.95" opacity="0.74"/>
        <path d="M2 0 V14 M6 0 V14 M10 0 V14 M13 0 V14" stroke="#708070" stroke-width="0.85" opacity="0.58"/>
      </pattern>

      <pattern id="sageWeaveRight" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#829182"/>
        <path d="M0 2 H14 M0 6 H14 M0 10 H14 M0 13 H14" stroke="#738374" stroke-width="0.95" opacity="0.74"/>
        <path d="M2 0 V14 M6 0 V14 M10 0 V14 M13 0 V14" stroke="#92A292" stroke-width="0.85" opacity="0.58"/>
      </pattern>

      <pattern id="curtainWeave" width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 2 H8 M0 6 H8" stroke="#D1C4B2" stroke-width="0.7" opacity="0.38"/>
        <path d="M2 0 V8 M6 0 V8" stroke="#FCF9F4" stroke-width="0.6" opacity="0.34"/>
      </pattern>
    </defs>
  `;
}

function drawPearls(points, r = 4.6) {
  return points
    .map(
      ([x, y]) =>
        `<circle cx="${(x + 0.5).toFixed(1)}" cy="${(y + 1.5).toFixed(1)}" r="${(r * 0.98).toFixed(1)}" fill="#3E3228" opacity="0.28"/>` +
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#pearlGrad)" stroke="#C2B6A6" stroke-width="0.6"/>` +
        `<circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.26).toFixed(1)}" fill="#FFFFFF" opacity="0.95"/>`
    )
    .join('');
}

function sampleQuadBezier(p0, p1, p2, count) {
  const pts = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const mt = 1 - t;
    pts.push([
      mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
      mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
    ]);
  }
  return pts;
}

function sampleCubicBezier(p0, p1, p2, p3, count) {
  const pts = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const mt = 1 - t;
    pts.push([
      mt ** 3 * p0[0] + 3 * mt ** 2 * t * p1[0] + 3 * mt * t ** 2 * p2[0] + t ** 3 * p3[0],
      mt ** 3 * p0[1] + 3 * mt ** 2 * t * p1[1] + 3 * mt * t ** 2 * p2[1] + t ** 3 * p3[1],
    ]);
  }
  return pts;
}

// 1. Tileable Woven Ivory Linen Texture
function buildLinenTexture() {
  const rand = mulberry32(101);
  let slubs = '';
  for (let i = 0; i < 280; i++) {
    const horiz = rand() > 0.5;
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 10 + rand() * 40;
    const col = rand() > 0.5 ? '#E3D9CA' : '#FBF8F3';
    const op = (0.28 + rand() * 0.35).toFixed(2);
    slubs += horiz
      ? `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + len).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="${(0.8 + rand() * 1.1).toFixed(1)}" opacity="${op}"/>`
      : `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + len).toFixed(1)}" stroke="${col}" stroke-width="${(0.8 + rand() * 1.1).toFixed(1)}" opacity="${op}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    ${sharedDefs()}
    <rect width="512" height="512" fill="url(#linenWeave)"/>
    ${slubs}
  </svg>`;
  renderSvgToWebp('linen-texture', svg, 512, 512, { quality: 84, alpha: false, weaveOverlay: true });
}

// 2. Sage-Green Woven Linen Double Doors
function buildDoorsClosed() {
  const W = 860;
  const H = 1680;
  const rand = mulberry32(202);
  let slubs = '';
  for (let i = 0; i < 460; i++) {
    const horiz = rand() > 0.45;
    const x = rand() * W;
    const y = rand() * H;
    const len = 12 + rand() * 52;
    const isLeft = x < W / 2;
    const col = isLeft
      ? rand() > 0.5 ? '#525F52' : '#748474'
      : rand() > 0.5 ? '#728273' : '#96A596';
    const op = (0.2 + rand() * 0.3).toFixed(2);
    slubs += horiz
      ? `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + len).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="${(0.9 + rand() * 1.3).toFixed(1)}" opacity="${op}"/>`
      : `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + len).toFixed(1)}" stroke="${col}" stroke-width="${(0.9 + rand() * 1.3).toFixed(1)}" opacity="${op}"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${sharedDefs()}
    <defs>
      <linearGradient id="leftDoorShade" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#3C473D" stop-opacity="0.32"/>
        <stop offset="72%" stop-color="#5E6D60" stop-opacity="0.06"/>
        <stop offset="96%" stop-color="#2D362E" stop-opacity="0.26"/>
        <stop offset="100%" stop-color="#19201A" stop-opacity="0.62"/>
      </linearGradient>
      <linearGradient id="rightDoorShade" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.18"/>
        <stop offset="5%" stop-color="#FFFFFF" stop-opacity="0.04"/>
        <stop offset="82%" stop-color="#6F7E70" stop-opacity="0.05"/>
        <stop offset="100%" stop-color="#485449" stop-opacity="0.24"/>
      </linearGradient>
    </defs>

    <rect x="0" y="0" width="430" height="${H}" fill="url(#sageWeaveLeft)"/>
    <rect x="0" y="0" width="430" height="${H}" fill="url(#leftDoorShade)"/>
    <rect x="430" y="0" width="430" height="${H}" fill="url(#sageWeaveRight)"/>
    <rect x="430" y="0" width="430" height="${H}" fill="url(#rightDoorShade)"/>
    ${slubs}
    <rect x="427" y="0" width="3" height="${H}" fill="#1E261F" opacity="0.56"/>
    <rect x="430" y="0" width="1.5" height="${H}" fill="#C2CEC2" opacity="0.38"/>
  </svg>`;

  renderSvgToWebp('doors-closed', svg, W, H, { quality: 84, alpha: false, weaveOverlay: true });
}

// 3. Ultra-Realistic 3D Sculpted Scalloped Ivory & Antique-Gold Crest Seal
function buildCrestSeal() {
  const W = 640;
  const H = 840;
  const cx = 320;
  const cy = 420;

  // Classic Baroque scalloped vertical crest matching the reference screenshot
  const outerPath = `
    M ${cx},42
    C ${cx + 28},44 ${cx + 50},74 ${cx + 76},90
    C ${cx + 114},86 ${cx + 152},106 ${cx + 170},140
    C ${cx + 206},152 ${cx + 224},190 ${cx + 216},232
    C ${cx + 236},264 ${cx + 236},304 ${cx + 220},338
    C ${cx + 258},366 ${cx + 276},392 ${cx + 276},420
    C ${cx + 276},448 ${cx + 258},474 ${cx + 220},502
    C ${cx + 236},536 ${cx + 236},576 ${cx + 216},608
    C ${cx + 224},650 ${cx + 206},688 ${cx + 170},700
    C ${cx + 152},734 ${cx + 114},754 ${cx + 76},750
    C ${cx + 50},766 ${cx + 28},796 ${cx},798
    C ${cx - 28},796 ${cx - 50},766 ${cx - 76},750
    C ${cx - 114},754 ${cx - 152},734 ${cx - 170},700
    C ${cx - 206},688 ${cx - 224},650 ${cx - 216},608
    C ${cx - 236},576 ${cx - 236},536 ${cx - 220},502
    C ${cx - 258},474 ${cx - 276},448 ${cx - 276},420
    C ${cx - 276},392 ${cx - 258},366 ${cx - 220},338
    C ${cx - 236},304 ${cx - 236},264 ${cx - 216},232
    C ${cx - 224},190 ${cx - 206},152 ${cx - 170},140
    C ${cx - 152},106 ${cx - 114},86 ${cx - 76},90
    C ${cx - 50},74 ${cx - 28},44 ${cx},42 Z
  `;

  const cornerFiligree = (sx, sy) => `
    <g transform="translate(${cx},${cy}) scale(${sx},${sy})">
      <!-- Raised 3D antique gold Baroque scroll frame -->
      <path d="M 14,-326 C 38,-312 58,-288 86,-292 C 122,-296 154,-274 166,-240 C 194,-228 206,-194 196,-156 C 214,-126 212,-90 196,-64 C 228,-40 242,-18 242,0"
        fill="none" stroke="#6E5120" stroke-width="11" stroke-linecap="round" opacity="0.28" transform="translate(0, 3)"/>
      <path d="M 14,-326 C 38,-312 58,-288 86,-292 C 122,-296 154,-274 166,-240 C 194,-228 206,-194 196,-156 C 214,-126 212,-90 196,-64 C 228,-40 242,-18 242,0"
        fill="none" stroke="url(#antiqueGold)" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M 14,-326 C 38,-312 58,-288 86,-292 C 122,-296 154,-274 166,-240 C 194,-228 206,-194 196,-156 C 214,-126 212,-90 196,-64 C 228,-40 242,-18 242,0"
        fill="none" stroke="#FFF2CC" stroke-width="2" stroke-linecap="round" opacity="0.72" transform="translate(-1,-1.5)"/>

      <!-- Delicate scrolled baroque volutes -->
      <path d="M 88,-290 C 102,-272 90,-250 72,-256 C 60,-260 62,-274 72,-274"
        fill="none" stroke="url(#antiqueGold)" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M 168,-238 C 186,-222 178,-196 160,-200 C 148,-203 148,-216 158,-216"
        fill="none" stroke="url(#antiqueGold)" stroke-width="5" stroke-linecap="round"/>
      <path d="M 198,-64 C 220,-50 226,-24 210,-14 C 198,-8 192,-20 202,-26"
        fill="none" stroke="url(#antiqueGold)" stroke-width="5.2" stroke-linecap="round"/>
    </g>
  `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${sharedDefs()}
    <defs>
      <linearGradient id="plaque3DBevel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="45%" stop-color="#F6F0E7"/>
        <stop offset="85%" stop-color="#E8DFD2"/>
        <stop offset="100%" stop-color="#D4C7B5"/>
      </linearGradient>
      <radialGradient id="plaqueFace" cx="44%" cy="36%" r="68%">
        <stop offset="0%" stop-color="#FDFBF7"/>
        <stop offset="68%" stop-color="#F6EFE6"/>
        <stop offset="100%" stop-color="#E7DDD0"/>
      </radialGradient>
    </defs>

    <!-- Sculpted 3D plaque thickness rim -->
    <path d="${outerPath}" fill="#CFC3B2" transform="translate(0, 7)"/>
    <path d="${outerPath}" fill="url(#plaque3DBevel)" stroke="#D9CEBE" stroke-width="2.5"/>
    <path d="${outerPath}" fill="url(#plaqueFace)" transform="translate(${cx},${cy}) scale(0.965) translate(${-cx},${-cy})"/>
    <path d="${outerPath}" fill="url(#linenWeave)" opacity="0.22"/>

    <!-- Symmetrical 3D embossed antique gold scrollwork -->
    ${cornerFiligree(1, 1)}
    ${cornerFiligree(-1, 1)}
    ${cornerFiligree(1, -1)}
    ${cornerFiligree(-1, -1)}

    <!-- Luminous 3D pearl clusters at crown top, bottom, and sides -->
    ${drawPearls(
      [
        [cx, 72],
        [cx - 16, 84],
        [cx + 16, 84],
        [cx, 768],
        [cx - 16, 756],
        [cx + 16, 756],
        [cx - 246, cy],
        [cx + 246, cy],
      ],
      6.6
    )}
  </svg>`;

  renderSvgToWebp('crest-seal', svg, W, H, { quality: 92, alpha: true });
}

// 4. Top 3-Swag Pearl-Trimmed Valance
function buildCurtainsValance() {
  const W = 860;
  const H = 330;

  function drawSwag(x0, x1, dipY, folds = 7) {
    const midX = (x0 + x1) / 2;
    let out = '';
    out += `<path d="M ${x0},0 L ${x1},0 Q ${midX},${dipY * 1.9} ${x0},0 Z" fill="#EFE8DD" filter="url(#softShadow)"/>`;
    out += `<path d="M ${x0},0 L ${x1},0 Q ${midX},${dipY * 1.9} ${x0},0 Z" fill="url(#curtainWeave)"/>`;
    for (let i = 1; i <= folds; i++) {
      const f = i / (folds + 0.35);
      const yCtrl = dipY * 1.9 * f;
      const inset = (1 - f) * 24;
      const strokeW = 14 - i * 1.05;
      out += `<path d="M ${(x0 + inset).toFixed(1)},0 Q ${midX.toFixed(1)},${yCtrl.toFixed(1)} ${(x1 - inset).toFixed(1)},0" fill="none" stroke="#CEBFAE" stroke-width="${strokeW.toFixed(1)}" opacity="${(0.62 - i * 0.04).toFixed(2)}"/>`;
      out += `<path d="M ${(x0 + inset + 2).toFixed(1)},0 Q ${midX.toFixed(1)},${(yCtrl - 5.5).toFixed(1)} ${(x1 - inset - 2).toFixed(1)},0" fill="none" stroke="#FCF9F4" stroke-width="${(strokeW * 0.56).toFixed(1)}" opacity="0.72"/>`;
    }
    const pts = sampleQuadBezier([x0, 2], [midX, dipY * 1.9], [x1, 2], 32);
    out += drawPearls(pts, 5.1);
    return out;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${sharedDefs()}
    ${drawSwag(-30, 310, 128, 7)}
    ${drawSwag(550, 890, 128, 7)}
    ${drawSwag(215, 645, 144, 7)}
  </svg>`;

  renderSvgToWebp('curtains-valance', svg, W, H, { quality: 90, alpha: true });
}

// 5. Side-Pinned Closed Curtains (Separate exact Left & Right halves)
function buildClosedCurtainHalf(isRight) {
  const W = 430;
  const H = 1080;
  const hemY = 980;
  const pleatsCount = 7;
  const pleatW = W / pleatsCount;

  let pleats = '';
  for (let i = 0; i < pleatsCount; i++) {
    const x = i * pleatW;
    const id = `cp_${isRight ? 'r' : 'l'}_${i}`;
    pleats += `
      <linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#C8B9A6"/>
        <stop offset="22%" stop-color="#F6F0E7"/>
        <stop offset="50%" stop-color="#FCF9F4"/>
        <stop offset="78%" stop-color="#E3D7C6"/>
        <stop offset="100%" stop-color="#BEB09D"/>
      </linearGradient>
      <rect x="${x.toFixed(1)}" y="0" width="${(pleatW + 0.8).toFixed(1)}" height="${hemY}" fill="url(#${id})"/>
    `;
  }

  const seamX = isRight ? 6.5 : W - 6.5;
  const seamPearls = [];
  for (let y = 104; y <= hemY - 6; y += 11.2) {
    seamPearls.push([seamX, y]);
  }
  const bottomPearls = [];
  for (let x = 7; x <= W - 7; x += 11.2) {
    bottomPearls.push([x, hemY - 3]);
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${sharedDefs()}
    <defs>
      <linearGradient id="topShade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3A2E22" stop-opacity="0.34"/>
        <stop offset="18%" stop-color="#3A2E22" stop-opacity="0.12"/>
        <stop offset="44%" stop-color="#3A2E22" stop-opacity="0"/>
        <stop offset="93%" stop-color="#3A2E22" stop-opacity="0"/>
        <stop offset="100%" stop-color="#3A2E22" stop-opacity="0.16"/>
      </linearGradient>
    </defs>

    <rect x="0" y="${hemY - 12}" width="${W}" height="18" fill="#544537" opacity="0.24" filter="url(#softShadow)"/>
    <g>
      ${pleats}
      <rect x="0" y="0" width="${W}" height="${hemY}" fill="url(#curtainWeave)"/>
      <rect x="0" y="0" width="${W}" height="${hemY}" fill="url(#topShade)"/>
    </g>
    ${drawPearls(seamPearls, 4.4)}
    ${drawPearls(bottomPearls, 4.5)}
  </svg>`;

  renderSvgToWebp(isRight ? 'curtains-closed-right' : 'curtains-closed-left', svg, W, H, {
    quality: 88,
    alpha: true,
  });
}

// 6. Side-Pinned Tied-Back Hourglass Draped Open Curtains (Exact reference silhouette!)
function buildOpenCurtainHalf(isRight) {
  const W = 380;
  const H = 1080;

  // Drawn in Left-side coordinates (pinned flush to x=0), then mirrored horizontally for Right side!
  // Hourglass silhouette: wide at top (0..315), cinched at tie-back (y=585, x=98), lower skirt flares gently to (x=192, y=915) -> (0, 995)
  const silhouette = `
    M 0,0
    L 318,0
    C 286,210 218,440 102,585
    C 146,710 176,818 192,908
    C 134,948 66,978 0,992
    Z
  `;

  // Rich shaded silk pleats converging into the pearl tie-back at (55, 585) and flaring cleanly below!
  const upperFolds = [
    [295, 0, 260, 200, 195, 425, 96, 585],
    [252, 0, 218, 195, 162, 415, 80, 585],
    [208, 0, 178, 190, 130, 410, 64, 585],
    [164, 0, 138, 185, 100, 405, 48, 585],
    [120, 0, 98, 185, 70, 400, 34, 585],
    [76, 0, 60, 185, 44, 398, 20, 585],
    [34, 0, 24, 185, 18, 396, 8, 585],
  ];

  const lowerFolds = [
    [94, 592, 134, 710, 160, 815, 176, 908],
    [76, 592, 104, 715, 124, 825, 134, 932],
    [58, 592, 76, 720, 90, 835, 92, 954],
    [40, 592, 50, 725, 56, 845, 52, 972],
    [22, 592, 24, 730, 24, 855, 18, 984],
  ];

  let foldsSvg = '';
  upperFolds.forEach(([x0, y0, x1, y1, x2, y2, x3, y3]) => {
    const d = `M ${x0},${y0} C ${x1},${y1} ${x2},${y2} ${x3},${y3}`;
    foldsSvg += `<path d="${d}" fill="none" stroke="#C5B6A2" stroke-width="20" stroke-linecap="round" opacity="0.64"/>`;
    foldsSvg += `<path d="${d}" fill="none" stroke="#FCF9F4" stroke-width="10.5" stroke-linecap="round" opacity="0.82" transform="translate(-7, 0)"/>`;
  });
  lowerFolds.forEach(([x0, y0, x1, y1, x2, y2, x3, y3]) => {
    const d = `M ${x0},${y0} C ${x1},${y1} ${x2},${y2} ${x3},${y3}`;
    foldsSvg += `<path d="${d}" fill="none" stroke="#C2B39F" stroke-width="18" stroke-linecap="round" opacity="0.64"/>`;
    foldsSvg += `<path d="${d}" fill="none" stroke="#FCF9F4" stroke-width="9" stroke-linecap="round" opacity="0.8" transform="translate(-6, 0)"/>`;
  });

  // Pearl beading along upper curved edge, lower flared edge, bottom scalloped hem, and tie-back band!
  const upperEdgePearls = sampleCubicBezier([314, 24], [284, 210], [216, 440], [102, 582], 52);
  const lowerEdgePearls = sampleCubicBezier([104, 592], [146, 710], [174, 818], [190, 906], 28);
  const hemPearls = sampleQuadBezier([188, 908], [98, 962], [6, 990], 18);

  // Double-row pearl tie-back cinch band wrapping from left edge (0, 560) to (106, 586)
  const tieTop = sampleQuadBezier([2, 558], [54, 582], [106, 578], 10);
  const tieBot = sampleQuadBezier([2, 570], [54, 594], [106, 590], 10);

  const transformAttr = isRight ? `transform="translate(${W}, 0) scale(-1, 1)"` : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${sharedDefs()}
    <defs>
      <clipPath id="tiedClip">
        <path d="${silhouette}"/>
      </clipPath>
      <linearGradient id="drapeTopShade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3A2E22" stop-opacity="0.34"/>
        <stop offset="40%" stop-color="#3A2E22" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#3A2E22" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <g ${transformAttr}>
      <!-- Soft cast shadow onto the ivory linen wall -->
      <path d="${silhouette}" fill="#EFE8DD" filter="url(#deepShadow)"/>
      <g clip-path="url(#tiedClip)">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#EFE8DD"/>
        ${foldsSvg}
        <rect x="0" y="0" width="${W}" height="${H}" fill="url(#curtainWeave)"/>
        <rect x="0" y="0" width="${W}" height="240" fill="url(#drapeTopShade)"/>
      </g>

      <!-- Delicate pearl beading along inner sweep & scalloped hem -->
      ${drawPearls(upperEdgePearls, 4.7)}
      ${drawPearls(lowerEdgePearls, 4.5)}
      ${drawPearls(hemPearls, 4.6)}

      <!-- Sculpted Pearl Tie-Back Band -->
      <path d="M 0,554 Q 54,578 108,574 L 108,594 Q 54,598 0,574 Z" fill="#E8DFD2" stroke="#C5B6A2" stroke-width="1.4" filter="url(#stitchShadow)"/>
      ${drawPearls(tieTop, 4.2)}
      ${drawPearls(tieBot, 4.2)}
    </g>
  </svg>`;

  renderSvgToWebp(isRight ? 'curtains-open-right' : 'curtains-open-left', svg, W, H, {
    quality: 90,
    alpha: true,
  });
}

// 7. Hand-Stitched 3D Embroidered French Chateau Villa + Wisteria + Fountain + Roses
function buildChateauVilla() {
  const W = 860;
  const H = 880;
  const rand = mulberry32(707);

  function drawStitchedRose(cx, cy, r, palette = 'cream') {
    const cols =
      palette === 'pink'
        ? ['#A55B67', '#BF7682', '#D4919C', '#E6B2BA', '#8C4551']
        : palette === 'blush'
          ? ['#BC858B', '#D2A1A6', '#E4BDC1', '#F2D8DA', '#9F6A70']
          : ['#C5B5A2', '#DDD0C0', '#ECE2D5', '#FAF6F0', '#AC9984'];

    let out = `<circle cx="${cx}" cy="${cy + 3.5}" r="${(r * 1.05).toFixed(1)}" fill="#32271F" opacity="0.28"/>`;
    // Outer ring embroidered petals with radial satin-stitch texture
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rand() * 0.2;
      const px = cx + Math.cos(a) * r * 0.56;
      const py = cy + Math.sin(a) * r * 0.56;
      const deg = (a * 180) / Math.PI + 90;
      out += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.5).toFixed(1)}" ry="${(r * 0.34).toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${cols[1]}" stroke="${cols[0]}" stroke-width="1.5"/>`;
      out += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.38).toFixed(1)}" ry="${(r * 0.22).toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="none" stroke="${cols[3]}" stroke-width="1.1" opacity="0.55"/>`;
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const px = cx + Math.cos(a) * r * 0.32;
      const py = cy + Math.sin(a) * r * 0.32;
      const deg = (a * 180) / Math.PI + 90;
      out += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.35).toFixed(1)}" ry="${(r * 0.22).toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${cols[2]}" stroke="${cols[0]}" stroke-width="1.2"/>`;
    }
    out += `<circle cx="${cx}" cy="${cy}" r="${(r * 0.24).toFixed(1)}" fill="${cols[3]}" stroke="${cols[4]}" stroke-width="1.4"/>`;
    out += `<path d="M ${cx - r * 0.14},${cy} C ${cx - r * 0.1},${cy - r * 0.16} ${cx + r * 0.14},${cy - r * 0.12} ${cx + r * 0.1},${cy + r * 0.08} C ${cx + r * 0.04},${cy + r * 0.15} ${cx - r * 0.06},${cy + r * 0.08} ${cx},${cy}" fill="none" stroke="${cols[4]}" stroke-width="1.8" stroke-linecap="round"/>`;
    return out;
  }

  function drawStitchedLeaf(x, y, angle, scale = 1, col = '#5E7259') {
    return `
      <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})" filter="url(#stitchShadow)">
        <path d="M 0,0 C 12,-10 28,-10 42,0 C 28,10 12,10 0,0 Z" fill="${col}" stroke="#435340" stroke-width="1.3"/>
        <path d="M 4,0 L 36,0" stroke="#98AB92" stroke-width="1.2" opacity="0.78"/>
        <path d="M 10,-3 L 16,0 M 18,-4 L 24,0 M 26,-3 L 31,0 M 10,3 L 16,0 M 18,4 L 24,0 M 26,3 L 31,0" stroke="#859A7F" stroke-width="0.9" opacity="0.72"/>
      </g>
    `;
  }

  function drawHedge(x0, y0, w, h) {
    let knots = `<rect x="${x0}" y="${y0 + 6}" width="${w}" height="${h}" rx="16" fill="#415240" filter="url(#stitchShadow)"/>`;
    const greens = ['#596D56', '#697F66', '#7C9278', '#4B5D48', '#8DA289'];
    for (let y = y0 + 5; y < y0 + h + 2; y += 6.5) {
      for (let x = x0 + 5; x < x0 + w - 4; x += 6.8) {
        const jx = x + (rand() - 0.5) * 4;
        const jy = y + (rand() - 0.5) * 3.8;
        const c = greens[Math.floor(rand() * greens.length)];
        const r = 3.1 + rand() * 1.9;
        knots += `<circle cx="${jx.toFixed(1)}" cy="${jy.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" stroke="#394837" stroke-width="0.65"/>`;
        knots += `<circle cx="${(jx - 0.9).toFixed(1)}" cy="${(jy - 0.9).toFixed(1)}" r="0.9" fill="#B5C6B1" opacity="0.45"/>`;
      }
    }
    return knots;
  }

  function drawCypress(cx, baseY, w, h) {
    let tree = `<path d="M ${cx},${baseY - h} C ${cx + w * 0.55},${baseY - h * 0.65} ${cx + w * 0.62},${baseY - h * 0.18} ${cx + w * 0.42},${baseY} L ${cx - w * 0.42},${baseY} C ${cx - w * 0.62},${baseY - h * 0.18} ${cx - w * 0.55},${baseY - h * 0.65} ${cx},${baseY - h} Z" fill="#364835" filter="url(#stitchShadow)"/>`;
    const shades = ['#2B3C2A', '#445942', '#556C52', '#394C37', '#677F63'];
    for (let i = 0; i < 240; i++) {
      const t = rand();
      const y = baseY - t * (h - 12);
      const halfSpan = Math.sin(Math.pow(1 - t, 0.72) * Math.PI * 0.88) * (w * 0.48);
      const x = cx + (rand() - 0.5) * 2 * halfSpan;
      const c = shades[Math.floor(rand() * shades.length)];
      tree += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + (rand() - 0.5) * 5).toFixed(1)}" y2="${(y - 11 - rand() * 8).toFixed(1)}" stroke="${c}" stroke-width="2.7" stroke-linecap="round"/>`;
    }
    return tree;
  }

  function drawWindow(x, y, w = 86, h = 92) {
    const shutterW = 22;
    const glassX = x + shutterW;
    const glassW = w - shutterW * 2;
    let slats = '';
    for (let sy = y + 7; sy < y + h - 4; sy += 5.5) {
      slats += `<line x1="${x + 3}" y1="${sy}" x2="${x + shutterW - 3}" y2="${sy}" stroke="#1C2C20" stroke-width="1.4"/>`;
      slats += `<line x1="${x + w - shutterW + 3}" y1="${sy}" x2="${x + w - 3}" y2="${sy}" stroke="#1C2C20" stroke-width="1.4"/>`;
    }
    return `
      <g filter="url(#stitchShadow)">
        <rect x="${glassX - 3.5}" y="${y - 4}" width="${glassW + 7}" height="${h + 8}" fill="#C7A35D" rx="2"/>
        <rect x="${glassX}" y="${y}" width="${glassW}" height="${h}" fill="#323837"/>
        <line x1="${glassX + glassW / 2}" y1="${y}" x2="${glassX + glassW / 2}" y2="${y + h}" stroke="#F3EDE4" stroke-width="2.5"/>
        <line x1="${glassX}" y1="${y + h * 0.33}" x2="${glassX + glassW}" y2="${y + h * 0.33}" stroke="#F3EDE4" stroke-width="2.2"/>
        <line x1="${glassX}" y1="${y + h * 0.66}" x2="${glassX + glassW}" y2="${y + h * 0.66}" stroke="#F3EDE4" stroke-width="2.2"/>
        <rect x="${x}" y="${y}" width="${shutterW}" height="${h}" rx="2" fill="#324938" stroke="#1F3024" stroke-width="1.3"/>
        <rect x="${x + w - shutterW}" y="${y}" width="${shutterW}" height="${h}" rx="2" fill="#324938" stroke="#1F3024" stroke-width="1.3"/>
        ${slats}
      </g>
    `;
  }

  let roofTiles = '';
  const roofTopY = 175;
  const roofBotY = 278;
  for (let row = 0; row < 8; row++) {
    const t = row / 7;
    const y = roofTopY + t * (roofBotY - roofTopY - 10);
    const leftX = 212 - t * 94;
    const rightX = 648 + t * 94;
    for (let x = leftX; x < rightX - 10; x += 20) {
      const shade = ['#C46B50', '#B65B41', '#D07A5F', '#AC523A'][Math.floor(rand() * 4)];
      roofTiles += `<path d="M ${x.toFixed(1)},${y.toFixed(1)} Q ${(x + 10).toFixed(1)},${(y + 17).toFixed(1)} ${(x + 20).toFixed(1)},${y.toFixed(1)}" fill="${shade}" stroke="#873D2A" stroke-width="1.3"/>`;
      roofTiles += `<path d="M ${(x + 5).toFixed(1)},${(y + 4).toFixed(1)} L ${(x + 15).toFixed(1)},${(y + 4).toFixed(1)}" stroke="#E69B82" stroke-width="0.9" opacity="0.45"/>`;
    }
  }

  let wisteria = '';
  const wisteriaClusters = [
    [136, 300, 32, 95],
    [186, 315, 28, 120],
    [238, 305, 26, 90],
    [296, 312, 24, 75],
    [152, 405, 30, 125],
    [206, 420, 26, 115],
    [262, 412, 24, 96],
    [102, 445, 28, 105],
    [60, 470, 26, 85],
    [328, 398, 22, 86],
  ];
  const purples = ['#785691', '#9270AC', '#AE8FC6', '#65447E', '#C3A8D8'];
  wisteriaClusters.forEach(([cx, cy, rx, h]) => {
    wisteria += drawStitchedLeaf(cx - 18, cy - 8, -32, 0.72, '#5D7358');
    wisteria += drawStitchedLeaf(cx + 8, cy - 10, 28, 0.68, '#6B8366');
    const count = Math.floor((rx * h) / 40);
    for (let i = 0; i < count; i++) {
      const t = rand();
      const spread = (1 - t * 0.72) * rx;
      const kx = cx + (rand() - 0.5) * 2 * spread;
      const ky = cy + t * h;
      const c = purples[Math.floor(rand() * purples.length)];
      const r = 3.2 + (1 - t * 0.35) * 2.4;
      wisteria += `<circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" stroke="#4D3163" stroke-width="0.7"/>`;
      wisteria += `<circle cx="${(kx - 0.9).toFixed(1)}" cy="${(ky - 0.9).toFixed(1)}" r="0.95" fill="#EDE0F7" opacity="0.55"/>`;
    }
  });

  let roseLeaves = '';
  for (let x = 18; x < W - 18; x += 24) {
    const y = 768 + Math.sin(x * 0.025) * 26 + (rand() - 0.5) * 24;
    roseLeaves += drawStitchedLeaf(x, y, -45 + rand() * 90, 0.85 + rand() * 0.45, rand() > 0.5 ? '#5C7057' : '#71876B');
    roseLeaves += drawStitchedLeaf(x + 8, y + 40, -55 + rand() * 110, 0.9 + rand() * 0.4, '#4C6048');
  }

  const rosesConfig = [
    [42, 742, 27, 'cream'],
    [136, 748, 35, 'cream'],
    [224, 782, 29, 'pink'],
    [286, 804, 34, 'cream'],
    [364, 836, 36, 'cream'],
    [430, 816, 25, 'pink'],
    [486, 808, 29, 'blush'],
    [578, 796, 35, 'cream'],
    [654, 774, 30, 'pink'],
    [728, 746, 35, 'cream'],
    [806, 756, 33, 'pink'],
    [74, 836, 37, 'blush'],
    [168, 802, 33, 'pink'],
    [186, 852, 35, 'cream'],
    [292, 862, 32, 'pink'],
    [458, 860, 32, 'cream'],
    [536, 846, 34, 'pink'],
    [628, 854, 35, 'cream'],
    [712, 826, 36, 'pink'],
    [804, 846, 37, 'cream'],
    [18, 792, 25, 'pink'],
    [826, 704, 23, 'cream'],
  ];
  const rosesSvg = rosesConfig.map(([x, y, r, p]) => drawStitchedRose(x, y, r, p)).join('');

  const waterArcs = [
    ...sampleQuadBezier([430, 586], [392, 594], [374, 680], 10),
    ...sampleQuadBezier([430, 586], [468, 594], [486, 680], 10),
    ...sampleQuadBezier([430, 628], [398, 636], [386, 692], 7),
    ...sampleQuadBezier([430, 628], [462, 636], [474, 692], 7),
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${sharedDefs()}
    <defs>
      <linearGradient id="facadeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FAF6EE"/>
        <stop offset="100%" stop-color="#E9DFD0"/>
      </linearGradient>
      <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFE7A0" stop-opacity="0.92"/>
        <stop offset="60%" stop-color="#E5B04D" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="#E5B04D" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <g>
      <!-- Stitched Chateau Facade -->
      <g filter="url(#softShadow)">
        <rect x="132" y="274" width="596" height="346" fill="url(#facadeGrad)" stroke="#CBBCA8" stroke-width="2.6"/>
        <rect x="132" y="274" width="596" height="346" fill="url(#satinStitchV)" opacity="0.82"/>
        <rect x="128" y="424" width="604" height="10" fill="#F2EAE0" stroke="#C5B5A0" stroke-width="1.6"/>
        <rect x="124" y="270" width="612" height="12" fill="#F4ECE2" stroke="#C2B29C" stroke-width="1.7"/>
      </g>

      <!-- Stitched Terracotta Roof -->
      <g filter="url(#softShadow)">
        <polygon points="210,174 650,174 750,276 110,276" fill="#C46B50" stroke="#873D2A" stroke-width="2.4"/>
        ${roofTiles}
        <polygon points="430,186 520,256 340,256" fill="#F3EAE0" stroke="#B45B42" stroke-width="5"/>
        <polygon points="430,186 520,256 340,256" fill="url(#satinStitchH)" opacity="0.6"/>
        <path d="M 412,244 A 18,18 0 0 1 448,244 Z" fill="#E6C9B8" stroke="#A66552" stroke-width="2"/>
      </g>

      ${drawWindow(202, 314, 96, 86)}
      ${drawWindow(382, 314, 96, 86)}
      ${drawWindow(562, 314, 96, 86)}
      ${drawWindow(202, 466, 96, 92)}
      ${drawWindow(562, 466, 96, 92)}

      <g filter="url(#stitchShadow)">
        <rect x="358" y="402" width="144" height="10" rx="2" fill="#F8F3EB" stroke="#C4B5A0" stroke-width="1.5"/>
        <rect x="358" y="432" width="144" height="12" rx="2" fill="#F5EFE6" stroke="#C4B5A0" stroke-width="1.5"/>
        ${[374, 394, 414, 434, 454, 474, 488]
          .map((bx) => `<rect x="${bx}" y="412" width="8" height="20" rx="3" fill="#EFE7DB" stroke="#C0B19B" stroke-width="1.1"/>`)
          .join('')}
      </g>

      <g filter="url(#stitchShadow)">
        <path d="M 382,618 L 382,506 A 48,48 0 0 1 478,506 L 478,618 Z" fill="#EAE0D2" stroke="#C5B5A0" stroke-width="2.2"/>
        <path d="M 390,618 L 390,510 A 40,40 0 0 1 470,510 L 470,618 Z" fill="#464A4E" stroke="#2D3033" stroke-width="2.2"/>
        <line x1="430" y1="474" x2="430" y2="618" stroke="#2B2E31" stroke-width="2"/>
        <rect x="398" y="514" width="24" height="42" rx="2" fill="#53585D" stroke="#323539" stroke-width="1.2"/>
        <rect x="438" y="514" width="24" height="42" rx="2" fill="#53585D" stroke="#323539" stroke-width="1.2"/>
        <rect x="398" y="566" width="24" height="36" rx="2" fill="#53585D" stroke="#323539" stroke-width="1.2"/>
        <rect x="438" y="566" width="24" height="36" rx="2" fill="#53585D" stroke="#323539" stroke-width="1.2"/>
      </g>

      <g>
        <circle cx="354" cy="492" r="25" fill="url(#lanternGlow)"/>
        <path d="M 344,482 L 364,482 L 360,504 L 348,504 Z" fill="#F2C86B" stroke="#9D722A" stroke-width="2"/>
        <circle cx="506" cy="492" r="25" fill="url(#lanternGlow)"/>
        <path d="M 496,482 L 516,482 L 512,504 L 500,504 Z" fill="#F2C86B" stroke="#9D722A" stroke-width="2"/>
      </g>

      ${wisteria}
      ${drawCypress(812, 650, 108, 495)}
      ${drawCypress(742, 654, 114, 410)}
      ${drawHedge(12, 608, 332, 86)}
      ${drawHedge(520, 610, 326, 84)}

      <g filter="url(#softShadow)">
        <ellipse cx="430" cy="706" rx="112" ry="26" fill="#B5B4AE" stroke="#74746F" stroke-width="2.3"/>
        <ellipse cx="430" cy="701" rx="100" ry="18" fill="#D4D9D8" stroke="#858E8D" stroke-width="1.5"/>
        <rect x="418" y="618" width="24" height="84" rx="6" fill="#A6A6A0" stroke="#70706C" stroke-width="1.9"/>
        <ellipse cx="430" cy="638" rx="46" ry="13" fill="#B6B6B0" stroke="#74746F" stroke-width="1.9"/>
        <ellipse cx="430" cy="602" rx="28" ry="9" fill="#C4C4BE" stroke="#7A7A75" stroke-width="1.6"/>
        <path d="M 430,586 Q 392,594 374,680 M 430,586 Q 468,594 486,680" fill="none" stroke="#FFFFFF" stroke-width="1.7" stroke-dasharray="3 4" opacity="0.85"/>
        ${drawPearls(waterArcs, 2.6)}
      </g>

      <g>
        ${roseLeaves}
        ${rosesSvg}
      </g>
    </g>
  </svg>`;

  renderSvgToWebp('chateau-villa', svg, W, H, { quality: 88, alpha: true, weaveOverlay: false });
}

buildLinenTexture();
buildDoorsClosed();
buildCrestSeal();
buildCurtainsValance();
buildClosedCurtainHalf(false);
buildClosedCurtainHalf(true);
buildOpenCurtainHalf(false);
buildOpenCurtainHalf(true);
buildChateauVilla();

// Remove legacy unsplit curtain files so dist stays clean
for (const oldFile of ['curtains-closed.webp', 'curtains-open.webp']) {
  const p = path.join(OUT_DIR, oldFile);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

fs.rmSync(TMP_DIR, { recursive: true, force: true });
console.log('All upgraded Stage 1 WebP embroidery assets built successfully.');
