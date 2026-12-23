/**
 * @file Home.jsx
 * @description Public Home page: orchestrates Hero, Featured/New Arrivals/Segments sliders, Trade capabilities, Partners, Global Map, Certifications, and CTA.
 */

import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';

import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

import HeroSlider from '../components/HeroSlider.jsx';
import FeaturedProductsSlider from '../components/FeaturedProductsSlider.jsx';
import NewArrivalsSlider from '../components/NewArrivalsSlider.jsx';
import ExploreProductsSlider from '../components/ExploreProductsSlider.jsx';
import EngineerTradeSection from '../components/EngineerTradeSection.jsx';
import PartnersSlider from '../components/PartnersSlider.jsx';
import GlobalServedMap from '../components/GlobalServedMap.jsx';
import CertificateSlider from '../components/CertificateSlider.jsx';
import DynamicPageSection from '../components/DynamicPageSection.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { onLiveSync } from '../utils/liveSync.js';

export default function Home() {
  const { t } = useLanguage();
  const { siteContent } = useSiteContent();
  const [data, setData] = useState({
    segments: [],
    featured: [],
    newArrivals: [],
    partners: [],
  });

  const [loading, setLoading] = useState(true);

  const loadHomeData = useCallback(async () => {
    try {
      const [seg, prodFeatured, prodLatest, part] = await Promise.all([
        api.get('/segments', { params: { _t: Date.now() } }),
        api.get('/products', {
          params: {
            featured: 'true',
            limit: 12,
            _t: Date.now(),
          },
        }),
        api.get('/products', {
          params: {
            sort: 'latest',
            limit: 12,
            _t: Date.now(),
          },
        }),
        api.get('/partners', { params: { _t: Date.now() } }),
      ]);

      setData({
        segments: Array.isArray(seg?.data) ? seg.data : [],
        featured: Array.isArray(prodFeatured?.data?.products) ? prodFeatured.data.products : [],
        newArrivals: Array.isArray(prodLatest?.data?.products) ? prodLatest.data.products : [],
        partners: Array.isArray(part?.data) ? part.data : [],
      });
    } catch (error) {
      console.error('Home page API error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
    return onLiveSync(['segments', 'products', 'partners'], () => {
      loadHomeData();
    });
  }, [loadHomeData]);

  const engineerTrade = siteContent?.engineerTrade || null;
  const homeHero = siteContent?.homeHero || null;
  const newArrivalsContent = siteContent?.newArrivals || null;
  const featuredSection = siteContent?.featuredSection || null;
  const exploreProductsSection = siteContent?.exploreProductsSection || null;
  const partnersSection = siteContent?.partnersSection || null;
  const homeCta = siteContent?.homeCta || null;
  const pageSections = Array.isArray(siteContent?.pageSections?.home) ? siteContent.pageSections.home : [];

  useEffect(() => {
    const nodes = document.querySelectorAll('.home-reveal, .home-reveal-item');
    if (!nodes.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -8% 0px' }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [loading, data.featured.length, data.newArrivals.length, data.segments.length, data.partners.length, engineerTrade]);

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO BANNER */}
      <HeroSlider heroContent={homeHero} />

      {/* EXPORT CREDENTIALS & PORT PROXIMITY TRUST RIBBON */}
      <div className="border-y border-line/70 bg-[#fbf9f4] dark:bg-[#101b15] py-3 sm:py-3.5 transition-colors">
        <div className="container-x flex items-center justify-between gap-4 overflow-x-auto scrollbar-none text-xs font-mono">
          <div className="flex items-center gap-2 shrink-0 text-ink/80 dark:text-paper/80 font-bold">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>APEDA Reg. Merchant Exporter</span>
          </div>
          <span className="text-ink/20 dark:text-paper/20 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5 shrink-0 text-ink/80 dark:text-paper/80 font-bold">
            <span>🌿</span>
            <span>Spices Board of India</span>
          </div>
          <span className="text-ink/20 dark:text-paper/20 hidden md:inline">•</span>
          <div className="flex items-center gap-1.5 shrink-0 text-ink/80 dark:text-paper/80 font-bold">
            <span>📜</span>
            <span>FSSAI Central Food Safety</span>
          </div>
          <span className="text-ink/20 dark:text-paper/20 hidden lg:inline">•</span>
          <div className="flex items-center gap-1.5 shrink-0 text-ink/80 dark:text-paper/80 font-bold">
            <span>⚓</span>
            <span>Port Direct: Mundra &amp; JNPT</span>
          </div>
          <span className="text-ink/20 dark:text-paper/20 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5 shrink-0 text-gold font-bold">
            <span>🌍</span>
            <span>40+ Global Destination Ports</span>
          </div>
        </div>
      </div>

      {/* API CONTENT */}
      {loading ? (
        <Loader />
      ) : (
        <>
          {/* 2. FEATURED PRODUCTS (AUTO-ROTATING CAROUSEL) */}
          {data.featured.length > 0 && (!featuredSection || featuredSection.isActive !== false) && (
            <section className="container-x py-16 md:py-20 home-reveal-section">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end home-reveal">
                <SectionHeading
                  eyebrow={featuredSection ? featuredSection.eyebrow : (t('nextShipment') || 'The next shipment')}
                  title={featuredSection ? featuredSection.title : (t('featuredProducts') || 'Featured product details')}
                />
                {(featuredSection?.linkText !== '' && (featuredSection?.linkText || t('viewAll') || 'All product details →')) && (
                  <Link
                    to={featuredSection?.linkTo || '/product-details'}
                    className="text-sm font-semibold text-forest hover:text-ink transition hover:underline"
                  >
                    {featuredSection ? featuredSection.linkText : (t('viewAll') || 'All product details →')}
                  </Link>
                )}
              </div>

              <FeaturedProductsSlider products={data.featured} />
            </section>
          )}

          {/* 3. NEW PRODUCT ARRIVALS (AUTO-ROTATING CAROUSEL SLIDE) */}
          {(!newArrivalsContent || newArrivalsContent.isActive !== false) && (
            <section className="container-x py-16 md:py-20 home-reveal-section border-t border-line/60">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end home-reveal">
                <div>
                  <SectionHeading
                    eyebrow={newArrivalsContent ? newArrivalsContent.eyebrow : 'Fresh Season Harvest'}
                    title={newArrivalsContent ? newArrivalsContent.title : 'New Arrival Export Consignments'}
                  />
                  {newArrivalsContent?.description && (
                    <p className="mt-2 text-sm text-ink/70 dark:text-paper/70 max-w-2xl">
                      {newArrivalsContent.description}
                    </p>
                  )}
                </div>
                <Link
                  to="/products"
                  className="text-sm font-semibold text-forest dark:text-gold hover:text-ink dark:hover:text-paper transition hover:underline"
                >
                  {t('browseProducts') || 'Browse all categories →'}
                </Link>
              </div>

              <NewArrivalsSlider
                config={newArrivalsContent}
                products={data.newArrivals}
              />
            </section>
          )}

          {/* 4. EXPLORE OUR PRODUCTS (AUTO-ROTATING CAROUSEL) */}
          {data.segments.length > 0 && (!exploreProductsSection || exploreProductsSection.isActive !== false) && (
            <ExploreProductsSlider
              segments={data.segments}
              config={exploreProductsSection}
            />
          )}

          {/* 5. ENGINEER HIGH-VOLUME TRADE (ADMIN-MANAGED WITH GREEN BACKGROUND) */}
          <EngineerTradeSection content={engineerTrade} />

          {/* 6. COMPANIES WE WORK WITH (AUTO-ROTATING CAROUSEL) */}
          {data.partners.length > 0 && (!partnersSection || partnersSection.isActive !== false) && (
            <PartnersSlider
              partners={data.partners}
              config={partnersSection}
            />
          )}
        </>
      )}

      {/* 7. GLOBAL EXPORT DESTINATIONS MAP */}
      <GlobalServedMap />

      {/* 8. CERTIFICATES & ACCREDITATIONS (AUTO-ROTATING CAROUSEL) */}
      <CertificateSlider />

      {/* DYNAMIC CUSTOM HOME PAGE SECTIONS (Managed via Admin Panel) */}
      {Array.isArray(pageSections) &&
        pageSections
          .filter((sec) => sec.isActive !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map((sec, idx) => (
            <DynamicPageSection key={sec._id || idx} section={sec} index={idx} />
          ))}

      {/* 9. CALL TO ACTION */}
      {(!homeCta || homeCta.isActive !== false) && (() => {
        const ctaEyebrow = homeCta ? homeCta.eyebrow : (t('readyToTalk') || 'Ready to talk?');
        const ctaTitle = homeCta ? homeCta.title : (t('buyingPrompt') || "Tell us what you're buying — we'll send samples and pricing.");
        const ctaButtonText = homeCta ? homeCta.buttonText : (t('sendInquiry') || 'Send an inquiry');

        if (!ctaEyebrow && !ctaTitle && !homeCta?.description && !ctaButtonText) return null;

        return (
          <section className="container-x py-16 md:py-24 home-reveal-section">
            <div className="home-reveal overflow-hidden rounded-3xl bg-forest px-8 py-16 text-center text-paper md:px-16 shadow-2xl">
              {ctaEyebrow && (
                <p className="eyebrow text-gold">
                  {ctaEyebrow.replace(/\?+$/, '?')}
                </p>
              )}
              {ctaTitle && (
                <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {ctaTitle}
                </h2>
              )}
              {homeCta?.description && (
                <p className="mx-auto mt-3 max-w-xl text-paper/75 text-sm sm:text-base leading-relaxed">
                  {homeCta.description}
                </p>
              )}
              {ctaButtonText && (
                <Link to={homeCta?.buttonLink || '/inquiry'} className="btn-gold mt-8 inline-block">
                  {ctaButtonText}
                </Link>
              )}
            </div>
          </section>
        );
      })()}
    </div>
  );
}

