import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function WelcomeSection({ welcome }) {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const messageRef = useRef(null);

  useLayoutEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const targets = [headingRef.current, messageRef.current].filter(Boolean);
      if (!targets.length) return;

      // Pronounced upward entrance from below that replays every time the user scrolls back up and down
      gsap.fromTo(
        targets,
        { opacity: 0, y: 46 },
        {
          opacity: 1,
          y: 0,
          duration: 1.05,
          stagger: 0.16,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 62%',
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
      id="welcome-section"
      aria-label="Welcome message"
      className="@container relative z-10 mt-[12.2%] w-full overflow-x-clip"
    >
      {/* Unified Page 2 3D Hand-Embroidery Tapestry */}
      <div className="relative w-full">
        <img
          src="/mobile/page2/welcome-tapestry.webp"
          alt="3D hand-embroidered wisteria, pearl chains, climbing rose vines, kissing white swans, and mint-pearl border"
          draggable={false}
          className="block h-auto w-full object-contain"
        />

        {/* Live Editable English Letterpress Welcome Copy centered in the open woven linen window */}
        <div className="pointer-events-none absolute inset-x-0 top-[44.5%] z-20 mx-auto max-w-[62%] -translate-y-1/2 text-center">
          <h2
            ref={headingRef}
            className="leading-[1.14] font-medium will-change-transform"
            style={{
              color: 'rgba(42, 36, 31, 0.85)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(1.78rem, 7.6cqi, 5.2rem)',
              letterSpacing: '0.02em',
              textShadow:
                '0 1.1px 0 rgba(255, 252, 245, 0.88), 0 -0.7px 0.9px rgba(20, 15, 10, 0.3)',
            }}
          >
            <span className="block">{welcome.titleLine1}</span>
            <span className="block">{welcome.titleLine2}</span>
          </h2>

          <p
            ref={messageRef}
            className="mt-4 leading-[1.72] font-normal will-change-transform"
            style={{
              color: 'rgba(56, 48, 42, 0.84)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(0.88rem, 3.6cqi, 2.45rem)',
              letterSpacing: '0.025em',
              textShadow: '0 0.8px 0 rgba(255, 252, 245, 0.84)',
            }}
          >
            {welcome.message}
          </p>
        </div>
      </div>
    </section>
  );
}
