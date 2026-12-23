/**
 * @file GlobalServedMap.jsx
 * @description Interactive global export corridors map showing shipping/air routes, ports, compliance details, and transit times.
 */
import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../context/SiteContentContext.jsx';

export const DEFAULT_REGIONS = [
  {
    id: 'usa',
    name: 'USA Region',
    fullName: 'USA & North America Trade Corridor',
    flag: '🇺🇸',
    hub: { x: 179, y: 202 },
    labelBox: { x: 130, y: 165, w: 120, h: 32 },
    airPath: 'M 713 248 C 550 90, 330 90, 179 202',
    seaPath: 'M 713 248 C 560 360, 360 380, 240 280 S 179 202, 179 202',
    airDuration: '7.8s',
    airDelay: '0s',
    seaDuration: '22s',
    seaDelay: '2s',
    badge: 'HIGH-VOLUME CORRIDOR',
    serviceType: 'Direct FCL Containerized Lines & Express Air Freight',
    originsText: 'Origins: Mundra & Nhava Sheva (JNPT) Ports, India',
    compliance: 'US FDA Registered • USDA Organic • FSMA Preventive Controls • CFIA Verified',
    transitTime: '22–28 Days Maritime • 3–5 Days Express Air Cargo',
    description: 'High-frequency containerized trade bridge serving North America’s retail supermarket chains, ethnic food wholesalers, and food service distributors across East and West coasts with strict FDA compliance.',
    stats: { deliveryRate: '99.6%', volumeGrowth: '+34% YoY', containersServed: '420+ TEU' },
    countries: [
      {
        name: 'United States',
        flag: '🇺🇸',
        population: '335M+',
        diaspora: '4.9M+ Indian Diaspora',
        diasporaNote: 'Highest purchasing-power diaspora with massive demand for authentic groceries.',
        ports: ['Port of New York / New Jersey', 'Port of Los Angeles / Long Beach', 'Houston', 'Savannah'],
        categories: ['Basmati Rice (1121 XXL)', 'Spices & Seasonings (ASTA Clean)', 'Ready-to-Eat Ethnic Meals', 'Snacks & Namkeen'],
        compliance: 'US FDA Registered • USDA Organic • FSMA Compliant',
      },
      {
        name: 'Canada',
        flag: '🇨🇦',
        population: '40M+',
        diaspora: '1.85M+ Indian Diaspora (~5% of pop)',
        diasporaNote: 'Dense demographic hubs in Greater Toronto, Vancouver, Calgary, and Brampton.',
        ports: ['Port of Vancouver', 'Port of Montreal', 'Toronto Dry Port / Intermodal'],
        categories: ['Whole Wheat Atta & Flours', 'Chana & Toor Dal', 'Basmati Rice', 'Jaggery & Traditional Sweets'],
        compliance: 'CFIA (Canadian Food Inspection Agency) Compliant • Non-GMO Verified',
      },
    ],
  },
  {
    id: 'europe',
    name: 'Europe Region',
    fullName: 'European Union & UK Corridors',
    flag: '🇪🇺',
    hub: { x: 525, y: 165 },
    labelBox: { x: 440, y: 138, w: 125, h: 32 },
    airPath: 'M 713 248 C 655 180, 590 145, 525 165',
    seaPath: 'M 713 248 C 640 270, 570 215, 525 165',
    airDuration: '6.8s',
    airDelay: '1.2s',
    seaDuration: '18s',
    seaDelay: '0s',
    badge: 'EFSA & BRCGS COMPLIANT',
    serviceType: 'Direct FCL Maritime & Palletized Scheduled Air Consignments',
    originsText: 'Origins: Mundra & JNPT Ports, India',
    compliance: 'Strict EU Pesticide MRL Limits • UK DEFRA • Non-GMO Declarations • Euro-Pallet Stacking',
    transitTime: '18–24 Days Maritime • 2–4 Days Scheduled Air Freight',
    description: 'Premier export corridor fulfilling Europe’s stringent pesticide residue (MRL) tolerances, laboratory heavy-metal screenings, and sustainable farm traceability requirements.',
    stats: { deliveryRate: '99.8%', volumeGrowth: '+31% YoY', containersServed: '380+ TEU' },
    countries: [
      {
        name: 'United Kingdom',
        flag: '🇬🇧',
        population: '67M+',
        diaspora: '1.86M+ Indian Diaspora',
        diasporaNote: 'Largest Indian diaspora in Europe; deep grocery and culinary network.',
        ports: ['London Gateway', 'Port of Felixstowe', 'Southampton', 'Liverpool'],
        categories: ['Basmati & Premium Rice', 'Dals, Pulses & Flours', 'Curry Powders & Masalas', 'Pickles & Condiments'],
        compliance: 'UK DEFRA Standards • BRCGS Sourced • Origin Traceability',
      },
      {
        name: 'Germany',
        flag: '🇩🇪',
        population: '84M+',
        diaspora: '220,000+ Indian Diaspora',
        diasporaNote: 'Europe’s leading economy; booming Indian professional base and high bio-organic food demand.',
        ports: ['Port of Hamburg', 'Bremerhaven', 'Frankfurt Air Cargo Gateway'],
        categories: ['Bio-Organic Pulses', 'Sesame Seeds (Tahini Grade)', 'Dehydrated Onion & Garlic', 'Curcumin / Turmeric Extracts'],
        compliance: 'Strict EU MRL Tolerances • Bio-Siegel Organic Verification',
      },
      {
        name: 'Netherlands',
        flag: '🇳🇱',
        population: '18M+',
        diaspora: '250,000+ Indian & Surinamese Diaspora',
        diasporaNote: 'Rotterdam is Europe’s primary container gateway and key transshipment distribution hub.',
        ports: ['Port of Rotterdam (Maasvlakte)', 'Amsterdam Schiphol'],
        categories: ['Bulk Grain & Rice Containers', 'Hulled Sesame Seeds', 'Clean-Label Spices', 'Mango Puree & Fruit Pulps'],
        compliance: 'EFSA Compliant • Euro-Pallet Stacking • Zero-Aflatoxin Certified',
      },
      {
        name: 'France',
        flag: '🇫🇷',
        population: '68M+',
        diaspora: '110,000+ Indian Diaspora',
        diasporaNote: 'High demand for single-origin spices, premium basmati, and specialty botanicals in Parisian culinary sector.',
        ports: ['Port of Le Havre', 'Marseille-Fos', 'Paris CDG Cargo'],
        categories: ['Single-Origin Spices (Cardamom, Black Pepper)', 'Basmati Rice', 'Organic Herbal Teas & Botanicals'],
        compliance: 'French DGCCRF Food Safety • IFS Food Certified',
      },
      {
        name: 'Italy',
        flag: '🇮🇹',
        population: '59M+',
        diaspora: '210,000+ Indian Diaspora',
        diasporaNote: 'High concentration across Northern Italy agricultural and food processing belts.',
        ports: ['Port of Genoa', 'Trieste', 'Gioia Tauro'],
        categories: ['Long-Grain Basmati Rice', 'Cumin & Mustard Seeds', 'Fenugreek', 'Lentils & Pulses'],
        compliance: 'EU Phytosanitary Passports • ISO 22000 Batch Certified',
      },
    ],
  },
  {
    id: 'gcc',
    name: 'GCC Region',
    fullName: 'Gulf Cooperation Council & Middle East',
    flag: '🇦🇪',
    hub: { x: 575, y: 240 },
    labelBox: { x: 545, y: 220, w: 115, h: 32 },
    airPath: 'M 713 248 C 665 215, 620 215, 575 240',
    seaPath: 'M 713 248 C 670 255, 625 255, 575 240',
    airDuration: '5.2s',
    airDelay: '0.5s',
    seaDuration: '14s',
    seaDelay: '3s',
    badge: 'HIGHEST-VOLUME CORRIDOR',
    serviceType: 'High-Frequency Direct Sea Liners & Same-Day Air Cargo',
    originsText: 'Origins: Mundra Port & Hazira Port (Direct Arabian Sea Route)',
    compliance: '100% Halal Certified • GSO Arabic/English Labeling • SASO / SFDA Registered',
    transitTime: '3–7 Days Fast Maritime • 1–2 Days Direct Air Cargo',
    description: 'High-frequency shipping corridor with direct Arabian Sea routes and rapid 3-7 day ocean transit from Western India ports. Catering to Gulf supermarket hypermarkets, food distributors, and HORECA chains.',
    stats: { deliveryRate: '99.9%', volumeGrowth: '+48% YoY', containersServed: '750+ TEU' },
    countries: [
      {
        name: 'United Arab Emirates',
        flag: '🇦🇪',
        population: '10M+',
        diaspora: '3.5M+ Indian Diaspora (~35% of pop)',
        diasporaNote: 'Single largest demographic in the UAE; epicentre of regional re-export to 40+ countries.',
        ports: ['Jebel Ali (Dubai - Mega Hub)', 'Khalifa Port (Abu Dhabi)', 'Sharjah Port'],
        categories: ['Premium Basmati Rice (1121 Sella & Steam)', 'Pure Spices & Masalas', 'Ghee & Edible Oils', 'Snacks & Namkeen'],
        compliance: 'Halal Certified (ESMA) • Dubai Municipality Foodwatch Approved',
      },
      {
        name: 'Saudi Arabia',
        flag: '🇸🇦',
        population: '36M+',
        diaspora: '2.6M+ Indian Diaspora',
        diasporaNote: 'World’s #1 largest consumer & importer of Indian Basmati rice with huge institutional demand.',
        ports: ['Jeddah Islamic Port (Red Sea)', 'King Abdulaziz Port (Dammam)', 'King Abdullah Port'],
        categories: ['XXL Grain Basmati Rice', 'Cardamom & Turmeric', 'Cumin Seeds', 'Dals & Pulses'],
        compliance: 'SFDA (Saudi Food & Drug Authority) Registered • SASO Clearance • Arabic/English Labels',
      },
      {
        name: 'Qatar',
        flag: '🇶🇦',
        population: '2.7M+',
        diaspora: '750,000+ Indian Diaspora (~25% of pop)',
        diasporaNote: 'High per-capita food consumption across hypermarket chains and food service sectors.',
        ports: ['Hamad Port (Umm Al Houl)', 'Doha Port'],
        categories: ['Basmati Rice', 'Fresh Farm Agro Produce', 'Packaged Indian Groceries', 'Processed Spices'],
        compliance: 'Qatar MOPH Food Safety Clearance • GSO Standard Labeling',
      },
      {
        name: 'Kuwait',
        flag: '🇰🇼',
        population: '4.3M+',
        diaspora: '1.0M+ Indian Diaspora (~23% of pop)',
        diasporaNote: 'Massive consumer base relying on scheduled container shipments of Indian staples.',
        ports: ['Shuwaikh Port', 'Shuaiba Port'],
        categories: ['Long-Grain Rice', 'Whole Spices', 'Toor Dal & Chana', 'Dehydrated Agro Commodities'],
        compliance: 'PAFN (Public Authority for Food and Nutrition) Certified',
      },
      {
        name: 'Oman',
        flag: '🇴🇲',
        population: '4.6M+',
        diaspora: '700,000+ Indian Diaspora',
        diasporaNote: 'Historic maritime trade corridor with express 3-4 day coastal voyages from Gujarat.',
        ports: ['Port of Sohar', 'Port Sultan Qaboos (Muscat)', 'Port of Salalah'],
        categories: ['Basmati & Non-Basmati Rice', 'Wheat Flour (Atta)', 'Coriander & Cumin', 'Pulses'],
        compliance: 'Oman Ministry of Agriculture & Fisheries Phytosanitary Verification',
      },
    ],
  },
  {
    id: 'africa',
    name: 'African Union',
    fullName: 'African Union & Pan-African Markets',
    flag: '🌍',
    hub: { x: 535, y: 335 },
    labelBox: { x: 455, y: 315, w: 125, h: 32 },
    airPath: 'M 713 248 C 655 270, 595 300, 535 335',
    seaPath: 'M 713 248 C 670 310, 610 350, 535 335',
    airDuration: '7.2s',
    airDelay: '2.5s',
    seaDuration: '20s',
    seaDelay: '1.5s',
    badge: 'EXPANDING MARITIME CORRIDOR',
    serviceType: 'Direct Container Lines & Breakbulk Agro Consignments',
    originsText: 'Origins: Mundra & JNPT Ports to East & South African Ports',
    compliance: 'AfCFTA Trade Standards • KEBS PVoC • NAFDAC Approved • SABS Certified',
    transitTime: '10–18 Days Maritime • 3–5 Days Air Freight',
    description: 'Dynamic Indian Ocean and Pan-African trade corridor serving fast-growing consumer populations and influential Indian diaspora merchant networks in East Africa, Southern Africa, and island nations.',
    stats: { deliveryRate: '99.3%', volumeGrowth: '+42% YoY', containersServed: '320+ TEU' },
    countries: [
      {
        name: 'Mauritius',
        flag: '🇲🇺',
        population: '1.3M+',
        diaspora: '880,000+ Indian Origin (~68% of pop)',
        diasporaNote: 'Highest percentage Indian-origin population globally with deep cultural demand for authentic Indian food.',
        ports: ['Port Louis Harbour'],
        categories: ['Traditional Basmati & Ponni Rice', 'Pure Spices & Dals', 'Ethnic Sweets & Confectionery', 'Pooja & Cultural Food Provisions'],
        compliance: 'CECP Agreement Preferential Tariff • Mauritius Food Safety Standards',
      },
      {
        name: 'South Africa',
        flag: '🇿🇦',
        population: '60M+',
        diaspora: '1.56M+ Indian Diaspora',
        diasporaNote: 'Largest Indian diaspora in continental Africa; major hubs in Durban (KwaZulu-Natal) and Johannesburg.',
        ports: ['Port of Durban (Africa’s Busiest)', 'Cape Town', 'Ngqura'],
        categories: ['Basmati & Parboiled Rice', 'Specialty Curry Powders', 'Turmeric & Chilli Powder', 'Chana, Moong & Toor Dal'],
        compliance: 'PPECB Export Board Approved • SABS & Dept of Health Certified',
      },
      {
        name: 'Kenya',
        flag: '🇰🇪',
        population: '55M+',
        diaspora: '100,000+ Indian Diaspora',
        diasporaNote: 'Prominent Indian business communities leading wholesale, supermarket, and FMCG sectors across East Africa.',
        ports: ['Port of Mombasa (Gateway to East Africa)', 'Nairobi Inland Depot'],
        categories: ['Non-Basmati & Basmati Rice', 'Whole Spices', 'Flours & Grains', 'Agro Bulk Commodities'],
        compliance: 'KEBS PVoC Clearance • East African Community (EAC) Harmonized',
      },
      {
        name: 'Nigeria',
        flag: '🇳🇬',
        population: '225M+',
        diaspora: '55,000+ Indian Business Community',
        diasporaNote: 'Africa’s most populous consumer powerhouse; huge demand for agricultural grains and commodities.',
        ports: ['Port of Lagos (Apapa & Tin Can Island)', 'Lekki Deep Sea Port'],
        categories: ['Parboiled Rice', 'Agricultural Food Raw Materials', 'Spices & Seasonings', 'Sesame & Seed Trading'],
        compliance: 'NAFDAC Registered • SONCAP Compliant Documentation',
      },
      {
        name: 'Tanzania',
        flag: '🇹🇿',
        population: '65M+',
        diaspora: '60,000+ Indian Diaspora',
        diasporaNote: 'Merchant hub connecting Indian Ocean trade directly to Central African landlocked countries.',
        ports: ['Port of Dar es Salaam'],
        categories: ['Milled Rice', 'Lentils & Split Pulses', 'Ground Spices', 'Sugar & Food Ingredients'],
        compliance: 'TBS (Tanzania Bureau of Standards) • TFDA Verified',
      },
    ],
  },
  {
    id: 'asia',
    name: 'Asian Region',
    fullName: 'Southeast Asia & East Asian Markets',
    flag: '🌏',
    hub: { x: 845, y: 275 },
    labelBox: { x: 805, y: 245, w: 120, h: 32 },
    airPath: 'M 713 248 C 765 235, 805 250, 845 275',
    seaPath: 'M 713 248 C 755 285, 800 295, 845 275',
    airDuration: '6.4s',
    airDelay: '1.8s',
    seaDuration: '16s',
    seaDelay: '4s',
    badge: 'ESTABLISHED MARITIME BRIDGE',
    serviceType: 'Rapid Container Feeders & Regional Express Air Cargo',
    originsText: 'Origins: Mundra, Nhava Sheva & Chennai Ports',
    compliance: 'ASEAN Food Safety Harmonization • JAKIM Halal • JFS Standards • SFA Cleared',
    transitTime: '6–14 Days Maritime • 2–4 Days Express Air',
    description: 'Direct maritime corridor through the Malacca Strait serving regional food processing facilities, restaurant chains, and retail supermarket networks with rapid port-to-port connections.',
    stats: { deliveryRate: '99.7%', volumeGrowth: '+38% YoY', containersServed: '460+ TEU' },
    countries: [
      {
        name: 'Malaysia',
        flag: '🇲🇾',
        population: '34M+',
        diaspora: '2.1M+ Indian Diaspora (~6.8% of pop)',
        diasporaNote: 'Third largest ethnic group in Malaysia; huge demand across mamak restaurants, hypermarkets, and spice shops.',
        ports: ['Port Klang (Westports & Northport)', 'Port of Tanjung Pelepas (PTP)', 'Penang'],
        categories: ['Ponni & Sona Masoori Rice', 'Whole Red Chillies', 'Coriander & Turmeric Seeds', 'Chana Dal & Flour'],
        compliance: 'JAKIM Halal Compliant • FSQD Food Safety Cleared',
      },
      {
        name: 'Singapore',
        flag: '🇸🇬',
        population: '5.9M+',
        diaspora: '650,000+ Indian Diaspora (~9% of pop)',
        diasporaNote: 'World’s premier logistics hub with very high consumption of premium certified Indian food items.',
        ports: ['Port of Singapore (PSA - World’s Busiest Transshipment)', 'Jurong Port'],
        categories: ['Aged 1121 Basmati Rice', 'Cleaned Grains & Dals', 'Organic Spices', 'Gourmet Ready-to-Eat Meals'],
        compliance: 'SFA (Singapore Food Agency) Import Cleared • Strict MRL Screening',
      },
      {
        name: 'Indonesia',
        flag: '🇮🇩',
        population: '278M+',
        diaspora: '120,000+ Indian Demographics',
        diasporaNote: 'World’s 4th most populous nation with soaring industrial food and spice ingredient demand.',
        ports: ['Port of Tanjung Priok (Jakarta)', 'Tanjung Perak (Surabaya)'],
        categories: ['Groundnuts & Peanuts', 'Raw Spices & Chillies', 'Animal Feed Ingredients', 'Cane Sugar & Agro Commodities'],
        compliance: 'BPOM Approved • BPJPH Halal Certified',
      },
      {
        name: 'Japan',
        flag: '🇯🇵',
        population: '124M+',
        diaspora: '45,000+ Indian Community',
        diasporaNote: 'Premium quality market with growing popularity of Indian curry, authentic spices, and specialty grains.',
        ports: ['Port of Tokyo', 'Port of Yokohama', 'Kobe Port'],
        categories: ['Super-Grade Whole Spices (Cardamom, Black Pepper)', 'Basmati Rice', 'Sesame Seeds', 'Herbal Extracts & Tea'],
        compliance: 'Japan MHLW Food Sanitation Act • JFS Batch Assayed',
      },
      {
        name: 'Thailand',
        flag: '🇹🇭',
        population: '71M+',
        diaspora: '250,000+ Indian Demographics',
        diasporaNote: 'Vibrant mercantile hub with strong culinary and industrial agro-processing ties.',
        ports: ['Laem Chabang Port', 'Bangkok Port'],
        categories: ['Spices & Seasonings', 'Agro Processing Commodities', 'Pulses & Lentils'],
        compliance: 'Thai FDA Registered • Phytosanitary Verified',
      },
    ],
  },
  {
    id: 'australia',
    name: 'Australia Region',
    fullName: 'Australia & Oceania Trade Corridor',
    flag: '🇦🇺',
    hub: { x: 865, y: 395 },
    labelBox: { x: 820, y: 405, w: 130, h: 32 },
    airPath: 'M 713 248 C 770 305, 825 350, 865 395',
    seaPath: 'M 713 248 C 750 330, 805 380, 865 395',
    airDuration: '7.5s',
    airDelay: '3.2s',
    seaDuration: '21s',
    seaDelay: '5s',
    badge: 'BIOSECURITY COMPLIANT',
    serviceType: 'Direct FCL Shipping Lines & Temperature-Controlled Air Cargo',
    originsText: 'Origins: Mundra & JNPT Ports to East & West Coast Australia',
    compliance: 'DAFF Australian Biosecurity • FSANZ Standards • BICON Permitted • MPI NZ Clearance',
    transitTime: '16–22 Days Maritime • 3–5 Days Express Air Cargo',
    description: 'Rapidly growing trade bridge catering to Australasia’s surging Indian diaspora, mainstream supermarket shelf presence, and institutional food service with stringent DAFF biosecurity clearance.',
    stats: { deliveryRate: '99.6%', volumeGrowth: '+45% YoY', containersServed: '290+ TEU' },
    countries: [
      {
        name: 'Australia',
        flag: '🇦🇺',
        population: '26.5M+',
        diaspora: '900,000+ Indian Diaspora (~3.4% of pop)',
        diasporaNote: 'Fastest-growing diaspora in Australia (now 2nd largest overseas-born demographic); massive grocery demand in Sydney, Melbourne, Brisbane, and Perth.',
        ports: ['Port of Melbourne', 'Port Botany (Sydney)', 'Port of Brisbane', 'Fremantle (Perth)'],
        categories: ['1121 Traditional Basmati Rice', 'Chakki Fresh Atta & Flours', 'Organic Pulses & Dals', 'Mango Puree', 'Snacks & Namkeen'],
        compliance: 'DAFF Biosecurity Certified • FSANZ Compliant • BICON Documented',
      },
      {
        name: 'New Zealand',
        flag: '🇳🇿',
        population: '5.2M+',
        diaspora: '250,000+ Indian Diaspora (~5% of pop)',
        diasporaNote: 'Thriving Indian communities in Auckland, Wellington, and Christchurch seeking authentic grains and spices.',
        ports: ['Ports of Auckland', 'Port of Tauranga', 'Lyttelton Port'],
        categories: ['Basmati Rice', 'Lentils & Chana', 'Pure Ground Spices', 'Pure Desi Ghee & Oils'],
        compliance: 'MPI (Ministry for Primary Industries) Biosecurity • FSANZ Harmonized',
      },
      {
        name: 'Fiji',
        flag: '🇫🇯',
        population: '930,000',
        diaspora: '320,000+ Indo-Fijian Population (~38% of pop)',
        diasporaNote: 'Profound Indian cultural heritage with daily staple reliance on Indian rice, mustard oil, and spices.',
        ports: ['Port of Suva', 'Port of Lautoka'],
        categories: ['Basmati & Medium-Grain Rice', 'Mustard Oil & Ghee', 'Yellow Split Peas (Dals)', 'Spices & Traditional Masalas'],
        compliance: 'Biosecurity Authority of Fiji (BAF) Clearance • Certified Quarantine Docs',
      },
    ],
  },
];

