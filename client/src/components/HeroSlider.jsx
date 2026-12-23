/**
 * @file HeroSlider.jsx
 * @description Home hero showcase slider with preloaded synced foreground/background video layers, ambient NMC logo fallback, auto-rotation, and port beacon bar.
 */
import { useEffect, useState, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api, { asset } from '../api/axios.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { cleanVideoUrl, cleanImageUrl } from '../utils/mediaFilter.js';

const defaultHeroSlides = [
  {
    eyebrow: '⚓ MUNDRA & JNPT PORTS • 40+ COUNTRIES',
    title: 'India’s Finest Agro Harvests. Delivered to the World.',
    description:
      'Premier Indian merchant food exporter delivering Sortex-cleaned spices, grains, oil seeds, and snacks directly from certified farm clusters to international shelves.',
    chips: ['🚢 FCL & LCL Container Consolidation', '🔬 Lab MRL < 0.01 Tested', '🏷️ Custom Private Label (OEM)'],
    video: '',
    image: '',
    badge: 'SPICES & AGRO COMMODITIES',
    stat: '28+ MT',
    statLabel: 'Max 40ft HC Capacity',
    adTag: '01: Spices & Agro',
  },
  {
    eyebrow: '🏷️ PRIVATE LABELING & PACKAGING',
    title: 'Authentic Roasted Namkeen & Savory Snack Foods.',
    description:
      'Crispy Farali Chiwda, Roasted Makhana, Banana Wafers, and traditional Indian snacks packaged in multi-barrier nitrogen standup pouches.',
    chips: ['✨ Nitrogen Flush Freshness', '📦 Standup Barrier Pouches', '🌱 100% Non-GMO Purity'],
    video: '',
    image: '',
    badge: 'FARALI & SNACK FOODS',
    stat: '100%',
    statLabel: 'Retail Pouch Customization',
    adTag: '02: Savories',
  },
  {
    eyebrow: '🍃 ESTATE SOURCING & HARVESTS',
    title: 'Premium Estate Teas & Aromatic Coffee Beans.',
    description:
      'Direct sourcing of single-origin Assam & Darjeeling teas, Arabica & Robusta coffee beans, and natural botanical infusions for global distributors.',
    chips: ['☕ Single-Origin Arabica', '🍃 Estate Grown CTC Tea', '📦 Vacuum Foil Barrier Packs'],
    video: '',
    image: '',
    badge: 'TEA & BEVERAGES',
    stat: '48h',
    statLabel: 'Direct Mill Packaging',
    adTag: '03: Beverages',
  },
  {
    eyebrow: '🌐 GLOBAL CIF / FOB LOGISTICS',
    title: 'Precision Port Logistics with Zero Documentation Hassle.',
    description:
      'Direct ocean container bookings with complete customs phytosanitary clearance, fumigation certifications, and audit-ready Certificate of Origin.',
    chips: ['⚓ Mundra Port (INMUN1) Direct', '📜 APEDA & Spice Board Reg.', '⚖️ Flexible FOB / CIF / CFR Terms'],
    video: '',
    image: '',
    badge: 'PORT LOGISTICS & SHIPPING',
    stat: '40+',
    statLabel: 'Global Destination Ports',
    adTag: '04: Port Logistics',
  },
];

export default function HeroSlider({ heroContent }) {
  const { t } = useLanguage();
  const [slides, setSlides] = useState(defaultHeroSlides);
  const [heroConfig, setHeroConfig] = useState({
    primaryButtonText: 'Browse products',
    primaryButtonLink: '/products',
    secondaryButtonText: 'Get a quote',
    secondaryButtonLink: '/inquiry',
    livePortLabel: 'LIVE EXPORT PORT',
    apedaRegText: 'APEDA REG: 218903',
    spicesBoardText: 'SPICES BOARD OF INDIA',
  });
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [mediaErrors, setMediaErrors] = useState({});
  const videoRefs = useRef([]);
  const bgVideoRefs = useRef([]);
  const heroRef = useRef(null);

  // Sync muted state & play/pause active foreground + background videos cleanly without remounting
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === activeSlide) {
        vid.muted = isMuted;
        const p = vid.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        vid.pause();
        vid.muted = true;
      }
    });
    bgVideoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === activeSlide) {
        vid.muted = true;
        const p = vid.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [activeSlide, isMuted, slides.length]);

  // Turn off sound automatically when user scrolls away from the hero section
  useEffect(() => {
    const muteVideo = () => {
      setIsMuted(true);
      videoRefs.current.forEach((vid) => {
        if (vid) vid.muted = true;
      });
    };

    const handleScroll = () => {
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        if (rect.bottom < 150 || rect.top < -rect.height * 0.6) {
          muteVideo();
        }
      } else if (window.scrollY > 250) {
        muteVideo();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    let observer;
    if (heroRef.current && window.IntersectionObserver) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting || entry.intersectionRatio < 0.25) {
              muteVideo();
            }
          });
        },
        { threshold: [0, 0.25] }
      );
      observer.observe(heroRef.current);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (observer) observer.disconnect();
    };
  }, []);

  const parseHeroData = (data) => {
    if (!data) return;
    setHeroConfig((prev) => ({
      primaryButtonText: data.primaryButtonText !== undefined ? data.primaryButtonText : prev.primaryButtonText,
      primaryButtonLink: data.primaryButtonLink !== undefined ? data.primaryButtonLink : prev.primaryButtonLink,
      secondaryButtonText: data.secondaryButtonText !== undefined ? data.secondaryButtonText : prev.secondaryButtonText,
      secondaryButtonLink: data.secondaryButtonLink !== undefined ? data.secondaryButtonLink : prev.secondaryButtonLink,
      livePortLabel: data.livePortLabel !== undefined ? data.livePortLabel : prev.livePortLabel,
      apedaRegText: data.apedaRegText !== undefined ? data.apedaRegText : prev.apedaRegText,
      spicesBoardText: data.spicesBoardText !== undefined ? data.spicesBoardText : prev.spicesBoardText,
    }));

    const incoming = data.items;
    if (Array.isArray(incoming) && incoming.length > 0) {
      const activeIncoming = incoming
        .filter((item) => item && item.isActive !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((item, idx) => {
          const def = defaultHeroSlides[idx % defaultHeroSlides.length] || defaultHeroSlides[0];

          let parsedChips = def.chips;
          if (Array.isArray(item.chips) && item.chips.length > 0) {
            parsedChips = item.chips.filter(Boolean);
          } else if (typeof item.chips === 'string' && item.chips.trim()) {
            parsedChips = item.chips
              .split(/[\n,]+/)
              .map((s) => s.trim())
              .filter(Boolean);
          }

          // Strip out legacy/stock demo videos and placeholder images
          const safeVideo = cleanVideoUrl(item.video);
          const safeImage = cleanImageUrl(item.image);

          return {
            ...def,
            eyebrow: item.eyebrow || def.eyebrow,
            title: item.title || def.title,
            description: item.description || def.description,
            badge: (item.badge || def.badge).replace(/\s+AD$/i, ''),
            chips: parsedChips,
            adTag: (item.adTag || def.adTag).replace(/^Ad\s+/i, ''),
            stat: item.stat || def.stat,
            statLabel: item.statLabel || def.statLabel,
            primaryButtonText: item.primaryButtonText || '',
            primaryButtonLink: item.primaryButtonLink || '',
            secondaryButtonText: item.secondaryButtonText || '',
            secondaryButtonLink: item.secondaryButtonLink || '',
            image: safeImage ? asset(safeImage) : '',
            video: safeVideo ? asset(safeVideo) : '',
          };
        });
      if (activeIncoming.length) {
        setSlides(activeIncoming);
        setActiveSlide((prev) => (prev >= activeIncoming.length ? 0 : prev));
      }
    }
  };

  useEffect(() => {
    if (heroContent) {
      parseHeroData(heroContent);
    }
  }, [heroContent]);

  useEffect(() => {
    let mounted = true;
    const fetchContent = () => {
      api
        .get('/site-content')
        .then((res) => {
          if (mounted && res.data?.homeHero) {
            parseHeroData(res.data.homeHero);
          }
        })
        .catch(() => {});
    };

    if (!heroContent) {
      fetchContent();
    }

    const handleUpdate = () => fetchContent();
    window.addEventListener('site-content-updated', handleUpdate);
    return () => {
      mounted = false;
      window.removeEventListener('site-content-updated', handleUpdate);
    };
  }, [heroContent]);

  const total = slides.length;

  // Auto slide rotation timer
  useEffect(() => {
    if (isPaused || total <= 1) return undefined;
    const stepDuration = 100; // ms (fewer state updates = much smoother & lighter!)
    const totalDuration = 7000;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setActiveSlide((curr) => (curr + 1) % total);
          return 0;
        }
        return prev + (stepDuration / totalDuration) * 100;
      });
    }, stepDuration);

    return () => clearInterval(interval);
  }, [isPaused, total]);

  const changeSlide = (index) => {
    setActiveSlide(index);
    setProgress(0);
  };

  const nextSlide = () => changeSlide((activeSlide + 1) % total);
  const prevSlide = () => changeSlide((activeSlide - 1 + total) % total);

  const current = slides[activeSlide] || slides[0];
  const activeHasVideo = Boolean(current.video) && !mediaErrors[`v-${activeSlide}`];
  const activeHasImage = Boolean(current.image) && !mediaErrors[`i-${activeSlide}`];

  // Reset active foreground + background video to start when user switches slides
  const prevSlideRef = useRef(activeSlide);
  useEffect(() => {
    if (prevSlideRef.current !== activeSlide) {
      prevSlideRef.current = activeSlide;
      const vid = videoRefs.current[activeSlide];
      if (vid) {
        try {
          vid.currentTime = 0;
        } catch (_) {}
        const p = vid.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      const bgVid = bgVideoRefs.current[activeSlide];
      if (bgVid) {
        try {
          bgVid.currentTime = 0;
        } catch (_) {}
        const p = bgVid.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    }
  }, [activeSlide]);

  // Preload helper: active & next/prev slides use preload="auto" for instant slide switching
  const getPreloadMode = (idx) => {
    if (total <= 1) return 'auto';
    const nextIdx = (activeSlide + 1) % total;
    const prevIdx = (activeSlide - 1 + total) % total;
    if (idx === activeSlide || idx === nextIdx || idx === prevIdx) return 'auto';
    return 'metadata';
  };

  const handleMediaError = (key) => {
    setMediaErrors((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const highlightStats = useMemo(
    () => [
      { value: current.stat || '28+ MT', label: current.statLabel || 'Container Load' },
      { value: '99.5%', label: 'Sortex Purity' },
      { value: 'FOB / CIF', label: 'Flexible Incoterms' },
    ],
    [current.stat, current.statLabel]
  );

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#0a1812] text-paper min-h-[560px] lg:min-h-[640px] flex flex-col justify-between select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Nirmala Multi Trading Co. Hero Showcase"
    >
      {/* BACKGROUND AMBIENT LAYER (No stock/standard videos on load) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Clean Luxury Forest-Gold Mesh Gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 25%, rgba(35, 92, 62, 0.55) 0%, transparent 50%), radial-gradient(circle at 82% 70%, rgba(198, 145, 46, 0.22) 0%, transparent 45%), linear-gradient(135deg, #07130e 0%, #0d2118 55%, #07130e 100%)',
          }}
        />
        {/* Subtle Precision Grid Texture */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(212,175,55,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,175,55,0.4) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />

        {/* Synced Background Video Layer (shows the same video as the small card when present) */}
        {slides.map((s, idx) => {
          const hasVid = Boolean(s.video) && !mediaErrors[`bg-v-${idx}`];
          const hasImg = Boolean(s.image) && !mediaErrors[`bg-i-${idx}`];
          if (!hasVid && !hasImg) return null;
          const isActive = idx === activeSlide;
          return (
            <div
              key={`bg-${idx}-${s.video || s.image}`}
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                isActive ? (hasVid ? 'opacity-35' : 'opacity-25') : 'opacity-0'
              }`}
            >
              {hasVid ? (
                <video
                  ref={(el) => {
                    bgVideoRefs.current[idx] = el;
                  }}
                  src={s.video}
                  poster={hasImg ? s.image : undefined}
                  autoPlay={isActive}
                  muted
                  loop
                  playsInline
                  preload={getPreloadMode(idx)}
                  aria-hidden="true"
                  onError={() => handleMediaError(`bg-v-${idx}`)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={s.image}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover"
                  onError={() => handleMediaError(`bg-i-${idx}`)}
                />
              )}
            </div>
          );
        })}

        {/* Luxury Gradients for consistent legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#07130e] via-[#07130e]/80 to-[#07130e]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07130e] via-transparent to-black/40" />
      </div>

      {/* TOP: Live Export Port Beacon Bar */}
      <div className="relative z-10 border-b border-white/10 bg-black/40 backdrop-blur-md">
        <div className="container-x flex items-center justify-between py-2 text-[11px] font-mono tracking-wider text-paper/70">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            {heroConfig.livePortLabel ? (
              <span className="text-emerald-400 font-bold uppercase shrink-0">{heroConfig.livePortLabel}</span>
            ) : null}
            {heroConfig.livePortLabel && current.eyebrow ? (
              <span className="hidden sm:inline text-paper/40">|</span>
            ) : null}
            {current.eyebrow ? (
              <span className="hidden sm:inline truncate">{current.eyebrow}</span>
            ) : null}
          </div>

          <div className="flex items-center gap-4 text-xs font-mono shrink-0">
            {heroConfig.apedaRegText ? (
              <span className="text-gold font-semibold">{heroConfig.apedaRegText}</span>
            ) : null}
            {heroConfig.apedaRegText && heroConfig.spicesBoardText ? (
              <span className="hidden md:inline text-paper/40">|</span>
            ) : null}
            {heroConfig.spicesBoardText ? (
              <span className="hidden md:inline text-paper/60">{heroConfig.spicesBoardText}</span>
            ) : null}
          </div>
        </div>
      </div>

      {/* CENTER: Split Showcase Stage */}
      <div className="container-x relative z-10 my-auto py-10 lg:py-16 grid gap-10 lg:grid-cols-12 items-center">
        {/* Left Column: Bold Typography & Exporter Chips */}
        <div className="lg:col-span-7 space-y-6">
          {current.badge && current.badge.trim() ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-3.5 py-1 text-xs font-mono font-bold tracking-wider text-gold shadow-sm backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              <span>{current.badge}</span>
            </div>
          ) : null}

          {current.title && current.title.trim() ? (
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.12] transition-opacity duration-500">
              {current.title}
            </h1>
          ) : null}

          {current.description && current.description.trim() ? (
            <p className="max-w-2xl text-base sm:text-lg text-paper/85 leading-relaxed font-light">
              {current.description}
            </p>
          ) : null}

          {Array.isArray(current.chips) && current.chips.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-2">
              {current.chips.map((chip, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-paper/90 backdrop-blur shadow-sm transition-colors hover:border-gold/50"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          {(current.primaryButtonText || heroConfig.primaryButtonText || current.secondaryButtonText || heroConfig.secondaryButtonText) && (
            <div className="flex flex-wrap items-center gap-4 pt-4">
              {(current.primaryButtonText || heroConfig.primaryButtonText) ? (
                <Link
                  to={current.primaryButtonLink || heroConfig.primaryButtonLink || '/products'}
                  className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3.5 text-sm font-extrabold text-ink shadow-lg shadow-gold/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold/90"
                >
                  <span>{current.primaryButtonText || heroConfig.primaryButtonText}</span>
                  <span>→</span>
                </Link>
              ) : null}
              {(current.secondaryButtonText || heroConfig.secondaryButtonText) ? (
                <Link
                  to={current.secondaryButtonLink || heroConfig.secondaryButtonLink || '/inquiry'}
                  className="group inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/15 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-gold hover:bg-forest/60 hover:text-gold hover:shadow-[0_8px_22px_rgba(198,145,46,0.22)] select-none"
                >
                  <span>{current.secondaryButtonText || heroConfig.secondaryButtonText}</span>
                  <span className="text-gold transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                </Link>
              ) : null}
            </div>
          )}
        </div>

        {/* Right Column: Brand Emblem & Metrics Panel (or custom uploaded media) */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-sm sm:max-w-md">
            <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-gold/25 via-emerald-500/20 to-transparent blur-2xl opacity-70 pointer-events-none" />

            <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-black/50 p-3 shadow-2xl backdrop-blur-xl">
              {slides.some((s, i) => Boolean(s.video) && !mediaErrors[`v-${i}`]) && (
                <div
                  className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-black ${
                    activeHasVideo ? 'block' : 'hidden'
                  }`}
                >
                  {slides.map((s, idx) => {
                    const hasVid = Boolean(s.video) && !mediaErrors[`v-${idx}`];
                    if (!hasVid) return null;
                    const isActive = idx === activeSlide;
                    return (
                      <video
                        key={`${idx}-${s.video}`}
                        ref={(el) => {
                          videoRefs.current[idx] = el;
                        }}
                        src={s.video}
                        poster={s.image && !mediaErrors[`i-${idx}`] ? s.image : undefined}
                        autoPlay={isActive}
                        muted={isActive ? isMuted : true}
                        loop
                        playsInline
                        preload={getPreloadMode(idx)}
                        onError={() => handleMediaError(`v-${idx}`)}
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out ${
                          isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                        }`}
                      />
                    );
                  })}
                  <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between">
                    <span className="rounded-full bg-black/70 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-gold border border-gold/30 backdrop-blur">
                      ● {current.badge || 'EXPORT SHOWCASE'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMuted(!isMuted);
                      }}
                      className="rounded-full bg-black/70 p-2 text-xs text-white hover:bg-gold hover:text-ink transition border border-white/20 backdrop-blur"
                      aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
                    >
                      {isMuted ? '🔇' : '🔊'}
                    </button>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between rounded-xl border border-white/20 bg-black/70 px-3.5 py-2 backdrop-blur">
                    <div>
                      <span className="block font-display text-lg font-black text-gold">{current.stat}</span>
                      <span className="text-[10px] font-mono text-paper/70 uppercase">{current.statLabel}</span>
                    </div>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                      FOB / CIF READY
                    </span>
                  </div>
                </div>
              )}

              {!activeHasVideo && activeHasImage ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#0d2118]">
                  <img
                    src={current.image}
                    alt={current.title}
                    onError={() => handleMediaError(`i-${activeSlide}`)}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl border border-white/20 bg-black/70 px-3.5 py-2 backdrop-blur">
                    <div>
                      <span className="block font-display text-lg font-black text-gold">{current.stat}</span>
                      <span className="text-[10px] font-mono text-paper/70 uppercase">{current.statLabel}</span>
                    </div>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                      FOB / CIF READY
                    </span>
                  </div>
                </div>
              ) : !activeHasVideo ? (
                /* Stable, Fast, Zero-Video Brand Emblem Showcase */
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f2b20] via-[#133527] to-[#081711] p-5 flex flex-col items-center justify-between border border-gold/20">
                  <div className="w-full flex items-center justify-between">
                    <span className="rounded-full bg-gold/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold border border-gold/30">
                      ● VERIFIED EXPORTER
                    </span>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300 border border-emerald-500/30">
                      FOB / CIF
                    </span>
                  </div>

                  <div className="relative flex items-center justify-center my-auto">
                    <div className="absolute h-36 w-36 rounded-full border border-dashed border-gold/35 animate-[spin_36s_linear_infinite] pointer-events-none" />
                    <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-full bg-white p-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)] ring-4 ring-gold/25 overflow-hidden">
                      <img
                        src="/NMC logo.png"
                        alt="Nirmala Multi Trading Co. Logo"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </div>

                  <div className="w-full grid grid-cols-3 gap-2 pt-2">
                    {highlightStats.map((st, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-white/15 bg-black/40 px-2 py-2 text-center backdrop-blur-sm"
                      >
                        <span className="block font-display text-sm sm:text-base font-black text-gold leading-tight">
                          {st.value}
                        </span>
                        <span className="block text-[9px] font-mono text-paper/70 uppercase truncate mt-0.5">
                          {st.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM: Clean Control Dock */}
      <div className="relative z-10 border-t border-white/10 bg-black/50 backdrop-blur-md">
        <div className="container-x py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto scrollbar-none">
            {slides.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => changeSlide(idx)}
                className={`relative flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs transition-all whitespace-nowrap ${
                  idx === activeSlide
                    ? 'bg-forest/90 border border-gold text-white font-bold shadow-md'
                    : 'text-paper/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="font-mono text-[10px] text-gold">0{idx + 1}</span>
                <span>{s.adTag || `Highlight 0${idx + 1}`}</span>
                {idx === activeSlide && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold rounded-full" />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="w-24 h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gold transition-all duration-100 ease-linear"
                style={{ width: `${Math.min(100, progress)}%` }}
              />
            </div>

            <button
              type="button"
              onClick={prevSlide}
              className="h-8 w-8 rounded-full border border-white/20 bg-white/5 text-paper hover:bg-gold hover:text-ink transition flex items-center justify-center text-xs font-bold"
              aria-label={t('previousSlide') || 'Previous slide'}
            >
              ❮
            </button>
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              className="px-2.5 py-1 rounded-full border border-white/20 bg-white/5 text-[11px] font-mono text-paper/80 hover:bg-gold hover:text-ink transition"
            >
              {isPaused ? '▶ Play' : '⏸ Pause'}
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="h-8 w-8 rounded-full border border-white/20 bg-white/5 text-paper hover:bg-gold hover:text-ink transition flex items-center justify-center text-xs font-bold"
              aria-label={t('nextSlide') || 'Next slide'}
            >
              ❯
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
