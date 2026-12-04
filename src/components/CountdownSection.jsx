import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function computeTimeLeft(isoDate) {
  const target = new Date(isoDate).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, target - now);

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  return { days, hours, minutes };
}

export function CountdownSection({ wedding }) {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const medallionsRef = useRef(null);

  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(wedding.isoDate));

  useEffect(() => {
    const update = () => setTimeLeft(computeTimeLeft(wedding.isoDate));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [wedding.isoDate]);

  useLayoutEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const targets = [headingRef.current, medallionsRef.current].filter(Boolean);
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y: 38 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            end: 'bottom 15%',
            toggleActions: 'play none none reset',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const units = [
    {
      key: 'days',
      value: String(timeLeft.days),
      label: timeLeft.days === 1 ? 'DAY' : 'DAYS',
      left: '15.2%',
    },
    {
      key: 'hours',
      value: String(timeLeft.hours).padStart(2, '0'),
      label: timeLeft.hours === 1 ? 'HOUR' : 'HOURS',
      left: '50%',
    },
    {
      key: 'minutes',
      value: String(timeLeft.minutes).padStart(2, '0'),
      label: timeLeft.minutes === 1 ? 'MINUTE' : 'MINUTES',
      left: '84.8%',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="countdown-section"
      aria-label="Wedding countdown"
      className="@container relative mt-6 w-full overflow-x-clip"
    >
      <div className="relative w-full">
        {/* Page 3 3D Embroidered Wisteria, Pearl Medallions & Mint-Bead Footer Tapestry */}
        <img
          src="/mobile/page%203/1.webp"
          alt="3D embroidered countdown pearl medallions framed by wisteria, pearl swags, and mint-bead rose border"
          draggable={false}
          className="block h-auto w-full object-contain"
        />

        {/* Embossed Editorial Serif Heading ("Countdown") */}
        <div
          ref={headingRef}
          className="pointer-events-none absolute inset-x-0 top-[33.8%] z-20 -translate-y-1/2 text-center will-change-transform"
        >
          <h2
            className="font-medium tracking-[0.04em]"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              color: 'rgba(42, 36, 31, 0.86)',
              mixBlendMode: 'multiply',
              fontSize: 'clamp(2.05rem, 8.8cqi, 6rem)',
              textShadow:
                '0 1.2px 0 rgba(255, 252, 246, 0.92), 0 -0.8px 1px rgba(20, 15, 10, 0.34)',
            }}
          >
            Countdown
          </h2>
        </div>

        {/* Live Embossed Countdown Numerals Inside the 3 Pearl Medallions + Singular/Plural Labels */}
        <div ref={medallionsRef} className="pointer-events-none absolute inset-0 z-20 will-change-transform">
          {units.map((unit) => (
            <div key={unit.key}>
              {/* Embossed Numeral Dead-Center Inside Each Pearl Medallion */}
              <span
                className="absolute top-[47.1%] -translate-x-1/2 -translate-y-1/2 text-center font-medium leading-none"
                style={{
                  left: unit.left,
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontVariantNumeric: 'lining-nums tabular-nums',
                  fontSize: 'clamp(1.75rem, 7.6cqi, 5.2rem)',
                  letterSpacing: '0.02em',
                  color: 'rgba(46, 40, 34, 0.88)',
                  textShadow:
                    '0 1.3px 0 rgba(255, 253, 248, 0.95), 0 -1px 1.2px rgba(24, 18, 12, 0.36), 0 2px 3px rgba(72, 58, 42, 0.16)',
                }}
              >
                {unit.value}
              </span>

              {/* Embossed Label Directly Below Each Pearl Medallion (DAY/DAYS, HOUR/HOURS, MINUTE/MINUTES) */}
              <span
                className="absolute top-[56.4%] -translate-x-1/2 -translate-y-1/2 text-center font-medium tracking-[0.22em] uppercase"
                style={{
                  left: unit.left,
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontSize: 'clamp(0.66rem, 2.7cqi, 1.85rem)',
                  color: 'rgba(56, 49, 42, 0.86)',
                  mixBlendMode: 'multiply',
                  textShadow:
                    '0 1px 0 rgba(255, 252, 245, 0.9), 0 -0.6px 0.8px rgba(24, 18, 12, 0.28)',
                }}
              >
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
