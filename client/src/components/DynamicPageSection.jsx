/**
 * @file DynamicPageSection.jsx
 * @description Dynamic CMS section renderer supporting split media, card grids, hero banners, feature strips, and media showcases on any page.
 */
import { Link } from 'react-router-dom';
import { asset } from '../api/axios.js';

/**
 * DynamicPageSection
 * Universal, responsive, visually stunning custom section renderer.
 * Usable across ANY page (Home, About, Products, Partners, Brochures, News, Inquiry, Become Partner).
 * Supports layouts: split_right, split_left, cards_grid, centered, banner, full_hero.
 */
export default function DynamicPageSection({ section, index = 0 }) {
  if (!section || section.isActive === false) return null;

  const {
    title,
    eyebrow,
    description,
    layout = 'split_right',
    image,
    aspectRatio = '4/3',
    badge,
    badges = [],
    items = [],
    primaryButtonText,
    primaryButtonLink,
    secondaryButtonText,
    secondaryButtonLink,
    statNumber,
    statLabel,
    backgroundColor = 'default',
  } = section;

  // Background style classes
  let bgClasses = 'border-b border-line bg-white dark:bg-[#0e1a14] text-ink dark:text-paper';
  let isDarkTheme = false;

  if (backgroundColor === 'paper') {
    bgClasses = 'border-b border-line bg-[#fbf9f4] dark:bg-[#122119] text-ink dark:text-paper';
  } else if (backgroundColor === 'forest') {
    bgClasses = 'border-b border-forest/40 bg-gradient-to-br from-[#0c2419] via-[#133527] to-[#1a4433] text-white';
    isDarkTheme = true;
  } else if (backgroundColor === 'highlight') {
    bgClasses = 'border-b border-gold/30 bg-gradient-to-b from-[#fdfbf7] via-white to-[#fbf8f2] dark:from-[#132019] dark:to-[#0f1a14] text-ink dark:text-paper';
  } else if (backgroundColor === 'dark') {
    bgClasses = 'border-b border-white/10 bg-[#0b1410] dark:bg-[#070d0a] text-white';
    isDarkTheme = true;
  }

  // Aspect Ratio mapping
  const getAspectClass = (ar) => {
    switch (ar) {
      case '16/9':
        return 'aspect-[16/9]';
      case '1/1':
        return 'aspect-square';
      case '3/2':
        return 'aspect-[3/2]';
      case '21/9':
        return 'aspect-[21/9]';
      case 'auto':
        return 'h-auto max-h-[520px]';
      case '4/3':
      default:
        return 'aspect-[4/3]';
    }
  };

  const aspectClass = getAspectClass(aspectRatio);

  // 1. CARDS GRID LAYOUT
  if (layout === 'cards_grid') {
    return (
      <section className={`py-16 md:py-24 relative overflow-hidden ${bgClasses}`}>
        <div className="container-x">
          <div className="max-w-3xl mx-auto text-center mb-12 md:mb-16">
            {eyebrow && (
              <span className={`eyebrow font-mono uppercase tracking-widest text-xs font-bold inline-block px-3 py-1 rounded-full ${
                isDarkTheme ? 'bg-gold/20 text-gold border border-gold/30' : 'text-gold'
              }`}>
                {eyebrow}
              </span>
            )}
            {title && (
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className={`mt-4 text-base sm:text-lg leading-relaxed font-light ${
                isDarkTheme ? 'text-white/80' : 'text-ink/75 dark:text-paper/75'
              }`}>
                {description}
              </p>
            )}

            {Array.isArray(badges) && badges.length > 0 && (
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {badges.map((b, bIdx) => (
                  <span
                    key={bIdx}
                    className={`rounded-full border px-3.5 py-1 text-xs font-mono font-semibold ${
                      isDarkTheme
                        ? 'bg-white/10 border-white/20 text-emerald-300'
                        : 'bg-forest/5 dark:bg-white/10 border-forest/15 dark:border-white/15 text-forest dark:text-emerald-300'
                    }`}
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}
          </div>

          {Array.isArray(items) && items.length > 0 && (
            <div
              className={`grid gap-6 md:gap-8 ${
                items.length === 2
                  ? 'sm:grid-cols-2 max-w-4xl mx-auto'
                  : items.length === 4
                  ? 'sm:grid-cols-2 lg:grid-cols-4'
                  : 'sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {items
                .filter((item) => item.isActive !== false)
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((item, iIdx) => (
                  <article
                    key={item._id || iIdx}
                    className={`group rounded-3xl border p-6 sm:p-7 shadow-sm hover:shadow-2xl hover:border-gold/60 transition-all duration-300 flex flex-col justify-between ${
                      isDarkTheme
                        ? 'bg-white/[0.06] border-white/10 hover:bg-white/[0.1]'
                        : 'bg-white dark:bg-white/[0.04] border-line/80'
                    }`}
                  >
                    <div>
                      {item.image && (
                        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl mb-5 bg-forest/5">
                          <img
                            src={asset(item.image)}
                            alt={item.title || ''}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-xs font-bold text-gold px-2.5 py-0.5 rounded-full bg-gold/10 border border-gold/20">
                          {item.icon || String(iIdx + 1).padStart(2, '0')}
                        </span>
                        {item.badge && (
                          <span className={`text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                            isDarkTheme
                              ? 'bg-emerald-400/20 text-emerald-300'
                              : 'bg-forest/10 dark:bg-emerald-500/20 text-forest dark:text-emerald-300'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-xl font-bold leading-snug">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className={`mt-2 text-sm leading-relaxed ${
                          isDarkTheme ? 'text-white/75' : 'text-ink/70 dark:text-paper/70'
                        }`}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
            </div>
          )}

          {(primaryButtonText || secondaryButtonText) && (
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              {primaryButtonText && (
                <Link to={primaryButtonLink || '/inquiry'} className="btn-primary">
                  {primaryButtonText} →
                </Link>
              )}
              {secondaryButtonText && (
                <Link to={secondaryButtonLink || '/products'} className="btn-outline">
                  {secondaryButtonText}
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 2. CENTERED SHOWCASE LAYOUT
  if (layout === 'centered') {
    return (
      <section className={`py-16 md:py-24 relative overflow-hidden ${bgClasses}`}>
        <div className="container-x">
          <div className="max-w-4xl mx-auto text-center">
            {eyebrow && (
              <span className={`eyebrow font-mono uppercase tracking-widest text-xs font-bold inline-block px-3 py-1 rounded-full ${
                isDarkTheme ? 'bg-gold/20 text-gold border border-gold/30' : 'text-gold'
              }`}>
                {eyebrow}
              </span>
            )}
            {title && (
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className={`mt-4 text-base sm:text-lg leading-relaxed font-light max-w-2xl mx-auto ${
                isDarkTheme ? 'text-white/80' : 'text-ink/75 dark:text-paper/75'
              }`}>
                {description}
              </p>
            )}

            {image && (
              <div className={`mt-10 relative ${aspectClass} max-w-3xl mx-auto overflow-hidden rounded-3xl border border-line shadow-2xl group`}>
                <img
                  src={asset(image)}
                  alt={title || 'Section Media'}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {badge && (
                  <div className="absolute top-4 left-4 rounded-full bg-black/75 backdrop-blur-md px-4 py-1.5 text-xs font-mono font-bold text-gold border border-white/20 shadow-lg">
                    {badge}
                  </div>
                )}
              </div>
            )}

            {Array.isArray(badges) && badges.length > 0 && (
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {badges.map((b, bIdx) => (
                  <span
                    key={bIdx}
                    className={`rounded-full border px-4 py-1.5 text-xs font-mono font-semibold ${
                      isDarkTheme
                        ? 'bg-white/10 border-white/20 text-emerald-300'
                        : 'bg-forest/5 dark:bg-white/10 border-forest/15 dark:border-white/15 text-forest dark:text-emerald-300'
                    }`}
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}

            {Array.isArray(items) && items.length > 0 && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto text-left">
                {items
                  .filter((item) => item.isActive !== false)
                  .map((it, idx) => (
                    <div
                      key={it._id || idx}
                      className={`rounded-2xl border p-5 space-y-2 shadow-sm ${
                        isDarkTheme
                          ? 'bg-white/[0.06] border-white/10'
                          : 'bg-white/80 dark:bg-white/[0.04] border-line'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-gold px-2.5 py-0.5 rounded-full bg-gold/10 border border-gold/20">
                          {it.icon || String(idx + 1).padStart(2, '0')}
                        </span>
                        {it.badge && (
                          <span className={`text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                            isDarkTheme
                              ? 'bg-emerald-400/20 text-emerald-300'
                              : 'bg-forest/10 dark:bg-emerald-500/20 text-forest dark:text-emerald-300'
                          }`}>
                            {it.badge}
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-base font-bold leading-snug">
                        {it.title}
                      </h4>
                      {it.description && (
                        <p className={`text-xs leading-relaxed ${
                          isDarkTheme ? 'text-white/70' : 'text-ink/70 dark:text-paper/70'
                        }`}>
                          {it.description}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}

            {(primaryButtonText || secondaryButtonText) && (
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                {primaryButtonText && (
                  <Link to={primaryButtonLink || '/inquiry'} className="btn-primary">
                    {primaryButtonText} →
                  </Link>
                )}
                {secondaryButtonText && (
                  <Link to={secondaryButtonLink || '/products'} className="btn-outline">
                    {secondaryButtonText}
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 3. HIGHLIGHT BANNER LAYOUT
  if (layout === 'banner') {
    return (
      <section className={`py-14 md:py-20 relative overflow-hidden ${bgClasses}`}>
        <div className="container-x">
          <div className={`rounded-3xl border p-8 md:p-12 lg:p-14 shadow-xl backdrop-blur-sm ${
            isDarkTheme
              ? 'bg-black/30 border-white/15'
              : 'bg-white/90 dark:bg-white/[0.04] border-line/80'
          }`}>
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-8 space-y-4">
                {eyebrow && (
                  <span className={`eyebrow font-mono uppercase tracking-widest text-xs font-bold inline-block px-3 py-1 rounded-full ${
                    isDarkTheme ? 'bg-gold/20 text-gold border border-gold/30' : 'text-gold'
                  }`}>
                    {eyebrow}
                  </span>
                )}
                {title && (
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                    {title}
                  </h2>
                )}
                {description && (
                  <p className={`text-base sm:text-lg leading-relaxed ${
                    isDarkTheme ? 'text-white/80' : 'text-ink/75 dark:text-paper/75'
                  }`}>
                    {description}
                  </p>
                )}
                {Array.isArray(badges) && badges.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {badges.map((b, bIdx) => (
                      <span
                        key={bIdx}
                        className={`rounded-full border px-3 py-1 text-xs font-mono font-bold ${
                          isDarkTheme
                            ? 'bg-emerald-400/15 border-emerald-400/30 text-emerald-300'
                            : 'bg-forest/5 dark:bg-emerald-500/10 border-forest/20 dark:border-emerald-500/20 text-forest dark:text-emerald-400'
                        }`}
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center gap-5">
                {statNumber && (
                  <div className="text-left lg:text-right">
                    <div className="font-display text-4xl sm:text-5xl font-extrabold text-gold tracking-tight">
                      {statNumber}
                    </div>
                    {statLabel && (
                      <div className={`text-xs font-mono uppercase tracking-wider mt-1 ${
                        isDarkTheme ? 'text-white/70' : 'text-ink/65 dark:text-paper/65'
                      }`}>
                        {statLabel}
                      </div>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  {primaryButtonText && (
                    <Link to={primaryButtonLink || '/inquiry'} className="btn-primary text-xs">
                      {primaryButtonText} →
                    </Link>
                  )}
                  {secondaryButtonText && (
                    <Link to={secondaryButtonLink || '/products'} className="btn-outline text-xs">
                      {secondaryButtonText}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 4. FULL HERO BANNER (Immersive wide presentation)
  if (layout === 'full_hero') {
    return (
      <section className="relative py-20 md:py-28 overflow-hidden bg-forest text-white border-b border-forest/30">
        {image && (
          <div className="absolute inset-0 z-0">
            <img
              src={asset(image)}
              alt={title || ''}
              loading="lazy"
              className="h-full w-full object-cover opacity-25 filter blur-[1px] scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c2419] via-[#0c2419]/90 to-[#0c2419]/70" />
          </div>
        )}

        <div className="container-x relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            {eyebrow && (
              <span className="eyebrow text-gold font-mono uppercase tracking-widest text-xs font-bold inline-block px-4 py-1.5 rounded-full bg-gold/15 border border-gold/30">
                {eyebrow}
              </span>
            )}

            {title && (
              <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-paper">
                {title}
              </h2>
            )}

            {description && (
              <p className="text-base sm:text-xl text-paper/85 max-w-2xl mx-auto leading-relaxed font-light">
                {description}
              </p>
            )}

            {Array.isArray(badges) && badges.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                {badges.map((b, bIdx) => (
                  <span
                    key={bIdx}
                    className="rounded-full bg-white/10 border border-white/20 px-3.5 py-1 text-xs font-mono text-emerald-300"
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}

            {(primaryButtonText || secondaryButtonText) && (
              <div className="flex flex-wrap justify-center gap-4 pt-4">
                {primaryButtonText && (
                  <Link to={primaryButtonLink || '/inquiry'} className="btn-gold">
                    {primaryButtonText} →
                  </Link>
                )}
                {secondaryButtonText && (
                  <Link to={secondaryButtonLink || '/products'} className="btn-outline border-white/40 text-white hover:bg-white/10">
                    {secondaryButtonText}
                  </Link>
                )}
              </div>
            )}

            {statNumber && (
              <div className="pt-8 border-t border-white/10 mt-8">
                <div className="font-display text-4xl sm:text-5xl font-extrabold text-gold">{statNumber}</div>
                {statLabel && <div className="text-xs font-mono uppercase tracking-widest text-white/70 mt-1">{statLabel}</div>}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 5 & 6. SPLIT LAYOUT (split_right or split_left)
  const isImageLeft = layout === 'split_left';

  return (
    <section className={`py-16 md:py-24 relative overflow-hidden ${bgClasses}`}>
      <div className="container-x">
        <div className="grid gap-10 lg:gap-16 lg:grid-cols-12 items-start">
          {/* Media Column (5 cols) */}
          {image && (
            <div className={`lg:col-span-5 ${isImageLeft ? 'lg:order-1' : 'lg:order-2'}`}>
              <div className={`relative ${aspectClass} overflow-hidden rounded-3xl border shadow-xl group ${
                isDarkTheme ? 'border-white/15 bg-white/5' : 'border-line bg-forest/5'
              }`}>
                <img
                  src={asset(image)}
                  alt={title || ''}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {badge && (
                  <div className="absolute top-4 left-4 rounded-full bg-black/75 backdrop-blur-md px-3.5 py-1 text-xs font-mono font-bold text-gold border border-white/20 shadow-md">
                    {badge}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Text Content Column */}
          <div className={`${image ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl'} space-y-5 ${isImageLeft ? 'lg:order-2' : 'lg:order-1'}`}>
            {eyebrow && (
              <div className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-mono font-bold ${
                isDarkTheme
                  ? 'bg-emerald-400/15 border-emerald-400/30 text-emerald-300'
                  : 'bg-forest/5 dark:bg-emerald-500/10 border-forest/15 dark:border-emerald-500/20 text-forest dark:text-emerald-400'
              }`}>
                <span>{eyebrow}</span>
              </div>
            )}

            {title && (
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {title}
              </h2>
            )}

            {description && (
              <p className={`text-base sm:text-lg leading-relaxed font-light whitespace-pre-line ${
                isDarkTheme ? 'text-white/80' : 'text-ink/75 dark:text-paper/75'
              }`}>
                {description}
              </p>
            )}

            {Array.isArray(badges) && badges.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2.5">
                {badges.map((b, bIdx) => (
                  <span
                    key={bIdx}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-mono font-semibold ${
                      isDarkTheme
                        ? 'bg-white/10 border-white/20 text-emerald-300'
                        : 'bg-forest/5 dark:bg-white/10 border-forest/20 dark:border-white/15 text-forest dark:text-emerald-300'
                    }`}
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}

            {Array.isArray(items) && items.length > 0 && (
              <div className="pt-2 grid gap-3 sm:grid-cols-2">
                {items
                  .filter((item) => item.isActive !== false)
                  .map((it, idx) => (
                    <div
                      key={it._id || idx}
                      className={`rounded-2xl border p-4 space-y-1.5 shadow-2xs backdrop-blur-xs ${
                        isDarkTheme
                          ? 'bg-white/[0.06] border-white/10'
                          : 'bg-white/60 dark:bg-white/[0.03] border-line/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        {it.icon && (
                          <span className="font-mono text-xs font-bold text-gold px-2 py-0.5 rounded-full bg-gold/10 border border-gold/20">
                            {it.icon}
                          </span>
                        )}
                        {it.badge && (
                          <span className={`text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                            isDarkTheme
                              ? 'bg-emerald-400/20 text-emerald-300'
                              : 'bg-forest/10 dark:bg-emerald-500/20 text-forest dark:text-emerald-300'
                          }`}>
                            {it.badge}
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-base font-bold leading-snug">
                        {it.title}
                      </h4>
                      {it.description && (
                        <p className={`text-xs leading-relaxed ${
                          isDarkTheme ? 'text-white/70' : 'text-ink/70 dark:text-paper/70'
                        }`}>
                          {it.description}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}

            {(statNumber || primaryButtonText || secondaryButtonText) && (
              <div className="pt-4 flex flex-wrap items-center gap-5">
                {statNumber && (
                  <div className="pr-4 border-r border-line/60">
                    <div className="font-display text-3xl sm:text-4xl font-extrabold text-gold leading-none">
                      {statNumber}
                    </div>
                    {statLabel && (
                      <div className={`text-[11px] font-mono uppercase tracking-wider mt-1 ${
                        isDarkTheme ? 'text-white/65' : 'text-ink/60 dark:text-paper/60'
                      }`}>
                        {statLabel}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  {primaryButtonText && (
                    <Link to={primaryButtonLink || '/inquiry'} className="btn-primary">
                      {primaryButtonText} →
                    </Link>
                  )}
                  {secondaryButtonText && (
                    <Link to={secondaryButtonLink || '/products'} className="btn-outline">
                      {secondaryButtonText}
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
