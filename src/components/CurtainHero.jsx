export function CurtainHero({
  couple,
  wedding,
  closedCurtainLeftRef,
  closedCurtainRightRef,
  openCurtainLeftRef,
  openCurtainRightRef,
  heroFirstNameRef,
  heroAmpersandRef,
  heroSecondNameRef,
  heroDateRef,
}) {
  return (
    <section
      aria-label="Wedding invitation hero"
      className="@container relative flex min-h-[100dvh] w-full flex-col justify-between sm:min-h-[195vw] xl:min-h-[100dvh]"
    >
      {/* LAYER 0 (VERY BACK): 3D Hand-Embroidered French Chateau Villa shifted down so only the top of the roses peeks at 100dvh */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex translate-y-[14%] items-end justify-center">
        <img
          src="/page1/chateau-villa.webp"
          alt="3D hand-embroidered French chateau with wisteria, stone fountain, cypress trees, and roses"
          draggable={false}
          className="block h-auto w-full object-contain object-bottom"
        />
      </div>

      {/* LAYER 1 (OVER THE PHOTO): Smooth Full-Height Ambient Shadow — fades to 0% transparent so ZERO line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(180deg, rgba(48, 38, 28, 0.14) 0%, rgba(48, 38, 28, 0.04) 22%, rgba(48, 38, 28, 0) 48%, rgba(48, 38, 28, 0) 100%)',
        }}
      />

      {/* LAYER 2 (OVER PHOTO & SHADOW — no overflow-hidden clipping the curtain drop-shadows!) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[56dvh] max-h-[510px] min-h-[370px] sm:h-[110cqi] sm:max-h-none xl:h-[56dvh] xl:max-h-[510px]">
        {/* Open Tied-Back Left Curtain — slimmer (33%), pinned flush left, realistic 3D shadow cast OVER the scene */}
        <div
          ref={openCurtainLeftRef}
          className="absolute -top-[2%] left-0 h-full w-[33%] origin-top-left will-change-transform"
        >
          <img
            src="/curtains/curtains-open-left.webp"
            alt=""
            draggable={false}
            className="h-full w-full object-fill"
            style={{
              filter:
                'drop-shadow(9px 14px 16px rgba(38, 28, 20, 0.34)) drop-shadow(2px 4px 6px rgba(38, 28, 20, 0.2))',
            }}
          />
        </div>

        {/* Open Tied-Back Right Curtain — slimmer (33%), pinned flush right, realistic 3D shadow cast OVER the scene */}
        <div
          ref={openCurtainRightRef}
          className="absolute -top-[2%] right-0 h-full w-[33%] origin-top-right will-change-transform"
        >
          <img
            src="/curtains/curtains-open-right.webp"
            alt=""
            draggable={false}
            className="h-full w-full object-fill"
            style={{
              filter:
                'drop-shadow(-9px 14px 16px rgba(38, 28, 20, 0.34)) drop-shadow(-2px 4px 6px rgba(38, 28, 20, 0.2))',
            }}
          />
        </div>

        {/* Closed Left Curtain Panel — pinned flush left to exact 50% center */}
        <div
          ref={closedCurtainLeftRef}
          className="absolute top-0 left-0 h-full w-[50.3%] origin-top-left will-change-transform"
        >
          <img
            src="/curtains/curtains-closed-left.webp"
            alt=""
            draggable={false}
            className="h-full w-full object-fill"
            style={{
              filter: 'drop-shadow(0 10px 14px rgba(38, 28, 20, 0.24))',
            }}
          />
        </div>

        {/* Closed Right Curtain Panel — pinned flush right to exact 50% center */}
        <div
          ref={closedCurtainRightRef}
          className="absolute top-0 right-0 h-full w-[50.3%] origin-top-right will-change-transform"
        >
          <img
            src="/curtains/curtains-closed-right.webp"
            alt=""
            draggable={false}
            className="h-full w-full object-fill"
            style={{
              filter: 'drop-shadow(0 10px 14px rgba(38, 28, 20, 0.24))',
            }}
          />
        </div>

        {/* Top 3-Swag Pearl Valance — raised upward so only the graceful U-swags & pearls drape cleanly */}
        <img
          src="/curtains/curtains-valance.webp"
          alt=""
          draggable={false}
          className="absolute inset-x-0 top-0 z-30 h-auto w-full -translate-y-[32%] object-contain object-top"
          style={{
            filter:
              'drop-shadow(0 10px 14px rgba(38, 28, 20, 0.32)) drop-shadow(0 3px 5px rgba(38, 28, 20, 0.2))',
          }}
        />
      </div>

      {/* LAYER 3 (TOP): Letterpress Debossed Live HTML Typography */}
      <div className="relative z-30 flex flex-1 flex-col items-center justify-center px-10 pt-[16dvh] pb-[45dvh] text-center sm:pt-[32cqi] sm:pb-[92cqi] xl:pt-[16dvh] xl:pb-[45dvh]">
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
