import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import api, { asset } from '../api/axios.js';
import TestimonialsSlider from '../components/TestimonialsSlider.jsx';
import DynamicPageSection from '../components/DynamicPageSection.jsx';

const defaultAboutHero = {
  eyebrow: 'About NMC',
  title: 'India’s Taste. The World’s Table',
  description:
    'We connect trusted Indian food products with international buyers through a clear, organised export process.',
  badges: [
    '✓ APEDA & Spice Board Registered',
    '✓ Port Direct Mundra & JNPT',
    '✓ 40+ Destination Ports',
  ],
};

const defaultAboutApproach = {
  eyebrow: 'Our approach',
  title: 'What sets us apart',
  description:
    'A structured approach to sourcing, documentation and export coordination — designed to make international buying clearer and more dependable.',
  items: [
    {
      side: 'left',
      icon: '01',
      title: 'The beginning',
      description:
        'We started with a simple idea: make quality Indian food products easier for international buyers to source with confidence.',
      image:
        'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80',
    },
    {
      side: 'right',
      icon: '02',
      title: 'Built around quality',
      description:
        'Every product opportunity is supported with clear specifications, packaging details, certifications and practical export documentation.',
      image:
        'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80',
    },
    {
      side: 'left',
      icon: '03',
      title: 'Ready for global buyers',
      description:
        'From product selection and samples to pricing and shipment coordination, we keep the process organised around the buyer and destination market.',
      image:
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
    },
  ],
};

const defaultWhyChooseUs = {
  eyebrow: 'Why choose us',
  title: 'A practical partner for international food sourcing',
  description:
    'We combine product knowledge, supplier coordination and export documentation to make buying from India clearer and easier.',
  items: [
    {
      icon: '01',
      title: 'Reliable sourcing',
      description:
        'We coordinate with established growers and food companies and match products to buyer requirements.',
    },
    {
      icon: '02',
      title: 'Export-ready information',
      description:
        'Clear specifications, packaging, certifications and documentation support before shipment.',
    },
    {
      icon: '03',
      title: 'Buyer-focused coordination',
      description:
        'One organised point of contact for samples, pricing, production updates and logistics.',
    },
  ],
};

const defaultTestimonials = {
  eyebrow: 'Client feedback',
  title: 'What our clients say about us',
  description:
    'Feedback from buyers and partners who value clear communication, reliable information and a well-coordinated export process.',
  items: [
    {
      logo: 'NMC',
      quote:
        'Clear communication, practical product information and a smooth process from inquiry to shipment.',
      name: 'Amanda Smith',
      role: 'Import Buyer',
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=180&q=80',
      order: 1,
    },
    {
      logo: 'GLOBAL FOODS',
      quote:
        'The team understood our market requirements and helped us coordinate samples, specifications and pricing efficiently.',
      name: 'Mark Wilson',
      role: 'Procurement Manager',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=180&q=80',
      order: 2,
    },
    {
      logo: 'TRADE PARTNERS',
      quote:
        'A dependable point of contact for Indian food products, export documentation and shipment coordination.',
      name: 'Jessica Smith',
      role: 'Category Manager',
      avatar:
        'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=180&q=80',
      order: 3,
    },
  ],
};

function formatStageDescription(rawDesc) {
  if (!rawDesc) return { subtitle: '', paragraphs: [] };
  const trimmed = String(rawDesc).trim();
  const rawLines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
  if (rawLines.length === 0) return { subtitle: '', paragraphs: [] };

  let subtitle = '';
  let bodyLines = rawLines;

  // Check if line 1 looks like a headline/subtitle (e.g., "Where It All Started")
  if (rawLines[0].length < 85 && !rawLines[0].endsWith('.') && rawLines.length > 1) {
    subtitle = rawLines[0];
    bodyLines = rawLines.slice(1);
  }

  return { subtitle, paragraphs: bodyLines };
}

