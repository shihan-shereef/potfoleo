import { useEffect, useRef, useState, useMemo, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { aboutConfig } from '../config';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useAnimations, useGLTF, Stage, Center } from '@react-three/drei';
import * as THREE from 'three';

// Preload the primary model
useGLTF.preload('/models/breakdance/model.glb');

const BreakdanceModel = ({ onPointerDown }: { onPointerDown?: () => void }) => {
  const { scene, animations } = useGLTF('/models/breakdance/model.glb');
  // Clone the scene so it survives unmount/remount without going blank
  const clonedScene = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const animName = Object.keys(actions).find(n => n.toLowerCase().includes('idle')) || Object.keys(actions).find(n => n.toLowerCase().includes('dance')) || Object.keys(actions)[0];
      actions[animName]?.reset().fadeIn(0.5).play();
    }
  }, [actions]);

  return (
    <primitive 
      object={clonedScene} 
      ref={groupRef} 
      dispose={null} 
      onPointerDown={() => {
        onPointerDown?.();
      }}
    />
  );
};

gsap.registerPlugin(ScrollTrigger);

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const triggersRef = useRef<ScrollTrigger[]>([]);
  const [tapCount, setTapCount] = useState(0);
  const [showGlow, setShowGlow] = useState(false);

  const playWow = () => {
    setShowGlow(true);
    setTimeout(() => setShowGlow(false), 800);
    
    if (tapCount % 4 === 0) {
      const audio = new Audio('/audio/wow.mp3');
      audio.play().catch(err => console.error("Audio playback failed:", err));
    }
    setTapCount(prev => prev + 1);
  };

  if (!aboutConfig.headline) return null;

  useEffect(() => {
    const section = sectionRef.current;
    const text = textRef.current;
    const gallery = galleryRef.current;
    const stats = statsRef.current;

    if (!section || !text || !gallery || !stats) return;

    // Text reveal
    const textElements = text.querySelectorAll('.reveal-text');
    textElements.forEach((el) => {
      gsap.set(el, { opacity: 0, y: 50 });
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => {
          gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' });
        },
      });
      triggersRef.current.push(trigger);
    });

    // Gallery column parallax
    const columns = gallery.querySelectorAll<HTMLElement>('.gallery-col');
    columns.forEach((col) => {
      const speed = parseFloat(col.dataset.speed || '0');
      const trigger = ScrollTrigger.create({
        trigger: gallery,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.5,
        onUpdate: (self) => {
          gsap.set(col, { y: self.progress * speed });
        },
      });
      triggersRef.current.push(trigger);
    });

    // Gallery images reveal
    const imgWraps = gallery.querySelectorAll<HTMLElement>('.gallery-img-wrap');
    imgWraps.forEach((wrap) => {
      const offset = parseFloat(wrap.dataset.offset || '0');
      gsap.set(wrap, { opacity: 0.4, y: offset });

      const trigger = ScrollTrigger.create({
        trigger: wrap,
        start: 'top 92%',
        end: 'top 40%',
        scrub: 0.6,
        onUpdate: (self) => {
          const progress = self.progress;
          gsap.set(wrap, {
            opacity: 0.4 + progress * 0.6,
            y: offset * (1 - progress),
          });
        },
      });
      triggersRef.current.push(trigger);
    });

    // Stats reveal
    const statItems = stats.querySelectorAll('.stat-item');
    statItems.forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 40 });
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        onEnter: () => {
          gsap.to(el, {
            opacity: 1, y: 0, duration: 0.8,
            delay: i * 0.1, ease: 'power3.out',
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

  // Split gallery images
  const col1Images = aboutConfig.galleryImages.filter((_, i) => i % 3 === 0);
  const col2Images = aboutConfig.galleryImages.filter((_, i) => i % 3 === 1);
  const col3Images = aboutConfig.galleryImages.filter((_, i) => i % 3 === 2);

  return (
    <section id="about" ref={sectionRef} className="relative w-full bg-[#050505]">
      {/* Section Header */}
      <div ref={textRef} className="max-w-6xl mx-auto pt-32 pb-20 px-8 lg:px-16">
        <p className="reveal-text museo-label text-white/50 mb-6">{aboutConfig.label}</p>
        <h2 className="reveal-text museo-headline text-white text-4xl md:text-5xl lg:text-7xl mb-4">{aboutConfig.headline}</h2>
        <p className="reveal-text museo-body text-white/60 text-lg md:text-xl max-w-2xl">{aboutConfig.description}</p>
      </div>

      {/* Gallery */}
      <div className="overflow-hidden">
        <div ref={galleryRef} className="relative max-w-7xl mx-auto px-4 lg:px-8 pb-16">
          <div className="grid grid-cols-3 gap-4 lg:gap-5">
            <div className="gallery-col space-y-4 lg:space-y-5" data-speed="-80">
              {col1Images.map((img, i) => (
                <div key={i} className="gallery-img-wrap overflow-hidden" data-offset={i === 0 ? "60" : "120"}>
                  <img src={img.src} alt={img.alt} className="w-full h-auto object-cover" style={{ aspectRatio: i === 0 ? '3/4' : '4/5' }} />
                  <p className="museo-label text-white/25 mt-3 text-[10px]">{img.label}</p>
                </div>
              ))}
            </div>
            <div className="gallery-col space-y-4 lg:space-y-5 pt-20 lg:pt-32" data-speed="100">
              {col2Images.map((img, i) => (
                <div key={i} className="gallery-img-wrap overflow-hidden" data-offset={i === 0 ? "80" : "160"}>
                  <img src={img.src} alt={img.alt} className="w-full h-auto object-cover" style={{ aspectRatio: '3/4' }} />
                  <p className="museo-label text-white/25 mt-3 text-[10px]">{img.label}</p>
                </div>
              ))}
            </div>
            <div className="gallery-col space-y-4 lg:space-y-5" data-speed="-120">
              {col3Images.map((img, i) => (
                <div key={i} className="gallery-img-wrap overflow-hidden" data-offset={i === 0 ? "40" : "140"}>
                  <img src={img.src} alt={img.alt} className="w-full h-auto object-cover" style={{ aspectRatio: i === 0 ? '4/5' : '3/4' }} />
                  <p className="museo-label text-white/25 mt-3 text-[10px]">{img.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {aboutConfig.stats.length > 0 && (
        <div ref={statsRef} className="relative z-10 max-w-7xl mx-auto px-8 lg:px-16 pt-24 pb-8 bg-[#050505]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-white/10 pt-12">
            {aboutConfig.stats.map((stat, i) => (
              <div key={i} className="stat-item">
                <p className="museo-headline text-white text-4xl md:text-5xl mb-2">{stat.value}</p>
                <p className="museo-label text-white/40">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Side-by-side Layout: 3D Character and Description */}
      <div className="relative z-10 max-w-7xl mx-auto px-8 lg:px-16 pt-0 pb-12 bg-[#050505]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-center">
          <div 
            className="md:col-span-5 h-[350px] md:h-[500px] relative overflow-hidden rounded-xl cursor-pointer active:scale-[0.98] transition-transform"
            onClick={playWow}
          >
            <div className="absolute inset-0 z-10 w-full h-full">
              <Canvas 
                camera={{ position: [0, 2, 12], fov: 45 }} 
                gl={{ 
                  alpha: true, 
                  antialias: false, 
                  powerPreference: 'high-performance',
                  stencil: false,
                  depth: true
                }} 
                shadows
              >
                <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center text-white/30 text-[10px] museo-label uppercase tracking-widest">Preparing Avatar...</div>}>
                  <Stage environment="city" intensity={0.6} adjustCamera={1.2} shadows={{ type: 'contact', opacity: 0.5, blur: 3 }}>
                    <group position={[0, -1, 0]}>
                      <Center scale={0.4}>
                        <BreakdanceModel onPointerDown={playWow} />
                      </Center>
                    </group>
                  </Stage>
                </Suspense>
                <OrbitControls 
                  enableZoom={false} 
                  enablePan={false} 
                  autoRotate={true}
                  autoRotateSpeed={2}
                  enableDamping={true}
                  dampingFactor={0.05}
                  rotateSpeed={0.8}
                />
              </Canvas>
            </div>
            
            {/* Dynamic Interactive Glow */}
            <div className={`absolute inset-0 pointer-events-none transition-opacity duration-700 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15)_0%,transparent_70%)] ${showGlow ? 'opacity-100 scale-110' : 'opacity-0 scale-100'} transition-all`} />
          </div>

          <div className="md:col-span-7 md:pl-8">
            <p className="reveal-text museo-body text-white/50 text-base md:text-lg lg:text-xl leading-relaxed">
              {aboutConfig.bottomText}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
