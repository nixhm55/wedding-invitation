import { useEffect, useState } from 'react';

const STAGE1_ASSETS = [
  '/page1/linen-texture.webp',
  '/page1/doors-closed.png',
  '/page1/crest-seal.webp',
  '/curtains/curtains-valance.webp',
  '/curtains/curtains-closed-left.webp',
  '/curtains/curtains-closed-right.webp',
  '/curtains/curtains-open-left.webp',
  '/curtains/curtains-open-right.webp',
  '/page1/chateau-villa.webp',
];

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = resolve;
    img.src = src;
  });
}

export function useImagePreloader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    const fontsReady =
      document.fonts && document.fonts.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise((resolve) => setTimeout(resolve, 1400)),
          ])
        : Promise.resolve();

    Promise.all([Promise.all(STAGE1_ASSETS.map(preloadImage)), fontsReady]).then(() => {
      if (active) {
        setReady(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return ready;
}
