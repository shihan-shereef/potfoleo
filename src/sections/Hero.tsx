import { useEffect, useRef, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { heroConfig } from '../config';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls, Center, Html } from '@react-three/drei';
import * as THREE from 'three';
import ErrorBoundary from '../components/ErrorBoundary';
import LightRays from '../components/LightRays';

const HeroModel = ({ url, rotationRef }: { url: string; rotationRef: React.MutableRefObject<number> }) => {
  const { scene } = useGLTF(url);
  const meshRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        rotationRef.current,
        0.05
      );
    }
  });

  return (
    <group ref={meshRef}>
      <ambientLight intensity={1.5} />
      <pointLight position={[5, 10, 5]} intensity={2} />
      <Center>
        <primitive object={scene} scale={[1.8, 1.8, 1.8]} />
      </Center>
    </group>
  );
};

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const statueRef = useRef<HTMLDivElement>(null);
  const leftTextRef = useRef<HTMLDivElement>(null);
  const rightTextRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const triggersRef = useRef<ScrollTrigger[]>([]);
  const modelRotationRef = useRef<number>(0);

  if (!heroConfig.brandLeft && !heroConfig.brandRight) return null;

  useEffect(() => {
    const section = sectionRef.current;
    const statue = statueRef.current;
    const leftText = leftTextRef.current;
    const rightText = rightTextRef.current;
    const nav = navRef.current;
    const badge = badgeRef.current;
    const bottom = bottomRef.current;

    if (!section || !statue || !leftText || !rightText || !nav || !badge || !bottom) return;

    // Set initial states
    gsap.set([leftText, rightText], { opacity: 0, y: 60 });
    gsap.set(statue, { opacity: 0, scale: 1.08, y: 40 });
    gsap.set(nav, { opacity: 0, y: -20 });
    gsap.set(badge, { opacity: 0, y: 20 });
    gsap.set(bottom, { opacity: 0 });

    // Entrance timeline
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      delay: 0.3,
    });

    tl.to(statue, { opacity: 1, scale: 1, y: 0, duration: 1.4 })
      .to(leftText, { opacity: 1, y: 0, duration: 1 }, '-=1')
      .to(rightText, { opacity: 1, y: 0, duration: 1 }, '-=0.85')
      .to(nav, { opacity: 1, y: 0, duration: 0.7 }, '-=0.7')
      .to(badge, { opacity: 1, y: 0, duration: 0.6 }, '-=0.5')
      .to(bottom, { opacity: 1, duration: 0.5 }, '-=0.3');

    // Scroll parallax with 3D character rotation
    const scrollTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom top',
      scrub: 0.6,
      onUpdate: (self) => {
        const p = self.progress;
        
        // Parallax movement
        gsap.set(statue, { y: p * 120 });
        gsap.set(leftText, { y: p * 200, x: p * -60 });
        gsap.set(rightText, { y: p * 180, x: p * 60 });
        gsap.set(badge, { y: p * 80 });
        
        // Rotate 3D Model on scroll
        modelRotationRef.current = p * Math.PI * 2;
      },
    });
    triggersRef.current.push(scrollTrigger);

    return () => {
      triggersRef.current.forEach((t) => t.kill());
      triggersRef.current = [];
      tl.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#050505]"
    >
      <div className="absolute inset-0 z-0 pointer-events-none">
        <LightRays
          raysOrigin="top-center"
          raysColor="#ffffff"
          raysSpeed={0.5}
          lightSpread={1}
          rayLength={2}
          pulsating={false}
          fadeDistance={1}
          saturation={1}
          followMouse
          mouseInfluence={0.1}
          noiseAmount={0}
          distortion={0}
        />
      </div>
      
      {/* Dark overlay for contrast */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none z-[1]" />

      {/* Navigation */}
      <nav
        ref={navRef}
        className="absolute top-0 left-0 w-full z-50 px-8 lg:px-16 py-6 flex items-center justify-between will-change-transform"
      >
        <div className="museo-label text-white/70">{heroConfig.brandLeft} {heroConfig.brandRight}</div>
        <div className="flex items-center gap-8">
          {heroConfig.navLinks.map((link, i) => (
            <a key={i} href={link.href} className="museo-label text-white/70 hover:text-white transition-colors">{link.label}</a>
          ))}
        </div>
      </nav>

      {/* Main hero content — 3-column: text | statue | text */}
      <div className="relative z-10 flex items-center justify-center h-full px-6 lg:px-12">
        {/* Left text block */}
        <div
          ref={leftTextRef}
          className="flex flex-col items-end text-right flex-1 pr-6 lg:pr-12 will-change-transform"
        >
          <h1 className="museo-headline text-white text-[11vw] md:text-[9vw] lg:text-[7vw] leading-[0.85]">
            {heroConfig.brandLeft}
          </h1>
          <p className="museo-body text-white/60 text-sm md:text-base max-w-[240px] mt-6">
            {heroConfig.tagline}
          </p>
          <div className="flex items-center gap-4 mt-6">
            {heroConfig.socialLinks.map((link, i) => (
              <a key={i} href={link.href} className="museo-label text-white/40 hover:text-white transition-colors text-[10px]" data-cursor="hover">{link.label}</a>
            ))}
          </div>
        </div>

        {/* Center 3D Character with rotation */}
        <div
          ref={statueRef}
          className="relative flex-shrink-0 w-[36vw] md:w-[30vw] lg:w-[26vw] max-w-[480px] will-change-transform z-20"
        >
          {/* Badge above character */}
          <div
            ref={badgeRef}
            className="absolute -top-10 left-1/2 -translate-x-1/2 museo-label text-white/50 text-[10px] whitespace-nowrap will-change-transform z-30"
          >
            {heroConfig.badge}
          </div>
          
          {/* Transparent structural spacer to retain exactly the original layout size without clipping */}
          <div className="w-full aspect-[2/3]" />

          {/* Oversized absolute canvas to allow the 3D model to render outside the original box without masking cuts */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] cursor-grab active:cursor-grabbing pointer-events-auto">
            <ErrorBoundary 
              name="Hero Character"
              fallback={
                <div className="w-full h-full flex items-center justify-center">
                  <img 
                    src={heroConfig.heroImage} 
                    alt={heroConfig.heroImageAlt} 
                    className="w-1/2 h-auto opacity-80"
                  />
                </div>
              }
            >
                <Canvas 
                  camera={{ position: [0, 0, 5], fov: 45 }} 
                  gl={{ 
                    alpha: true, 
                    antialias: false, 
                    powerPreference: 'high-performance',
                    stencil: false,
                    depth: true
                  }}
                >
                  <ambientLight intensity={1} />
                  <Suspense fallback={<Html center className="text-white/30 text-[10px] museo-label tracking-widest uppercase whitespace-nowrap">Initialising 3D Scene...</Html>}>
                    <HeroModel url="/models/teddy.glb" rotationRef={modelRotationRef} />
                  </Suspense>
                  <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2 + 0.2} minPolarAngle={Math.PI / 2 - 0.2} />
                </Canvas>
            </ErrorBoundary>
          </div>
        </div>

        {/* Right text block */}
        <div
          ref={rightTextRef}
          className="flex flex-col items-start text-left flex-1 pl-6 lg:pl-12 will-change-transform"
        >
          <h1 className="museo-headline text-white text-[11vw] md:text-[9vw] lg:text-[7vw] leading-[0.85]">
            {heroConfig.brandRight}
          </h1>
          <p className="museo-label text-white/40 mt-6 text-[10px]">{heroConfig.since}</p>
          {heroConfig.email && (
            <a
              href={`mailto:${heroConfig.email}`}
              className="museo-label text-white/40 hover:text-white transition-colors text-[10px] mt-4"
              data-cursor="hover"
            >
              {heroConfig.email}
            </a>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div
        ref={bottomRef}
        className="absolute bottom-0 left-0 w-full z-20 px-8 lg:px-16 py-5 flex items-center justify-between border-t border-white/10"
      >
        <p className="museo-label text-white/30 text-[10px]">{heroConfig.scrollText}</p>
        <p className="museo-label text-white/30 text-[10px]">{heroConfig.copyrightText}</p>
      </div>
    </section>
  );
};

useGLTF.preload('/models/teddy.glb');

export default Hero;
