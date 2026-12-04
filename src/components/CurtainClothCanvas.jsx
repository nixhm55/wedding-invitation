import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const SLICES = 220;
// Lower-third tie-back waist matching the reference (long graceful upper drape, petite lower tail)
const WAIST_CENTER = 0.65;
// Reserve 6% transparent breathing room at bottom of canvas so Safari never clips drop-shadow at canvas edge
const CURTAIN_HEIGHT_RATIO = 0.94;

function smoothstep(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * Computes the horizontal width (as a fraction of total canvas width, 0..0.5)
 * of each curtain panel at normalized vertical coordinate v (0 = top, 1 = bottom)
 * for pull progress p (0 = fully closed, 1 = fully tied back matching the reference).
 */
function getPanelWidthFraction(v, p) {
  if (p <= 0) return 0.5;

  // Tight Gaussian pinch centered at the lower third (65% height)
  const waist = Math.exp(-Math.pow((v - WAIST_CENTER) / 0.17, 2));

  // Long graceful concave upper drape sweeping from top (0.35) down to cinched waist (0.068)
  const upper = v < WAIST_CENTER ? Math.pow((WAIST_CENTER - v) / WAIST_CENTER, 1.38) : 0;

  // Petite, softly rounded lower tail flaring gently below the tie-back knot (0.068 -> ~0.16)
  let lower = 0;
  if (v > WAIST_CENTER) {
    const t = (v - WAIST_CENTER) / (1 - WAIST_CENTER);
    lower = Math.sin(t * Math.PI * 0.62);
  }

  const openWidth = 0.068 + 0.282 * upper + 0.092 * lower;

  const easeWaist = smoothstep(p * 1.18);
  const easeEdge = smoothstep((p - 0.09) / 0.91);
  const blend = waist * easeWaist + (1 - waist) * easeEdge;

  return 0.5 - (0.5 - openWidth) * blend;
}

/**
 * Extracts a real photographic 3D pearl sprite directly from the curtain's own pearl trim
 * so the tie-back strap pearls have 100% identical luster, color, and realism.
 */
function buildRealPearlSprite(leftImg) {
  const srcW = leftImg.naturalWidth;
  const srcH = leftImg.naturalHeight;
  if (!srcW || !srcH) return null;

  const pearlSize = Math.max(14, Math.round(srcW * 0.032));
  const sx = Math.max(0, srcW - pearlSize);
  const sy = Math.round(srcH * 0.48);

  const sprite = document.createElement('canvas');
  sprite.width = pearlSize;
  sprite.height = pearlSize;
  const sctx = sprite.getContext('2d');
  if (!sctx) return null;

  const r = pearlSize / 2;

  sctx.save();
  sctx.beginPath();
  sctx.arc(r, r, r * 0.96, 0, Math.PI * 2);
  sctx.clip();

  sctx.drawImage(leftImg, sx, sy, pearlSize, pearlSize, 0, 0, pearlSize, pearlSize);

  // Subtle luminous nacre shine boost matching the real pearl specular highlight
  const shine = sctx.createRadialGradient(
    r * 0.66,
    r * 0.62,
    r * 0.04,
    r * 0.72,
    r * 0.7,
    r * 0.55
  );
  shine.addColorStop(0, 'rgba(255, 255, 255, 0.82)');
  shine.addColorStop(0.4, 'rgba(255, 252, 246, 0.3)');
  shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
  sctx.fillStyle = shine;
  sctx.fillRect(0, 0, pearlSize, pearlSize);

  const rim = sctx.createRadialGradient(r, r, r * 0.62, r, r, r);
  rim.addColorStop(0, 'rgba(0, 0, 0, 0)');
  rim.addColorStop(1, 'rgba(65, 52, 38, 0.28)');
  sctx.fillStyle = rim;
  sctx.fillRect(0, 0, pearlSize, pearlSize);
  sctx.restore();

  return sprite;
}

/**
 * Draws the cinched pearl tie-back strap across the narrow lower-third waist
 * using real photographic pearl sprites extracted directly from the curtain.
 */
function drawPearlTieBack(ctx, pearlSprite, side, W, waistY, waistW, tieAlpha) {
  if (tieAlpha <= 0.01 || !pearlSprite) return;

  const isLeft = side === 'left';
  const pearlD = Math.max(5.5, W * 0.0185);
  const bandPearls = 5;

  const startX = isLeft ? pearlD * 0.25 : W - pearlD * 0.25;
  const endX = isLeft ? waistW + pearlD * 0.1 : W - waistW - pearlD * 0.1;

  ctx.save();
  ctx.globalAlpha = tieAlpha;

  // Soft realistic shadow cast by the tight pearl strap onto the gathered fabric folds
  ctx.beginPath();
  ctx.moveTo(startX, waistY - pearlD * 0.25);
  ctx.quadraticCurveTo(
    (startX + endX) / 2,
    waistY + pearlD * 0.55,
    endX,
    waistY + pearlD * 0.2
  );
  ctx.strokeStyle = 'rgba(42, 31, 22, 0.3)';
  ctx.lineWidth = pearlD * 0.95;
  ctx.lineCap = 'round';
  ctx.stroke();

  for (let i = 0; i < bandPearls; i++) {
    const t = i / (bandPearls - 1);
    const px = startX + (endX - startX) * t;
    const py = waistY - pearlD * 0.2 + t * pearlD * 0.42 + Math.sin(t * Math.PI) * pearlD * 0.22;

    ctx.drawImage(pearlSprite, px - pearlD / 2, py - pearlD / 2, pearlD, pearlD);
  }

  ctx.restore();
}

function loadAndDecodeImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';

    const finish = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(() => resolve(img));
      } else {
        resolve(img);
      }
    };

    img.onload = finish;
    img.onerror = reject;
    img.src = src;

    // Handle images already decoded in browser cache (critical for Safari first load)
    if (img.complete && img.naturalWidth > 0) {
      finish();
    }
  });
}

