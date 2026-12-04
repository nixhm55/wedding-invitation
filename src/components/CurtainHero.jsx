import { CurtainClothCanvas } from './CurtainClothCanvas';

export function CurtainHero({
  couple,
  wedding,
  curtainCanvasRef,
  heroFirstNameRef,
  heroAmpersandRef,
  heroSecondNameRef,
  heroDateRef,
}) {
  return (
    <section
      aria-label="Wedding invitation hero"
      className="relative z-20 flex min-h-[205cqi] w-full flex-col justify-between"
    >
      {/* LAYER 0 (VERY BACK): 3D Hand-Embroidered French Chateau Villa with soft top fade so zero seam line ever appears */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex translate-y-[14%] items-end justify-center">
        <img
          src="/mobile/page1/chateau-villa.webp"
          alt="3D hand-embroidered French chateau with wisteria, stone fountain, cypress trees, and roses"
          draggable={false}
          loading="eager"
          decoding="sync"
          className="block h-auto w-full object-contain object-bottom"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 100%)',
          }}
        />
      </div>

      {/* LAYER 1 (OVER THE PHOTO): Smooth Full-Height Ambient Shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(180deg, rgba(48, 38, 28, 0.14) 0%, rgba(48, 38, 28, 0.04) 22%, rgba(48, 38, 28, 0) 48%, rgba(48, 38, 28, 0) 100%)',
        }}
      />

      {/* LAYER 2 (CURTAINS): Extra 6% transparent bottom room prevents Safari drop-shadow clipping */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[125.5cqi]">
        {/* Real-time 60fps Cloth-Pinch Curtain Canvas (draws curtain in top 94% = 118cqi) */}
        <CurtainClothCanvas ref={curtainCanvasRef} />

        {/* Top 3-Swag Puffy Woven-Linen Pearl Valance — raised higher so only the graceful 3 U-swags show */}
        <img
          src="/mobile/curtains/valance.webp"
          alt=""
          draggable={false}
          loading="eager"
          decoding="sync"
          className="absolute inset-x-0 top-0 z-30 h-auto w-full -translate-y-[26%] object-contain object-top"
          style={{
            filter:
              'drop-shadow(0 12px 16px rgba(34, 24, 16, 0.34)) drop-shadow(0 4px 6px rgba(34, 24, 16, 0.2))',
          }}
        />
      </div>

      {/* LAYER 3 (TOP): Letterpress Debossed Live HTML Typography */}
      <div className="relative z-30 flex flex-1 flex-col items-center justify-center px-[8cqi] pt-[33cqi] pb-[92cqi] text-center">
        <h1 className="flex flex-col items-center leading-[1.06] font-medium">
          <span
            ref={heroFirstNameRef}
            className="block will-change-transform"
            style={{
              color: 'rgba(40, 34, 29, 0.84)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(2.35rem, 10cqi, 6.8rem)',
              letterSpacing: '0.025em',
              textShadow:
                '0 1.2px 0 rgba(255, 252, 245, 0.9), 0 -0.9px 1px rgba(20, 15, 10, 0.36), 0 0 1px rgba(40, 34, 29, 0.16)',
            }}
          >
            {couple.firstName}
          </span>
          <span
            ref={heroAmpersandRef}
            className="my-0.5 block italic will-change-transform"
            style={{
              color: 'rgba(52, 44, 38, 0.82)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(1.7rem, 7cqi, 4.8rem)',
              textShadow:
                '0 1.1px 0 rgba(255, 252, 245, 0.88), 0 -0.7px 0.9px rgba(20, 15, 10, 0.32)',
            }}
          >
            {couple.conjunction}
          </span>
          <span
            ref={heroSecondNameRef}
            className="block will-change-transform"
            style={{
              color: 'rgba(40, 34, 29, 0.84)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(2.35rem, 10cqi, 6.8rem)',
              letterSpacing: '0.025em',
              textShadow:
                '0 1.2px 0 rgba(255, 252, 245, 0.9), 0 -0.9px 1px rgba(20, 15, 10, 0.36), 0 0 1px rgba(40, 34, 29, 0.16)',
            }}
          >
            {couple.secondName}
          </span>
        </h1>

        <p
          ref={heroDateRef}
          className="mt-4 font-medium tracking-[0.22em] will-change-transform"
          style={{
            color: 'rgba(50, 43, 37, 0.82)',
            mixBlendMode: 'multiply',
            fontSize: 'clamp(0.84rem, 3.5cqi, 2.3rem)',
            textShadow:
              '0 1px 0 rgba(255, 252, 245, 0.88), 0 -0.7px 0.8px rgba(20, 15, 10, 0.3)',
          }}
        >
          {wedding.dateDisplay}
        </p>
      </div>
    </section>
  );
}
