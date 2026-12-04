export function Stage2TapestryCanvas({ placeholder }) {
  return (
    <section
      id="stage-2-continuation"
      aria-label="Invitation tapestry continuation"
      className="relative w-full px-7 pt-6 pb-20 text-center"
    >
      {/* Stitched pearl-and-gold lace divider connecting Hero seamlessly to Stage 2 */}
      <div className="mx-auto flex max-w-[260px] items-center justify-center gap-3 opacity-80">
        <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C5A059]/60 to-[#C5A059]" />
        <span className="h-2 w-2 rounded-full border border-[#C5A059]/70 bg-[#FAF6F0] shadow-[0_1px_2px_rgba(58,53,50,0.18)]" />
        <span className="h-2.5 w-2.5 rounded-full border border-[#C5A059]/80 bg-[#FFFFFF] shadow-[0_1px_3px_rgba(58,53,50,0.22)]" />
        <span className="h-2 w-2 rounded-full border border-[#C5A059]/70 bg-[#FAF6F0] shadow-[0_1px_2px_rgba(58,53,50,0.18)]" />
        <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#C5A059]/60 to-[#C5A059]" />
      </div>

      {/* Clean scroll-ready Stage 2 continuation slot on the same woven ivory linen canvas */}
      <div className="mt-10 flex min-h-[28dvh] flex-col items-center justify-center">
        <p className="text-[1.4rem] italic tracking-[0.03em] text-[#5B534C]/85">
          {placeholder.kicker}
        </p>
        <p className="mt-2.5 text-[11px] tracking-[0.22em] text-[#8B7F73] uppercase">
          {placeholder.subtitle}
        </p>
      </div>
    </section>
  );
}