export const CurtainClothCanvas = forwardRef(function CurtainClothCanvas(_, ref) {
  const canvasRef = useRef(null);
  const imagesRef = useRef({ left: null, right: null, pearlSprite: null, loaded: false });
  const progressRef = useRef(0);

  const renderFrame = (progress) => {
    const canvas = canvasRef.current;
    const { left, right, pearlSprite, loaded } = imagesRef.current;
    if (!canvas || !loaded || !left || !right) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const W = rect.width;
    const curtainBaseH = rect.height * CURTAIN_HEIGHT_RATIO;
    const p = Math.max(0, Math.min(1, progress));

    // Gentle upward hem lift as the curtain gathers sideways into the lower-third tie-back
    const hemLift = p * 0.025 * curtainBaseH;
    const effectiveH = curtainBaseH - hemLift;

    const srcLeftW = left.naturalWidth;
    const srcLeftH = left.naturalHeight;
    const srcRightW = right.naturalWidth;
    const srcRightH = right.naturalHeight;

    const sliceDstH = effectiveH / SLICES;
    const overlap = 1.25;

    for (let i = 0; i < SLICES; i++) {
      const v = i / (SLICES - 1);
      const panelFrac = getPanelWidthFraction(v, p);
      const panelW = panelFrac * W;

      // Slight subpixel overlap at p=0 so the center pearl seam has zero gap
      const seamPad = p < 0.01 ? 0.6 : 0;

      const syL = (i / SLICES) * srcLeftH;
      const shL = srcLeftH / SLICES + 1;
      const syR = (i / SLICES) * srcRightH;
      const shR = srcRightH / SLICES + 1;

      const dy = (i / SLICES) * effectiveH;
      const dh = sliceDstH + overlap;

      ctx.drawImage(left, 0, syL, srcLeftW, shL, 0, dy, panelW + seamPad, dh);
      ctx.drawImage(
        right,
        0,
        syR,
        srcRightW,
        shR,
        W - panelW - seamPad,
        dy,
        panelW + seamPad,
        dh
      );
    }

    // Realistic gathered crease shading right around the pinched tie-back waist
    if (p > 0.2) {
      const cinchAlpha = smoothstep((p - 0.2) / 0.8) * 0.28;
      const waistY = effectiveH * WAIST_CENTER;
      const bandH = effectiveH * 0.14;
      const waistW = getPanelWidthFraction(WAIST_CENTER, p) * W;

      const cinchGrad = ctx.createLinearGradient(0, waistY - bandH / 2, 0, waistY + bandH / 2);
      cinchGrad.addColorStop(0, 'rgba(38, 28, 20, 0)');
      cinchGrad.addColorStop(0.5, `rgba(38, 28, 20, ${cinchAlpha})`);
      cinchGrad.addColorStop(1, 'rgba(38, 28, 20, 0)');

      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = cinchGrad;
      ctx.fillRect(0, waistY - bandH / 2, waistW + 22, bandH);
      ctx.fillRect(W - waistW - 22, waistY - bandH / 2, waistW + 22, bandH);
      ctx.restore();
    }

    // Real Photographic Pearl Tie-Back Strap cinching cleanly across the lower-third waist
    if (p > 0.52) {
      const tieAlpha = smoothstep((p - 0.52) / 0.42);
      const waistY = effectiveH * WAIST_CENTER;
      const waistW = getPanelWidthFraction(WAIST_CENTER, p) * W;

      drawPearlTieBack(ctx, pearlSprite, 'left', W, waistY, waistW, tieAlpha);
      drawPearlTieBack(ctx, pearlSprite, 'right', W, waistY, waistW, tieAlpha);
    }
  };

  useImperativeHandle(ref, () => ({
    draw(progress) {
      progressRef.current = progress;
      renderFrame(progress);
    },
  }));

  useEffect(() => {
    let active = true;
    let rafId = null;

    Promise.all([
      loadAndDecodeImage('/mobile/curtains/left.webp'),
      loadAndDecodeImage('/mobile/curtains/right.webp'),
    ])
      .then(([leftImg, rightImg]) => {
        if (!active) return;
        const pearlSprite = buildRealPearlSprite(leftImg);
        imagesRef.current = { left: leftImg, right: rightImg, pearlSprite, loaded: true };
        renderFrame(progressRef.current);
        // Guarantee paint on Safari first frame after layout settles
        rafId = requestAnimationFrame(() => {
          if (active) renderFrame(progressRef.current);
        });
      })
      .catch(() => {});

    const canvas = canvasRef.current;
    let observer;
    if (canvas && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        renderFrame(progressRef.current);
      });
      observer.observe(canvas);
    }

    return () => {
      active = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        filter:
          'drop-shadow(0 12px 18px rgba(34, 24, 16, 0.34)) drop-shadow(0 4px 7px rgba(34, 24, 16, 0.2))',
      }}
    />
  );
});
