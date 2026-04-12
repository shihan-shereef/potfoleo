import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { collectionsConfig } from '../config';

gsap.registerPlugin(ScrollTrigger);

const Collections = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const triggersRef = useRef<ScrollTrigger[]>([]);

  if (!collectionsConfig.headline && collectionsConfig.collections.length === 0) return null;

  useEffect(() => {
    const cards = cardsRef.current.filter(Boolean);
    if (!cards.length) return;

    // Header reveal (GSAP)
    const header = headerRef.current;
    if (header) {
      const headerEls = header.querySelectorAll('.reveal-header');
      headerEls.forEach((el) => {
        gsap.set(el, { opacity: 0, y: 30 });
        const trigger = ScrollTrigger.create({
          trigger: header,
          start: 'top 80%',
          onEnter: () => {
            gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
          },
        });
        triggersRef.current.push(trigger);
      });
    }

    // Scroll effects for cards (GSAP)
    cards.forEach((card, i) => {
      // Find the inner content and image for parallax/fade
      const inner = card.querySelector('.card-inner');
      const textEls = card.querySelectorAll('.coll-text-el');
      
      // Text reveal inside each card
      textEls.forEach((el, index) => {
        gsap.set(el, { opacity: 0, y: 20 });
        const trigger = ScrollTrigger.create({
          trigger: card,
          start: 'top 60%',
          onEnter: () => {
            gsap.to(el, {
              opacity: 1, y: 0, duration: 0.7,
              delay: 0.15 + index * 0.08, ease: 'power3.out',
            });
          },
        });
        triggersRef.current.push(trigger);
      });

      // Scale down and dim as the NEXT card comes up
      if (i < cards.length - 1) {
        const trigger = ScrollTrigger.create({
          trigger: cards[i + 1],
          start: 'top bottom',
          end: 'top top',
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            gsap.set(inner, {
              scale: 1 - p * 0.05,
              opacity: 1 - p * 0.4,
              filter: `blur(${p * 4}px)`,
            });
          },
        });
        triggersRef.current.push(trigger);
      }
    });

    return () => {
      triggersRef.current.forEach((t) => t.kill());
      triggersRef.current = [];
    };
  }, []);

  return (
    <section
      id="collections"
      ref={sectionRef}
      className="relative w-full bg-[#f0f0f0] pb-32"
    >
      {/* Section Header */}
      <div ref={headerRef} className="max-w-7xl mx-auto pt-32 pb-12 px-8 lg:px-16">
        <p className="reveal-header museo-label text-[#1a1a1a]/40 mb-4">
          {collectionsConfig.label}
        </p>
        <h2 className="reveal-header museo-headline text-[#1a1a1a] text-4xl md:text-5xl lg:text-7xl">
          {collectionsConfig.headline}
        </h2>
      </div>

      {/* Stacking Cards Container */}
      <div className="relative">
        {collectionsConfig.collections.map((item, index) => (
          <div
            key={item.id}
            ref={(el) => {
              if (el) cardsRef.current[index] = el;
            }}
            className="sticky top-0 w-full h-screen overflow-hidden flex items-center justify-center bg-[#f0f0f0]"
            style={{ zIndex: index + 1 }}
          >
            <div className="card-inner w-full h-full flex items-center will-change-transform">
              <div className="max-w-7xl mx-auto px-8 lg:px-16 w-full">
                <div
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center w-full ${
                    index % 2 !== 0 ? 'lg:flex-row-reverse' : ''
                  }`}
                  style={{ direction: index % 2 !== 0 ? 'rtl' : 'ltr' } as any}
                >
                  {/* Image — 7 cols */}
                  <div className="lg:col-span-7 overflow-hidden rounded-xl shadow-2xl shadow-black/5" style={{ direction: 'ltr' }}>
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-1000"
                      style={{ aspectRatio: '16/10' }}
                    />
                  </div>

                  {/* Text — 5 cols */}
                  <div className="lg:col-span-5" style={{ direction: 'ltr' }}>
                    <p className="coll-text-el museo-label text-[#1a1a1a]/30 mb-4 block">
                      {item.year}
                    </p>
                    <h3 className="coll-text-el museo-headline text-[#1a1a1a] text-3xl md:text-5xl mb-6">
                      {item.title}
                    </h3>
                    <p className="coll-text-el museo-body text-[#1a1a1a]/60 mb-8 max-w-md text-base lg:text-lg leading-relaxed">
                      {item.description}
                    </p>
                    {collectionsConfig.ctaText && (
                      <a
                        href={item.link || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="hover"
                        className="coll-text-el inline-flex items-center gap-3 museo-label text-[#1a1a1a] border-b border-[#1a1a1a]/20 pb-2 hover:border-[#1a1a1a] transition-all duration-300 no-underline"
                      >
                        {collectionsConfig.ctaText}
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M7 17L17 7M17 7H7M17 7V17" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Collections;