export const ORIGIN = {
  id: 'india',
  name: 'India (Origin Hub)',
  fullName: 'Republic of India — NMC Export Headquarters',
  flag: '🇮🇳',
  hub: { x: 713, y: 248 },
  labelBox: { x: 678, y: 242, w: 125, h: 36 },
  ports: ['Mundra Port (Gujarat)', 'Nhava Sheva (JNPT, Mumbai)', 'Hazira Port', 'Chennai Port'],
  description: 'Primary NMC agricultural sourcing, state-of-the-art grading & packaging facility, and central dispatch gateway to 6 worldwide trade corridors.',
};

export const DEFAULT_PILLARS = [
  { number: '01', title: '6 Global Segments & 25+ Countries', text: 'Established logistics networks reaching USA, Europe, GCC, Africa, Asia, and Australia priority markets.', order: 1 },
  { number: '02', title: '100% HS & Lab Clearance', text: 'Pre-shipment phytosanitary, pesticide MRL, and fumigation certificates for zero-delay customs clearance.', order: 2 },
  { number: '03', title: 'Dual-Mode Sea & Air Logistics', text: 'Full Container Load (FCL), Less than Container Load (LCL), and urgent temperature-controlled air freight.', order: 3 },
  { number: '04', title: 'Flexible Incoterms', text: 'FOB, CIF, CFR, and DDP terms customized to buyer preference with transparent end-to-end tracking.', order: 4 },
];

