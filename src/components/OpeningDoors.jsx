export function OpeningDoors({
  monogram,
  tapHint,
  isOpening,
  onOpen,
  leftDoorRef,
  rightDoorRef,
  leftDoorShadeRef,
  rightDoorShadeRef,
  doorCastShadowRef,
  sealWrapperRef,
  hintRef,
}) {
  const parts = monogram.includes('&') ? monogram.split('&') : null;

  return (
    <div
      className="@container fixed inset-0 z-40 mx-auto w-full overflow-hidden select-none xl:max-w-[460px]"
      style={{ perspective: '1200px', perspectiveOrigin: '50% 50%' }}
      aria-label="Wedding invitation cover doors"
    >
      {/* Realistic Interior Cast Shadow on the Curtains Behind as the Doors Pull Open */}
      <div
        ref={doorCastShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: 0,
          background:
            'linear-gradient(90deg, rgba(20, 17, 14, 0.58) 0%, rgba(20, 17, 14, 0.16) 24%, rgba(20, 17, 14, 0.04) 50%, rgba(20, 17, 14, 0.16) 76%, rgba(20, 17, 14, 0.58) 100%)',
        }}
      />

      {/* Left 3D Hinged Door Panel — pulls OUTWARD toward the viewer (rotationY: -108deg) */}
      <div
        ref={leftDoorRef}
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 origin-left overflow-hidden will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
          boxShadow: '10px 0 28px rgba(14, 18, 14, 0.45)',
        }}
      >
        <img
          src="/mobile/page1/doors-closed.webp"
          alt=""
          draggable={false}
          className="h-full w-[200%] max-w-none object-cover object-left"
        />
        <div
          ref={leftDoorShadeRef}
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            opacity: 0,
            background:
              'linear-gradient(90deg, rgba(16, 22, 16, 0.45) 0%, rgba(16, 22, 16, 0.14) 55%, rgba(255, 252, 245, 0.08) 100%)',
          }}
        />
      </div>

      {/* Right 3D Hinged Door Panel — pulls OUTWARD toward the viewer (rotationY: +108deg) */}
      <div
        ref={rightDoorRef}
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 origin-right overflow-hidden will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
          boxShadow: '-10px 0 28px rgba(14, 18, 14, 0.42)',
        }}
      >
        <img
          src="/mobile/page1/doors-closed.webp"
          alt=""
          draggable={false}
          className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover object-right"
        />
        <div
          ref={rightDoorShadeRef}
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            opacity: 0,
            background:
              'linear-gradient(270deg, rgba(16, 22, 16, 0.42) 0%, rgba(16, 22, 16, 0.12) 55%, rgba(255, 252, 245, 0.08) 100%)',
          }}
        />
      </div>

      {/* Center Grounded 3D Sculpted Crest Seal */}
      <div
        ref={sealWrapperRef}
        className="pointer-events-none absolute inset-0 flex origin-right flex-col items-center justify-center will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
        }}
      >
        <button
          type="button"
          onClick={onOpen}
          disabled={isOpening}
          aria-label={`Open invitation for ${monogram}`}
          className="pointer-events-auto relative flex w-[48%] max-w-[206px] cursor-pointer items-center justify-center bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B3935E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#6F7E70] disabled:cursor-default sm:max-w-none xl:max-w-[206px]"
        >
          <div className="relative w-full">
            <img
              src="/mobile/page1/crest-seal.webp"
              alt="3D embossed ivory and antique gold crest seal"
              draggable={false}
              className="block h-auto w-full"
              style={{
                filter:
                  'drop-shadow(0 16px 22px rgba(16, 22, 16, 0.46)) drop-shadow(0 4px 7px rgba(16, 22, 16, 0.28))',
              }}
            />

            {/* Exact Color-Matched Antique Gold Monogram sampled directly from crest-seal.webp border */}
            <span
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-center leading-none"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 500,
                filter:
                  'drop-shadow(0 1px 0 rgba(255, 253, 248, 0.92)) drop-shadow(0 2px 2.5px rgba(102, 82, 48, 0.28))',
              }}
            >
              {parts ? (
                <span className="inline-flex items-baseline gap-[0.05em]">
                  <span
                    style={{
                      fontSize: 'clamp(2.7rem, 12cqi, 8rem)',
                      background:
                        'linear-gradient(180deg, #D2BF9A 0%, #B3935E 52%, #8C744E 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      WebkitTextStroke: '0.45px rgba(131, 106, 64, 0.52)',
                    }}
                  >
                    {parts[0].trim()}
                  </span>
                  <span
                    style={{
                      fontSize: 'clamp(1.75rem, 7.6cqi, 5.2rem)',
                      background:
                        'linear-gradient(180deg, #D2BF9A 0%, #B3935E 52%, #8C744E 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      WebkitTextStroke: '0.4px rgba(131, 106, 64, 0.5)',
                    }}
                  >
                    &amp;
                  </span>
                  <span
                    style={{
                      fontSize: 'clamp(2.7rem, 12cqi, 8rem)',
                      background:
                        'linear-gradient(180deg, #D2BF9A 0%, #B3935E 52%, #8C744E 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      WebkitTextStroke: '0.45px rgba(131, 106, 64, 0.52)',
                    }}
                  >
                    {parts[1].trim()}
                  </span>
                </span>
              ) : (
                <span
                  style={{
                    fontSize: 'clamp(2.6rem, 11.4cqi, 7.6rem)',
                    background:
                      'linear-gradient(180deg, #D2BF9A 0%, #B3935E 52%, #8C744E 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    WebkitTextStroke: '0.45px rgba(131, 106, 64, 0.52)',
                  }}
                >
                  {monogram}
                </span>
              )}
            </span>
          </div>
        </button>

        <p
          ref={hintRef}
          className="pointer-events-none mt-5 text-[11px] font-medium tracking-[0.26em] text-[#F5EFE6]/88 uppercase drop-shadow-[0_1px_4px_rgba(20,26,20,0.5)] sm:text-[15px] xl:text-[11px]"
        >
          {tapHint}
        </p>
      </div>
    </div>
  );
}
