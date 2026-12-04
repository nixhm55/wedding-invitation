import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import invitationData from './data/invitationData.json';
import { useImagePreloader } from './hooks/useImagePreloader';
import { OpeningDoors } from './components/OpeningDoors';
import { CurtainHero } from './components/CurtainHero';
import { WelcomeSection } from './components/WelcomeSection';
import { CountdownSection } from './components/CountdownSection';
import { FormalInvitationSection } from './components/FormalInvitationSection';
import { CeremonySection } from './components/CeremonySection';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export default function App() {
  const assetsReady = useImagePreloader();

  const [isOpening, setIsOpening] = useState(false);
  const [doorsCleared, setDoorsCleared] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const rootRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const leftDoorShadeRef = useRef(null);
  const rightDoorShadeRef = useRef(null);
  const doorCastShadowRef = useRef(null);
  const sealWrapperRef = useRef(null);
  const hintRef = useRef(null);

  const closedCurtainLeftRef = useRef(null);
  const closedCurtainRightRef = useRef(null);
  const openCurtainLeftRef = useRef(null);
  const openCurtainRightRef = useRef(null);

  const heroFirstNameRef = useRef(null);
  const heroAmpersandRef = useRef(null);
  const heroSecondNameRef = useRef(null);
  const heroDateRef = useRef(null);

  const tlRef = useRef(null);

  // Always reset to the very top of Page 1 on reload so opening never lands mid-page
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  // Set initial GSAP states once on mount so React re-renders never overwrite animated styles
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(openCurtainLeftRef.current, {
        opacity: 0,
        xPercent: 18,
        scaleX: 1.18,
        rotation: -1.8,
      });
      gsap.set(openCurtainRightRef.current, {
        opacity: 0,
        xPercent: -18,
        scaleX: 1.18,
        rotation: 1.8,
      });
      gsap.set([closedCurtainLeftRef.current, closedCurtainRightRef.current], {
        opacity: 1,
        xPercent: 0,
        scaleX: 1,
        rotation: 0,
      });
      gsap.set(
        [
          heroFirstNameRef.current,
          heroAmpersandRef.current,
          heroSecondNameRef.current,
          heroDateRef.current,
        ],
        {
          opacity: 0,
          y: 20,
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Lock vertical scroll cleanly until the 2nd curtain begins parting
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (!isUnlocked) {
      window.scrollTo(0, 0);
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      body.style.touchAction = 'none';
    } else {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.touchAction = '';
      ScrollTrigger.refresh();
    }

    return () => {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.touchAction = '';
    };
  }, [isUnlocked]);

  useEffect(() => {
    return () => {
      if (tlRef.current) {
        tlRef.current.kill();
      }
    };
  }, []);

  const handleOpenInvitation = useCallback(() => {
    if (isOpening) return;
    setIsOpening(true);
    window.scrollTo(0, 0);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const heroNodes = [
      heroFirstNameRef.current,
      heroAmpersandRef.current,
      heroSecondNameRef.current,
      heroDateRef.current,
    ];

    const tl = gsap.timeline({
      onComplete: () => {
        setDoorsCleared(true);
        setIsUnlocked(true);
      },
    });
    tlRef.current = tl;

    if (prefersReducedMotion) {
      tl.to([leftDoorRef.current, rightDoorRef.current, sealWrapperRef.current], {
        opacity: 0,
        duration: 0.45,
        ease: 'power1.out',
      })
        .set([closedCurtainLeftRef.current, closedCurtainRightRef.current], {
          opacity: 0,
        })
        .to(
          [openCurtainLeftRef.current, openCurtainRightRef.current],
          {
            opacity: 1,
            xPercent: 0,
            scaleX: 1,
            rotation: 0,
            duration: 0.45,
            ease: 'power1.out',
          },
          '-=0.25'
        )
        .to(
          heroNodes,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power1.out',
          },
          '-=0.2'
        );
      return;
    }

    // 1. Subtle hint fade (NO bouncing/jumping on the crest)
    tl.to(hintRef.current, {
      opacity: 0,
      duration: 0.3,
      ease: 'power1.out',
    })
      // 2. Slow, realistic 3D hinged double doors PULL OPEN outward toward the viewer
      .to(
        doorCastShadowRef.current,
        {
          opacity: 1,
          duration: 0.65,
          ease: 'power1.out',
        },
        0.12
      )
      .to(
        doorCastShadowRef.current,
        {
          opacity: 0,
          duration: 1.45,
          ease: 'power2.inOut',
        },
        1.25
      )
      .to(
        leftDoorRef.current,
        {
          rotationY: -108,
          duration: 2.65,
          ease: 'power2.inOut',
        },
        0.12
      )
      .to(
        rightDoorRef.current,
        {
          rotationY: 108,
          duration: 2.65,
          ease: 'power2.inOut',
        },
        0.12
      )
      .to(
        [leftDoorShadeRef.current, rightDoorShadeRef.current],
        {
          opacity: 0.85,
          duration: 2.2,
          ease: 'power1.inOut',
        },
        0.25
      )
      .to(
        sealWrapperRef.current,
        {
          rotationY: 108,
          duration: 2.65,
          ease: 'power2.inOut',
        },
        0.12
      )
      .to(
        sealWrapperRef.current,
        {
          opacity: 0,
          duration: 0.65,
          ease: 'power1.in',
        },
        1.55
      )
      // 3. Automatic slow-motion pearl curtain sweep once the pulled doors clear the center
      .to(
        closedCurtainLeftRef.current,
        {
          xPercent: -34,
          scaleX: 0.44,
          rotation: 2.2,
          opacity: 0,
          duration: 2.3,
          ease: 'power2.inOut',
        },
        2.05
      )
      .to(
        closedCurtainRightRef.current,
        {
          xPercent: 34,
          scaleX: 0.44,
          rotation: -2.2,
          opacity: 0,
          duration: 2.3,
          ease: 'power2.inOut',
        },
        2.05
      )
      .to(
        openCurtainLeftRef.current,
        {
          xPercent: 0,
          scaleX: 1,
          rotation: 0,
          opacity: 1,
          duration: 2.4,
          ease: 'sine.out',
        },
        2.18
      )
      .to(
        openCurtainRightRef.current,
        {
          xPercent: 0,
          scaleX: 1,
          rotation: 0,
          opacity: 1,
          duration: 2.4,
          ease: 'sine.out',
        },
        2.18
      )
      // Unlock scrolling early as soon as the 2nd curtain starts parting!
      .call(
        () => {
          setDoorsCleared(true);
          setIsUnlocked(true);
        },
        null,
        2.6
      )
      // 4. Crisp letterpress Groom & Bride typography glides into the open center arch
      .to(
        heroNodes,
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.16,
          ease: 'power2.out',
        },
        3.15
      );
  }, [isOpening]);

  return (
    <div ref={rootRef} className="outer-linen-bg min-h-[100svh] w-full">
      {/* Minimal Linen Preloader */}
      <div
        aria-hidden={assetsReady}
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#7F8F80] transition-opacity duration-500 ${
          assetsReady ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div className="h-9 w-9 animate-spin rounded-full border-[1.5px] border-[#F3EDE4]/30 border-t-[#F3EDE4]" />
        <span className="mt-4 text-[11px] tracking-[0.28em] text-[#F3EDE4]/90 uppercase">
          {invitationData.couple.monogram}
        </span>
      </div>

      {/* Continuous Responsive Tapestry Frame: 100% edge-to-edge on all phones and tablets, centered portrait on laptops/desktops */}
      <main className="linen-canvas relative mx-auto min-h-[100svh] w-full overflow-x-clip shadow-[0_0_54px_rgba(58,53,50,0.14)] xl:max-w-[460px]">
        {!doorsCleared && (
          <OpeningDoors
            monogram={invitationData.couple.monogram}
            tapHint={invitationData.hero.tapHint}
            isOpening={isOpening}
            onOpen={handleOpenInvitation}
            leftDoorRef={leftDoorRef}
            rightDoorRef={rightDoorRef}
            leftDoorShadeRef={leftDoorShadeRef}
            rightDoorShadeRef={rightDoorShadeRef}
            doorCastShadowRef={doorCastShadowRef}
            sealWrapperRef={sealWrapperRef}
            hintRef={hintRef}
          />
        )}

        <div className="@container w-full">
          <CurtainHero
            couple={invitationData.couple}
            wedding={invitationData.wedding}
            closedCurtainLeftRef={closedCurtainLeftRef}
            closedCurtainRightRef={closedCurtainRightRef}
            openCurtainLeftRef={openCurtainLeftRef}
            openCurtainRightRef={openCurtainRightRef}
            heroFirstNameRef={heroFirstNameRef}
            heroAmpersandRef={heroAmpersandRef}
            heroSecondNameRef={heroSecondNameRef}
            heroDateRef={heroDateRef}
          />

          <WelcomeSection welcome={invitationData.welcome} />

          <CountdownSection wedding={invitationData.wedding} />

          <FormalInvitationSection formalInvitation={invitationData.formalInvitation} />

          <CeremonySection />
        </div>
      </main>
    </div>
  );
}
