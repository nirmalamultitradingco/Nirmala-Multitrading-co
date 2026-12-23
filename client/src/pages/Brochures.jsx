/**
 * @file Brochures.jsx
 * @description Public Export Brochures & Line Cards directory grouped by category with live Admin sync.
 */
import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api, { asset } from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import DynamicPageSection from '../components/DynamicPageSection.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { cleanVideoUrl, cleanImageUrl } from '../utils/mediaFilter.js';
import { onLiveSync } from '../utils/liveSync.js';

const DEFAULT_HERO_BADGES = [
  { text: 'Verified Export Specs', color: 'gold', link: '' },
  { text: 'Direct PDF Downloads', color: 'emerald', link: '' },
  { text: 'Container Payload Data', color: 'blue', link: '' },
];

const getBadgeDotColor = (color) => {
  switch (color) {
    case 'gold':
      return 'bg-gold';
    case 'emerald':
    case 'green':
      return 'bg-emerald-400';
    case 'blue':
      return 'bg-blue-400';
    case 'amber':
    case 'orange':
      return 'bg-amber-400';
    case 'purple':
    case 'violet':
      return 'bg-purple-400';
    case 'rose':
    case 'red':
      return 'bg-rose-400';
    case 'teal':
    case 'cyan':
      return 'bg-teal-400';
    case 'white':
      return 'bg-white';
    default:
      if (typeof color === 'string' && color.startsWith('bg-')) return color;
      return 'bg-gold';
  }
};

