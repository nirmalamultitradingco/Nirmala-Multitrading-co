/**
 * @file siteContentController.js
 * @description SiteContent CMS controller: fetches/updates the singleton site configuration document with legacy stock video filtering.
 */
import SiteContent from '../models/SiteContent.js';
import { asyncHandler } from '../utils/sendEmail.js';

const getOrCreate = async () => {
  let content = await SiteContent.findOne({ key: 'main' });
  if (!content) {
    content = await SiteContent.create({ key: 'main' });
  }

  let modified = false;
  const fresh = new SiteContent();

  if (content.globalMap === undefined || content.globalMap === null) {
    content.globalMap = fresh.globalMap;
    modified = true;
  }

  if (content.certificates === undefined || content.certificates === null) {
    content.certificates = fresh.certificates;
    modified = true;
  }

  if (content.flashCard === undefined || content.flashCard === null) {
    content.flashCard = fresh.flashCard;
    modified = true;
  }

  if (content.chatbot === undefined || content.chatbot === null) {
    content.chatbot = fresh.chatbot;
    modified = true;
  }

  if (content.newArrivals === undefined || content.newArrivals === null) {
    content.newArrivals = fresh.newArrivals;
    modified = true;
  }

  if (content.productsPage === undefined || content.productsPage === null) {
    content.productsPage = fresh.productsPage;
    modified = true;
  }

  if (content.header === undefined || content.header === null) {
    content.header = fresh.header;
    modified = true;
  }

  if (content.footer === undefined || content.footer === null) {
    content.footer = fresh.footer;
    modified = true;
  }

  if (content.loader === undefined || content.loader === null) {
    content.loader = fresh.loader;
    modified = true;
  }

  if (content.aboutHero === undefined || content.aboutHero === null) {
    content.aboutHero = fresh.aboutHero;
    modified = true;
  }

  const checkFields = [
    'featuredSection',
    'exploreProductsSection',
    'partnersSection',
    'homeCta',
    'aboutCommitment',
    'aboutCta',
  ];
  checkFields.forEach((f) => {
    if (content[f] === undefined || content[f] === null) {
      content[f] = fresh[f];
      modified = true;
    }
  });

  if (!content.aboutSections) {
    content.aboutSections = [];
    modified = true;
  }

  if (!content.pageSections) {
    content.pageSections = {
      home: [],
      about: Array.isArray(content.aboutSections) ? content.aboutSections : [],
      products: [],
      partners: [],
      brochures: [],
      blog: [],
      inquiry: [],
      becomePartner: [],
    };
    modified = true;
  } else {
    const pages = ['home', 'about', 'products', 'partners', 'brochures', 'blog', 'inquiry', 'becomePartner'];
    pages.forEach((p) => {
      if (!Array.isArray(content.pageSections[p])) {
        content.pageSections[p] = p === 'about' && Array.isArray(content.aboutSections) ? content.aboutSections : [];
        modified = true;
      }
    });
    if (content.pageSections.about?.length && (!content.aboutSections || !content.aboutSections.length)) {
      content.aboutSections = content.pageSections.about;
      modified = true;
    } else if (content.aboutSections?.length && (!content.pageSections.about || !content.pageSections.about.length)) {
      content.pageSections.about = content.aboutSections;
      modified = true;
    }
  }

  if (content.brochuresHero === undefined || content.brochuresHero === null) {
    content.brochuresHero = fresh.brochuresHero;
    modified = true;
  }

  if (content.blogHero === undefined || content.blogHero === null) {
    content.blogHero = fresh.blogHero;
    modified = true;
  }

  if (modified) {
    await content.save();
  }

  return content;
};

const LEGACY_VIDEO_PATTERNS = [
  'w3schools.com/html/mov_bbb',
  'w3schools.com/tags/movie',
  'interactive-examples.mdn.mozilla.net/media/cc0-videos',
  'media.w3.org/2010/05/sintel',
];

const isLegacyVideoUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  return LEGACY_VIDEO_PATTERNS.some((p) => lower.includes(p));
};

const stripLegacyVideos = (doc) => {
  const obj = doc && typeof doc.toObject === 'function' ? doc.toObject() : { ...(doc || {}) };
  if (Array.isArray(obj?.homeHero?.items)) {
    obj.homeHero.items = obj.homeHero.items.map((item) => ({
      ...item,
      video: isLegacyVideoUrl(item.video) ? '' : item.video,
    }));
  }
  if (obj?.brochuresHero && isLegacyVideoUrl(obj.brochuresHero.video)) {
    obj.brochuresHero.video = '';
  }
  if (obj?.blogHero && isLegacyVideoUrl(obj.blogHero.video)) {
    obj.blogHero.video = '';
  }
  return obj;
};

// Short in-memory cache to cut MongoDB read load; invalidated instantly on every admin save.
const SITE_CONTENT_CACHE_TTL_MS = 15000;
let cachedSiteContent = null;
let cachedSiteContentAt = 0;

export const getSiteContent = asyncHandler(async (req, res) => {
  const now = Date.now();
  if (cachedSiteContent && now - cachedSiteContentAt < SITE_CONTENT_CACHE_TTL_MS) {
    return res.json(cachedSiteContent);
  }
  const content = await getOrCreate();
  const sanitized = stripLegacyVideos(content);
  cachedSiteContent = sanitized;
  cachedSiteContentAt = now;
  res.json(sanitized);
});

export const updateSiteContent = asyncHandler(async (req, res) => {
  const allowed = [
    'header',
    'footer',
    'loader',
    'homeHero',
    'aboutHero',
    'inquiryHero',
    'aboutApproach',
    'homeOfferings',
    'homeHowWeWork',
    'aboutWhyChooseUs',
    'testimonials',
    'globalMap',
    'certificates',
    'engineerTrade',
    'flashCard',
    'chatbot',
    'newArrivals',
    'productsPage',
    'featuredSection',
    'exploreProductsSection',
    'partnersSection',
    'homeCta',
    'aboutCommitment',
    'aboutCta',
    'aboutSections',
    'pageSections',
    'brochuresHero',
    'partnersPage',
    'blogHero',
    'favicon',
    'faviconText',
    'faviconSubtext',
    'faviconFit',
    'faviconBg',
    'faviconShape',
    'faviconPadding',
    'faviconScale',
    'faviconOffsetX',
    'faviconOffsetY',
    'faviconAlignedDataUrl',
    'siteTitle',
    'metaDescription',
  ];
  const update = {};

  allowed.forEach((key) => {
    if (req.body[key] !== undefined) update[key] = req.body[key];
  });

  if (update.loader && typeof update.loader === 'object') {
    if (
      update.loader.durationSeconds === '' ||
      update.loader.durationSeconds === null ||
      update.loader.durationSeconds === undefined ||
      isNaN(Number(update.loader.durationSeconds))
    ) {
      update.loader.durationSeconds = 2.5;
    } else {
      update.loader.durationSeconds = Number(update.loader.durationSeconds);
    }
  }

  if (update.pageSections && typeof update.pageSections === 'object') {
    if (Array.isArray(update.pageSections.about)) {
      update.aboutSections = update.pageSections.about;
    }
  } else if (Array.isArray(update.aboutSections)) {
    if (!update.pageSections) update.pageSections = {};
    update.pageSections.about = update.aboutSections;
  }

  const content = await SiteContent.findOneAndUpdate(
    { key: 'main' },
    { $set: update, $setOnInsert: { key: 'main' } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  const sanitized = stripLegacyVideos(content);
  cachedSiteContent = sanitized;
  cachedSiteContentAt = Date.now();

  res.json(sanitized);
});

