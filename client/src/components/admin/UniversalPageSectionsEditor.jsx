import { useState } from 'react';
import ImageUpload from './ImageUpload.jsx';
import Modal from './Modal.jsx';
import { asset } from '../../api/axios.js';

export const CMS_PAGES = [
  { key: 'home', label: 'Home Page', icon: '🏠', path: '/', desc: 'High-impact trade banners, processing corridors, sortex capabilities' },
  { key: 'about', label: 'About Us', icon: '🏢', path: '/about', desc: 'Infrastructure, quality testing labs, direct farm grower networks' },
  { key: 'products', label: 'Products', icon: '🛍️', path: '/products', desc: 'Export packing specs, stuffing standards, crop calendar desks' },
  { key: 'partners', label: 'Partners', icon: '🤝', path: '/partners', desc: 'Grower clusters, cooperative producer benefits & supply chain' },
  { key: 'brochures', label: 'Brochures', icon: '📑', path: '/brochures', desc: 'Custom supermarket line cards, container payload specifications' },
  { key: 'blog', label: 'Blog & News', icon: '📰', path: '/blog', desc: 'Global spice harvest trends, maritime freight & port advisories' },
  { key: 'inquiry', label: 'Inquiry', icon: '✉️', path: '/inquiry', desc: '12-Hour FOB/CIF turnaround guarantee, international sample kits' },
  { key: 'becomePartner', label: 'Become a Partner', icon: '🤝', path: '/become-a-partner', desc: 'Supplier onboarding protocols, Mandi direct procurement criteria' },
];

