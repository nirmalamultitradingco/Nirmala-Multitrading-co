import { asset } from '../api/axios.js';

export default function PartnerCard({ partner }) {
  const safeWebsite =
    partner?.website && partner.website.trim()
      ? /^https?:\/\//i.test(partner.website.trim()) || partner.website.trim().startsWith('/')
        ? partner.website.trim()
        : `https://${partner.website.trim()}`
      : '';

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-line/80 bg-white dark:bg-[#132019] p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_18px_36px_rgba(22,56,43,0.10)]">
      {/* Top Row: Fixed-size Centered Logo + Name & Country */}
      <div className="flex items-center gap-4 min-h-[3.75rem]">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f8f6f0] dark:bg-white/10 border border-line/70 p-2">
          {partner.logo ? (
            <img
              src={asset(partner.logo)}
              alt={partner.name}
              loading="lazy"
              className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextSibling) e.currentTarget.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <span
            className="h-full w-full items-center justify-center font-display font-bold text-forest dark:text-gold text-xl"
            style={{ display: partner.logo ? 'none' : 'flex' }}
          >
            {partner.name?.[0]?.toUpperCase() || '🤝'}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base sm:text-lg font-bold leading-snug text-ink dark:text-paper line-clamp-2 group-hover:text-forest dark:group-hover:text-gold transition-colors">
            {partner.name}
          </h3>
          {partner.country ? (
            <p className="mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-moss dark:text-gold truncate">
              {partner.country}
            </p>
          ) : (
            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-ink/40 dark:text-paper/40">
              Export Partner
            </p>
          )}
        </div>
      </div>

      {/* Description (Consistent aligned block height, flex-1 pushes footer to exact same bottom line) */}
      <p className="mt-4 flex-1 text-sm leading-relaxed text-ink/70 dark:text-paper/70 line-clamp-3 min-h-[4.2rem]">
        {partner.description || 'Verified manufacturing and supply partner supporting global agro-food exports.'}
      </p>

      {/* Bottom Aligned Action Bar — Identical height & horizontal baseline across all boxes */}
      <div className="mt-5 pt-4 border-t border-line/60 dark:border-line flex items-center justify-between gap-3 min-h-[3.25rem]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/5 dark:bg-gold/10 border border-forest/15 dark:border-gold/25 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-forest dark:text-gold shrink-0 whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Verified Partner
        </span>

        {safeWebsite ? (
          <a
            href={safeWebsite}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-lg border border-forest/25 bg-forest/5 dark:border-gold/35 dark:bg-gold/10 px-3.5 py-1.5 text-xs font-bold text-forest dark:text-gold transition-all duration-200 hover:bg-forest hover:text-white hover:border-forest dark:hover:bg-gold dark:hover:text-[#0d1611] whitespace-nowrap shrink-0"
          >
            Visit website →
          </a>
        ) : (
          <span className="inline-flex items-center justify-center rounded-lg border border-line/70 bg-[#fbf9f4] dark:bg-white/5 px-3.5 py-1.5 text-xs font-mono text-ink/40 dark:text-paper/40 whitespace-nowrap shrink-0">
            NMC Network
          </span>
        )}
      </div>
    </article>
  );
}
