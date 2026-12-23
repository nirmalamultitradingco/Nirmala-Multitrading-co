/**
 * @file ProductShowcaseArc.jsx
 * @description Interactive 3D Celestial Orbital Wheel and Curved Fan Arc product showcase with drag, keyboard navigation, and jitter-free hover effects.
 */
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { asset } from '../../api/axios.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function ProductShowcaseArc({
  title = 'All Export Food Products',
  subtitle = '100% Sortex-cleaned Indian spices, premium grains, pulses, and value-added food products ready for containerized ocean shipping.',
  watermark,
  products = [],
  defaultMode = 'wheel',
  autoRotateSeconds = 3.5,
  showcaseBadge = 'FEATURED FOOD SHOWCASE',
}) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Mode: 'wheel' (3D Orbital Spin Wheel) or 'arc' (Curved Fan Arc)
  const [viewMode, setViewMode] = useState(defaultMode || 'wheel');

  useEffect(() => {
    if (defaultMode && (defaultMode === 'wheel' || defaultMode === 'arc')) {
      setViewMode(defaultMode);
    }
  }, [defaultMode]);

  // Only show real products (no stale hardcoded uploads or unrelated images)
  const showcaseItems = useMemo(
    () => (Array.isArray(products) ? products.filter(Boolean) : []),
    [products]
  );
  const totalItems = showcaseItems.length;

  // Responsive viewport width (debounced lightly via rAF)
  const [screenWidth, setScreenWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );
  const isMobile = screenWidth < 640;
  const isTablet = screenWidth >= 640 && screenWidth < 1024;
  const isSmallMobile = screenWidth < 420;

  useEffect(() => {
    let rafId = null;
    const handleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setScreenWidth(window.innerWidth);
      });
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Dynamic Watermark
  const watermarkText = useMemo(() => {
    const raw = watermark || title || '';
    const lower = raw.toLowerCase();
    if (lower.includes('farali')) return 'FARALI';
    if (lower.includes('spice')) return 'SPICES';
    if (lower.includes('grain') || lower.includes('pulse') || lower.includes('rice')) return 'GRAINS';
    if (lower.includes('tea') || lower.includes('coffee')) return 'TEA & COFFEE';
    if (lower.includes('snack')) return 'SNACKS';
    if (lower.includes('dry') || lower.includes('nut') || lower.includes('fruit')) return 'DRY FRUITS';
    if (lower.includes('biscuit') || lower.includes('bakery')) return 'BAKERY';
    if (lower.includes('beverage')) return 'BEVERAGES';
    if (lower.includes('frozen')) return 'FROZEN';
    if (lower.includes('all') || lower.includes('food') || lower.includes('commodit') || lower.includes('agro'))
      return 'FOOD PRODUCTS';
    return raw.toUpperCase() || 'FOOD PRODUCTS';
  }, [watermark, title]);

  // =============================================================
  // 1. CURVED FAN ARC (MODE 1)
  // =============================================================
  const [arcCenterIndex, setArcCenterIndex] = useState(0);
  const [isArcSpinning, setIsArcSpinning] = useState(true);
  const [isArcHovered, setIsArcHovered] = useState(false);

  useEffect(() => {
    if (viewMode !== 'arc' || !isArcSpinning || isArcHovered || totalItems <= 1) return undefined;
    const intervalTime = Math.max(2200, Number(autoRotateSeconds || 3.5) * 1000);
    const interval = setInterval(() => {
      setArcCenterIndex((prev) => (prev + 1) % totalItems);
    }, intervalTime);
    return () => clearInterval(interval);
  }, [viewMode, isArcSpinning, isArcHovered, totalItems, autoRotateSeconds]);

  const rotateArc = useCallback(
    (direction) => {
      if (totalItems <= 1) return;
      setArcCenterIndex((prev) =>
        direction === 'next' ? (prev + 1) % totalItems : (prev - 1 + totalItems) % totalItems
      );
    },
    [totalItems]
  );

  const arcSlotConfigs = useMemo(() => {
    if (totalItems <= 1) {
      return [{ slotOffset: 0, rotate: 0, translateY: -6, scale: 1.06, zIndex: 30, opacity: 1, isCenter: true }];
    }
    if (totalItems === 2) {
      return [
        { slotOffset: 0, rotate: 0, translateY: -6, scale: 1.06, zIndex: 30, opacity: 1, isCenter: true },
        { slotOffset: 1, rotate: 10, translateY: 14, scale: 0.92, zIndex: 15, opacity: 0.9, isCenter: false },
      ];
    }
    return [
      { slotOffset: -2, rotate: -18, translateY: 32, scale: 0.82, zIndex: 5, opacity: 0.82, isCenter: false },
      { slotOffset: -1, rotate: -9, translateY: 12, scale: 0.93, zIndex: 15, opacity: 0.95, isCenter: false },
      { slotOffset: 0, rotate: 0, translateY: -8, scale: 1.06, zIndex: 30, opacity: 1, isCenter: true },
      { slotOffset: 1, rotate: 9, translateY: 12, scale: 0.93, zIndex: 15, opacity: 0.95, isCenter: false },
      { slotOffset: 2, rotate: 18, translateY: 32, scale: 0.82, zIndex: 5, opacity: 0.82, isCenter: false },
    ];
  }, [totalItems]);

  // =============================================================
  // 2. PRECISION 3D CELESTIAL ORBITAL WHEEL (MODE 2)
  // =============================================================
  const [activeIndex, setActiveIndex] = useState(0);
  const [isWheelAutoSpinning, setIsWheelAutoSpinning] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredCardIdx, setHoveredCardIdx] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [progress, setProgress] = useState(0);

  const stageRef = useRef(null);
  const dragStartXRef = useRef(0);
  const dragCurrentOffsetRef = useRef(0);
  const dragDistancePxRef = useRef(0);
  const wheelLockRef = useRef(false);

  const autoRotateMs = Math.max(2500, Number(autoRotateSeconds || 3.5) * 1000);

  // Reset cleanly when category or product list changes
  useEffect(() => {
    setActiveIndex(0);
    setArcCenterIndex(0);
    setProgress(0);
    setHoveredCardIdx(null);
  }, [title, totalItems]);

  // Auto-rotation timer paused accurately on hover or drag
  useEffect(() => {
    if (viewMode !== 'wheel' || !isWheelAutoSpinning || isHovered || isDragging || totalItems <= 1) {
      return undefined;
    }

    const stepMs = 50;
    const increment = (stepMs / autoRotateMs) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          setActiveIndex((current) => current + 1);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => clearInterval(timer);
  }, [viewMode, isWheelAutoSpinning, isHovered, isDragging, autoRotateMs, totalItems]);

  const normalizedIndex = useMemo(() => {
    if (totalItems === 0) return 0;
    return ((activeIndex % totalItems) + totalItems) % totalItems;
  }, [activeIndex, totalItems]);

  const rotateWheelNext = useCallback(() => {
    if (totalItems <= 1) return;
    setActiveIndex((prev) => prev + 1);
    setProgress(0);
  }, [totalItems]);

  const rotateWheelPrev = useCallback(() => {
    if (totalItems <= 1) return;
    setActiveIndex((prev) => prev - 1);
    setProgress(0);
  }, [totalItems]);

  const jumpToIndex = useCallback(
    (targetOriginalIndex) => {
      if (totalItems <= 1) return;
      setActiveIndex((current) => {
        const currentNorm = ((current % totalItems) + totalItems) % totalItems;
        let diff = targetOriginalIndex - currentNorm;
        if (diff > totalItems / 2) diff -= totalItems;
        if (diff < -totalItems / 2) diff += totalItems;
        return current + diff;
      });
      setProgress(0);
    },
    [totalItems]
  );

  // Unified Pointer Drag Handlers (mouse + touch + stylus)
  const handlePointerDown = (e) => {
    if (totalItems <= 1) return;
    // Ignore drag initiation on buttons so clicks stay crisp
    if (e.target.closest('button')) return;
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    dragCurrentOffsetRef.current = 0;
    dragDistancePxRef.current = 0;
    setDragOffset(0);
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch (_) {}
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartXRef.current;
    dragDistancePxRef.current = Math.max(dragDistancePxRef.current, Math.abs(deltaX));
    const pxPerStep = isMobile ? 160 : isTablet ? 210 : 240;
    const unitOffset = Math.max(-2.4, Math.min(2.4, -deltaX / pxPerStep));
    dragCurrentOffsetRef.current = unitOffset;
    setDragOffset(unitOffset);
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch (_) {}

    const offset = dragCurrentOffsetRef.current;
    if (Math.abs(offset) > 0.22) {
      const stepChange = Math.round(offset);
      setActiveIndex((prev) => prev + (stepChange === 0 ? (offset > 0 ? 1 : -1) : stepChange));
    }
    setDragOffset(0);
    dragCurrentOffsetRef.current = 0;
    setProgress(0);
  };

  // Horizontal trackpad / shift-scroll support without hijacking normal page scroll
  const handleWheel = (e) => {
    if (totalItems <= 1) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
      e.preventDefault();
      if (wheelLockRef.current) return;
      wheelLockRef.current = true;
      if (e.deltaX > 0) rotateWheelNext();
      else rotateWheelPrev();
      window.setTimeout(() => {
        wheelLockRef.current = false;
      }, 280);
    }
  };

  // Keyboard navigation when focused
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      viewMode === 'wheel' ? rotateWheelNext() : rotateArc('next');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      viewMode === 'wheel' ? rotateWheelPrev() : rotateArc('prev');
    }
  };

  // Accurate Elliptical 3D Orbital Geometry
  // Shows at most ±2.6 slots in the front hemisphere so cards NEVER overlap
  // regardless of whether there are 3, 6, 12, or 36 products.
  const visibleCards = useMemo(() => {
    if (totalItems === 0) return [];

    const currentVirtualPos = activeIndex + dragOffset;
    const radiusX = isSmallMobile ? 128 : isMobile ? 160 : isTablet ? 275 : 370;
    const radiusZ = isSmallMobile ? 95 : isMobile ? 120 : isTablet ? 185 : 230;
    const maxVisibleDist = isMobile ? 1.85 : 2.65;
    // Fixed perceptual angle per slot keeps spacing IDENTICAL for 4, 8, or 36 items!
    const slotAngleRad = isMobile ? (38 * Math.PI) / 180 : (34 * Math.PI) / 180;

    return showcaseItems
      .map((item, index) => {
        let dist = index - (((currentVirtualPos % totalItems) + totalItems) % totalItems);
        while (dist > totalItems / 2) dist -= totalItems;
        while (dist < -totalItems / 2) dist += totalItems;

        const absDist = Math.abs(dist);
        if (absDist > maxVisibleDist + 0.5) return null;

        const angle = dist * slotAngleRad;
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);

        // Accurate orbital position
        const x = Number((sin * radiusX).toFixed(2));
        // Gentle parabolic drop for outer cards creates a realistic turntable horizon
        const y = Number((Math.min(absDist, 2.5) * (isMobile ? 10 : 12)).toFixed(2));
        const z = Number(((cos - 1) * radiusZ).toFixed(2));

        // Subtle, anatomically comfortable card tilt facing inward toward viewer
        const rotY = Number((-sin * 26).toFixed(2));

        // Smooth depth-based scale & opacity curves
        const depthT = Math.max(0, Math.min(1, 1 - absDist / (maxVisibleDist + 0.35)));
        const baseScale = isSmallMobile ? 0.68 : isMobile ? 0.72 : 0.74;
        const scale = Number((baseScale + Math.pow(depthT, 1.3) * (isMobile ? 0.28 : 0.30)).toFixed(3));
        const opacity = Number(
          (absDist > maxVisibleDist ? 0 : Math.pow(Math.max(0, 1 - absDist / (maxVisibleDist + 0.25)), 0.85)).toFixed(3)
        );

        const zIndex = Math.round(100 - absDist * 20);
        const isCenter = absDist < 0.4;
        const isLeft = dist <= -0.4 && dist > -1.5;
        const isRight = dist >= 0.4 && dist < 1.5;

        return {
          item,
          originalIndex: index,
          dist,
          absDist,
          x,
          y,
          z,
          rotY,
          scale,
          opacity,
          zIndex,
          isCenter,
          isLeft,
          isRight,
        };
      })
      .filter(Boolean);
  }, [showcaseItems, totalItems, activeIndex, dragOffset, isMobile, isSmallMobile, isTablet]);

  // Empty-state (when no products are returned yet — never displays stale/unrelated images)
  if (totalItems === 0) {
    return (
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#f8f6f0] via-[#faf8f4] to-[#f4eee2] dark:from-[#0d1611] dark:via-[#132019] dark:to-[#0d1611] py-14 px-6 border border-[#e8e2d5] dark:border-line text-center">
        <div className="mx-auto max-w-md space-y-4">
          <div className="mx-auto h-20 w-20 rounded-full bg-white p-2 shadow-md ring-2 ring-gold/30 flex items-center justify-center">
            <img src="/NMC logo.png" alt="Nirmala Multi Trading Co." className="h-full w-full object-contain" />
          </div>
          <h2 className="font-display text-2xl font-black text-[#16382b] dark:text-paper">{title}</h2>
          <p className="text-sm text-ink/65 dark:text-paper/65">
            Our curated product catalogue is loading. Explore our categories below or contact our export desk.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#f8f6f0] via-[#faf8f4] to-[#f4eee2] dark:from-[#0d1611] dark:via-[#132019] dark:to-[#0d1611] py-12 sm:py-16 px-4 sm:px-8 border border-[#e8e2d5] dark:border-line shadow-[0_12px_45px_rgb(22,56,43,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={title}
    >
      {/* Background Watermark Text */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display font-black text-transparent select-none uppercase tracking-wider"
        style={{
          fontSize: 'clamp(3.6rem, 11vw, 11rem)',
          WebkitTextStroke: '2px rgba(22, 56, 43, 0.04)',
          lineHeight: 1,
        }}
        aria-hidden="true"
      >
        {watermarkText}
      </div>

      {/* Top Header & Mode Toggle Switch */}
      <div className="relative z-10 mx-auto max-w-3xl text-center">
        {showcaseBadge && (
          <div className="inline-flex items-center gap-2 mb-2.5">
            <span className="h-1.5 w-6 rounded-full bg-gold" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#16382b] dark:text-gold">
              {showcaseBadge}
            </span>
            <span className="h-1.5 w-6 rounded-full bg-gold" />
          </div>
        )}

        {title && (
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#16382b] dark:text-paper">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="mt-2.5 text-xs sm:text-sm md:text-base text-ink/75 dark:text-paper/75 max-w-xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}

        {/* View Switcher */}
        <div className="mt-5 inline-flex items-center rounded-full bg-white/95 dark:bg-[#132019]/95 p-1 border border-line/70 dark:border-line shadow-sm backdrop-blur">
          <button
            type="button"
            onClick={() => setViewMode('wheel')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'wheel'
                ? 'bg-[#16382b] dark:bg-gold text-gold dark:text-[#0d1611] shadow-sm font-extrabold'
                : 'text-ink/65 dark:text-paper/70 hover:text-ink dark:hover:text-paper'
            }`}
          >
            <span>🎡</span>
            <span>{t('spinWheel') || '3D Celestial Orbital Wheel'}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('arc')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'arc'
                ? 'bg-[#16382b] dark:bg-gold text-gold dark:text-[#0d1611] shadow-sm font-extrabold'
                : 'text-ink/65 dark:text-paper/70 hover:text-ink dark:hover:text-paper'
            }`}
          >
            <span>🌸</span>
            <span>{t('curvedFanArc') || 'Curved Fan Arc'}</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* VIEW 1: PRECISION 3D CELESTIAL ORBITAL WHEEL                 */}
      {/* ============================================================ */}
      {viewMode === 'wheel' && (
        <div
          ref={stageRef}
          className="relative z-10 mt-8 sm:mt-12 flex flex-col items-center select-none touch-pan-y"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            setHoveredCardIdx(null);
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
        >
          {/* 3D Exhibition Stage */}
          <div
            className={`relative h-[400px] sm:h-[470px] w-full max-w-6xl flex items-center justify-center overflow-visible ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{
              perspective: isMobile ? '1050px' : '1400px',
              perspectiveOrigin: '50% 46%',
            }}
          >
            {/* Precision Calibration Pedestal (Floor Base) */}
            <div
              className="pointer-events-none absolute bottom-3 sm:bottom-5 w-72 sm:w-[540px] h-28 sm:h-40 rounded-full border border-gold/45 shadow-[0_0_70px_rgba(198,145,46,0.22)] flex items-center justify-center"
              style={{
                transform: 'rotateX(77deg)',
                background:
                  'radial-gradient(ellipse at center, rgba(198,145,46,0.22) 0%, rgba(22,56,43,0.08) 52%, transparent 80%)',
              }}
              aria-hidden="true"
            >
              <div className="w-52 sm:w-[360px] h-52 sm:h-[360px] rounded-full border border-dashed border-gold/55 animate-[spin_44s_linear_infinite]" />
              <div className="absolute w-32 sm:w-52 h-32 sm:h-52 rounded-full border border-gold/35 animate-[spin_28s_linear_infinite_reverse]" />
              <div className="absolute w-3 h-3 rounded-full bg-gold/60 shadow-[0_0_16px_rgba(198,145,46,0.8)]" />
            </div>

            {/* Orbiting Cards — OUTER wrapper handles ONLY 3D orbit coordinates */}
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {visibleCards.map((slot) => {
                const { item, originalIndex, x, y, z, rotY, scale, opacity, zIndex, isCenter, isLeft, isRight } = slot;
                const isCardHovered = hoveredCardIdx === originalIndex;

                return (
                  <div
                    key={item._id || item.slug || `orbital-${originalIndex}`}
                    onMouseEnter={() => setHoveredCardIdx(originalIndex)}
                    onMouseLeave={() => setHoveredCardIdx((prev) => (prev === originalIndex ? null : prev))}
                    onClick={(e) => {
                      // Prevent accidental click after dragging
                      if (dragDistancePxRef.current > 8) {
                        e.preventDefault();
                        e.stopPropagation();
                        return;
                      }
                      if (!isCenter) {
                        e.stopPropagation();
                        jumpToIndex(originalIndex);
                      } else if (item.slug) {
                        navigate(`/product-details/${item.slug}`);
                      }
                    }}
                    style={{
                      transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotY}deg) scale(${scale})`,
                      zIndex: isCardHovered ? zIndex + 50 : zIndex,
                      opacity: isCardHovered ? 1 : opacity,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      willChange: 'transform, opacity',
                      transition: isDragging
                        ? 'none'
                        : 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
                      pointerEvents: opacity > 0.25 ? 'auto' : 'none',
                    }}
                    className="absolute flex items-center justify-center select-none"
                  >
                    {/* INNER wrapper handles ONLY hover lift, glow & sheen — ZERO conflict with 3D orbit! */}
                    <div
                      className={`group relative flex flex-col items-center rounded-3xl p-4 sm:p-5 w-52 sm:w-64 border cursor-pointer will-change-transform transition-all duration-300 ease-out overflow-hidden ${
                        isCenter
                          ? 'bg-white dark:bg-[#132019] border-gold/90 shadow-[0_24px_55px_rgba(22,56,43,0.22),0_0_0_3px_rgba(198,145,46,0.20)] hover:-translate-y-2 hover:scale-[1.035] hover:shadow-[0_32px_70px_rgba(22,56,43,0.28),0_0_0_3px_rgba(198,145,46,0.48),0_0_28px_rgba(198,145,46,0.22)]'
                          : 'bg-white/95 dark:bg-[#132019]/95 border-line/75 dark:border-line shadow-lg hover:-translate-y-1.5 hover:scale-[1.03] hover:border-gold/75 hover:shadow-[0_20px_45px_rgba(22,56,43,0.22),0_0_0_2px_rgba(198,145,46,0.35)]'
                      }`}
                    >
                      {/* Smooth Diagonal Sheen Sweep on Hover */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg] transition-transform duration-700 ease-out group-hover:translate-x-[180%] z-20"
                      />

                      {/* Top Pill / Position Tag */}
                      <div className="relative z-10 w-full flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider shrink-0 transition-colors ${
                            isCenter
                              ? 'bg-gold/25 text-[#16382b] dark:text-gold border border-gold/50'
                              : 'bg-line/40 dark:bg-white/10 text-ink/60 dark:text-paper/65 group-hover:bg-gold/20 group-hover:text-[#16382b]'
                          }`}
                        >
                          {isCenter ? '★ SPOTLIGHT' : isLeft ? '◀ PREV' : isRight ? 'NEXT ▶' : `#${originalIndex + 1}`}
                        </span>

                        <span className="text-[10px] font-mono text-ink/50 dark:text-paper/50 font-semibold truncate">
                          {item.segment?.name || item.category || watermarkText}
                        </span>
                      </div>

                      {/* Product Image Frame - Uniform 4:3 box with consistent inner margin */}
                      <div className="relative aspect-[4/3] w-full flex items-center justify-center overflow-hidden rounded-2xl bg-white dark:bg-[#0d1611] p-3 border border-line/50">
                        {item.image ? (
                          <img
                            src={asset(item.image)}
                            alt={item.name}
                            draggable={false}
                            className="h-full w-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-105"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/NMC logo.png';
                              e.currentTarget.className = 'h-full w-full object-contain p-5';
                            }}
                          />
                        ) : (
                          <img
                            src="/NMC logo.png"
                            alt={item.name}
                            draggable={false}
                            className="h-full w-full object-contain p-5 opacity-80"
                          />
                        )}

                        {/* Subtle Bottom Gradient Reveal on Hover */}
                        <div
                          className={`pointer-events-none absolute inset-0 bg-gradient-to-t transition-opacity duration-300 ${
                            isCenter
                              ? 'from-gold/20 via-transparent to-transparent opacity-100'
                              : 'from-[#16382b]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100'
                          }`}
                        />
                      </div>

                      {/* Product Info & Action */}
                      <div className="relative z-10 mt-3 text-center w-full">
                        <h4 className="font-display text-xs sm:text-sm font-bold text-ink dark:text-paper truncate leading-tight transition-colors group-hover:text-[#16382b] dark:group-hover:text-gold">
                          {item.name}
                        </h4>

                        {isCenter ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (item.slug) navigate(`/product-details/${item.slug}`);
                            }}
                            className="mt-2.5 inline-flex items-center justify-center gap-1.5 w-full rounded-xl py-2 text-xs font-bold transition-all duration-300 shadow-sm bg-[#16382b] dark:bg-gold text-gold dark:text-[#0d1611] hover:bg-[#1e4d3b] hover:shadow-md active:scale-[0.98]"
                          >
                            <span>{t('inspectSpec') || 'Inspect Spec'}</span>
                            <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              jumpToIndex(originalIndex);
                            }}
                            className="mt-2.5 inline-flex items-center justify-center gap-1.5 w-full rounded-xl py-2 text-[11px] font-bold transition-all duration-300 bg-line/40 dark:bg-white/10 text-ink/80 dark:text-paper/80 group-hover:bg-[#16382b] group-hover:text-gold"
                          >
                            <span>↻ Focus Product</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Jump Dot Indicators (when <= 12 items) */}
          {totalItems > 1 && totalItems <= 12 && (
            <div className="mt-1 flex items-center justify-center gap-1.5">
              {showcaseItems.map((it, idx) => {
                const active = idx === normalizedIndex;
                return (
                  <button
                    key={it._id || idx}
                    type="button"
                    onClick={() => jumpToIndex(idx)}
                    aria-label={`Show ${it.name}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      active ? 'w-6 bg-gold shadow-sm' : 'w-2 bg-ink/20 dark:bg-paper/25 hover:bg-gold/60'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Interactive Control HUD & Timer Ring */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={rotateWheelPrev}
              disabled={totalItems <= 1}
              className="h-10 w-10 rounded-full bg-white dark:bg-[#132019] border border-line dark:border-line text-ink dark:text-paper font-bold shadow-sm hover:bg-forest hover:text-gold hover:border-gold/50 transition flex items-center justify-center text-sm disabled:opacity-40"
              title="Rotate Left"
              aria-label="Spin previous"
            >
              ◀
            </button>

            <button
              type="button"
              onClick={() => setIsWheelAutoSpinning((prev) => !prev)}
              className="relative rounded-full bg-white dark:bg-[#132019] pl-3.5 pr-4 py-2 text-xs font-bold text-ink dark:text-paper border border-line dark:border-line shadow-sm hover:border-gold/60 transition flex items-center gap-2.5"
            >
              <div className="relative h-5 w-5 flex items-center justify-center">
                <svg className="h-5 w-5 -rotate-90" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" className="stroke-line/60" strokeWidth="2.5" fill="none" />
                  {isWheelAutoSpinning && !isHovered && !isDragging && (
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      className="stroke-gold transition-all duration-100 ease-linear"
                      strokeWidth="2.5"
                      strokeDasharray="56.5"
                      strokeDashoffset={56.5 - (56.5 * Math.min(100, progress)) / 100}
                      fill="none"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
                <span className="absolute text-[9px]">{isWheelAutoSpinning ? (isHovered ? '⏸' : '↻') : '▶'}</span>
              </div>

              <span>
                {isWheelAutoSpinning ? (isHovered ? 'Paused (Hovering)' : 'Auto-Spin Active') : 'Resume Auto-Spin'}
              </span>
            </button>

            <button
              type="button"
              onClick={rotateWheelNext}
              disabled={totalItems <= 1}
              className="h-10 w-10 rounded-full bg-white dark:bg-[#132019] border border-line dark:border-line text-ink dark:text-paper font-bold shadow-sm hover:bg-forest hover:text-gold hover:border-gold/50 transition flex items-center justify-center text-sm disabled:opacity-40"
              title="Rotate Right"
              aria-label="Spin next"
            >
              ▶
            </button>

            <span className="font-mono text-xs text-ink/65 dark:text-paper/70 bg-white/85 dark:bg-[#132019] px-3 py-2 rounded-full border border-line/60 shadow-sm flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-gold" />
              <span>
                {normalizedIndex + 1} / {totalItems}
              </span>
            </span>

            <span className="hidden sm:inline-block text-[11px] font-mono text-ink/45 dark:text-paper/45 ml-1">
              (Drag, click, or use ← → keys)
            </span>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* VIEW 2: CURVED FAN ARC (FIXED STABLE HOVER)                  */}
      {/* ============================================================ */}
      {viewMode === 'arc' && (
        <div
          className="relative z-10 mt-8 sm:mt-12 flex flex-col items-center select-none"
          onMouseEnter={() => setIsArcHovered(true)}
          onMouseLeave={() => setIsArcHovered(false)}
        >
          <div className="relative flex items-center justify-center min-h-[320px] sm:min-h-[390px] w-full max-w-5xl px-2">
            <div className="flex items-center justify-center gap-2 sm:gap-4 w-full">
              {arcSlotConfigs.map((cfg) => {
                if (isMobile && (cfg.slotOffset === -2 || cfg.slotOffset === 2)) return null;
                const itemIndex = (arcCenterIndex + cfg.slotOffset + totalItems * 10) % totalItems;
                const item = showcaseItems[itemIndex];
                if (!item) return null;

                const isCenter = cfg.isCenter;

                return (
                  <div
                    key={`${item._id || item.slug || itemIndex}-${cfg.slotOffset}`}
                    onClick={() => {
                      if (!isCenter) {
                        setArcCenterIndex(itemIndex);
                      } else if (item.slug) {
                        navigate(`/product-details/${item.slug}`);
                      }
                    }}
                    style={{
                      transform: `translate3d(0px, ${cfg.translateY}px, 0px) rotate(${cfg.rotate}deg) scale(${cfg.scale})`,
                      zIndex: cfg.zIndex,
                      opacity: cfg.opacity,
                      transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms ease',
                      willChange: 'transform, opacity',
                    }}
                    className="relative flex flex-col items-center cursor-pointer"
                  >
                    {/* INNER hover wrapper — zero conflict with arc transform! */}
                    <div className="group flex flex-col items-center transition-transform duration-300 ease-out hover:-translate-y-2 hover:scale-[1.05]">
                      <div
                        className={`relative h-44 w-32 sm:h-64 sm:w-44 overflow-hidden rounded-3xl transition-all duration-300 ${
                          isCenter
                            ? 'bg-white/95 dark:bg-[#132019] border-2 border-gold shadow-[0_20px_45px_rgba(22,56,43,0.22)] group-hover:shadow-[0_28px_60px_rgba(22,56,43,0.30),0_0_24px_rgba(198,145,46,0.25)]'
                            : 'bg-white/85 dark:bg-[#132019]/85 border border-line/65 dark:border-line shadow-md group-hover:border-gold/75 group-hover:shadow-xl'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg] transition-transform duration-700 ease-out group-hover:translate-x-[180%] z-20"
                        />

                        {isCenter && (
                          <div className="absolute top-2 inset-x-0 z-10 flex justify-center">
                            <span className="rounded-full bg-forest/90 dark:bg-gold/90 backdrop-blur px-3 py-0.5 font-mono text-[9px] font-bold text-gold dark:text-[#0d1611] uppercase tracking-wider shadow border border-gold/40">
                              ★ ACTIVE
                            </span>
                          </div>
                        )}

                        {item.image ? (
                          <img
                            src={asset(item.image)}
                            alt={item.name}
                            draggable={false}
                            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/NMC logo.png';
                              e.currentTarget.className = 'h-full w-full object-contain p-4';
                            }}
                          />
                        ) : (
                          <img
                            src="/NMC logo.png"
                            alt={item.name}
                            draggable={false}
                            className="h-full w-full object-contain p-4 opacity-80"
                          />
                        )}
                      </div>

                      <div
                        className={`mt-2.5 max-w-[160px] truncate rounded-full px-3 py-1 text-[11px] font-bold shadow-md border transition-all duration-300 ${
                          isCenter
                            ? 'bg-[#16382b] dark:bg-gold text-gold dark:text-[#0d1611] border-gold/40 opacity-100 font-extrabold'
                            : 'bg-white/95 dark:bg-[#132019] text-[#16382b] dark:text-gold border-line/60 dark:border-line opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {item.name} {isCenter && '→'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => rotateArc('prev')}
              disabled={totalItems <= 1}
              className="h-9 w-9 rounded-full bg-white dark:bg-[#132019] border border-line dark:border-line text-ink dark:text-paper font-bold shadow-sm hover:bg-forest hover:text-gold transition flex items-center justify-center text-xs disabled:opacity-40"
              aria-label="Rotate previous"
            >
              ◀
            </button>

            <button
              type="button"
              onClick={() => setIsArcSpinning((prev) => !prev)}
              className="rounded-full bg-white dark:bg-[#132019] px-3.5 py-1.5 text-xs font-bold text-ink dark:text-paper border border-line dark:border-line shadow-sm hover:border-gold/60 transition flex items-center gap-1.5"
            >
              <span>{isArcSpinning ? '⏸' : '▶'}</span>
              <span>{isArcSpinning ? 'Pause Auto-Rotation' : 'Resume Auto-Rotation'}</span>
            </button>

            <button
              type="button"
              onClick={() => rotateArc('next')}
              disabled={totalItems <= 1}
              className="h-9 w-9 rounded-full bg-white dark:bg-[#132019] border border-line dark:border-line text-ink dark:text-paper font-bold shadow-sm hover:bg-forest hover:text-gold transition flex items-center justify-center text-xs disabled:opacity-40"
              aria-label="Rotate next"
            >
              ▶
            </button>

            <span className="font-mono text-xs text-ink/55 dark:text-paper/65 bg-white/80 dark:bg-white/10 px-2.5 py-1 rounded-full border border-line/50 dark:border-line">
              {arcCenterIndex + 1} / {totalItems}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