export const PAGE_STARTER_TEMPLATES = {
  home: [
    {
      name: 'Direct Farm-to-Port Container Corridors',
      icon: '🚢',
      section: {
        title: 'Scheduled Maritime Rotations from Mundra & JNPT',
        eyebrow: 'MARITIME LOGISTICS',
        description: 'Operating out of western India’s premier container terminals, we coordinate direct feeder sailings, expedited customs clearance, and refrigerated/dry stuffing for global supermarket chains.',
        layout: 'split_left',
        aspectRatio: '16/9',
        image: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=900&q=80',
        badge: 'PORT DIRECT INMUN1',
        badges: ['✓ Direct Feeder Sailings', '✓ 40+ Destination Hubs', '✓ 24/7 RFID Container Tracking'],
        statNumber: '420+ TEU',
        statLabel: 'Annual Maritime Volume',
        primaryButtonText: 'Explore Shipping Corridors',
        primaryButtonLink: '/about',
        secondaryButtonText: 'Request Ocean Freight Quote',
        secondaryButtonLink: '/inquiry',
        backgroundColor: 'forest',
        items: [],
      },
    },
    {
      name: 'Optical Laser Sortex Cleaning Guarantee',
      icon: '✨',
      section: {
        title: '99.5%+ Machine-Cleaned Export Grade Agro Commodities',
        eyebrow: 'PURITY & HYGIENE',
        description: 'Multi-deck gravity separation, magnetic destoners, and optical color sorters guarantee zero foreign matter, uniform grain length, and spotless appearance.',
        layout: 'cards_grid',
        aspectRatio: '4/3',
        image: '',
        badge: 'SORTEX VERIFIED',
        badges: ['✓ Optical Laser Sorting', '✓ Double Polished Grains', '✓ Metal Detector Verified'],
        statNumber: '99.5%+',
        statLabel: 'Purity Standard',
        primaryButtonText: 'Inquire for Export Specs',
        primaryButtonLink: '/inquiry',
        secondaryButtonText: 'Browse Catalog',
        secondaryButtonLink: '/products',
        backgroundColor: 'paper',
        items: [
          { icon: '01', title: 'Optical Color Sorting', description: 'Infrared cameras eliminate discolored or immature seeds with pinpoint air ejectors.', badge: 'SORTEX LAB' },
          { icon: '02', title: 'Magnetic De-Stoning', description: 'Multi-stage magnetic separators and gravity tables ensure zero stones and metal fragments.', badge: 'DE-STONING' },
          { icon: '03', title: 'Nitrogen-Flushed Packing', description: 'Protective packaging preserving natural aroma, volatile oils, and crunchy freshness.', badge: 'FRESHNESS' },
        ],
      },
    },
  ],
  about: [
    {
      name: 'Processing & Sortex Infrastructure',
      icon: '🏭',
      section: {
        title: 'State-of-the-Art Processing & Sortex Cleaning',
        eyebrow: 'INFRASTRUCTURE & SORTEX',
        description: 'Our certified processing facilities operate high-capacity optical laser sorting lines, automated gravity separators, and multi-deck pre-cleaners to guarantee 99.5%+ export purity.',
        layout: 'split_right',
        aspectRatio: '4/3',
        image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80',
        badge: '99.5% PURITY',
        badges: ['✓ 100% Optical Laser Sorting', '✓ Automated Magnetic Separators', '✓ Temperature-Controlled Warehousing', '✓ Metal Detector Verified'],
        statNumber: '15,000 MT',
        statLabel: 'Annual Cleaned & Packed Capacity',
        primaryButtonText: 'Inquire for Bulk Consignment',
        primaryButtonLink: '/inquiry',
        secondaryButtonText: 'Browse Products',
        secondaryButtonLink: '/products',
        backgroundColor: 'default',
        items: [],
      },
    },
    {
      name: 'Certified Food Safety & Comprehensive Testing',
      icon: '🔬',
      section: {
        title: 'Certified Food Safety & In-House QA Testing',
        eyebrow: 'QUALITY & COMPLIANCE',
        description: 'From harvest arrival to container stuffing, our QA protocols ensure total compliance with international maximum residue limits (MRL) and pesticide regulations.',
        layout: 'cards_grid',
        aspectRatio: '4/3',
        image: '',
        badge: 'ISO 22000 & HACCP',
        badges: ['✓ Pre-Shipment Assay Reports', '✓ Strict MRL Adherence', '✓ Fumigation & Phytosanitary'],
        backgroundColor: 'paper',
        items: [
          { icon: '01', title: 'Physical Purity & Sizing', description: 'Sieve analysis, moisture measurement under 5%, and optical sorting for uniform visual appearance.', badge: 'PHYSICAL LAB' },
          { icon: '02', title: 'Chemical & MRL Testing', description: 'Assays for pesticide residue, aflatoxins, and heavy metals aligned with EU & US FDA requirements.', badge: 'CHEMICAL LAB' },
          { icon: '03', title: 'Microbiological Screening', description: 'Total plate count (TPC), Salmonella and E. coli negative screening certified by accredited labs.', badge: 'MICROBIOLOGY' },
        ],
      },
    },
  ],
  products: [
    {
      name: 'Export Packaging & Stuffing Standards',
      icon: '📦',
      section: {
        title: 'Customized Export Packaging & Palletization',
        eyebrow: 'PACKAGING OPTIONS',
        description: 'We supply bulk woven polypropylene (PP) bags, jute gunny bags, multi-wall craft paper sacks, and consumer retail pouches with nitrogen flush for maximum shelf life.',
        layout: 'split_right',
        aspectRatio: '16/9',
        image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80',
        badge: 'EXPORT READY',
        badges: ['✓ 25kg / 50kg PP & Jute Bags', '✓ 1kg to 5kg Retail Pouches', '✓ Heat-Treated ISPM-15 Wooden Pallets', '✓ Container Desiccant Protection'],
        statNumber: '25 MT',
        statLabel: 'Standard 20ft / 40ft Payload',
        primaryButtonText: 'Request Custom Packaging',
        primaryButtonLink: '/inquiry',
        secondaryButtonText: '',
        secondaryButtonLink: '',
        backgroundColor: 'default',
        items: [],
      },
    },
  ],
  partners: [
    {
      name: 'Producer Cooperative & Mandi Procurement',
      icon: '🌾',
      section: {
        title: 'Direct Mandi Procurement & Grower Network',
        eyebrow: 'PRODUCER ALLIANCES',
        description: 'We partner directly with farmer producer organizations (FPOs) and certified mandis across Gujarat, Rajasthan, and Madhya Pradesh, guaranteeing farm-level traceability and harvest freshness.',
        layout: 'split_left',
        aspectRatio: '4/3',
        image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80',
        badge: 'FARM-TO-PORT',
        badges: ['✓ Direct Mandi Tie-ups', '✓ Assured Fair Payment', '✓ Zero Intermediary Wastage'],
        statNumber: '2,500+',
        statLabel: 'Associated Grower Network',
        primaryButtonText: 'Join Producer Network',
        primaryButtonLink: '/become-a-partner',
        secondaryButtonText: '',
        secondaryButtonLink: '',
        backgroundColor: 'paper',
        items: [],
      },
    },
  ],
  brochures: [
    {
      name: 'Custom Supermarket Line Cards',
      icon: '📑',
      section: {
        title: 'Tailored Commodity Line Cards & Proforma Sheets',
        eyebrow: 'BUYER SERVICES',
        description: 'Supermarket buyers, import distributors, and institutional catering suppliers can request customized product data sheets featuring specific grade classifications and private label packaging options.',
        layout: 'banner',
        aspectRatio: '16/9',
        image: '',
        badge: 'ON DEMAND',
        badges: ['✓ Instant PDF Generation', '✓ HS Code & CIF Port Details', '✓ Private Label Packaging Options'],
        statNumber: '12 Hours',
        statLabel: 'Line Card Delivery Time',
        primaryButtonText: 'Request Custom Line Card',
        primaryButtonLink: '/inquiry?subject=CustomLineCard',
        secondaryButtonText: 'Browse Catalogues',
        secondaryButtonLink: '/brochures',
        backgroundColor: 'forest',
        items: [],
      },
    },
  ],
  blog: [
    {
      name: 'Global Spice & Commodity Market Advisory',
      icon: '📰',
      section: {
        title: 'Real-Time Crop Harvest & Export Price Intelligence',
        eyebrow: 'MARKET INTELLIGENCE',
        description: 'Our trade desk monitors monsoon patterns, mandi arrivals, export duty updates, and global shipping freight rates to help importers time their forward contracts with high precision.',
        layout: 'split_right',
        aspectRatio: '16/9',
        image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80',
        badge: 'WEEKLY ADVISORY',
        badges: ['✓ Mandi Arrival Trends', '✓ FOB & CIF Spot Indices', '✓ Regulatory & Tariff Alerts'],
        statNumber: '100%',
        statLabel: 'Direct Source Insights',
        primaryButtonText: 'Subscribe to Market Alerts',
        primaryButtonLink: '/inquiry',
        secondaryButtonText: '',
        secondaryButtonLink: '',
        backgroundColor: 'default',
        items: [],
      },
    },
  ],
  inquiry: [
    {
      name: '12-Hour FOB & CIF Proforma Response Guarantee',
      icon: '⚡',
      section: {
        title: 'Prompt Export Documentation & Proforma Invoicing',
        eyebrow: 'OUR COMMITMENT',
        description: 'Send us your required commodity specs, preferred incoterm (FOB Mundra/JNPT, CIF destination port, or CFR), and packaging sizes. Our export desk prepares comprehensive proformas within 12 business hours.',
        layout: 'banner',
        aspectRatio: '16/9',
        image: '',
        badge: 'RAPID RESPONSE',
        badges: ['✓ FOB Mundra & JNPT', '✓ CIF All Major Global Ports', '✓ Free Lab Sample Courier Service'],
        statNumber: '12h',
        statLabel: 'Quote Turnaround Time',
        primaryButtonText: 'Submit Inquiry Now',
        primaryButtonLink: '#message',
        secondaryButtonText: '',
        secondaryButtonLink: '',
        backgroundColor: 'forest',
        items: [],
      },
    },
  ],
  becomePartner: [
    {
      name: 'Supplier Quality & Sourcing Guidelines',
      icon: '🤝',
      section: {
        title: 'Empowering Indian Millers, Processors & Food Brands',
        eyebrow: 'PARTNER PROGRAM',
        description: 'Are you a food manufacturer, spice grinder, or grain miller looking to access stable, recurring export consignments? Nirmala Multitrading Co. connects your products with supermarket shelves across USA, Europe, GCC, and Southeast Asia.',
        layout: 'split_left',
        aspectRatio: '4/3',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
        badge: 'PARTNER DESK',
        badges: ['✓ Direct Export Exposure', '✓ Prompt Payment Settlements', '✓ Global Regulatory Support'],
        statNumber: '40+',
        statLabel: 'Export Destination Markets',
        primaryButtonText: 'Apply to Partner',
        primaryButtonLink: '#partner-form',
        secondaryButtonText: '',
        secondaryButtonLink: '',
        backgroundColor: 'paper',
        items: [],
      },
    },
  ],
};

