import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function FormalInvitationSection({ formalInvitation }) {
  const sectionRef = useRef(null);
  const leadRef = useRef(null);
  const firstPersonRef = useRef(null);
  const conjunctionRef = useRef(null);
  const secondPersonRef = useRef(null);
  const inviteLineRef = useRef(null);
  const dateLineRef = useRef(null);

  useLayoutEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const targets = [
        leadRef.current,
        firstPersonRef.current,
        conjunctionRef.current,
        secondPersonRef.current,
        inviteLineRef.current,
        dateLineRef.current,
      ].filter(Boolean);

      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.95,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            end: 'bottom 15%',
            toggleActions: 'play none none reset',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="formal-invitation-section"
      aria-label="Formal wedding invitation"
      className="@container relative w-full overflow-x-clip px-8 pt-[18cqi] pb-[10cqi] text-center"
    >
      <div className="mx-auto flex max-w-[92%] flex-col items-center">
        <p
          ref={leadRef}
          className="italic font-normal tracking-[0.03em] will-change-transform"
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            color: 'rgba(66, 58, 52, 0.84)',
            mixBlendMode: 'multiply',
            fontSize: 'clamp(0.95rem, 3.85cqi, 2.55rem)',
            textShadow: '0 0.9px 0 rgba(255, 252, 245, 0.88)',
          }}
        >
          {formalInvitation.leadLine}
        </p>

        <h2 className="mt-[10cqi] flex flex-col items-center leading-[1.1] font-medium">
          <span
            ref={firstPersonRef}
            className="block will-change-transform"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              color: 'rgba(42, 36, 31, 0.86)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(2.25rem, 9.6cqi, 6.4rem)',
              letterSpacing: '0.02em',
              textShadow:
                '0 1.2px 0 rgba(255, 252, 245, 0.92), 0 -0.8px 1px rgba(20, 15, 10, 0.34)',
            }}
          >
            {formalInvitation.firstPerson}
          </span>

          <span
            ref={conjunctionRef}
            className="my-[2.6cqi] block font-normal will-change-transform"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              color: 'rgba(56, 49, 43, 0.84)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(1.25rem, 5.2cqi, 3.45rem)',
              letterSpacing: '0.03em',
              textShadow:
                '0 1px 0 rgba(255, 252, 245, 0.88), 0 -0.6px 0.8px rgba(20, 15, 10, 0.28)',
            }}
          >
            {formalInvitation.conjunction}
          </span>

          <span
            ref={secondPersonRef}
            className="block will-change-transform"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              color: 'rgba(42, 36, 31, 0.86)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(2.25rem, 9.6cqi, 6.4rem)',
              letterSpacing: '0.02em',
              textShadow:
                '0 1.2px 0 rgba(255, 252, 245, 0.92), 0 -0.8px 1px rgba(20, 15, 10, 0.34)',
            }}
          >
            {formalInvitation.secondPerson}
          </span>
        </h2>

        <p
          ref={inviteLineRef}
          className="mt-[10cqi] italic font-normal tracking-[0.025em] will-change-transform"
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            color: 'rgba(62, 54, 48, 0.85)',
            mixBlendMode: 'multiply',
            fontSize: 'clamp(0.98rem, 4.05cqi, 2.65rem)',
            textShadow: '0 0.9px 0 rgba(255, 252, 245, 0.88)',
          }}
        >
          {formalInvitation.inviteLine}
        </p>

        <p
          ref={dateLineRef}
          className="mt-[7cqi] font-normal tracking-[0.08em] will-change-transform"
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontVariantNumeric: 'lining-nums',
            color: 'rgba(54, 47, 41, 0.85)',
            mixBlendMode: 'multiply',
            fontSize: 'clamp(0.96rem, 3.95cqi, 2.58rem)',
            textShadow:
              '0 1px 0 rgba(255, 252, 245, 0.9), 0 -0.6px 0.8px rgba(20, 15, 10, 0.24)',
          }}
        >
          {formalInvitation.dateLine}
        </p>
      </div>
    </section>
  );
}