export default function GlobalServedMap() {
  const [selectedId, setSelectedId] = useState('all');
  const [hoveredId, setHoveredId] = useState(null);
  const [freightMode, setFreightMode] = useState('all'); // 'all' | 'air' | 'sea'
  const dossierRef = useRef(null);

  const [mapConfig, setMapConfig] = useState({
    eyebrow: 'Global Export Footprint & Corridors',
    title: 'Markets We Actively Serve Worldwide',
    description: 'Exporting certified agricultural produce, premium spices, basmati rice, and packaged ethnic foods directly from India’s trusted growers to six major global trade segments.',
    regions: DEFAULT_REGIONS,
    pillars: DEFAULT_PILLARS,
  });

  const { siteContent } = useSiteContent();

  useEffect(() => {
    const incoming = siteContent?.globalMap;
    if (incoming) {
      setMapConfig((prev) => ({
          eyebrow: incoming.eyebrow || prev.eyebrow,
          title: incoming.title || prev.title,
          description: incoming.description || prev.description,
          pillars: incoming.pillars?.length
            ? incoming.pillars
                .filter((p) => p.isActive !== false)
                .sort((a, b) => (a.order || 0) - (b.order || 0))
            : prev.pillars,
          regions: incoming.regions?.length
            ? incoming.regions
                .filter((r) => r.isActive !== false)
                .map((r) => {
                  const id = (r._id || r.id || r.code || '').toLowerCase();
                  const matchedDefault = DEFAULT_REGIONS.find(
                    (d) =>
                      d.id === id ||
                      d.name.toLowerCase() === (r.name || '').toLowerCase() ||
                      (d.id === 'usa' && (id === 'usa' || r.code === 'USA')) ||
                      (d.id === 'europe' && (id === 'europe' || r.code === 'EUROPE' || r.name?.toLowerCase().includes('europe'))) ||
                      (d.id === 'gcc' && (id === 'gcc' || r.code === 'GCC')) ||
                      (d.id === 'africa' && (id === 'africa' || r.code === 'AFRICA' || r.name?.toLowerCase().includes('africa'))) ||
                      (d.id === 'asia' && (id === 'asia' || r.code === 'ASIA' || r.name?.toLowerCase().includes('asia'))) ||
                      (d.id === 'australia' && (id === 'australia' || r.code === 'AUSTRALIA' || r.name?.toLowerCase().includes('australia')))
                  );

                  return {
                    id: matchedDefault?.id || id,
                    name: r.name || matchedDefault?.name,
                    fullName: r.fullName || matchedDefault?.fullName || r.name,
                    flag: r.flag || matchedDefault?.flag || '🌐',
                    hub: matchedDefault?.hub || { x: r.x ?? 500, y: r.y ?? 250 },
                    labelBox: matchedDefault?.labelBox,
                    airPath: matchedDefault?.airPath || r.airPath,
                    seaPath: matchedDefault?.seaPath || r.seaPath,
                    airDuration: matchedDefault?.airDuration || '7s',
                    airDelay: matchedDefault?.airDelay || '0s',
                    seaDuration: matchedDefault?.seaDuration || '18s',
                    seaDelay: matchedDefault?.seaDelay || '0s',
                    ports: Array.isArray(r.ports) && r.ports.length ? r.ports : matchedDefault?.ports || [],
                    compliance: r.compliance || matchedDefault?.compliance || 'International Standards Compliant',
                    transitTime: r.transitTime || matchedDefault?.transitTime || 'Direct Corridors',
                    categories: matchedDefault?.categories || ['Basmati Rice', 'Spices', 'Agricultural Commodities'],
                    badge: r.badge || matchedDefault?.badge || 'SCHEDULED EXPORT CORRIDOR',
                    serviceType: r.serviceType || matchedDefault?.serviceType || 'FCL & LCL Containerized Service',
                    originsText: r.originsText || matchedDefault?.originsText || 'Origins: Mundra & JNPT Ports, India',
                    description:
                      r.description ||
                      matchedDefault?.description ||
                      `Active trade bridge serving ${r.name} with certified export consignments and scheduled container sailings.`,
                    stats: {
                      deliveryRate: r.deliveryRate || r.stats?.deliveryRate || matchedDefault?.stats?.deliveryRate || '99.4%',
                      volumeGrowth: r.volumeGrowth || r.stats?.volumeGrowth || matchedDefault?.stats?.volumeGrowth || '+34%',
                      containersServed: r.containersServed || r.stats?.containersServed || matchedDefault?.stats?.containersServed || '250+ TEU',
                    },
                    countries: Array.isArray(r.countries) && r.countries.length > 0 ? r.countries : matchedDefault?.countries || [],
                  };
                })
            : prev.regions,
        }));
      }
  }, [siteContent]);

  const regions = mapConfig.regions || DEFAULT_REGIONS;

  const activeRegion = useMemo(() => {
    if (!selectedId || selectedId === 'all') return null;
    return regions.find((r) => r.id === selectedId) || null;
  }, [selectedId, regions]);

  const activeHover = useMemo(() => {
    if (!hoveredId) return null;
    if (hoveredId === 'india') return ORIGIN;
    return regions.find((r) => r.id === hoveredId) || null;
  }, [hoveredId, regions]);

  const handleSelectRegion = (id) => {
    const next = selectedId === id ? 'all' : id;
    setSelectedId(next);
    if (next !== 'all') {
      setTimeout(() => {
        dossierRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }
  };

  const totalCountriesCount = useMemo(() => {
    return regions.reduce((acc, reg) => acc + (reg.countries?.length || 0), 0);
  }, [regions]);

  return (
    <section className="relative overflow-hidden border-t border-line bg-[#07130D] py-20 text-paper home-reveal-section select-none" id="global-presence">
      {/* Background ambient radial glows */}
      <div className="pointer-events-none absolute -left-48 top-10 h-[500px] w-[500px] rounded-full bg-forest/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-48 bottom-10 h-[500px] w-[500px] rounded-full bg-gold/10 blur-[130px]" />

      <div className="container-x relative select-none">
        {/* Section Header */}
        <div className="text-center home-reveal select-none">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-gold font-semibold">{mapConfig.eyebrow}</p>
          </div>

          <h2 className="mx-auto mt-4 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl lg:text-5xl">
            {mapConfig.title}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base text-paper/70 leading-relaxed">
            {mapConfig.description}
          </p>
        </div>

        {/* Region Filter Buttons Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 home-reveal select-none">
          <button
            type="button"
            onClick={() => setSelectedId('all')}
            className={`select-none cursor-pointer rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide transition-all duration-300 ${
              selectedId === 'all'
                ? 'bg-gold text-ink shadow-[0_0_20px_rgba(198,145,46,0.4)] ring-2 ring-gold'
                : 'border border-white/10 bg-white/5 text-paper/80 hover:border-gold/40 hover:bg-white/10 hover:text-paper'
            }`}
          >
            All Corridors ({regions.length} Segments • {totalCountriesCount} Countries)
          </button>

          {regions.map((region) => {
            const isSelected = selectedId === region.id;
            const countryCount = region.countries?.length || 0;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => handleSelectRegion(region.id)}
                onMouseEnter={() => setHoveredId(region.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`select-none cursor-pointer flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium tracking-wide transition-all duration-300 ${
                  isSelected
                    ? 'bg-gold font-bold text-ink shadow-[0_0_20px_rgba(198,145,46,0.4)] ring-2 ring-gold'
                    : 'border border-white/10 bg-white/5 text-paper/80 hover:border-gold/40 hover:bg-white/10 hover:text-paper'
                }`}
              >
                <span className="text-sm">{region.flag}</span>
                <span className="select-none">{region.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    isSelected ? 'bg-ink/20 text-ink font-bold' : 'bg-white/10 text-gold'
                  }`}
                >
                  {countryCount}
                </span>
                {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-ink animate-ping" />}
              </button>
            );
          })}
        </div>

        {/* Freight Mode Toggle Bar */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="text-[11px] font-mono text-paper/50 uppercase tracking-wider hidden sm:inline">Corridor View:</span>
          <div className="inline-flex rounded-full border border-white/10 bg-[#0B1812]/80 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setFreightMode('all')}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                freightMode === 'all' ? 'bg-gold/20 text-gold border border-gold/40 font-bold' : 'text-paper/60 hover:text-paper'
              }`}
            >
              Dual Freight (Air & Sea)
            </button>
            <button
              type="button"
              onClick={() => setFreightMode('air')}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                freightMode === 'air' ? 'bg-gold/20 text-gold border border-gold/40 font-bold' : 'text-paper/60 hover:text-paper'
              }`}
            >
              <span>✈️</span>
              <span>Express Air Flights</span>
            </button>
            <button
              type="button"
              onClick={() => setFreightMode('sea')}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                freightMode === 'sea' ? 'bg-gold/20 text-gold border border-gold/40 font-bold' : 'text-paper/60 hover:text-paper'
              }`}
            >
              <span>🚢</span>
              <span>Maritime Container Ships</span>
            </button>
          </div>
        </div>

        {/* Interactive Map Visual Stage */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-gold/25 bg-[#09150E] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
          <div className="overflow-x-auto scrollbar-thin">
            <div className="relative aspect-[1024/503] w-full min-w-[640px] md:min-w-0">
              {/* Base Visual Artwork */}
              <img
                src="/global-served-map.jpg"
                alt="NMC Global Export Footprint and Trade Corridors Map"
                className="absolute inset-0 h-full w-full object-cover select-none pointer-events-none"
                loading="eager"
              />

            {/* Subtle Vignette & Frame Highlight */}
            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15 shadow-[inset_0_0_90px_rgba(4,14,9,0.7)]" />

            {/* SVG Interactive Overlay Layer */}
            <svg
              viewBox="0 0 1024 503"
              className="absolute inset-0 h-full w-full select-none"
              preserveAspectRatio="xMidYMid meet"
              aria-label="Interactive Global Export Corridors Map"
            >
              <defs>
                {/* Radiant Golden Glow Filter */}
                <filter id="goldenLaser" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Intense Ping Glow */}
                <filter id="beaconGlow" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>

                {/* Jet Engine Afterburner Contrail Glow */}
                <filter id="engineGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Subtle Amber Radial Glow */}
                <radialGradient id="hubHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F5D061" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#C6912E" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#C6912E" stopOpacity="0" />
                </radialGradient>

                {/* Dark Glass Pill Gradient */}
                <linearGradient id="pillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0B2016" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#06140D" stopOpacity="0.95" />
                </linearGradient>

                <linearGradient id="pillGradActive" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1C3825" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#0D2217" stopOpacity="0.98" />
                </linearGradient>
              </defs>

              {/* Seamless Masking Patches over old static ocean text boxes */}
              <g className="mask-layer pointer-events-none">
                {/* Clean blending over old Norway box */}
                <rect x="535" y="66" width="105" height="38" rx="8" fill="#081A12" opacity="0.94" />
                {/* Clean blending over old UK box to allow Europe Region capsule */}
                <rect x="395" y="116" width="98" height="34" rx="8" fill="#071911" opacity="0.92" />
              </g>

              {/* 1. Trade Route Trajectories & Laser Pulses */}
              <g className="routes-layer pointer-events-none">
                {regions.map((region) => {
                  const isSelected = selectedId === region.id;
                  const isHovered = hoveredId === region.id;
                  const isRouteActive = isSelected || isHovered;

                  const showAir = freightMode === 'all' || freightMode === 'air';
                  const showSea = freightMode === 'all' || freightMode === 'sea';

                  const airPathD = region.airPath;
                  const seaPathD = region.seaPath;

                  return (
                    <g key={`corridor-routes-${region.id}`}>
                      {/* --- MARITIME SEA LANES --- */}
                      {showSea && seaPathD && (
                        <g className="sea-lane">
                          {/* Base subtle ocean path */}
                          <path
                            d={seaPathD}
                            fill="none"
                            stroke={isRouteActive ? '#10b981' : '#059669'}
                            strokeWidth={isRouteActive ? '2.5' : '1.4'}
                            strokeOpacity={isRouteActive ? '0.85' : '0.4'}
                            strokeDasharray={isRouteActive ? 'none' : '4 6'}
                            strokeLinecap="round"
                          />
                          {isRouteActive && (
                            <path
                              d={seaPathD}
                              fill="none"
                              stroke="#6ee7b7"
                              strokeWidth="1.2"
                              strokeOpacity="0.95"
                              strokeLinecap="round"
                              filter="url(#goldenLaser)"
                            />
                          )}

                          {/* ANIMATED CONTAINER CARGO SHIP */}
                          <g className="animated-container-ship">
                            <g>
                              {/* Ocean Wake Ripples trailing the ship */}
                              <path
                                d="M -11 -2.5 Q -17 -5.5 -22 -7 M -11 2.5 Q -17 5.5 -22 7"
                                fill="none"
                                stroke="rgba(110, 231, 183, 0.6)"
                                strokeWidth="1.2"
                                strokeLinecap="round"
                              />
                              {/* Container ship hull */}
                              <path
                                d="M 11 0 L 7 -3.5 L -8 -3.5 L -11 -2.2 L -11 2.2 L -8 3.5 L 7 3.5 Z"
                                fill="#071710"
                                stroke="#10b981"
                                strokeWidth="0.9"
                              />
                              {/* Cargo Container Stacks (Golden & Emerald TEU Blocks) */}
                              <rect x="-4" y="-2.2" width="4.5" height="4.4" rx="0.5" fill="#C6912E" stroke="#FFD56B" strokeWidth="0.3" />
                              <rect x="1.5" y="-2.2" width="4" height="4.4" rx="0.5" fill="#059669" stroke="#34d399" strokeWidth="0.3" />
                              {/* Ship bridge superstructure & radar beacon */}
                              <rect x="-8.5" y="-1.8" width="2.5" height="3.6" rx="0.4" fill="#FFFFFF" />
                              <circle cx="-7.5" cy="0" r="0.8" fill="#F5D061" />

                              <animateMotion
                                path={seaPathD}
                                dur={isRouteActive ? '13s' : region.seaDuration || '20s'}
                                repeatCount="indefinite"
                                rotate="auto"
                                begin={region.seaDelay || '0s'}
                              />
                            </g>
                          </g>
                        </g>
                      )}

                      {/* --- AIR CARGO CORRIDORS --- */}
                      {showAir && airPathD && (
                        <g className="air-corridor">
                          {/* Active / Base Air Route Beam */}
                          <path
                            d={airPathD}
                            fill="none"
                            stroke={isRouteActive ? '#FFD700' : '#C6912E'}
                            strokeWidth={isRouteActive ? '3.2' : '1.5'}
                            strokeOpacity={isRouteActive ? '0.9' : '0.45'}
                            strokeDasharray={isRouteActive ? 'none' : '6 5'}
                            strokeLinecap="round"
                            filter={isRouteActive ? 'url(#goldenLaser)' : undefined}
                          />
                          {isRouteActive && (
                            <path
                              d={airPathD}
                              fill="none"
                              stroke="#FFFFFF"
                              strokeWidth="1.2"
                              strokeOpacity="0.95"
                              strokeLinecap="round"
                            />
                          )}

                          {/* ANIMATED EXPRESS AIR CARGO PLANE */}
                          <g className="animated-cargo-plane">
                            <g>
                              {/* Jet Engine Exhaust Contrail */}
                              <line
                                x1="-10"
                                y1="0"
                                x2="-28"
                                y2="0"
                                stroke="rgba(245, 208, 97, 0.75)"
                                strokeWidth="1.6"
                                strokeDasharray="3 3"
                              />
                              <circle cx="-11" cy="0" r="2.2" fill="#F5D061" opacity="0.9" filter="url(#engineGlow)" />

                              {/* Supersonic Cargo Aircraft Silhouette */}
                              <path
                                d="M 12 0 L 7 -2 L 3 -2.2 L -3 -10.5 L -5.5 -10.5 L -4 -2.2 L -8 -1.8 L -11 -5.5 L -12.5 -5.5 L -11.5 0 L -12.5 5.5 L -11 5.5 L -8 1.8 L -4 2.2 L -5.5 10.5 L -3 10.5 L 3 2.2 L 7 2 Z"
                                fill="#FFFFFF"
                                stroke="#F5D061"
                                strokeWidth="0.8"
                                filter="url(#engineGlow)"
                              />
                              {/* Cockpit / Wing Navigation Green/Red Beacon */}
                              <circle cx="8" cy="0" r="1.2" fill="#22c55e" />

                              <animateMotion
                                path={airPathD}
                                dur={isRouteActive ? '5.2s' : region.airDuration || '7.5s'}
                                repeatCount="indefinite"
                                rotate="auto"
                                begin={region.airDelay || '0s'}
                              />
                            </g>
                          </g>
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>

              {/* 2. India (ORIGIN) Master Export HQ Beacon */}
              <g
                className="cursor-pointer origin-node"
                onClick={() => setSelectedId('all')}
                onMouseEnter={() => setHoveredId('india')}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Concentric Animated Radar Waves */}
                <circle cx={ORIGIN.hub.x} cy={ORIGIN.hub.y} r="22" fill="none" stroke="#F5D061" strokeWidth="1.5" opacity="0.8">
                  <animate attributeName="r" values="8;38" dur="2.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0" dur="2.8s" repeatCount="indefinite" />
                </circle>
                <circle cx={ORIGIN.hub.x} cy={ORIGIN.hub.y} r="14" fill="none" stroke="#C6912E" strokeWidth="1" opacity="0.6">
                  <animate attributeName="r" values="6;26" dur="2.8s" begin="0.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0" dur="2.8s" begin="0.8s" repeatCount="indefinite" />
                </circle>

                {/* Radar Ambient Radial Core */}
                <circle cx={ORIGIN.hub.x} cy={ORIGIN.hub.y} r="18" fill="url(#hubHalo)" />
                <circle cx={ORIGIN.hub.x} cy={ORIGIN.hub.y} r="6.5" fill="#F5D061" filter="url(#beaconGlow)" />
                <circle cx={ORIGIN.hub.x} cy={ORIGIN.hub.y} r="3" fill="#FFFFFF" />

                {/* In-Map Origin Label Badge */}
                <g transform={`translate(${ORIGIN.labelBox.x}, ${ORIGIN.labelBox.y})`}>
                  <rect
                    x="0"
                    y="0"
                    width={ORIGIN.labelBox.w}
                    height={ORIGIN.labelBox.h}
                    rx="18"
                    fill="url(#pillGrad)"
                    stroke="#FFD56B"
                    strokeWidth="1.5"
                    filter="url(#beaconGlow)"
                  />
                  <text x="14" y="22" fill="#FFFFFF" fontSize="11" fontFamily="sans-serif">
                    🇮🇳
                  </text>
                  <text x="32" y="16" fill="#F5D061" fontSize="9.5" fontWeight="bold" fontFamily="sans-serif">
                    INDIA ORIGIN
                  </text>
                  <text x="32" y="27" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">
                    MUNDRA & JNPT
                  </text>
                </g>

                {/* Hitbox covering Hub and India Badge */}
                <rect
                  x={ORIGIN.hub.x - 35}
                  y={ORIGIN.hub.y - 15}
                  width="135"
                  height="65"
                  fill="transparent"
                  className="cursor-pointer"
                />
              </g>

              {/* 3. Destination Hubs & Interactive Hotspot Nodes */}
              {regions.map((region) => {
                const isSelected = selectedId === region.id;
                const isHovered = hoveredId === region.id;
                const isFocused = isSelected || isHovered;
                const countryCount = region.countries?.length || 0;

                const boxX = region.labelBox?.x || region.hub.x - 40;
                const boxY = region.labelBox?.y || region.hub.y - 35;
                const boxW = region.labelBox?.w || 110;
                const boxH = region.labelBox?.h || 32;

                return (
                  <g
                    key={`node-${region.id}`}
                    className="cursor-pointer group"
                    onClick={() => handleSelectRegion(region.id)}
                    onMouseEnter={() => setHoveredId(region.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    {/* Active Radar Wave Pulse when selected or hovered */}
                    {isFocused && (
                      <>
                        <circle
                          cx={region.hub.x}
                          cy={region.hub.y}
                          r="26"
                          fill="none"
                          stroke="#F5D061"
                          strokeWidth="2"
                        >
                          <animate attributeName="r" values="8;38" dur="1.8s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="1;0" dur="1.8s" repeatCount="indefinite" />
                        </circle>
                        <circle
                          cx={region.hub.x}
                          cy={region.hub.y}
                          r="16"
                          fill="none"
                          stroke="#C6912E"
                          strokeWidth="1.2"
                        >
                          <animate attributeName="r" values="6;24" dur="1.8s" begin="0.5s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.9;0" dur="1.8s" begin="0.5s" repeatCount="indefinite" />
                        </circle>
                      </>
                    )}

                    {/* Ambient Glow Aura */}
                    <circle
                      cx={region.hub.x}
                      cy={region.hub.y}
                      r={isFocused ? 18 : 12}
                      fill="url(#hubHalo)"
                      opacity={isFocused ? 1 : 0.45}
                      className="transition-all duration-300"
                    />

                    {/* Outer Target Ring */}
                    <circle
                      cx={region.hub.x}
                      cy={region.hub.y}
                      r={isFocused ? 7.5 : 5}
                      fill={isFocused ? '#FFD56B' : '#C6912E'}
                      stroke="#FFFFFF"
                      strokeWidth={isFocused ? '1.5' : '0.8'}
                      filter={isFocused ? 'url(#goldenLaser)' : undefined}
                      className="transition-all duration-300"
                    />

                    {/* Core White Center Dot */}
                    <circle
                      cx={region.hub.x}
                      cy={region.hub.y}
                      r={isFocused ? 3.5 : 2.5}
                      fill="#FFFFFF"
                    />

                    {/* Dynamic High-Tech Segment Pill Badge rendered directly on SVG */}
                    <g transform={`translate(${boxX}, ${boxY})`} className="transition-transform duration-300">
                      {/* Pill Background Box */}
                      <rect
                        x="0"
                        y="0"
                        width={boxW}
                        height={boxH}
                        rx="16"
                        fill={isFocused ? 'url(#pillGradActive)' : 'url(#pillGrad)'}
                        stroke={isFocused ? '#FFD56B' : '#C6912E'}
                        strokeWidth={isFocused ? '1.8' : '1'}
                        filter={isFocused ? 'url(#beaconGlow)' : undefined}
                      />

                      {/* Flag Icon */}
                      <text x="9" y="21" fontSize="12" fontFamily="sans-serif">
                        {region.flag}
                      </text>

                      {/* Region Title */}
                      <text
                        x="27"
                        y="15"
                        fill={isFocused ? '#FFFFFF' : '#E2E8F0'}
                        fontSize="9"
                        fontWeight="bold"
                        fontFamily="sans-serif"
                      >
                        {region.name}
                      </text>

                      {/* Country Count Pill text */}
                      <text
                        x="27"
                        y="25"
                        fill={isFocused ? '#F5D061' : '#94A3B8'}
                        fontSize="7.5"
                        fontFamily="monospace"
                        fontWeight="600"
                      >
                        {countryCount} COUNTRIES • LIVE
                      </text>

                      {/* Blinking live beacon dot inside pill */}
                      <circle cx={boxW - 12} cy="16" r="3" fill={isFocused ? '#22c55e' : '#C6912E'}>
                        <animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite" />
                      </circle>
                    </g>

                    {/* Interactive Clickable Area covering the Hub Pin & Surrounding Label Badge */}
                    <rect
                      x={Math.min(region.hub.x - 25, boxX - 10)}
                      y={Math.min(region.hub.y - 25, boxY - 10)}
                      width={Math.max(80, boxW + 20)}
                      height={Math.max(60, boxH + 25)}
                      fill="transparent"
                      className="cursor-pointer"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Quick Interactive Tooltip Popover (Follows Active Node) */}
            {activeHover && (
              <div
                className="pointer-events-none absolute z-30 transition-all duration-200 transform -translate-x-1/2 -translate-y-full"
                style={{
                  left: `${(activeHover.hub.x / 1024) * 100}%`,
                  top: `${Math.max(10, ((activeHover.hub.y - 25) / 503) * 100)}%`,
                }}
              >
                <div className="flex flex-col gap-1.5 rounded-2xl border border-gold/50 bg-[#0B1A13]/98 px-4 py-3 shadow-[0_20px_40px_rgba(0,0,0,0.8)] backdrop-blur-2xl ring-1 ring-white/10 min-w-[240px] max-w-[280px]">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{activeHover.flag}</span>
                      <span className="font-display text-xs font-bold text-paper">{activeHover.name}</span>
                    </div>
                    <span className="rounded-full bg-gold/20 px-2 py-0.5 font-mono text-[9px] font-bold text-gold">
                      {activeHover.id === 'india' ? 'HQ ORIGIN' : 'ACTIVE CORRIDOR'}
                    </span>
                  </div>

                  {activeHover.id !== 'india' ? (
                    <>
                      {/* Top Countries Preview */}
                      {activeHover.countries?.length > 0 && (
                        <div className="pt-0.5">
                          <p className="font-mono text-[9px] uppercase tracking-wider text-gold/80">
                            Key Partner Countries:
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {activeHover.countries.slice(0, 4).map((c, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1 rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-paper/90 border border-white/10"
                              >
                                <span>{c.flag}</span>
                                <span>{c.name}</span>
                              </span>
                            ))}
                            {activeHover.countries.length > 4 && (
                              <span className="text-[10px] text-gold/70 font-mono py-0.5">
                                +{activeHover.countries.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[10px] text-paper/80 pt-1 border-t border-white/5">
                        <span className="text-paper/50">Transit Duration:</span>
                        <span className="font-semibold text-emerald-300">{activeHover.transitTime?.split('•')[0] || activeHover.transitTime}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-paper/80">
                        <span className="text-paper/50">On-Time Clearance:</span>
                        <span className="font-mono font-bold text-gold">{activeHover.stats?.deliveryRate || '99.4%'}</span>
                      </div>
                      <p className="text-[9.5px] text-paper/60 italic pt-1">
                        Click pin to inspect full country dossier & entry ports.
                      </p>
                    </>
                  ) : (
                    <p className="text-[10px] text-paper/70 pt-0.5">
                      {activeHover.description}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* In-Map Bottom Status Pill & HUD Bar */}
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#09150E]/90 px-4 py-2.5 backdrop-blur-xl sm:left-6 sm:right-6">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-gold" />
                </span>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-gold">
                  Direct Trade Corridors Active
                </span>
                <span className="hidden text-xs text-paper/40 sm:inline">•</span>
                <span className="hidden text-xs text-paper/70 sm:inline">
                  Origins: Mundra & JNPT Ports, India • Serving 25+ Priority Countries
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                {selectedId !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => setSelectedId('all')}
                    className="flex items-center gap-1 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 font-mono text-[11px] font-semibold text-gold transition hover:bg-gold hover:text-ink cursor-pointer"
                  >
                    <span>Reset View</span>
                    <span>✕</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-paper/60 hidden md:inline">
                    Click any destination segment node to inspect countries dossier
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Selected Corridor & Countries Dossier Drawer */}
          {activeRegion && (
            <div ref={dossierRef} className="border-t border-gold/20 bg-[#0B1812] p-6 transition-all duration-300 sm:p-8">
              {/* Corridor Header */}
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-3xl">{activeRegion.flag}</span>
                    <h3 className="font-display text-2xl font-extrabold text-paper sm:text-3xl">{activeRegion.fullName || activeRegion.name}</h3>
                    <span className="rounded-full bg-gold/15 border border-gold/30 px-3 py-0.5 font-mono text-[11px] font-bold text-gold">
                      {activeRegion.badge || 'SCHEDULED EXPORT CORRIDOR'}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-paper/80">
                    {activeRegion.description}
                  </p>
                </div>

                {/* Performance KPIs for Selected Corridor */}
                <div className="flex flex-shrink-0 flex-wrap items-center gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-center min-w-[100px]">
                    <p className="font-mono text-[10px] uppercase text-paper/50">On-Time Transit</p>
                    <p className="font-display text-lg font-bold text-gold">{activeRegion.stats?.deliveryRate || '99.4%'}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-center min-w-[100px]">
                    <p className="font-mono text-[10px] uppercase text-paper/50">YoY Growth</p>
                    <p className="font-display text-lg font-bold text-emerald-400">{activeRegion.stats?.volumeGrowth || '+34%'}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-center min-w-[100px]">
                    <p className="font-mono text-[10px] uppercase text-paper/50">Volume Capacity</p>
                    <p className="font-display text-lg font-bold text-paper">{activeRegion.stats?.containersServed || '250+ TEU'}</p>
                  </div>
                </div>
              </div>

              {/* Transit & Compliance Banner */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-start gap-3">
                  <span className="text-xl text-gold">⏱</span>
                  <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-gold">Transit Duration</p>
                    <p className="mt-1 text-sm font-semibold text-emerald-300">{activeRegion.transitTime}</p>
                    <p className="mt-1 text-[11px] text-paper/50 font-mono">{activeRegion.originsText}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-start gap-3">
                  <span className="text-xl text-gold">🛡</span>
                  <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-gold">Regulatory Compliance</p>
                    <p className="mt-1 text-sm font-medium text-paper/90">{activeRegion.compliance}</p>
                    <p className="mt-1 text-[11px] text-paper/50 font-mono">{activeRegion.serviceType}</p>
                  </div>
                </div>
              </div>

              {/* Priority Countries Under This Segment */}
              <div className="mt-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <h4 className="font-display text-lg font-bold text-paper flex items-center gap-2">
                      <span>Priority Countries in {activeRegion.name}</span>
                      <span className="rounded-full bg-gold/20 text-gold px-2.5 py-0.5 font-mono text-xs font-semibold">
                        {activeRegion.countries?.length || 0} Countries
                      </span>
                    </h4>
                    <p className="text-xs text-paper/60 mt-0.5">
                      Curated consumer markets with high Indian diaspora populations, robust food distribution networks, and strong agro-commodity demand.
                    </p>
                  </div>

                  <Link
                    to={`/inquiry?route=${encodeURIComponent(activeRegion.fullName || activeRegion.name)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-4 py-1.5 text-xs font-semibold text-gold transition hover:bg-gold hover:text-ink"
                  >
                    <span>Request Corridor Quotation</span>
                    <span>→</span>
                  </Link>
                </div>

                {/* Country Cards Grid */}
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {(activeRegion.countries || []).map((country, idx) => (
                    <div
                      key={idx}
                      className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0E2017]/70 p-5 transition-all duration-300 hover:border-gold/50 hover:bg-[#122A1E] hover:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.5)]"
                    >
                      <div>
                        {/* Country Flag & Name */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{country.flag}</span>
                            <h5 className="font-display text-base font-bold text-paper group-hover:text-gold transition">
                              {country.name}
                            </h5>
                          </div>
                          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-paper/60">
                            Pop: {country.population}
                          </span>
                        </div>

                        {/* Indian Diaspora Highlight Badge */}
                        <div className="mt-3 rounded-xl border border-gold/25 bg-gold/10 p-2.5">
                          <div className="flex items-center gap-1.5 text-gold">
                            <span className="text-xs">👥</span>
                            <p className="font-mono text-[11px] font-bold text-gold">{country.diaspora}</p>
                          </div>
                          {country.diasporaNote && (
                            <p className="mt-1 text-[11px] text-paper/70 leading-snug">
                              {country.diasporaNote}
                            </p>
                          )}
                        </div>

                        {/* Export Categories Demanded */}
                        <div className="mt-4">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-paper/40">Key Export Commodities</p>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {(country.categories || []).map((cat, ci) => (
                              <span
                                key={ci}
                                className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] font-medium text-paper/80"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Ports */}
                        <div className="mt-3">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-paper/40">Primary Destination Ports</p>
                          <p className="mt-1 text-xs text-paper/80 leading-relaxed font-mono">
                            {(country.ports || []).join(' • ')}
                          </p>
                        </div>
                      </div>

                      {/* Card Footer: Compliance & Quick Inquire Link */}
                      <div className="mt-5 border-t border-white/10 pt-3 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-emerald-400 font-mono truncate max-w-[170px]" title={country.compliance}>
                          ✓ {country.compliance}
                        </span>

                        <Link
                          to={`/inquiry?country=${encodeURIComponent(country.name)}&route=${encodeURIComponent(activeRegion.fullName || activeRegion.name)}`}
                          className="flex-shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-paper/80 transition hover:border-gold hover:bg-gold hover:text-ink"
                        >
                          Inquire Export →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* All Corridors Overview (When 'all' is selected) */}
          {selectedId === 'all' && (
            <div className="border-t border-gold/20 bg-[#0B1812] p-6 transition-all duration-300 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-paper sm:text-2xl">
                    Global Export Segments Directory
                  </h3>
                  <p className="mt-1 text-xs text-paper/60">
                    6 major regional corridors serving 25+ priority countries with high Indian population bases and institutional agro buyers.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-mono text-xs text-gold font-bold">
                    <span>⚡</span>
                    <span>Direct Sailings & Express Flights Active</span>
                  </span>
                </div>
              </div>

              {/* 6 Regional Corridor Highlights */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {regions.map((reg) => (
                  <div
                    key={reg.id}
                    onClick={() => handleSelectRegion(reg.id)}
                    className="cursor-pointer rounded-2xl border border-white/10 bg-[#0E2017]/60 p-5 transition duration-300 hover:border-gold/50 hover:bg-[#122A1E] group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{reg.flag}</span>
                        <h4 className="font-display text-base font-bold text-paper group-hover:text-gold transition">
                          {reg.name}
                        </h4>
                      </div>
                      <span className="rounded-full bg-gold/15 border border-gold/30 px-2 py-0.5 font-mono text-[10px] font-bold text-gold">
                        {reg.countries?.length || 0} Countries
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-paper/70 line-clamp-2 leading-relaxed">
                      {reg.description}
                    </p>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-paper/60 border-t border-white/5 pt-2 font-mono">
                      <span>Transit: <strong className="text-emerald-300">{reg.transitTime?.split('•')[0] || reg.transitTime}</strong></span>
                      <span className="text-gold group-hover:underline">View Dossier →</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Global Capabilities 4-Pillar Bar (Dynamic from Admin) */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 home-reveal">
          {(mapConfig.pillars || DEFAULT_PILLARS).map((pillar, idx) => (
            <div
              key={pillar._id || idx}
              className="rounded-2xl border border-white/10 bg-[#0C1A13]/60 p-5 transition duration-300 hover:border-gold/40 hover:bg-[#0E2118] backdrop-blur-sm"
            >
              <span className="font-mono text-xl font-bold text-gold">{pillar.number || String(idx + 1).padStart(2, '0')}</span>
              <h4 className="mt-2 font-display text-base font-bold text-paper">{pillar.title}</h4>
              <p className="mt-1.5 text-xs text-paper/60 leading-relaxed">
                {pillar.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