export default function Brochures() {
  const [brochures, setBrochures] = useState([]);
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const { t } = useLanguage();
  const { siteContent } = useSiteContent();
  const hero = siteContent?.brochuresHero || {};

  const showBadges = hero.showBadges !== false;
  const rawBadges = Array.isArray(hero.badges) ? hero.badges : DEFAULT_HERO_BADGES;
  const badges = rawBadges
    .map((b) => (typeof b === 'string' ? { text: b, color: 'gold', link: '' } : b))
    .filter((b) => b && b.text && b.text.trim().length > 0);

  const videoSrc = cleanVideoUrl(hero.video || hero.buyerAssurance?.video);
  const heroImageSrc = cleanImageUrl(hero.image);

  // Load brochures and segments
  const loadData = () => {
    return Promise.all([
      api.get('/brochures').then((r) => r.data || []),
      api.get('/segments').then((r) => r.data || []),
    ])
      .then(([brochuresData, segmentsData]) => {
        setBrochures(brochuresData);
        setSegments(segmentsData);
      })
      .catch((err) => {
        console.error('Failed to load brochures data:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return onLiveSync(['brochures', 'segments'], loadData);
  }, []);

  // Calculate brochure counts per segment
  const segmentCounts = useMemo(() => {
    const counts = {};
    brochures.forEach((b) => {
      const segId = b.segment?._id || b.segment;
      if (segId) {
        counts[segId] = (counts[segId] || 0) + 1;
      }
    });
    return counts;
  }, [brochures]);

  return (
    <div className="overflow-x-hidden min-h-screen bg-paper text-ink transition-colors">
      {/* 1. CINEMATIC FULL-BLEED HERO SECTION (SAME CONCEPT AS BLOG PAGE HERO) */}
      <section className="relative overflow-hidden border-b border-line bg-[#07130e] text-paper min-h-[85vh] sm:min-h-[580px] lg:min-h-[520px] flex items-center select-none">
        {/* Full-bleed background video covering 100% of the screen (both desktop and small screen) */}
        <div className="absolute inset-0 w-full h-full bg-black overflow-hidden pointer-events-none">
          {videoSrc ? (
            <video
              key={videoSrc}
              src={asset(videoSrc)}
              poster={heroImageSrc ? asset(heroImageSrc) : undefined}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              preload="metadata"
              className="w-full h-full object-cover scale-105"
            />
          ) : heroImageSrc ? (
            <img
              src={asset(heroImageSrc)}
              alt={hero.title || 'Export Product Catalogues & Line Cards'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full"
              style={{
                background:
                  'radial-gradient(circle at 20% 30%, rgba(35, 92, 62, 0.65) 0%, transparent 55%), radial-gradient(circle at 80% 70%, rgba(198, 145, 46, 0.25) 0%, transparent 45%), linear-gradient(135deg, #07130e 0%, #102a1f 55%, #07130e 100%)',
              }}
            />
          )}
        </div>

        {/* Multi-layer Luxury Exporter Gradients (optimized so video covers 100% of small screen vibrantly) */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07130e] via-[#07130e]/60 to-[#07130e]/25 lg:bg-gradient-to-r lg:from-[#07130e]/92 lg:via-[#07130e]/75 lg:to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07130e] via-transparent to-black/45 pointer-events-none" />
        <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-forest/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />

        {/* Foreground Content Container */}
        <div className="container-x relative z-20 w-full py-10 sm:py-14 lg:py-16">
          <div className="max-w-3xl space-y-4 sm:space-y-5">
            {/* Top Eyebrow & Live Video Tag */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {hero.eyebrow && hero.eyebrow.trim() ? (
                <span className="eyebrow inline-flex items-center gap-1.5 rounded-full bg-gold/15 border border-gold/40 px-3 py-0.5 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gold backdrop-blur-md shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {hero.eyebrow}
                </span>
              ) : null}

              <span className="inline-flex items-center gap-1 rounded-full bg-black/60 border border-white/20 px-2.5 py-0.5 font-mono text-[10px] sm:text-[11px] font-bold text-white/90 backdrop-blur-md shadow-sm">
                🎬 4K/HD VIDEO
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-gold border border-gold/40 backdrop-blur shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                VERIFIED SPECIFICATIONS & PAYLOAD
              </span>
            </div>

            {/* Main Heading Title */}
            {hero.title && hero.title.trim() ? (
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.15] drop-shadow-xl">
                {hero.title}
              </h1>
            ) : null}

            {/* Subtitle / Description */}
            {hero.description && hero.description.trim() ? (
              <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-paper/85 max-w-2xl drop-shadow">
                {hero.description}
              </p>
            ) : null}

            {/* Trust highlights / Badges */}
            {showBadges && badges.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs font-mono">
                {badges.map((badge, idx) => {
                  const dotClass = getBadgeDotColor(badge.color);
                  const content = (
                    <>
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
                      <span>{badge.text}</span>
                    </>
                  );

                  const link = badge.link ? badge.link.trim() : '';
                  if (link) {
                    if (link.startsWith('http://') || link.startsWith('https://')) {
                      return (
                        <a
                          key={idx}
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 backdrop-blur border border-white/15 transition-all hover:bg-black/80 hover:border-gold/40 hover:scale-105 text-paper/90 hover:text-white shadow-sm"
                        >
                          {content}
                        </a>
                      );
                    }
                    return (
                      <Link
                        key={idx}
                        to={link}
                        className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 backdrop-blur border border-white/15 transition-all hover:bg-black/80 hover:border-gold/40 hover:scale-105 text-paper/90 hover:text-white shadow-sm"
                      >
                        {content}
                      </Link>
                    );
                  }

                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 backdrop-blur border border-white/15 text-paper/90 shadow-sm"
                    >
                      {content}
                    </span>
                  );
                })}
              </div>
            )}

            {/* Action buttons & Sound Toggle */}
            <div className="pt-3 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="#product-segments"
                className="btn-primary text-xs py-2.5 px-5 shadow-xl inline-flex items-center gap-2 cursor-pointer font-bold rounded-xl"
              >
                <span>Explore Product Segments ↓</span>
              </a>

              <Link
                to="/inquiry?subject=OfficialCatalogues"
                className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/20 transition shadow-lg inline-flex items-center gap-2"
              >
                <span>Request Custom Line Card ✉️</span>
              </Link>

              {/* Sound Toggle Button */}
              {videoSrc && (
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className="rounded-xl border border-white/20 bg-black/60 px-3 py-2.5 text-xs font-bold text-gold backdrop-blur-md hover:bg-black/80 transition shadow-lg cursor-pointer flex items-center gap-1.5"
                  title={isMuted ? 'Turn on audio' : 'Mute audio'}
                >
                  <span>{isMuted ? '🔇 Sound Off' : '🔊 Sound On'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT SEGMENTS DIRECTORY SECTION */}
      <section id="product-segments" className="py-10 md:py-16">
        <div className="container-x">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="eyebrow text-gold">Product Segments</span>
                <span className="rounded-full bg-forest/10 dark:bg-forest/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-forest dark:text-moss">
                  {segments.length} Categories
                </span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink dark:text-paper sm:text-3xl">
                Browse Catalogues by Product Segment
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-ink/65 dark:text-paper/65 max-w-2xl">
                Click on any product segment below to open its dedicated catalogue page with verified specifications and downloadable brochures.
              </p>
            </div>
          </div>

          {/* Product Segments Cards Grid */}
          {loading ? (
            <div className="py-20">
              <Loader />
            </div>
          ) : segments.length === 0 ? (
            <div className="py-16 text-center text-ink/60 dark:text-paper/60 text-sm">
              No product segments found.
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {segments.map((seg) => {
                const count = segmentCounts[seg._id] || 0;

                return (
                  <Link
                    key={seg._id}
                    to={`/brochures/${seg.slug || seg._id}`}
                    className="group relative overflow-hidden rounded-2xl border border-line/80 bg-white dark:bg-surface hover:border-gold hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full"
                  >
                    {/* Card Image Banner with exact 16:10 aspect ratio and zoom */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0e1d16]">
                      {seg.image ? (
                        <img
                          src={asset(seg.image)}
                          alt={seg.name}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-110 group-hover:brightness-105"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/NMC logo.png';
                            e.target.className = 'h-full w-full object-contain p-4';
                          }}
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-[#16241c] to-[#234a34] flex items-center justify-center text-paper/40 font-mono text-xs">
                          {seg.name}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                      {/* Top badging */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full bg-black/70 backdrop-blur px-2 py-0.5 font-mono text-[9px] font-semibold text-gold border border-gold/30">
                            Export Segment
                          </span>
                          {seg.video && (
                            <span
                              className="rounded-full bg-emerald-950/90 backdrop-blur px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300 border border-emerald-400/40 shadow-sm flex items-center gap-1 animate-pulse"
                              title="Commercial Video Available"
                            >
                              <span>🎬</span>
                              <span>Video</span>
                            </span>
                          )}
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold backdrop-blur shadow-sm ${
                            count > 0 ? 'bg-gold text-ink' : 'bg-black/60 text-paper/70 border border-white/10'
                          }`}
                        >
                          {count} {count === 1 ? 'Catalogue' : 'Catalogues'}
                        </span>
                      </div>

                      {/* Name pinned to bottom of banner */}
                      <div className="absolute bottom-2.5 left-3.5 right-3.5">
                        <h3 className="font-display text-base font-bold text-white drop-shadow-md truncate group-hover:text-gold transition-colors">
                          {seg.name}
                        </h3>
                      </div>
                    </div>

                    {/* Card Bottom Body */}
                    <div className="p-4 sm:p-5 flex flex-col justify-between flex-1 space-y-3">
                      {seg.description ? (
                        <p className="text-xs text-ink/65 dark:text-paper/65 line-clamp-2 leading-relaxed min-h-[2.5rem]">
                          {seg.description}
                        </p>
                      ) : (
                        <p className="text-xs text-ink/40 dark:text-paper/40 italic min-h-[2.5rem]">
                          Official export specifications, packing metrics, and verified certifications.
                        </p>
                      )}

                      <div className="pt-3 border-t border-line/60 flex items-center justify-between gap-1 text-xs font-mono">
                        <span className="text-forest dark:text-gold font-bold group-hover:underline flex items-center gap-1">
                          <span>Explore Catalogues</span>
                          <span className="text-gold transition-transform group-hover:translate-x-1 font-bold">→</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* DYNAMIC CUSTOM BROCHURES PAGE SECTIONS */}
      {Array.isArray(siteContent?.pageSections?.brochures) &&
        siteContent.pageSections.brochures
          .filter((sec) => sec.isActive !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map((sec, idx) => (
            <DynamicPageSection key={sec._id || idx} section={sec} index={idx} />
          ))}

      {/* 3. CUSTOM LINE CARD NOTICE BANNER */}
      <section className="container-x pb-16 md:pb-20">
        <div className="rounded-3xl border border-line bg-gradient-to-r from-[#fbf8f4] to-white dark:from-[#132019] dark:to-[#0d1611] p-8 md:p-12 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="eyebrow text-gold">Custom Trade Solutions</span>
            <h3 className="mt-2 font-display text-2xl font-bold text-ink dark:text-paper">
              Need a Tailored Line Card or Specification Sheet?
            </h3>
            <p className="mt-2 text-sm text-ink/70 dark:text-paper/70 leading-relaxed">
              If your supermarket chain or import house requires specific packaging sizes, private labeling details, or custom container combinations, our export desk can generate custom line cards for you.
            </p>
          </div>

          <Link
            to="/inquiry?subject=CustomLineCard"
            className="btn-primary shrink-0 whitespace-nowrap"
          >
            Request custom line card →
          </Link>
        </div>
      </section>
    </div>
  );
}
