import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './App.css';

// Config
import { siteConfig, heroConfig } from './config';

// Hooks
import useLenis from './hooks/useLenis';
import useCustomCursor from './hooks/useCustomCursor';

// Sections
import Hero from './sections/Hero';
import About from './sections/About';
import Exhibitions from './sections/Exhibitions';
import Collections from './sections/Collections';
import Testimonials from './sections/Testimonials';
import Visit from './sections/Visit';
import Footer from './sections/Footer';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const mainRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const triggersRef = useRef<ScrollTrigger[]>([]);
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
    // Initial Page Reveal Animation
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setIsLoading(false)
      });

      // Safety Valve: Force reveal after 4 seconds regardless of animation state
      const timer = setTimeout(() => {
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
        onComplete: () => clearTimeout(timer)
      })
      .from(mainRef.current, {
        opacity: 0,
        scale: 1.05,
        duration: 1.5,
        ease: 'expo.out'
      }, '-=0.8');
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    // Background color transitions based on sections
    const sections = [
      { selector: '#hero-section', color: '#8c8c91' },
      { selector: '#about', color: '#050505' },
      { selector: '#exhibitions', color: '#050505' },
      { selector: '#collections', color: '#f0f0f0' },
      { selector: '#testimonials-section', color: '#8c8c91' },
      { selector: '#contact', color: '#050505' },
      { selector: '#footer-section', color: '#8c8c91' },
    ];

    sections.forEach(({ selector, color }) => {
      const el = document.querySelector(selector);
      if (!el) return;

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 60%',
        end: 'bottom 40%',
        onEnter: () => {
          gsap.to('body', {
            backgroundColor: color,
            duration: 0.6,
            ease: 'power2.out',
          });
        },
        onEnterBack: () => {
          gsap.to('body', {
            backgroundColor: color,
            duration: 0.6,
            ease: 'power2.out',
          });
        },
      });
      triggersRef.current.push(trigger);
    });

    return () => {
      triggersRef.current.forEach((t) => t.kill());
      triggersRef.current = [];
    };
  }, [isLoading]);

  return (
    <>
      {/* Premium Loader */}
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

      <div ref={mainRef} className="relative opacity-1">
        {/* Hero Section */}
        <div id="hero-section">
          <Hero />
        </div>

        {/* About Section */}
        <About />

        {/* Exhibitions Section */}
        <Exhibitions />

        {/* Collections Section */}
        <Collections />

        {/* Testimonials Section */}
        <div id="testimonials-section">
          <Testimonials />
        </div>

        {/* Visit Section */}
        <Visit />

        {/* Footer */}
        <div id="footer-section">
          <Footer />
        </div>
      </div>
    </>
  );
}

export default App;
