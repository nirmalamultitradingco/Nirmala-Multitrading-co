/**
 * @file Partners.jsx
 * @description Public Partners page with equal-height aligned PartnerCard grid, Become a Partner CTA banner, and live Admin sync.
 */
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import SectionHeading from '../components/SectionHeading.jsx';
import PartnerCard from '../components/PartnerCard.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import DynamicPageSection from '../components/DynamicPageSection.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { onLiveSync } from '../utils/liveSync.js';

export default function Partners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();
  const { siteContent } = useSiteContent();
  const pageConfig = siteContent?.partnersPage || {};

  const loadPartners = useCallback(() => {
    return api
      .get('/partners', { params: { _t: Date.now() } })
      .then((r) => setPartners(Array.isArray(r.data) ? r.data : []))
      .catch(() => setPartners([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadPartners();
    return onLiveSync(['partners', 'site-content'], (topic) => {
      if (topic === 'partners') loadPartners();
    });
  }, [loadPartners]);

  return (
    <div className="container-x py-14 md:py-20 space-y-16">
      {/* 1. SECTION HEADER WITH BECOME A PARTNER ACTION BUTTON */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-line/60 pb-6">
          <div className="max-w-2xl">
            <SectionHeading
              eyebrow={pageConfig.eyebrow || 'Collaborations'}
              title={pageConfig.title || 'Our Partners'}
            >
              {pageConfig.description || 'Trusted Indian growers, processors, and certified manufacturers supplying global export consignments.'}
            </SectionHeading>
          </div>

          <Link
            to="/become-a-partner"
            className="btn-primary shrink-0 text-sm font-bold shadow-md hover:shadow-lg inline-flex items-center gap-2 self-start sm:self-end"
          >
            <span>🤝</span>
            <span>Become a Partner →</span>
          </Link>
        </div>

        {/* Partners Grid — Equal Height & Properly Aligned */}
        {loading ? (
          <div className="py-16"><Loader /></div>
        ) : partners.length === 0 ? (
          <div className="mt-10">
            <EmptyState title={t('noPartners')} hint={t('addPartners')} />
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
            {partners.map((p) => (
              <PartnerCard key={p._id} partner={p} />
            ))}
          </div>
        )}
      </section>

      {/* DYNAMIC CUSTOM PARTNERS PAGE SECTIONS */}
      {Array.isArray(siteContent?.pageSections?.partners) &&
        siteContent.pageSections.partners
          .filter((sec) => sec.isActive !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map((sec, idx) => (
            <DynamicPageSection key={sec._id || idx} section={sec} index={idx} />
          ))}

      {/* 2. HIGH-IMPACT "BECOME A PARTNER" HERO CTA BANNER */}
      {pageConfig.isActive !== false && (pageConfig.bannerTitle || pageConfig.bannerDescription || pageConfig.bannerEyebrow) && (
        <section className="relative overflow-hidden rounded-3xl bg-forest px-8 py-14 text-paper md:px-14 shadow-2xl">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-black/20 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              {pageConfig.bannerEyebrow && (
                <span className="inline-block rounded-full bg-gold/20 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-gold border border-gold/30">
                  {pageConfig.bannerEyebrow}
                </span>
              )}
              {pageConfig.bannerTitle && (
                <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
                  {pageConfig.bannerTitle}
                </h2>
              )}
              {pageConfig.bannerDescription && (
                <p className="mt-3 text-sm leading-relaxed text-paper/80 sm:text-base">
                  {pageConfig.bannerDescription}
                </p>
              )}

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-medium text-paper/90">
                <span className="flex items-center gap-1.5">
                  <span className="text-gold">✓</span> Direct Overseas Supermarket Placement
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-gold">✓</span> Transparent Export Pricing &amp; Assured Payments
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-gold">✓</span> Export Compliance &amp; Lab Assay Support
                </span>
              </div>
            </div>

            {(pageConfig.bannerButtonText || pageConfig.bannerSecondaryText) && (
              <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[220px]">
                {pageConfig.bannerButtonText && (
                  <Link
                    to={pageConfig.bannerButtonLink || '/become-a-partner'}
                    className="btn-gold px-8 py-3.5 text-center text-sm font-bold shadow-lg hover:shadow-xl transition"
                  >
                    {pageConfig.bannerButtonText}
                  </Link>
                )}
                {pageConfig.bannerSecondaryText && (
                  <Link
                    to={pageConfig.bannerSecondaryLink || '/inquiry'}
                    className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-center text-xs font-semibold text-paper transition hover:bg-white/20"
                  >
                    {pageConfig.bannerSecondaryText}
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
