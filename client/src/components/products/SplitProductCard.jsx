/**
 * @file SplitProductCard.jsx
 * @description Modern split-layout product card and BentoHighlightCard feature banner used on the Products and Categories pages.
 */
import { Link } from 'react-router-dom';
import { asset } from '../../api/axios.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

/**
 * Modern Split Card matching NMC Brand identity:
 * Left side: Bold, clean typography with Forest Green & Gold accents
 * Right side: Packshot standing tall with realistic drop shadow
 */
export function SplitProductCard({ product }) {
  const { t } = useLanguage();

  return (
    <Link
      to={`/product-details/${product.slug}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#e8e2d5] dark:border-line bg-[#faf8f4] dark:bg-[#132019] p-5 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] will-change-transform transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-gold/75 hover:bg-white dark:hover:bg-[#16271f] hover:shadow-[0_20px_42px_rgba(22,56,43,0.12),0_0_0_1px_rgba(198,145,46,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      {/* Subtle Light Sheen Sweep on Hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent skew-x-[-20deg] transition-transform duration-700 ease-out group-hover:translate-x-[180%] z-10"
      />
      <div className="relative z-0 flex items-start justify-between gap-4 flex-1">
        {/* Left Column: Bold Multi-Line Typography & Specs */}
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            {product.segment?.name && (
              <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-forest dark:text-gold block truncate mb-1">
                {product.segment.name}
              </span>
            )}
            <h3 className="font-display text-lg sm:text-2xl font-black leading-tight text-ink dark:text-paper group-hover:text-forest dark:group-hover:text-gold transition-colors line-clamp-2 min-h-[2.5rem] sm:min-h-[3.5rem]">
              {product.name}
            </h3>
            {product.shortDescription ? (
              <p className="mt-2 line-clamp-2 text-xs text-ink/65 dark:text-paper/70 leading-relaxed min-h-[2rem]">
                {product.shortDescription}
              </p>
            ) : (
              <div className="min-h-[2rem]" />
            )}
          </div>

          <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] font-mono text-ink/50 dark:text-paper/50">
            {product.hsCode && (
              <span className="rounded-md bg-white dark:bg-[#182820] px-2 py-0.5 border border-line/70 dark:border-line text-ink dark:text-paper/80 font-bold">
                HS {product.hsCode}
              </span>
            )}
            {product.origin && (
              <span className="rounded-md bg-white dark:bg-[#182820] px-2 py-0.5 border border-line/70 dark:border-line text-ink dark:text-paper/80 truncate max-w-[130px]">
                📍 {product.origin}
              </span>
            )}
            <span className="inline-flex items-center text-forest dark:text-gold font-bold mt-1 group-hover:text-gold group-hover:translate-x-1 transition-all">
              {t('viewProduct') || 'View Details'} →
            </span>
          </div>
        </div>

        {/* Right Column: Uniform 4:3 Product Image Frame with consistent inner margin */}
        <div className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white dark:bg-[#0d1611] w-28 xs:w-32 sm:w-40 aspect-[4/3] p-2.5 shadow-sm border border-line/60 dark:border-line">
          {product.image ? (
            <img
              src={asset(product.image)}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/NMC logo.png';
                e.target.className = 'h-full w-full object-contain p-2';
              }}
            />
          ) : (
            <div className="grid h-full w-full place-items-center rounded-xl bg-line/20 dark:bg-white/5 font-mono text-xs text-ink/30 dark:text-paper/30">
              {t('noImage') || 'Export Item'}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

/**
 * Bento Highlight Feature Banner (NMC Brand Forest Green & Gold)
 */
export function BentoHighlightCard({
  badge,
  title = 'Export Purity, Perfected',
  subtitle = 'Light, crispy snack foods & pure farm harvests crafted with uncompromising international food standards.',
  bullet,
  bullets,
  buttonText,
  buttonLink = '/inquiry',
  secondaryButtonText,
  secondaryButtonLink = '/brochures',
}) {
  const { t } = useLanguage();

  const bulletList = Array.isArray(bullets) && bullets.length > 0
    ? bullets
    : bullet
      ? [bullet]
      : ['100% Sortex Cleaned · Phytosanitary Certified · Custom Buyer Labeling'];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f2b20] to-[#16382b] p-5 sm:p-7 md:p-9 text-paper shadow-lg border border-gold/30 col-span-1 sm:col-span-2 lg:col-span-2">
      {/* Decorative Watermark */}
      <span className="pointer-events-none absolute -right-6 -bottom-6 font-display text-7xl sm:text-8xl font-black text-white/5 select-none uppercase">
        NMC
      </span>

      <div className="relative z-10 max-w-xl">
        {badge && (
          <span className="inline-block rounded-full bg-gold/20 px-3 py-1 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gold border border-gold/40">
            {badge}
          </span>
        )}
        {title && (
          <h3 className="mt-2.5 font-display text-xl sm:text-2xl md:text-3xl font-black leading-tight text-white">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="mt-2 text-xs sm:text-sm text-paper/80 leading-relaxed">
            {subtitle}
          </p>
        )}

        {bulletList.length > 0 && (
          <div className="mt-3.5 space-y-1.5">
            {bulletList.map((item, idx) => (
              <p key={idx} className="font-mono text-xs text-gold/90 font-medium flex items-start gap-2">
                <span className="text-gold font-bold shrink-0 mt-0.5">✓</span>
                <span>{item}</span>
              </p>
            ))}
          </div>
        )}

        {(buttonText || secondaryButtonText) && (
          <div className="mt-5 sm:mt-6 flex flex-col xs:flex-row flex-wrap gap-2.5 sm:gap-3">
            {buttonText && (
              <Link
                to={buttonLink || '/inquiry'}
                className="rounded-full bg-gold px-4 sm:px-5 py-2.5 text-xs font-bold text-ink shadow-md transition hover:bg-gold/90 text-center"
              >
                {buttonText} →
              </Link>
            )}
            {secondaryButtonText && (
              <Link
                to={secondaryButtonLink || '/brochures'}
                className="rounded-full border border-white/30 bg-white/10 px-4 sm:px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 text-center"
              >
                {secondaryButtonText} 📄
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
