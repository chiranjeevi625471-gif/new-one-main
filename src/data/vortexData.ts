export type VortexLayout = 'band' | 'full' | 'side';
export type VortexSection =
  | 'about'
  | 'service'
  | 'work'
  | 'skills'
  | 'experience';

export type VortexArtTheme =
  | 'about'
  | 'mission'
  | 'fullstack'
  | 'marketing'
  | 'video'
  | 'design'
  | 'softwarework'
  | 'marketingwork'
  | 'videowork'
  | 'designwork'
  | 'engstack'
  | 'growthstack'
  | 'experience'
  | 'whyme';

export interface VortexStat {
  value: string;
  label: string;
}

export interface VortexCampaign {
  id: string;
  section: VortexSection;
  sectionLabel: string;
  brand: string;
  title: string;
  headline: [string, string];
  layout: VortexLayout;
  color: string;
  ink: string;
  fy: number;
  role: string;
  channels: string;
  year: string;
  stats: [VortexStat, VortexStat];
  caseText: string;
  highlightsLabel: string;
  highlights: string[];
  ctaLabel: string;
  serviceFormKey: string;
  artTheme: VortexArtTheme;
  artMeta: {
    badge: string;
    metric: string;
    sub: string;
    accent: string;
  };
}

export const VORTEX_CAMPAIGNS: VortexCampaign[] = [
  // ===================== 01. ABOUT (01–02) =====================
  {
    id: '01-about',
    section: 'about',
    sectionLabel: 'About Me',
    brand: 'About Me',
    title: 'Chiranjeevi C. L · Engineer & Entrepreneur',
    headline: ['Tech meets', 'bold creativity.'],
    layout: 'band',
    color: '#D01C35',
    ink: '#FFF3F1',
    fy: 0.5,
    role: 'About · Bengaluru, India',
    channels: 'Software · Marketing · Video · Strategy',
    year: '2026',
    stats: [
      {value: '2+', label: 'years hands-on craft'},
      {value: '360°', label: 'digital execution'},
    ],
    caseText:
      "I'm Chiranjeevi C. L — a passionate Software Engineer, Freelancer, and Entrepreneur with 2+ years of experience in software development, digital marketing, and creative production, turning ideas into measurable digital growth.",
    highlightsLabel: 'What I Do',
    highlights: [
      'Full-stack web apps & business websites',
      'Performance digital marketing & Meta Ads',
      'Social media management & brand growth',
      'Cinematic video editing & motion graphics',
    ],
    ctaLabel: 'Work With Me',
    serviceFormKey: 'Business Strategy & Complete Growth',
    artTheme: 'about',
    artMeta: {
      badge: 'PROFILE · BENGALURU',
      metric: '2+ YRS CRAFT',
      sub: 'SOFTWARE ENGINEER · FREELANCER · ENTREPRENEUR',
      accent: '#ff4b3e',
    },
  },
  {
    id: '02-mission',
    section: 'about',
    sectionLabel: 'My Mission',
    brand: 'My Mission',
    title: 'Technology + Creativity = Real Growth',
    headline: ['Build impact,', 'scale brands.'],
    layout: 'full',
    color: '#7A1020',
    ink: '#FFEDEF',
    fy: 0.5,
    role: 'Vision · Studio Ethos',
    channels: 'Startups · Founders · Businesses',
    year: '2026',
    stats: [
      {value: '6', label: 'integrated disciplines'},
      {value: '1', label: 'unified creative partner'},
    ],
    caseText:
      '"To combine technology and creativity to build impactful digital experiences and help businesses grow." I work directly with startups, founders, and businesses so engineering, marketing, and creative execute as one.',
    highlightsLabel: 'Core Principles',
    highlights: [
      'Engineering & creative aligned under one vision',
      'Every product & campaign built for real ROI',
      'Zero middle layers — direct collaboration',
      'Open for freelance projects & partnerships',
    ],
    ctaLabel: 'Start a Conversation',
    serviceFormKey: 'Business Strategy & Complete Growth',
    artTheme: 'mission',
    artMeta: {
      badge: 'MISSION · STRATEGY',
      metric: 'TECH + CREATIVE',
      sub: 'DESIGN · CODE · MARKET · SCALE',
      accent: '#ff425c',
    },
  },

  // ===================== 02. MY SERVICES (03–06) =====================
  {
    id: '03-fullstack',
    section: 'service',
    sectionLabel: 'My Service',
    brand: 'Full-Stack Web',
    title: 'Website & Full-Stack Development',
    headline: ['Code that', 'scales fast'],
    layout: 'side',
    color: '#E5E5E0',
    ink: '#141414',
    fy: 0.55,
    role: 'Service 01 · Engineering',
    channels: 'React · Next.js · Node.js · MongoDB',
    year: '2026',
    stats: [
      {value: '100%', label: 'responsive architecture'},
      {value: '5+', label: 'shipped web platforms'},
    ],
    caseText:
      'Business websites, e-commerce stores, custom web applications, REST APIs, and admin dashboards engineered end-to-end with clean code and fast performance.',
    highlightsLabel: 'Deliverables',
    highlights: [
      'Business, corporate & portfolio websites',
      'E-commerce & custom web applications',
      'REST API & database integration',
      'Admin dashboards & management systems',
    ],
    ctaLabel: 'Book This Service',
    serviceFormKey: 'Website & Full-Stack Development',
    artTheme: 'fullstack',
    artMeta: {
      badge: 'FULL-STACK · API · DB',
      metric: '99.9% UPTIME',
      sub: 'REACT · NEXT.JS · NODE · MONGODB',
      accent: '#dc1409',
    },
  },
  {
    id: '04-marketing',
    section: 'service',
    sectionLabel: 'My Service',
    brand: 'Growth & Social',
    title: 'Digital Marketing, SEO & Social Media',
    headline: ['Attention', 'into revenue.'],
    layout: 'band',
    color: '#FF5A3C',
    ink: '#FFF6F0',
    fy: 0.45,
    role: 'Service 02 · Growth & Content',
    channels: 'Meta Ads · SEO · Instagram · Facebook',
    year: '2026',
    stats: [
      {value: '3.8×', label: 'conversion funnel focus'},
      {value: '+62%', label: 'reach & organic lift'},
    ],
    caseText:
      'End-to-end digital marketing and social media management—uniting Meta Ads campaigns, technical SEO, lead generation funnels, Reels calendars, and audience growth strategies.',
    highlightsLabel: 'Deliverables',
    highlights: [
      'Meta Ads & lead generation funnels',
      'Search Engine Optimization (SEO)',
      'Instagram & Facebook account management',
      'Content planning, Reels & scheduling',
    ],
    ctaLabel: 'Book This Service',
    serviceFormKey: 'Digital Marketing',
    artTheme: 'marketing',
    artMeta: {
      badge: 'META ADS · SEO · SOCIAL',
      metric: '+240% REACH',
      sub: 'PAID GROWTH · ORGANIC CONTENT · LEADS',
      accent: '#ff7a59',
    },
  },
  {
    id: '05-video-motion',
    section: 'service',
    sectionLabel: 'My Service',
    brand: 'Video & Motion',
    title: 'Video Editing, Motion Graphics & VFX',
    headline: ['Cut for', 'pure retention.'],
    layout: 'full',
    color: '#B3122B',
    ink: '#FFF1F1',
    fy: 0.45,
    role: 'Service 03 · Post-Production',
    channels: 'Premiere Pro · After Effects · Reels · VFX',
    year: '2026',
    stats: [
      {value: '4K', label: 'cinematic master output'},
      {value: '2.4×', label: 'viewer watch-time boost'},
    ],
    caseText:
      'Scroll-stopping promotional videos, corporate stories, Instagram Reels, YouTube Shorts, animated logo intros, kinetic typography, and visual effects crafted for pacing and retention.',
    highlightsLabel: 'Deliverables',
    highlights: [
      'Promotional, corporate & ad films',
      'Instagram Reels & YouTube Shorts',
      'Animated logo intros & typography',
      'Cinematic transitions & visual effects',
    ],
    ctaLabel: 'Book This Service',
    serviceFormKey: 'Video Editing & Production',
    artTheme: 'video',
    artMeta: {
      badge: 'TIMELINE · MOTION · VFX',
      metric: '00:01:24:18',
      sub: 'PREMIERE PRO · AFTER EFFECTS · 60FPS',
      accent: '#ff3855',
    },
  },
  {
    id: '06-creative-design',
    section: 'service',
    sectionLabel: 'My Service',
    brand: 'Creative Design',
    title: 'Graphic & Brand Campaign Design',
    headline: ['Visuals', 'built to stop'],
    layout: 'side',
    color: '#A3967F',
    ink: '#141414',
    fy: 0.5,
    role: 'Service 04 · Art Direction',
    channels: 'Photoshop · Illustrator · Figma · Ads',
    year: '2026',
    stats: [
      {value: '100+', label: 'campaign creatives shipped'},
      {value: '48h', label: 'rapid design turnaround'},
    ],
    caseText:
      'High-impact social media posters, marketing banners, performance ad creatives, and promotional visual systems designed to make brands instantly recognizable across feeds.',
    highlightsLabel: 'Deliverables',
    highlights: [
      'Social media posters & carousels',
      'Marketing banners & promotional ads',
      'Business & product campaign creatives',
      'Brand promotional visual systems',
    ],
    ctaLabel: 'Book This Service',
    serviceFormKey: 'Graphic & Creative Design',
    artTheme: 'design',
    artMeta: {
      badge: 'ART DIRECTION · UI',
      metric: 'GRID · TYPE',
      sub: 'PHOTOSHOP · ILLUSTRATOR · FIGMA',
      accent: '#e8c593',
    },
  },

  // ===================== 03. MY WORK — GROUPED BY DISCIPLINE (07–10) =====================
  {
    id: '07-work-software',
    section: 'work',
    sectionLabel: 'My Work',
    brand: 'Software Dev',
    title: 'Full-Stack Web & Platform Projects',
    headline: ['5 platforms,', 'shipped live.'],
    layout: 'band',
    color: '#D01C35',
    ink: '#FFF3F1',
    fy: 0.5,
    role: 'Work · Software Development',
    channels: 'React · Next.js · TypeScript · Node.js · MongoDB',
    year: '2024–26',
    stats: [
      {value: '5', label: 'live software projects'},
      {value: '100%', label: 'full-stack ownership'},
    ],
    caseText:
      'Real-world web platforms, booking engines, edtech portals, e-commerce experiences, and corporate tech builds engineered from scratch with modern React, Next.js, TypeScript, Node.js, and MongoDB.',
    highlightsLabel: 'Shipped Projects',
    highlights: [
      'Crystalkish — Modern e-commerce & brand storefront platform',
      'Kamba Trips — Travel & tourism booking platform & itinerary CMS',
      'Daily Tutors — Structured online learning & course platform',
      'Incube Careers — Education & career development portal',
      'Halvenix Technology — Corporate tech & digital solutions platform',
    ],
    ctaLabel: 'Build Your Platform',
    serviceFormKey: 'Website & Full-Stack Development',
    artTheme: 'softwarework',
    artMeta: {
      badge: 'WORK · SOFTWARE DEV',
      metric: '5 LIVE PROJECTS',
      sub: 'CRYSTALKISH · KAMBA TRIPS · DAILY TUTORS · INCUBE · HALVENIX',
      accent: '#ff3b52',
    },
  },
  {
    id: '08-work-marketing',
    section: 'work',
    sectionLabel: 'My Work',
    brand: 'Marketing Work',
    title: 'Digital Marketing & Brand Promotion',
    headline: ['Campaigns', 'that convert.'],
    layout: 'full',
    color: '#FF5A3C',
    ink: '#FFF6F0',
    fy: 0.5,
    role: 'Work · Digital Marketing',
    channels: 'Meta Ads · Instagram · Facebook · SEO',
    year: '2024–26',
    stats: [
      {value: '+54%', label: 'qualified lead velocity'},
      {value: '3.8×', label: 'performance ad focus'},
    ],
    caseText:
      'Creative digital marketing campaigns built to strengthen brand identity and accelerate online visibility—uniting Meta Ads management, Instagram/Facebook promotions, SEO, and custom ad creatives.',
    highlightsLabel: 'Campaign Scope',
    highlights: [
      'Social media growth & brand promotion campaigns',
      'Instagram & Facebook paid acquisition funnels',
      'Performance Meta Ads testing & scaling',
      'Search visibility & lead generation systems',
    ],
    ctaLabel: 'Scale Your Brand',
    serviceFormKey: 'Digital Marketing',
    artTheme: 'marketingwork',
    artMeta: {
      badge: 'WORK · DIGITAL MARKETING',
      metric: 'META · SEO · LEADS',
      sub: 'PAID FUNNELS · SOCIAL GROWTH · CONVERSIONS',
      accent: '#ff7a59',
    },
  },
  {
    id: '09-work-video',
    section: 'work',
    sectionLabel: 'My Work',
    brand: 'Video & Reels',
    title: 'Video Editing & Motion Production',
    headline: ['Frames', 'built to hold'],
    layout: 'side',
    color: '#F2F0EA',
    ink: '#B3122B',
    fy: 0.5,
    role: 'Work · Post-Production',
    channels: 'Premiere Pro · After Effects · Reels · VFX',
    year: '2024–26',
    stats: [
      {value: '4K', label: 'master video output'},
      {value: '60fps', label: 'motion & VFX precision'},
    ],
    caseText:
      'Creative video production and visual storytelling for businesses, brands, and digital platforms—combining promotional ad edits, cinematic Reels, animated logo reveals, and bespoke visual effects.',
    highlightsLabel: 'Production Scope',
    highlights: [
      'Promotional & commercial advertisement videos',
      'Cinematic editing & high-retention Reels',
      'Motion graphics & animated logo intros',
      'Visual effects, sound design & color grading',
    ],
    ctaLabel: 'Produce Your Video',
    serviceFormKey: 'Video Editing & Production',
    artTheme: 'videowork',
    artMeta: {
      badge: 'WORK · POST PRODUCTION',
      metric: '4K · VFX · REELS',
      sub: 'PREMIERE PRO · AFTER EFFECTS · MOTION',
      accent: '#dc1409',
    },
  },
  {
    id: '10-work-design',
    section: 'work',
    sectionLabel: 'My Work',
    brand: 'Brand Visuals',
    title: 'Graphic Design & Campaign Creatives',
    headline: ['Design', 'built to stop.'],
    layout: 'band',
    color: '#C9A27A',
    ink: '#141414',
    fy: 0.5,
    role: 'Work · Creative Design',
    channels: 'Photoshop · Illustrator · Figma · Ads',
    year: '2024–26',
    stats: [
      {value: '100+', label: 'brand & ad creatives'},
      {value: '48h', label: 'fast campaign delivery'},
    ],
    caseText:
      'High-contrast campaign visuals, social media posters, marketing banners, and product launch graphics crafted to elevate brand recall and stop scrolling thumbs immediately.',
    highlightsLabel: 'Design Scope',
    highlights: [
      'Social media posters & editorial carousels',
      'Performance ad creatives & marketing banners',
      'Product promotion & launch visual kits',
      'Cohesive multi-channel brand collateral',
    ],
    ctaLabel: 'Request Brand Creatives',
    serviceFormKey: 'Graphic & Creative Design',
    artTheme: 'designwork',
    artMeta: {
      badge: 'WORK · CREATIVE DESIGN',
      metric: 'POSTERS · ADS · UI',
      sub: 'PHOTOSHOP · ILLUSTRATOR · FIGMA',
      accent: '#e0a96d',
    },
  },

  // ===================== 04. CAPABILITIES / SKILLS (11–12) =====================
  {
    id: '11-engineering-stack',
    section: 'skills',
    sectionLabel: 'Capabilities',
    brand: 'Tech Stack',
    title: 'Frontend, Backend, Database & Dev Tools',
    headline: ['Modern stack,', 'zero bloat.'],
    layout: 'full',
    color: '#949291',
    ink: '#111111',
    fy: 0.5,
    role: 'Capabilities 01 · Engineering',
    channels: 'React · Next.js · Node · Python · MongoDB',
    year: '2026',
    stats: [
      {value: '20+', label: 'production dev tools'},
      {value: '4', label: 'engineering layers'},
    ],
    caseText:
      'Full-stack production proficiency spanning modern React/Next.js frontends, Node.js/Express and Python/Django backends, MongoDB/MySQL/Cloudinary storage, and Git/Vercel deployment pipelines.',
    highlightsLabel: 'Technical Skills',
    highlights: [
      'HTML5 · CSS3 · JavaScript · TypeScript · React.js · Next.js · Tailwind CSS',
      'Node.js · Express.js · Python · Django · REST APIs',
      'MongoDB · MySQL · Cloudinary',
      'Git · GitHub · VS Code · Postman · Vercel',
    ],
    ctaLabel: 'Discuss Architecture',
    serviceFormKey: 'Website & Full-Stack Development',
    artTheme: 'engstack',
    artMeta: {
      badge: 'CAPABILITIES · CODE',
      metric: '20+ TECHNOLOGIES',
      sub: 'FRONTEND · BACKEND · DATABASE · DEVOPS',
      accent: '#ef2317',
    },
  },
  {
    id: '12-creative-stack',
    section: 'skills',
    sectionLabel: 'Capabilities',
    brand: 'Growth & Media',
    title: 'Marketing, Video Editing & Design Stack',
    headline: ['Strategy', 'meets craft'],
    layout: 'side',
    color: '#E5E5E0',
    ink: '#141414',
    fy: 0.5,
    role: 'Capabilities 02 · Marketing & Creative',
    channels: 'Meta Ads · SEO · Adobe Suite · Figma',
    year: '2026',
    stats: [
      {value: '12+', label: 'creative & growth tools'},
      {value: '3', label: 'creative pillars'},
    ],
    caseText:
      'Hands-on mastery across growth marketing, post-production, and visual design—combining SEO, Meta Ads, Premiere Pro, After Effects, Photoshop, Illustrator, and Figma under one roof.',
    highlightsLabel: 'Marketing & Creative Skills',
    highlights: [
      'SEO · Social Media Marketing · Meta Ads · Content Marketing · Lead Gen',
      'Adobe Premiere Pro · Adobe After Effects',
      'Motion Graphics · Visual Effects',
      'Adobe Photoshop · Adobe Illustrator · Figma',
    ],
    ctaLabel: 'Explore Creative Stack',
    serviceFormKey: 'Digital Marketing',
    artTheme: 'growthstack',
    artMeta: {
      badge: 'CAPABILITIES · CREATIVE',
      metric: 'GROWTH + STUDIO',
      sub: 'META ADS · SEO · ADOBE SUITE · FIGMA',
      accent: '#dc1409',
    },
  },

  // ===================== 05. EXPERIENCE & WHY WORK WITH ME (13–14) =====================
  {
    id: '13-experience',
    section: 'experience',
    sectionLabel: 'Experience',
    brand: 'Experience',
    title: '2+ Years Shipping Tech, Growth & Video',
    headline: ['Proven craft,', 'real outcomes.'],
    layout: 'band',
    color: '#A3967F',
    ink: '#141414',
    fy: 0.5,
    role: 'Experience · Track Record',
    channels: 'Products · Campaigns · Creative ROI',
    year: '2024–26',
    stats: [
      {value: '2+', label: 'years practical delivery'},
      {value: '8', label: 'core value pillars'},
    ],
    caseText:
      'Real-world delivery across full-stack engineering, performance marketing, and video production—giving startups and founders complete digital solutions built around measurable business ROI.',
    highlightsLabel: 'Experience Highlights (01–04)',
    highlights: [
      '01 · 2+ Years of practical delivery across code, growth & video',
      '02 · Seamless blend of technology & creative storytelling',
      '03 · Complete digital solutions under one unified vision',
      '04 · Business-focused approach engineered for measurable ROI',
    ],
    ctaLabel: 'Start a Conversation',
    serviceFormKey: 'Business Strategy & Complete Growth',
    artTheme: 'experience',
    artMeta: {
      badge: 'EXPERIENCE · VALUE',
      metric: '2+ YEARS',
      sub: 'ENGINEERING · GROWTH · CREATIVE ROI',
      accent: '#d8b48a',
    },
  },
  {
    id: '14-why-me',
    section: 'experience',
    sectionLabel: 'Why Work With Me',
    brand: 'Why Work With Me',
    title: 'Direct Collaboration & Quality Obsession',
    headline: ['Zero layers,', 'full ownership.'],
    layout: 'full',
    color: '#7A1020',
    ink: '#FFEDEF',
    fy: 0.5,
    role: 'Partnership · Execution Standard',
    channels: 'Direct Access · Modern Stack · Continuous Scale',
    year: '2026',
    stats: [
      {value: '0', label: 'middle agency layers'},
      {value: '100%', label: 'direct founder access'},
    ],
    caseText:
      'Work directly with the engineer and strategist building your product and campaigns. Fast modern builds, fresh creative thinking, transparent updates, and continuous optimization from launch to scale.',
    highlightsLabel: 'How I Deliver (05–08)',
    highlights: [
      '05 · Modern React, Next.js, TypeScript, Node.js & MongoDB stack',
      '06 · Creative & innovative brand concepts that stand out',
      '07 · Direct communication & collaboration — zero middle layers',
      '08 · Commitment to quality & continuous optimization at scale',
    ],
    ctaLabel: "Let's Work Together",
    serviceFormKey: 'Business Strategy & Complete Growth',
    artTheme: 'whyme',
    artMeta: {
      badge: 'WHY WORK WITH ME',
      metric: 'DIRECT · SENIOR',
      sub: 'MODERN STACK · SHARP CREATIVE · FULL OWNERSHIP',
      accent: '#ff425c',
    },
  },
];

export const VORTEX_SECTION_STARTS: Record<VortexSection, number> = {
  about: 0,
  service: VORTEX_CAMPAIGNS.findIndex((c) => c.section === 'service'),
  work: VORTEX_CAMPAIGNS.findIndex((c) => c.section === 'work'),
  skills: VORTEX_CAMPAIGNS.findIndex((c) => c.section === 'skills'),
  experience: VORTEX_CAMPAIGNS.findIndex((c) => c.section === 'experience'),
};
