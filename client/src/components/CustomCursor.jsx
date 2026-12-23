/**
 * @file CustomCursor.jsx
 * @description Smooth GPU-accelerated custom gold ring/dot cursor for fine-pointer desktop devices (disabled automatically on touch/admin screens).
 */
import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let isHovering = false;
    let dotScale = 1;
    let frameId;
    let isFinePointer = window.matchMedia?.('(pointer: fine)').matches;

    if (!isFinePointer) return undefined;

    const move = (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const updateHover = (event) => {
      const interactive = event.target?.closest?.('a, button, select, input, textarea, [role="button"]');
      isHovering = Boolean(interactive);
      ring.classList.toggle('is-hovering', isHovering);
      dot.classList.toggle('is-hovering', isHovering);
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      const targetScale = isHovering ? 1.35 : 1;
      dotScale += (targetScale - dotScale) * 0.22;
      dot.style.transform = `translate3d(${mouseX.toFixed(1)}px, ${mouseY.toFixed(1)}px, 0) scale(${dotScale.toFixed(3)})`;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      frameId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mouseover', updateHover, { passive: true });
    frameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', updateHover);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <>
      <span ref={ringRef} className="custom-cursor-ring" aria-hidden="true" />
      <span ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
    </>
  );
}
