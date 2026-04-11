import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Clock, Calendar, Ticket } from 'lucide-react';
import { visitConfig } from '../config';

gsap.registerPlugin(ScrollTrigger);

const iconMap: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  MapPin,
  Clock,
  Calendar,
  Ticket,
};

const Visit = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const triggersRef = useRef<ScrollTrigger[]>([]);

  if (!visitConfig.headline && visitConfig.infoCards.length === 0) return null;

  useEffect(() => {
    const section = sectionRef.current;
    const cards = cardsRef.current;

    if (!section || !cards) return;

    const cardElements = cards.querySelectorAll('.info-card');
    cardElements.forEach((card, i) => {
      gsap.set(card, { opacity: 0, y: 40 });
      const trigger = ScrollTrigger.create({
        trigger: card,
        start: 'top 85%',
        onEnter: () => {
          gsap.to(card, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            delay: i * 0.15,
            ease: 'power3.out',
          });
        },
      });
      triggersRef.current.push(trigger);
    });

    return () => {
      triggersRef.current.forEach((t) => t.kill());
      triggersRef.current = [];
    };
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full py-32 px-8 lg:px-16 overflow-hidden min-h-[80vh] flex flex-col justify-center"
    >
      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video
          src="/videos/bg_flash.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/70 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />
      </div>

      <div className="relative z-10">
        {/* Section Header */}
        <div className="max-w-7xl mx-auto mb-16">
          <p className="reveal-header museo-label text-white/50 mb-4">{visitConfig.label}</p>
          <h2
            className="reveal-header museo-headline text-white text-4xl md:text-5xl lg:text-7xl mb-8 leading-tight"
            dangerouslySetInnerHTML={{ __html: visitConfig.headline }}
          />
          <p className="museo-body text-white/60 text-lg md:text-xl max-w-2xl leading-relaxed">
            {visitConfig.description}
          </p>
        </div>

        {/* Info Cards Grid */}
        <div
          ref={cardsRef}
          className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {visitConfig.infoCards.map((card, i) => {
            const IconComponent = iconMap[card.icon];
            return (
              <div key={i} className="info-card p-8 border border-white/10 bg-white/5 backdrop-blur-sm hover:border-white/20 transition-all duration-300">
                {IconComponent && <IconComponent className="w-8 h-8 text-white/50 mb-6" strokeWidth={1.5} />}
                <h3 className="museo-headline text-white text-xl mb-3">{card.title}</h3>
                <div
                  className="museo-body text-white/60 text-sm"
                  dangerouslySetInnerHTML={{ __html: card.content }}
                />
              </div>
            );
          })}
        </div>

        {/* CTA */}
        {visitConfig.ctaText && (
          <div className="max-w-7xl mx-auto mt-16 text-center">
            <button
              data-cursor="hover"
              className="inline-flex items-center gap-3 px-10 py-4 bg-white text-[#050505] museo-label hover:bg-white/90 transition-transform active:scale-95 duration-300"
            >
              {visitConfig.ctaText}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Visit;
