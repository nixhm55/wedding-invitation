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
      {/* LAYER 0 (VERY BACK): 3D Hand-Embroidered French Chateau Villa */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex translate-y-[14%] items-end justify-center">
        <img
          src="/page1/chateau-villa.webp"
          alt="3D hand-embroidered French chateau with wisteria, stone fountain, cypress trees, and roses"
          draggable={false}
          className="block h-auto w-full object-contain object-bottom"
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

      {/* LAYER 2 (CURTAINS): Bottom pearl hem reaches cleanly down to the chateau roof peak (118cqi) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[118cqi]">
        {/* Real-time 60fps Cloth-Pinch Curtain Canvas (deforms left.webp & right.webp directly) */}
        <CurtainClothCanvas ref={curtainCanvasRef} />

        {/* Top 3-Swag Puffy Woven-Linen Pearl Valance — raised higher so only the graceful 3 U-swags show */}
        <img
          src="/curtains/valance.webp"
          alt=""
          draggable={false}
          className="absolute inset-x-0 top-0 z-30 h-auto w-full -translate-y-[26%] object-contain object-top"
          style={{
            filter:
              'drop-shadow(0 10px 14px rgba(38, 28, 20, 0.3)) drop-shadow(0 3px 5px rgba(38, 28, 20, 0.18))',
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
