import { useEffect, useRef, useCallback } from 'react';

export const useCustomCursor = () => {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const cursorPos = useRef({ x: 0, y: 0 });
  const rafId = useRef<number>(0);
  const isHovering = useRef(false);
  const lastMoveTime = useRef(Date.now());
  const magnetTarget = useRef<{ x: number, y: number } | null>(null);

  const animate = useCallback(() => {
    const now = Date.now();
    // Keep animating even if mouse hasn't moved recently for smooth spring settling
    if (now - lastMoveTime.current > 2000) {
      rafId.current = requestAnimationFrame(animate);
      return;
    }

    const targetX = magnetTarget.current ? magnetTarget.current.x : mousePos.current.x;
    const targetY = magnetTarget.current ? magnetTarget.current.y : mousePos.current.y;

    const dx = targetX - cursorPos.current.x;
    const dy = targetY - cursorPos.current.y;
    
    // Spring physics constants
    const speed = magnetTarget.current ? 0.25 : 0.15;
    
    cursorPos.current.x += dx * speed;
    cursorPos.current.y += dy * speed;

    if (cursorRef.current) {
      cursorRef.current.style.transform = `translate3d(${cursorPos.current.x}px, ${cursorPos.current.y}px, 0) translate(-50%, -50%)`;
      
      if (magnetTarget.current) {
        cursorRef.current.classList.add('magnetic');
      } else {
        cursorRef.current.classList.remove('magnetic');
      }
    }

    rafId.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    if (isTouchDevice) return;

    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);
    cursorRef.current = cursor;

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      lastMoveTime.current = Date.now();

      // Check for magnetic pull
      const target = e.target as HTMLElement;
      const interactive = target.closest('a, button, [data-cursor="hover"]');
      
      if (interactive) {
        const rect = interactive.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Only trigger magnetic pull if very close or already hovering
        const dist = Math.sqrt(Math.pow(e.clientX - centerX, 2) + Math.pow(e.clientY - centerY, 2));
        if (dist < 60) {
          magnetTarget.current = { x: centerX, y: centerY };
        } else {
          magnetTarget.current = null;
        }
      } else {
        magnetTarget.current = null;
      }
    };

    const handleMouseEnter = (e: Event) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.closest('a') ||
        target.closest('button') ||
        target.dataset.cursor === 'hover'
      ) {
        isHovering.current = true;
        cursor.classList.add('hover');
      }
    };

    const handleMouseLeave = () => {
      isHovering.current = false;
      magnetTarget.current = null;
      cursor.classList.remove('hover');
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseEnter, { passive: true });
    document.addEventListener('mouseout', handleMouseLeave, { passive: true });

    rafId.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseEnter);
      document.removeEventListener('mouseout', handleMouseLeave);
      cancelAnimationFrame(rafId.current);
      cursor.remove();
    };
  }, [animate]);
};

export default useCustomCursor;