const blankCustomSection = {
  title: '',
  eyebrow: '',
  description: '',
  page: 'home',
  layout: 'split_right',
  aspectRatio: '4/3',
  image: '',
  badge: '',
  badges: [],
  items: [],
  primaryButtonText: '',
  primaryButtonLink: '',
  secondaryButtonText: '',
  secondaryButtonLink: '',
  statNumber: '',
  statLabel: '',
  backgroundColor: 'default',
  order: 0,
  isActive: true,
};

export default function UniversalPageSectionsEditor({
  pageSections = {},
  setPageSections,
  onSave,
  isSaving = false,
  initialPage = 'home',
}) {
  const [activePage, setActivePage] = useState(initialPage);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [form, setForm] = useState(blankCustomSection);
  const [deleteConfirmIndex, setDeleteConfirmIndex] = useState(null);
  const [badgeInput, setBadgeInput] = useState('');
  const [activeModalTab, setActiveModalTab] = useState('basic');

  // Normalize current page sections list
  const currentSections = Array.isArray(pageSections?.[activePage]) ? pageSections[activePage] : [];

  const updateCurrentSections = (newSectionsList) => {
    setPageSections({
      ...pageSections,
      [activePage]: newSectionsList,
    });
  };

  const openNew = (template = null) => {
    setEditingIndex(null);
    setForm(
      template
        ? {
            ...JSON.parse(JSON.stringify(template)),
            page: activePage,
            order: currentSections.length + 1,
            aspectRatio: template.aspectRatio || '4/3',
          }
        : {
            ...blankCustomSection,
            page: activePage,
            order: currentSections.length + 1,
          }
    );
    setBadgeInput('');
    setActiveModalTab('basic');
    setModalOpen(true);
  };

  const openEdit = (idx) => {
    setEditingIndex(idx);
    const item = currentSections[idx];
    setForm({
      ...JSON.parse(JSON.stringify(item)),
      page: item.page || activePage,
      aspectRatio: item.aspectRatio || '4/3',
    });
    setBadgeInput('');
    setActiveModalTab('basic');
    setModalOpen(true);
  };

  const saveForm = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      alert('Please provide a section heading / title.');
      return;
    }

    const targetPage = form.page || activePage;
    const itemToSave = {
      ...form,
      title: form.title.trim(),
      eyebrow: form.eyebrow ? form.eyebrow.trim() : '',
      description: form.description ? form.description.trim() : '',
      badges: (form.badges || []).filter((b) => b && b.trim()),
      items: (form.items || []).filter((it) => it.title && it.title.trim()),
    };

    if (targetPage === activePage) {
      const updated = [...currentSections];
      if (editingIndex !== null) {
        updated[editingIndex] = itemToSave;
      } else {
        updated.push(itemToSave);
      }
      updateCurrentSections(updated);
    } else {
      // User reassigned section to another page!
      const currentFiltered = editingIndex !== null ? currentSections.filter((_, i) => i !== editingIndex) : currentSections;
      const targetList = Array.isArray(pageSections?.[targetPage]) ? [...pageSections[targetPage]] : [];
      targetList.push(itemToSave);

      setPageSections({
        ...pageSections,
        [activePage]: currentFiltered,
        [targetPage]: targetList,
      });
      setActivePage(targetPage);
    }

    setModalOpen(false);
  };

  const deleteSection = (idx) => {
    const updated = currentSections.filter((_, i) => i !== idx);
    updateCurrentSections(updated);
    setDeleteConfirmIndex(null);
  };

  const moveSection = (idx, direction) => {
    const target = idx + direction;
    if (target < 0 || target >= currentSections.length) return;
    const updated = [...currentSections];
    const temp = updated[idx];
    updated[idx] = updated[target];
    updated[target] = temp;
    updated.forEach((s, i) => {
      s.order = i + 1;
    });
    updateCurrentSections(updated);
  };

  const toggleActive = (idx) => {
    const updated = [...currentSections];
    updated[idx] = { ...updated[idx], isActive: updated[idx].isActive === false ? true : false };
    updateCurrentSections(updated);
  };

  const duplicateSection = (idx) => {
    const target = currentSections[idx];
    const clone = {
      ...JSON.parse(JSON.stringify(target)),
      _id: undefined,
      title: `${target.title} (Copy)`,
      order: currentSections.length + 1,
    };
    updateCurrentSections([...currentSections, clone]);
  };

  const addBadge = () => {
    if (!badgeInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      badges: [...(prev.badges || []), badgeInput.trim()],
    }));
    setBadgeInput('');
  };

  const removeBadge = (bIdx) => {
    setForm((prev) => ({
      ...prev,
      badges: (prev.badges || []).filter((_, i) => i !== bIdx),
    }));
  };

  const addCardItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...(prev.items || []),
        {
          title: `Key Capability ${(prev.items || []).length + 1}`,
          description: 'Detailed description of this feature or capability...',
          icon: String((prev.items || []).length + 1).padStart(2, '0'),
          badge: '',
          image: '',
          order: (prev.items || []).length + 1,
          isActive: true,
        },
      ],
    }));
  };

  const updateCardItem = (itemIdx, field, val) => {
    setForm((prev) => {
      const nextItems = [...(prev.items || [])];
      nextItems[itemIdx] = { ...nextItems[itemIdx], [field]: val };
      return { ...prev, items: nextItems };
    });
  };

  const removeCardItem = (itemIdx) => {
    setForm((prev) => ({
      ...prev,
      items: (prev.items || []).filter((_, i) => i !== itemIdx),
    }));
  };

  const getLayoutInfo = (l) => {
    switch (l) {
      case 'split_left':
        return { label: 'Split (Image Left)', icon: '🖼️' };
      case 'cards_grid':
        return { label: 'Cards Grid', icon: '🗂️' };
      case 'centered':
        return { label: 'Centered Showcase', icon: '🎯' };
      case 'banner':
        return { label: 'Action Banner', icon: '⚡' };
      case 'full_hero':
        return { label: 'Full Hero Banner', icon: '👑' };
      case 'split_right':
      default:
        return { label: 'Split (Image Right)', icon: '🖼️' };
    }
  };

  const currentPageMeta = CMS_PAGES.find((p) => p.key === activePage) || CMS_PAGES[0];
  const templatesForCurrentPage = PAGE_STARTER_TEMPLATES[activePage] || PAGE_STARTER_TEMPLATES.home;

  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-card space-y-6">
      {/* 1. TOP HEADER & SAVE ACTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="font-display text-xl font-bold text-ink">Universal Dynamic Page Sections CMS</h2>
            <span className="rounded-full bg-forest/10 border border-forest/20 px-2.5 py-0.5 text-xs font-mono font-bold text-forest">
              {currentSections.length} sections on {currentPageMeta.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink/65">
            Add, edit, design and reorder custom sections across <strong className="text-forest">ANY page</strong> of the website. Fully aligned with photo aspect control and live preview.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openNew()}
            className="btn-primary text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <span>+</span> Add Section to {currentPageMeta.label}
          </button>
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving}
              className="btn-outline text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>{isSaving ? '⏳' : '💾'}</span>
              <span>{isSaving ? 'Saving…' : 'Save Changes'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. PAGE SELECTOR PILL TABS */}
      <div>
        <label className="label text-xs uppercase font-mono tracking-wider text-moss font-bold mb-2 block">
          Select Website Page to Manage Custom Sections:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {CMS_PAGES.map((page) => {
            const isSelected = activePage === page.key;
            const count = Array.isArray(pageSections?.[page.key]) ? pageSections[page.key].length : 0;

            return (
              <button
                key={page.key}
                type="button"
                onClick={() => setActivePage(page.key)}
                className={`rounded-xl border p-2.5 text-center transition-all cursor-pointer flex flex-col items-center justify-between gap-1 ${
                  isSelected
                    ? 'border-forest bg-forest text-white shadow-md font-bold ring-2 ring-gold/40'
                    : 'border-line bg-paper hover:bg-white hover:border-gold/50 text-ink/80'
                }`}
              >
                <span className="text-lg leading-none">{page.icon}</span>
                <span className="text-[11px] font-semibold truncate w-full">{page.label}</span>
                <span
                  className={`rounded-full px-2 py-0.2 text-[10px] font-mono font-bold ${
                    isSelected
                      ? 'bg-gold text-ink'
                      : count > 0
                      ? 'bg-forest/10 text-forest border border-forest/20'
                      : 'bg-black/5 text-ink/40'
                  }`}
                >
                  {count} {count === 1 ? 'sec' : 'secs'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. ACTIVE PAGE INFO & QUICK 1-CLICK STARTER TEMPLATES */}
      <div className="rounded-xl border border-line/70 bg-[#fbf9f4] p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line/50 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{currentPageMeta.icon}</span>
            <div>
              <h3 className="font-display text-sm font-bold text-ink">
                Managing Sections for: <span className="text-forest underline">{currentPageMeta.label}</span>
              </h3>
              <p className="text-[11px] text-ink/60">{currentPageMeta.desc}</p>
            </div>
          </div>
          <a
            href={currentPageMeta.path}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-forest dark:text-gold hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Preview live {currentPageMeta.path}</span>
            <span>↗</span>
          </a>
        </div>

        {templatesForCurrentPage && templatesForCurrentPage.length > 0 && (
          <div>
            <span className="text-[11px] font-mono uppercase text-ink/60 font-semibold block mb-2">
              ⚡ 1-Click Starter Presets for {currentPageMeta.label}:
            </span>
            <div className="flex flex-wrap gap-2">
              {templatesForCurrentPage.map((tmpl) => (
                <button
                  key={tmpl.name}
                  type="button"
                  onClick={() => openNew(tmpl.section)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink/80 hover:border-gold hover:text-forest transition shadow-2xs cursor-pointer"
                >
                  <span>{tmpl.icon}</span>
                  <span>+ {tmpl.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. SECTIONS LIST FOR CURRENT PAGE */}
      {currentSections.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-line p-10 text-center space-y-3 bg-paper/40">
          <span className="text-3xl block">📋</span>
          <h3 className="font-display text-base font-bold text-ink">
            No Custom Sections on {currentPageMeta.label} Yet
          </h3>
          <p className="text-xs text-ink/60 max-w-md mx-auto">
            Click &quot;+ Add Section to {currentPageMeta.label}&quot; or pick one of the 1-click starter presets above to instantly publish custom marketing blocks, cards, or hero banners on this page.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => openNew()}
              className="btn-primary text-xs px-5 shadow-sm"
            >
              + Create First Section for {currentPageMeta.label}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {currentSections.map((sec, idx) => {
            const layoutInfo = getLayoutInfo(sec.layout);
            const isFirst = idx === 0;
            const isLast = idx === currentSections.length - 1;

            return (
              <div
                key={sec._id || idx}
                className={`rounded-xl border transition-all p-4 ${
                  sec.isActive === false
                    ? 'border-line/60 bg-paper/50 opacity-75'
                    : 'border-line bg-white shadow-2xs hover:border-gold/50'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Left: Reorder + Title + Layout Info */}
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    {/* Reorder arrows */}
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isFirst}
                        onClick={() => moveSection(idx, -1)}
                        className="rounded p-1 text-[10px] text-ink/50 hover:bg-forest/10 hover:text-forest disabled:opacity-20 disabled:hover:bg-transparent"
                        title="Move Up"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={isLast}
                        onClick={() => moveSection(idx, 1)}
                        className="rounded p-1 text-[10px] text-ink/50 hover:bg-forest/10 hover:text-forest disabled:opacity-20 disabled:hover:bg-transparent"
                        title="Move Down"
                      >
                        ▼
                      </button>
                    </div>

                    {/* Thumbnail if present */}
                    {sec.image && (
                      <div className="h-12 w-16 rounded-lg overflow-hidden border border-line shrink-0 bg-forest/5 relative">
                        <img
                          src={asset(sec.image)}
                          alt=""
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                        {sec.aspectRatio && (
                          <span className="absolute bottom-0 right-0 bg-black/70 text-[9px] font-mono text-white px-1">
                            {sec.aspectRatio}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Title & Eyebrow */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-forest">#{idx + 1}</span>
                        {sec.eyebrow && (
                          <span className="text-[10px] font-mono uppercase font-semibold text-gold px-1.5 py-0.5 rounded bg-gold/10 border border-gold/20">
                            {sec.eyebrow}
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-ink/60 bg-paper px-2 py-0.5 rounded border border-line">
                          {layoutInfo.icon} {layoutInfo.label}
                        </span>
                        {sec.aspectRatio && (
                          <span className="text-[10px] font-mono text-ink/50 border border-line px-1.5 py-0.2 rounded">
                            {sec.aspectRatio}
                          </span>
                        )}
                        {sec.backgroundColor && sec.backgroundColor !== 'default' && (
                          <span className="text-[10px] font-mono text-moss uppercase px-1.5 py-0.2 rounded bg-forest/5">
                            theme: {sec.backgroundColor}
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-sm font-bold text-ink truncate mt-0.5">
                        {sec.title}
                      </h4>
                      {sec.description && (
                        <p className="text-xs text-ink/60 line-clamp-1 mt-0.5 max-w-xl">
                          {sec.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => toggleActive(idx)}
                      className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                        sec.isActive !== false
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-paper text-ink/50 border border-line'
                      }`}
                    >
                      {sec.isActive !== false ? '✓ Live' : 'Hidden'}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEdit(idx)}
                      className="rounded-lg border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink hover:border-forest hover:bg-forest hover:text-white transition cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => duplicateSection(idx)}
                      className="rounded-lg border border-line bg-paper px-2 py-1 text-xs text-ink/70 hover:text-ink transition cursor-pointer"
                      title="Duplicate section"
                    >
                      📋
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmIndex(idx)}
                      className="rounded-lg border border-red-200 bg-red-50/60 px-2.5 py-1 text-xs font-semibold text-clay hover:bg-red-100 transition cursor-pointer"
                      title="Delete section"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. CONFIRM DELETE MODAL */}
      {deleteConfirmIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-clay">
              <span className="text-2xl">⚠️</span>
              <h3 className="font-display text-lg font-bold text-ink">Delete Custom Section?</h3>
            </div>
            <p className="text-xs text-ink/70 leading-relaxed">
              Are you sure you want to permanently delete section{' '}
              <strong>&quot;{currentSections[deleteConfirmIndex]?.title}&quot;</strong>? This will remove it from the {currentPageMeta.label} upon saving.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                className="btn-outline text-xs cursor-pointer"
                onClick={() => setDeleteConfirmIndex(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-xl bg-clay px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition shadow-sm cursor-pointer"
                onClick={() => deleteSection(deleteConfirmIndex)}
              >
                Yes, Delete Section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL: ADD / EDIT UNIVERSAL SECTION */}
      <Modal
        open={modalOpen}
        title={editingIndex !== null ? `Edit Section: ${form.title || 'Untitled'}` : `Add New Section to ${currentPageMeta.label}`}
        onClose={() => setModalOpen(false)}
        wide
      >
        <div className="border-b border-line flex items-center gap-2 mb-4 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveModalTab('basic')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              activeModalTab === 'basic' ? 'bg-forest text-white' : 'text-ink/60 hover:text-ink hover:bg-paper'
            }`}
          >
            1. Title, Page & Layout *
          </button>
          <button
            type="button"
            onClick={() => setActiveModalTab('media')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              activeModalTab === 'media' ? 'bg-forest text-white' : 'text-ink/60 hover:text-ink hover:bg-paper'
            }`}
          >
            2. Photo & Aspect Ratio
          </button>
          <button
            type="button"
            onClick={() => setActiveModalTab('items')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
              activeModalTab === 'items' ? 'bg-forest text-white' : 'text-ink/60 hover:text-ink hover:bg-paper'
            }`}
          >
            <span>3. Cards / Points</span>
            {(form.items || []).length > 0 && (
              <span className="rounded-full bg-forest/20 text-forest px-1.5 text-[10px]">
                {form.items.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveModalTab('buttons')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              activeModalTab === 'buttons' ? 'bg-forest text-white' : 'text-ink/60 hover:text-ink hover:bg-paper'
            }`}
          >
            4. Buttons & Stat Counter
          </button>
        </div>

        <form onSubmit={saveForm} className="space-y-4">
          {/* TAB 1: BASIC, PAGE & LAYOUT */}
          {activeModalTab === 'basic' && (
            <div className="space-y-4 animate-in fade-in">
              {/* Target Page Selector */}
              <div className="rounded-xl border border-line bg-[#fbf9f4] p-3.5">
                <label className="label text-xs font-bold">Assign Section to Website Page:</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-1">
                  {CMS_PAGES.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setForm({ ...form, page: p.key })}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                        (form.page || activePage) === p.key
                          ? 'bg-forest text-white border-forest shadow-2xs font-bold'
                          : 'bg-white border-line text-ink/75 hover:border-gold'
                      }`}
                    >
                      <span>{p.icon}</span>
                      <span className="truncate">{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Section Heading / Title *</label>
                  <input
                    className="field"
                    required
                    placeholder="e.g. State-of-the-Art Sortex Cleaning Infrastructure"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Eyebrow / Category Tag (Optional)</label>
                  <input
                    className="field"
                    placeholder="e.g. INFRASTRUCTURE & SORTEX"
                    value={form.eyebrow}
                    onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="label">Description / Paragraph</label>
                <textarea
                  className="field"
                  rows="3"
                  placeholder="Detailed explanation of this section, capabilities, origin clusters or export logistics…"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              {/* Layout Picker */}
              <div>
                <label className="label">Choose Section Layout Format</label>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {[
                    { id: 'split_right', label: 'Split (Image Right)', icon: '🖼️', desc: 'Content on left, media/cards on right' },
                    { id: 'split_left', label: 'Split (Image Left)', icon: '🖼️', desc: 'Media/cards on left, content on right' },
                    { id: 'cards_grid', label: 'Feature Cards Grid', icon: '🗂️', desc: 'Heading + 2 to 4 capability cards' },
                    { id: 'centered', label: 'Centered Showcase', icon: '🎯', desc: 'Centered text, wide media & feature list' },
                    { id: 'banner', label: 'Highlight Action Banner', icon: '⚡', desc: 'Wide callout strip with key metric & CTAs' },
                    { id: 'full_hero', label: 'Full Hero Luxury Banner', icon: '👑', desc: 'Full-bleed luxury background overlay & title' },
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setForm({ ...form, layout: l.id })}
                      className={`rounded-xl border p-3 text-left transition cursor-pointer flex flex-col justify-between ${
                        form.layout === l.id
                          ? 'border-forest bg-forest/5 ring-1 ring-forest'
                          : 'border-line bg-white hover:border-gold/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{l.icon}</span>
                        <span className="text-xs font-bold text-ink">{l.label}</span>
                      </div>
                      <span className="text-[11px] text-ink/55 mt-1">{l.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Background Theme */}
              <div>
                <label className="label">Section Background Theme</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'default', label: 'Light / Clean White' },
                    { id: 'paper', label: 'Warm Luxury Cream (#fbf9f4)' },
                    { id: 'forest', label: 'Deep Emerald Gradient (#0c2419)' },
                    { id: 'highlight', label: 'Gold Highlight Accent' },
                    { id: 'dark', label: 'Onyx Luxury Dark (#0b1410)' },
                  ].map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setForm({ ...form, backgroundColor: theme.id })}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        form.backgroundColor === theme.id
                          ? 'border-forest bg-forest text-white'
                          : 'border-line bg-paper text-ink/75 hover:border-gold'
                      }`}
                    >
                      {theme.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visibility Checkbox */}
              <div className="rounded-xl border border-line bg-[#fbf9f4] p-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-line text-forest focus:ring-forest cursor-pointer"
                    checked={form.isActive !== false}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  <span>Show & Publish this section immediately on live website</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveModalTab('media')}
                  className="text-xs font-bold text-forest hover:underline"
                >
                  Continue to Photo & Aspect Ratio →
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PHOTO & ASPECT RATIO */}
          {activeModalTab === 'media' && (
            <div className="space-y-4 animate-in fade-in">
              {/* Image Upload */}
              <div className="rounded-xl border border-line bg-[#fbf9f4] p-4">
                <ImageUpload
                  label="Section Main Photo"
                  value={form.image}
                  onChange={(url) => setForm({ ...form, image: url })}
                />
              </div>

              {/* Aspect Ratio Selector */}
              <div>
                <label className="label">Photo Aspect Ratio (Alignment & Dimensions):</label>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {[
                    { id: '4/3', label: '4:3 Standard', desc: 'Classic Photo' },
                    { id: '16/9', label: '16:9 Wide', desc: 'Widescreen HD' },
                    { id: '1/1', label: '1:1 Square', desc: 'Uniform Block' },
                    { id: '3/2', label: '3:2 Photo', desc: 'DSLR Format' },
                    { id: '21/9', label: '21:9 Cinema', desc: 'Ultra-wide' },
                    { id: 'auto', label: 'Auto Fit', desc: 'Natural Height' },
                  ].map((ar) => (
                    <button
                      key={ar.id}
                      type="button"
                      onClick={() => setForm({ ...form, aspectRatio: ar.id })}
                      className={`rounded-xl border p-2.5 text-center transition cursor-pointer flex flex-col items-center justify-between ${
                        (form.aspectRatio || '4/3') === ar.id
                          ? 'border-forest bg-forest text-white font-bold shadow-2xs'
                          : 'border-line bg-paper text-ink/75 hover:border-gold'
                      }`}
                    >
                      <span className="font-mono text-xs font-bold">{ar.label}</span>
                      <span className="text-[10px] opacity-70 mt-0.5">{ar.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Badge / Tag */}
              <div>
                <label className="label">Photo Overlay Badge / Corner Pill (Optional)</label>
                <input
                  className="field"
                  placeholder="e.g. 99.5% PURITY or MUNDRA PORT FACILITY"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                />
              </div>

              {/* Badges / Highlights List */}
              <div className="rounded-xl border border-line bg-[#fbf9f4] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="label mb-0">Feature Badges / Highlights (Bullet Chips)</label>
                  <span className="text-[11px] font-mono text-ink/50">{(form.badges || []).length} added</span>
                </div>

                <div className="flex gap-2">
                  <input
                    className="field text-xs py-1.5 flex-1"
                    placeholder="e.g. ✓ 100% Optical Laser Sorting"
                    value={badgeInput}
                    onChange={(e) => setBadgeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addBadge();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addBadge}
                    className="rounded-lg bg-forest px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-forest/90 shrink-0 cursor-pointer"
                  >
                    + Add Badge
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(form.badges || []).map((b, bIdx) => (
                    <span
                      key={bIdx}
                      className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-forest/5 px-2.5 py-1 text-xs font-mono font-semibold text-forest"
                    >
                      <span>{b}</span>
                      <button
                        type="button"
                        onClick={() => removeBadge(bIdx)}
                        className="text-clay hover:font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                  {(!form.badges || form.badges.length === 0) && (
                    <span className="text-xs text-ink/40 italic">
                      No bullet highlights added yet. Type a bullet point above and click &quot;+ Add Badge&quot;.
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => setActiveModalTab('basic')}
                  className="text-xs font-bold text-ink/60 hover:underline"
                >
                  ← Back to Title & Layout
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModalTab('items')}
                  className="text-xs font-bold text-forest hover:underline"
                >
                  Continue to Cards & Points →
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: CARDS / SUB-ITEMS GRID */}
          {activeModalTab === 'items' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-line pb-2">
                <div>
                  <h4 className="font-display text-sm font-bold text-ink">Feature Cards / Capability Pillars Grid</h4>
                  <p className="text-xs text-ink/60">
                    Add feature cards displayed inside this section (especially effective with Cards Grid layout).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addCardItem}
                  className="btn-primary text-xs py-1.5 flex items-center gap-1 cursor-pointer"
                >
                  <span>+</span> Add Card Item
                </button>
              </div>

              <div className="space-y-3">
                {(form.items || []).map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    className="rounded-xl border border-line bg-[#fbf9f4] p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-forest">
                        Card #{itemIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCardItem(itemIdx)}
                        className="text-xs font-bold text-clay hover:underline cursor-pointer"
                      >
                        Remove Card
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="label">Icon / Step Number</label>
                        <input
                          className="field text-xs py-1.5"
                          placeholder="01 or 02 or 🌾"
                          value={item.icon || ''}
                          onChange={(e) => updateCardItem(itemIdx, 'icon', e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="label">Card Heading *</label>
                        <input
                          className="field text-xs py-1.5"
                          placeholder="e.g. Physical Purity & Sizing"
                          value={item.title || ''}
                          onChange={(e) => updateCardItem(itemIdx, 'title', e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label">Card Description</label>
                      <textarea
                        className="field text-xs py-1.5"
                        rows="2"
                        placeholder="Detailed description for this capability card..."
                        value={item.description || ''}
                        onChange={(e) => updateCardItem(itemIdx, 'description', e.target.value)}
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label">Card Badge / Tag (Optional)</label>
                        <input
                          className="field text-xs py-1.5"
                          placeholder="e.g. LAB TESTED"
                          value={item.badge || ''}
                          onChange={(e) => updateCardItem(itemIdx, 'badge', e.target.value)}
                        />
                      </div>
                      <div>
                        <ImageUpload
                          label="Card Photo (Optional)"
                          value={item.image || ''}
                          onChange={(url) => updateCardItem(itemIdx, 'image', url)}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {(!form.items || form.items.length === 0) && (
                  <div className="text-center py-6 text-xs text-ink/50 italic">
                    No sub-cards added yet. Click &quot;+ Add Card Item&quot; if you want a grid of cards in this section.
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => setActiveModalTab('media')}
                  className="text-xs font-bold text-ink/60 hover:underline"
                >
                  ← Back to Photo & Aspect Ratio
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModalTab('buttons')}
                  className="text-xs font-bold text-forest hover:underline"
                >
                  Continue to Buttons & Stats →
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: BUTTONS & STATS */}
          {activeModalTab === 'buttons' && (
            <div className="space-y-4 animate-in fade-in">
              {/* Stat Counters */}
              <div className="rounded-xl border border-line bg-[#fbf9f4] p-4 space-y-3">
                <h4 className="font-display text-sm font-bold text-ink">Stat Counter (Optional)</h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Stat Number / Metric</label>
                    <input
                      className="field"
                      placeholder="e.g. 15,000 MT or 40+ or 99.5%"
                      value={form.statNumber}
                      onChange={(e) => setForm({ ...form, statNumber: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label">Stat Label</label>
                    <input
                      className="field"
                      placeholder="e.g. Annual Cleaned & Packed Capacity"
                      value={form.statLabel}
                      onChange={(e) => setForm({ ...form, statLabel: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Call to Action Buttons */}
              <div className="rounded-xl border border-line bg-[#fbf9f4] p-4 space-y-3">
                <h4 className="font-display text-sm font-bold text-ink">Call To Action Buttons (Optional)</h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Primary Button Text</label>
                    <input
                      className="field"
                      placeholder="e.g. Inquire for Bulk Consignment"
                      value={form.primaryButtonText}
                      onChange={(e) => setForm({ ...form, primaryButtonText: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label">Primary Button Link</label>
                    <input
                      className="field"
                      placeholder="e.g. /inquiry"
                      value={form.primaryButtonLink}
                      onChange={(e) => setForm({ ...form, primaryButtonLink: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Secondary Button Text</label>
                    <input
                      className="field"
                      placeholder="e.g. View Products"
                      value={form.secondaryButtonText}
                      onChange={(e) => setForm({ ...form, secondaryButtonText: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label">Secondary Button Link</label>
                    <input
                      className="field"
                      placeholder="e.g. /products"
                      value={form.secondaryButtonLink}
                      onChange={(e) => setForm({ ...form, secondaryButtonLink: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-start">
                <button
                  type="button"
                  onClick={() => setActiveModalTab('items')}
                  className="text-xs font-bold text-ink/60 hover:underline"
                >
                  ← Back to Cards
                </button>
              </div>
            </div>
          )}

          {/* FORM ACTIONS */}
          <div className="flex items-center justify-between pt-4 border-t border-line">
            <span className="text-xs text-ink/50">* Required field</span>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-outline text-xs cursor-pointer"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary text-xs px-5 shadow-sm font-bold cursor-pointer"
              >
                {editingIndex !== null ? 'Update Section' : 'Add Section'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </section>
  );
}