export default function About() {
  const { t } = useLanguage();
  const { siteContent } = useSiteContent();
  const [lightboxImage, setLightboxImage] = useState(null);
  const [content, setContent] = useState({
    aboutHero: siteContent?.aboutHero || defaultAboutHero,
    aboutApproach: siteContent?.aboutApproach || defaultAboutApproach,
    aboutWhyChooseUs: siteContent?.aboutWhyChooseUs || defaultWhyChooseUs,
    testimonials: siteContent?.testimonials || { items: [] },
    certificates: siteContent?.certificates || null,
    aboutCommitment: siteContent?.aboutCommitment || null,
    aboutCta: siteContent?.aboutCta || null,
    aboutSections: siteContent?.aboutSections || [],
  });

  useEffect(() => {
    if (siteContent) {
      setContent((prev) => ({
        ...prev,
        ...siteContent,
      }));
    } else {
      api
        .get('/site-content')
        .then((res) => setContent((prev) => ({ ...prev, ...res.data })))
        .catch((err) => console.error('About page content error:', err));
    }
  }, [siteContent]);

  // Handle ESC key for Lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    if (lightboxImage) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxImage]);

  const aboutHero = content.aboutHero || defaultAboutHero;
  const aboutApproach = content.aboutApproach || defaultAboutApproach;
  const whyChooseUs = content.aboutWhyChooseUs || defaultWhyChooseUs;
  const feedback = content.testimonials?.items?.length > 0 ? content.testimonials : null;
  const certsConfig = content.certificates || siteContent?.certificates;
  const commitment = content.aboutCommitment;
  const aboutCta = content.aboutCta;
  const aboutSections = Array.isArray(content.pageSections?.about) && content.pageSections.about.length > 0
    ? content.pageSections.about
    : (Array.isArray(content.aboutSections) ? content.aboutSections : []);

  return (
    <div className="overflow-x-hidden">
      {/* 1. About Header Hero */}
      <section className="border-b border-line bg-gradient-to-b from-[#fbf8f4] to-white dark:from-[#0d1611] dark:to-[#132019]">
        <div className="container-x py-16 md:py-24">
          <div className="max-w-3xl">
            {aboutHero.eyebrow && aboutHero.eyebrow.trim() ? (
              <span className="eyebrow text-gold font-mono uppercase tracking-widest text-xs">
                {aboutHero.eyebrow}
              </span>
            ) : null}
            {aboutHero.title && aboutHero.title.trim() ? (
              <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-ink dark:text-paper sm:text-5xl lg:text-6xl">
                {aboutHero.title}
              </h1>
            ) : null}
            {aboutHero.description && aboutHero.description.trim() ? (
              <p className="mt-5 text-lg leading-relaxed text-ink/75 dark:text-paper/75">
                {aboutHero.description}
              </p>
            ) : null}

            {Array.isArray(aboutHero.badges) && aboutHero.badges.filter(Boolean).length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3 sm:gap-4 text-xs font-mono">
                {aboutHero.badges.filter(Boolean).map((badge, bIdx) => (
                  <span
                    key={bIdx}
                    className={`rounded-full px-4 py-2 border font-semibold tracking-wide transition-all shadow-sm ${
                      bIdx === 0
                        ? 'bg-forest/5 dark:bg-forest/20 border-forest/20 text-forest dark:text-emerald-400'
                        : bIdx === 1
                        ? 'bg-gold/10 border-gold/30 text-gold'
                        : 'bg-ink/5 dark:bg-white/10 border-line text-ink dark:text-paper'
                    }`}
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Our Approach / What Sets Us Apart */}
      <section className="bg-paper border-b border-line py-16 md:py-24">
        <div className="container-x">
          <div className="max-w-3xl mx-auto text-center mb-14 md:mb-20">
            {aboutApproach.eyebrow && aboutApproach.eyebrow.trim() ? (
              <span className="eyebrow text-gold font-mono uppercase tracking-widest text-xs font-bold">
                {aboutApproach.eyebrow}
              </span>
            ) : null}
            {aboutApproach.title && aboutApproach.title.trim() ? (
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink dark:text-paper tracking-tight">
                {aboutApproach.title}
              </h2>
            ) : null}
            {aboutApproach.description && aboutApproach.description.trim() ? (
              <p className="mt-4 text-base sm:text-lg text-ink/70 dark:text-paper/70 leading-relaxed font-light">
                {aboutApproach.description}
              </p>
            ) : null}
          </div>

          <div className="space-y-8 sm:space-y-12 max-w-6xl mx-auto">
            {(aboutApproach.items || [])
              .filter((item) => item.isActive !== false)
              .sort((a, b) => (a.order || 0) - (b.order || 0))
              .map((item, index) => {
                const stageNumber = item.icon || String(index + 1).padStart(2, '0');
                const { subtitle, paragraphs } = formatStageDescription(item.description);

                return (
                  <article
                    key={item._id || index}
                    className="group relative rounded-3xl border border-line/80 bg-white/95 dark:bg-white/[0.03] p-6 sm:p-8 lg:p-10 shadow-sm hover:shadow-xl hover:border-gold/50 transition-all duration-300 backdrop-blur-sm"
                  >
                    <div className="grid gap-8 lg:gap-12 lg:grid-cols-12 items-start">
                      {/* Media Column (6 cols) - Exact 16:9 Aspect Ratio matching images with zero cropping */}
                      <div className="lg:col-span-6">
                        <div
                          className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#08150f] border border-line/80 dark:border-white/10 shadow-md group-hover:shadow-2xl group-hover:border-gold/50 transition-all duration-300 cursor-pointer"
                          onClick={() => {
                            if (item.image) {
                              setLightboxImage({
                                url: asset(item.image),
                                title: item.title,
                                stage: stageNumber,
                                subtitle,
                              });
                            }
                          }}
                          title="Click to view full image in high resolution"
                        >
                          {item.image ? (
                            <img
                              src={asset(item.image)}
                              alt={item.title || 'Our approach'}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = '/NMC logo.png';
                                e.currentTarget.className = 'h-full w-full object-contain p-8 bg-[#08150f]';
                              }}
                            />
                          ) : (
                            <div className="h-full w-full bg-[#08150f] flex flex-col items-center justify-center text-white/50 font-mono text-sm gap-2">
                              <span className="text-3xl">🚢</span>
                              <span className="text-gold font-bold">NMC Export Logistics</span>
                            </div>
                          )}

                          {/* Stage Pill Badge */}
                          <div className="absolute top-3.5 left-3.5 rounded-full bg-black/85 backdrop-blur-md px-3.5 py-1 font-mono text-xs font-bold text-gold border border-gold/40 shadow-md flex items-center gap-1.5 z-10 pointer-events-none">
                            <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
                            <span>STAGE {stageNumber}</span>
                          </div>

                          {/* Full View Hover Chip */}
                          {item.image && (
                            <div className="absolute bottom-3.5 right-3.5 rounded-full bg-black/80 backdrop-blur-md px-3 py-1 text-[11px] font-mono font-medium text-white/90 border border-white/20 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1.5 z-10 pointer-events-none">
                              <svg className="w-3.5 h-3.5 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                              </svg>
                              <span>View Full</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Content Column (6 cols) - Balanced 50/50 Proportion */}
                      <div className="lg:col-span-6 space-y-3.5 text-left">
                        {/* Stage Badge */}
                        <div className="inline-flex items-center gap-2 rounded-full bg-forest/5 dark:bg-emerald-500/10 border border-forest/15 dark:border-emerald-500/20 px-3.5 py-1 text-xs font-mono font-bold text-forest dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                          <span>STAGE {stageNumber}</span>
                          <span className="text-forest/30 dark:text-emerald-500/30">•</span>
                          <span className="text-gold font-semibold uppercase tracking-wider text-[10px]">Export Excellence</span>
                        </div>

                        {/* Stage Main Title */}
                        <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-ink dark:text-paper leading-snug tracking-tight">
                          {item.title}
                        </h3>

                        {/* Stage Subtitle / Theme Headline */}
                        {subtitle && (
                          <h4 className="font-display text-base sm:text-lg font-bold text-forest dark:text-emerald-400/90 leading-snug">
                            {subtitle}
                          </h4>
                        )}

                        {/* Stage Description Paragraphs */}
                        <div className="space-y-2.5 text-sm sm:text-base leading-relaxed text-ink/75 dark:text-paper/75 font-normal pt-1">
                          {paragraphs.length > 0 ? (
                            paragraphs.map((p, pIdx) => (
                              <p key={pIdx} className="leading-relaxed">
                                {p}
                              </p>
                            ))
                          ) : (
                            <p className="leading-relaxed">{item.description}</p>
                          )}
                        </div>

                        {/* Verification Protocol Footer */}
                        <div className="pt-3 border-t border-line/50 flex items-center gap-2 text-xs font-mono text-moss dark:text-emerald-400 font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                          <span>NMC Certified Export Protocol • Mundra &amp; JNPT Direct</span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
        </div>
      </section>

      {/* DYNAMIC CUSTOM ABOUT SECTIONS (Created & Managed via Admin Panel) */}
      {aboutSections.length > 0 &&
        aboutSections
          .filter((sec) => sec.isActive !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map((sec, idx) => (
            <DynamicPageSection key={sec._id || idx} section={sec} index={idx} />
          ))}

      {/* 3. Our Promise / Start a conversation */}
      {(!commitment || commitment.isActive !== false) && (commitment?.title || commitment?.description || commitment?.eyebrow) && (
        <section className="border-b border-line bg-white dark:bg-surface py-14 md:py-20">
          <div className="container-x">
            <div className="mx-auto max-w-3xl rounded-3xl border border-line bg-[#fbf9f4] dark:bg-[#122119] p-8 md:p-12 shadow-sm text-center">
              {commitment.eyebrow && commitment.eyebrow.trim() ? (
                <span className="eyebrow text-gold font-mono uppercase tracking-widest text-xs">
                  {commitment.eyebrow}
                </span>
              ) : null}
              {commitment.title && commitment.title.trim() ? (
                <h3 className="mt-2 font-display text-2xl md:text-3xl font-bold text-ink dark:text-paper">
                  {commitment.title}
                </h3>
              ) : null}
              {commitment.description && commitment.description.trim() ? (
                <p className="mt-4 text-base md:text-lg leading-relaxed text-ink/75 dark:text-paper/75">
                  {commitment.description}
                </p>
              ) : null}
              {(commitment.buttonPrimaryText || commitment.buttonSecondaryText) && (
                <div className="mt-6 flex flex-wrap justify-center gap-4">
                  {commitment.buttonPrimaryText && (
                    <Link
                      to={commitment.buttonPrimaryLink || '/inquiry?source=aboutConversation'}
                      className="btn-primary inline-flex items-center gap-2"
                    >
                      <span>{commitment.buttonPrimaryText}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                  {commitment.buttonSecondaryText && (
                    <Link
                      to={commitment.buttonSecondaryLink || '/products'}
                      className="btn-outline inline-flex items-center gap-2"
                    >
                      <span>{commitment.buttonSecondaryText}</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4. Why Choose Us (Aligned Grid with Equal Heights) */}
      <section className="border-b border-line bg-white dark:bg-surface py-16 md:py-20">
        <div className="container-x">
          <div className="about-section-intro">
            {whyChooseUs.eyebrow && <p className="eyebrow text-moss font-mono uppercase tracking-widest text-xs">{whyChooseUs.eyebrow}</p>}
            {whyChooseUs.title && <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink dark:text-paper">{whyChooseUs.title}</h2>}
            {whyChooseUs.description && <p className="max-w-2xl text-ink/70 dark:text-paper/70">{whyChooseUs.description}</p>}
          </div>

          <div className="grid gap-6 md:grid-cols-3 mt-10">
            {(whyChooseUs.items || [])
              .filter((item) => item.isActive !== false)
              .sort((a, b) => (a.order || 0) - (b.order || 0))
              .map((item, index) => (
                <article
                  key={item._id || index}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-[#fbf9f4] dark:bg-[#122119] p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:bg-white dark:hover:bg-[#15271e] hover:shadow-xl"
                >
                  <div>
                    {item.image && (
                      <img
                        src={asset(item.image)}
                        alt=""
                        loading="lazy"
                        className="mb-5 h-40 w-full rounded-xl object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/NMC logo.png';
                          e.currentTarget.className = 'mb-5 h-40 w-full rounded-xl object-contain p-4 bg-forest/5';
                        }}
                      />
                    )}
                    <span className="font-mono text-sm font-bold text-gold">
                      {item.icon || String(index + 1).padStart(2, '0')}
                    </span>
                    {item.title && (
                      <h3 className="mt-3 font-display text-xl font-bold text-ink dark:text-paper group-hover:text-forest dark:group-hover:text-emerald-400 transition-colors">
                        {item.title}
                      </h3>
                    )}
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed text-ink/70 dark:text-paper/70">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <div className="mt-6 pt-4 border-t border-line/50 font-mono text-[11px] text-moss font-semibold">
                    ✓ NMC Quality Verified
                  </div>
                </article>
              ))}
          </div>
        </div>
      </section>

      {/* 5. Testimonials Slider */}
      <TestimonialsSlider testimonials={feedback} />

      {/* 7. Call To Action */}
      {(!aboutCta || aboutCta.isActive !== false) && (aboutCta?.title || aboutCta?.description) && (
        <section className="container-x py-16 md:py-24">
          <div className="rounded-3xl border border-line bg-white dark:bg-surface p-8 text-center shadow-card md:p-14">
            {aboutCta.title && (
              <h2 className="font-display text-2xl font-extrabold text-ink dark:text-paper sm:text-3xl lg:text-4xl">
                {aboutCta.title}
              </h2>
            )}
            {aboutCta.description && (
              <p className="mx-auto mt-3 max-w-xl text-ink/70 dark:text-paper/70">
                {aboutCta.description}
              </p>
            )}
            {(aboutCta.buttonPrimaryText || aboutCta.buttonSecondaryText) && (
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                {aboutCta.buttonPrimaryText && (
                  <Link to={aboutCta.buttonPrimaryLink || '/inquiry'} className="btn-primary">
                    {aboutCta.buttonPrimaryText}
                  </Link>
                )}
                {aboutCta.buttonSecondaryText && (
                  <Link to={aboutCta.buttonSecondaryLink || '/brochures'} className="btn-outline">
                    {aboutCta.buttonSecondaryText}
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL FOR HIGH-RES STAGE INFOGRAPHICS */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-6 md:p-8 animate-fade-in"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-5xl w-full bg-[#0a1811] rounded-3xl border border-white/20 shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black/40">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-gold px-3 py-1 rounded-full bg-gold/15 border border-gold/30">
                  STAGE {lightboxImage.stage}
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {lightboxImage.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="rounded-full p-2 text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Image */}
            <div className="p-4 sm:p-6 bg-[#050e09] flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.title}
                className="max-h-[72vh] max-w-full w-auto object-contain rounded-xl shadow-lg border border-white/10"
              />
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-black/50 border-t border-white/10 flex items-center justify-between text-xs font-mono text-emerald-300">
              <span>{lightboxImage.subtitle || 'NMC Global Export Operations'}</span>
              <span className="text-white/50 text-[11px]">Press ESC or click outside to close</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
