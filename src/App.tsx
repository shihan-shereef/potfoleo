import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './App.css';

// Config
import { siteConfig, heroConfig } from './config';

// Hooks
import useLenis from './hooks/useLenis';
import useCustomCursor from './hooks/useCustomCursor';

// Components
import ErrorBoundary from './components/ErrorBoundary';

// Sections
import Hero from './sections/Hero';
import About from './sections/About';
import Exhibitions from './sections/Exhibitions';
import Collections from './sections/Collections';
import Testimonials from './sections/Testimonials';
import Visit from './sections/Visit';
import Footer from './sections/Footer';

gsap.registerPlugin(ScrollTrigger);

function AppContent() {
  const mainRef = useRef<HTMLDivElement>(null);

    // Remove background transitions as the site is now full dark mode

  return (
    <div ref={mainRef} className="relative opacity-1">
      <ErrorBoundary name="Hero Section"><div id="hero-section"><Hero /></div></ErrorBoundary>
      <ErrorBoundary name="About Section"><About /></ErrorBoundary>
      <ErrorBoundary name="Exhibitions Section"><Exhibitions /></ErrorBoundary>
      <ErrorBoundary name="Collections Section"><Collections /></ErrorBoundary>
      <ErrorBoundary name="Testimonials Section"><div id="testimonials-section"><Testimonials /></div></ErrorBoundary>
      <ErrorBoundary name="Visit Section"><Visit /></ErrorBoundary>
      <ErrorBoundary name="Footer Section"><div id="footer-section"><Footer /></div></ErrorBoundary>
    </div>
  );
}

function App() {
  const loaderRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize smooth scroll
  useLenis();

  // Initialize custom cursor
  useCustomCursor();

  // Set document language
  useEffect(() => {
    if (siteConfig.language) {
      document.documentElement.lang = siteConfig.language;
    }
    if (siteConfig.title) {
      document.title = siteConfig.title;
    }
  }, []);

  useEffect(() => {
    if (!loaderRef.current) return;

    let timer: ReturnType<typeof setTimeout> | null = null;

    // Initial Page Reveal Animation
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setIsLoading(false),
      });

      // Safety Valve: Force reveal after 4 seconds regardless of animation state
      timer = setTimeout(() => {
        setIsLoading(false);
      }, 4000);

      tl.to('.loader-text', {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power4.out',
        stagger: 0.1,
      })
      .to('.loader-bar', {
        scaleX: 1,
        duration: 1,
        ease: 'expo.inOut'
      }, '-=0.5')
      .to(loaderRef.current, {
        yPercent: -100,
        duration: 1.2,
        ease: 'expo.inOut',
        delay: 0.5,
        onComplete: () => {
          if (timer) {
            clearTimeout(timer);
            timer = null;
          }
        },
      });
    });

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
      ctx.revert();
    };
  }, []);

  return (
    <>
      {/* Premium Loader */}
      {isLoading && (
        <div
          ref={loaderRef}
          className="fixed inset-0 z-[100] bg-[#050505] flex flex-col items-center justify-center pointer-events-none"
        >
          <div className="overflow-hidden mb-4">
            <div className="loader-text translate-y-full opacity-0 flex items-baseline gap-2">
              <span className="museo-headline text-white text-4xl">{heroConfig.brandLeft}</span>
              <span className="museo-headline text-white/50 text-xl">{heroConfig.brandRight}</span>
            </div>
          </div>
          <div className="w-48 h-[1px] bg-white/10 relative">
            <div className="loader-bar absolute inset-0 bg-white scale-x-0 origin-left" />
          </div>
        </div>
      )}

      <ErrorBoundary name="Application Root" fallback={<div className="min-h-screen bg-[#050505] flex items-center justify-center text-white/20 museo-label uppercase tracking-widest text-xs px-8 text-center">A critical error occurred. Please refresh the page or try a different browser.</div>}>
        <AppContent />
      </ErrorBoundary>
    </>
  );
}

export default App;
