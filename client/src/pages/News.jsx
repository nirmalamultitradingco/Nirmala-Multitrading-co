/**
 * @file News.jsx
 * @description Public Blog & Market Insights listing page with search filter, hero banner, and live Admin sync.
 */
import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api, { asset } from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import DynamicPageSection from '../components/DynamicPageSection.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { cleanVideoUrl, cleanImageUrl } from '../utils/mediaFilter.js';
import { onLiveSync } from '../utils/liveSync.js';

const DEFAULT_BLOG_BADGES = [
  { text: 'Market Trade Intelligence', color: 'gold', link: '' },
  { text: 'Verified Agro Harvest Trends', color: 'emerald', link: '' },
  { text: 'Global Export Logistics', color: 'blue', link: '' },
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

const formatDate = (date) => {
  if (!date) return '';
  try {
    return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }).format(
      new Date(date)
    );
  } catch {
    return '';
  }
};

export default function News() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isMuted, setIsMuted] = useState(true);

  const { t } = useLanguage();
  const { siteContent } = useSiteContent();
  const hero = siteContent?.blogHero || {};

  const showBadges = hero.showBadges !== false;
  const rawBadges = Array.isArray(hero.badges) ? hero.badges : DEFAULT_BLOG_BADGES;
  const badges = rawBadges
    .map((b) => (typeof b === 'string' ? { text: b, color: 'gold', link: '' } : b))
    .filter((b) => b && b.text && b.text.trim().length > 0);

  const loadPosts = () => {
    return api
      .get('/news')
      .then((r) => setItems(r.data || []))
      .catch((err) => console.error('Failed to load blog posts:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return onLiveSync('news', loadPosts);
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.excerpt && item.excerpt.toLowerCase().includes(q)) ||
        (item.content && item.content.toLowerCase().includes(q)) ||
        (item.tags && item.tags.some((t) => t.toLowerCase().includes(q)))
    );
  }, [items, search]);

  const videoSrc = cleanVideoUrl(hero.video);
  const heroImageSrc = cleanImageUrl(hero.image);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [videoSrc]);

  return (
    <div className="overflow-x-hidden min-h-screen bg-paper text-ink transition-colors">
      {/* 1. CINEMATIC FULL-BLEED HERO SECTION (SAME CONCEPT AS HOME PAGE HERO) */}
      <section className="relative overflow-hidden border-b border-line bg-[#07130e] text-paper min-h-[85vh] sm:min-h-[580px] lg:min-h-[520px] flex items-center select-none">
        {/* Full-bleed background video covering 100% of the screen (both desktop and small screen) */}
        <div className="absolute inset-0 w-full h-full bg-black overflow-hidden pointer-events-none">
          {videoSrc && !videoFailed ? (
            <video
              key={videoSrc}
              src={asset(videoSrc)}
              poster={heroImageSrc ? asset(heroImageSrc) : undefined}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              onError={() => setVideoFailed(true)}
              className="w-full h-full object-cover scale-105"
            />
          ) : heroImageSrc ? (
            <img
              src={asset(heroImageSrc)}
              alt={hero.title || 'Global Agro Export Blog & Market Insights'}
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
                LIVE COMMODITY INTELLIGENCE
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
                href="#articles-list"
                className="btn-primary text-xs py-2.5 px-5 shadow-xl inline-flex items-center gap-2 cursor-pointer font-bold rounded-xl"
              >
                <span>Explore Market Reports ↓</span>
              </a>

              <Link
                to="/inquiry?subject=MarketIntelligence"
                className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/20 transition shadow-lg inline-flex items-center gap-2"
              >
                <span>Request Market Advisory ✉️</span>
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

      {/* 2. ARTICLES DIRECTORY SECTION */}
      <section id="articles-list" className="py-14 md:py-20">
        <div className="container-x">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="eyebrow text-gold">Articles & Updates</span>
                <span className="rounded-full bg-forest/10 dark:bg-forest/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-forest dark:text-moss">
                  {filteredItems.length} Publications
                </span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink dark:text-paper sm:text-3xl">
                Recent Market Reports & Announcements
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-ink/65 dark:text-paper/65 max-w-2xl">
                Browse our latest publications on harvest trends, export shipping corridors, and international quality standards.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <span className="pointer-events-none absolute left-3.5 top-2.5 text-ink/40 text-xs">🔍</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles or tags…"
                className="w-full rounded-full border border-line bg-white dark:bg-surface py-2 pl-9 pr-8 text-xs font-medium text-ink dark:text-paper outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15 shadow-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-2 text-xs text-ink/40 hover:text-ink cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Posts Grid */}
          {loading ? (
            <div className="py-20">
              <Loader />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <EmptyState
                title={search ? 'No articles match your search' : 'No blog posts published yet'}
                hint={
                  search
                    ? 'Try clearing your search term.'
                    : 'We are preparing new market intelligence reports. Check back soon!'
                }
              />
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <article
                  key={item._id}
                  className="group relative overflow-hidden rounded-2xl border border-line bg-white dark:bg-surface hover:border-gold hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
                >
                  <Link to={`/blog/${item.slug}`} className="flex flex-col flex-1">
                    {/* Card Media Banner with exact 16:10 aspect ratio and zoom */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0e1d16]">
                      {item.image ? (
                        <img
                          src={asset(item.image)}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-108 group-hover:brightness-105"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/NMC logo.png';
                            e.currentTarget.className = 'h-full w-full object-contain p-6 bg-[#0e1d16]';
                          }}
                        />
                      ) : item.images?.length > 0 ? (
                        <img
                          src={asset(item.images[0])}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-108 group-hover:brightness-105"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/NMC logo.png';
                            e.currentTarget.className = 'h-full w-full object-contain p-6 bg-[#0e1d16]';
                          }}
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-[#16241c] to-[#234a34] flex items-center justify-center text-paper/40 font-mono text-xs">
                          {item.title}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                      {/* Top badging */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full bg-black/70 backdrop-blur px-2 py-0.5 font-mono text-[9px] font-semibold text-gold border border-gold/30">
                            Market Report
                          </span>
                          {item.video && (
                            <span
                              className="rounded-full bg-emerald-950/90 backdrop-blur px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300 border border-emerald-400/40 shadow-sm flex items-center gap-1 animate-pulse"
                              title="Video Coverage Available"
                            >
                              <span>🎬</span>
                              <span>Video</span>
                            </span>
                          )}
                        </div>
                        {item.publishedAt && (
                          <span className="rounded-full bg-black/60 backdrop-blur px-2 py-0.5 font-mono text-[9px] text-paper/80 border border-white/10">
                            {formatDate(item.publishedAt)}
                          </span>
                        )}
                      </div>

                      {/* Tags / Author pinned to bottom of banner */}
                      <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-[10px] font-mono text-paper/70">
                        {item.author ? (
                          <span className="font-semibold text-paper/90">By {item.author}</span>
                        ) : (
                          <span className="font-semibold text-paper/90">NMC Export Desk</span>
                        )}
                        {item.tags?.length > 0 && (
                          <span className="rounded bg-black/50 px-1.5 py-0.5 text-gold">
                            #{item.tags[0]}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 flex flex-col justify-between flex-1 space-y-3">
                      <div>
                        <h2 className="font-display text-lg font-bold leading-snug text-ink dark:text-paper group-hover:text-forest dark:group-hover:text-gold transition-colors line-clamp-2 min-h-[3rem]">
                          {item.title}
                        </h2>
                        <p className="mt-2 text-xs leading-relaxed text-ink/65 dark:text-paper/65 line-clamp-2 min-h-[2.5rem]">
                          {item.excerpt || item.content}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-line/60 flex items-center justify-between gap-1 text-xs font-mono">
                        <span className="text-forest dark:text-gold font-bold group-hover:underline flex items-center gap-1">
                          <span>Read Full Article</span>
                          <span className="text-gold transition-transform group-hover:translate-x-1 font-bold">→</span>
                        </span>
                        {item.images?.length > 0 && (
                          <span className="text-[10px] text-ink/40 font-mono">
                            +{item.images.length} photos
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* DYNAMIC CUSTOM BLOG / NEWS PAGE SECTIONS */}
      {Array.isArray(siteContent?.pageSections?.blog) &&
        siteContent.pageSections.blog
          .filter((sec) => sec.isActive !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map((sec, idx) => (
            <DynamicPageSection key={sec._id || idx} section={sec} index={idx} />
          ))}
    </div>
  );
}
