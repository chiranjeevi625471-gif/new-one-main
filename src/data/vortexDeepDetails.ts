export interface DetailBlockItem {
  tag?: string;
  title: string;
  subtitle?: string;
  description: string;
  chips?: string[];
  metric?: string;
}

export interface DetailProcessStep {
  step: string;
  title: string;
  detail: string;
}

export interface DetailMeter {
  label: string;
  level: number; // 0..100
  note: string;
}

export interface VortexDeepDetail {
  heroTagline: string;
  summary: string[];
  itemsTitle: string;
  items: DetailBlockItem[];
  processTitle?: string;
  process?: DetailProcessStep[];
  metersTitle?: string;
  meters?: DetailMeter[];
  quote?: string;
}

export const VORTEX_DEEP_DETAILS: Record<string, VortexDeepDetail> = {
  '01-about': {
    heroTagline: 'Software Engineer · Freelancer · Entrepreneur — Bengaluru, India',
    summary: [
      "I'm Chiranjeevi C. L, a passionate Software Engineer, Freelancer, and Entrepreneur with 2+ years of hands-on experience uniting software development, digital marketing, and creative production.",
      'I specialize in building modern full-stack web applications, developing high-converting business websites, engineering digital marketing strategies, managing social media ecosystems, and producing retention-focused brand videos.',
      'My approach bridges technical precision, visual storytelling, and commercial clarity—so startups, founders, and growing businesses turn ambitious ideas into measurable digital outcomes.',
    ],
    itemsTitle: 'Four Pillars of Execution',
    items: [
      {
        tag: '01 · ENGINEERING',
        title: 'Modern Web Applications',
        description:
          'Fast, scalable full-stack platforms, corporate sites, e-commerce engines, and custom dashboards built with React, Next.js, TypeScript, Node.js, and MongoDB.',
        chips: ['React.js', 'Next.js', 'TypeScript', 'Node.js', 'MongoDB'],
      },
      {
        tag: '02 · GROWTH',
        title: 'Performance Digital Marketing',
        description:
          'Full-funnel Meta Ads, SEO architecture, and lead generation systems built to acquire qualified customers and compound organic visibility.',
        chips: ['Meta Ads', 'SEO', 'Lead Gen', 'Analytics'],
      },
      {
        tag: '03 · CONTENT',
        title: 'Social Media & Brand Voice',
        description:
          'Consistent Instagram and Facebook growth engines powered by strategic content calendars, Reels programming, and active audience engagement.',
        chips: ['Instagram', 'Facebook', 'Reels Strategy', 'Scheduling'],
      },
      {
        tag: '04 · STUDIO',
        title: 'Video Editing & Motion Craft',
        description:
          'Cinematic promotional edits, animated logos, kinetic typography, and visual effects crafted in Adobe Premiere Pro and After Effects.',
        chips: ['Premiere Pro', 'After Effects', 'Motion Graphics', 'VFX'],
      },
    ],
    metersTitle: 'Cross-Disciplinary Focus',
    meters: [
      {label: 'Full-Stack Engineering', level: 96, note: 'React · Next.js · Node · MongoDB'},
      {label: 'Performance Marketing & SEO', level: 92, note: 'Meta Ads · Funnels · Growth'},
      {label: 'Video Editing & Motion VFX', level: 94, note: 'Premiere Pro · After Effects'},
      {label: 'Brand & UI Creative Direction', level: 90, note: 'Figma · Photoshop · Illustrator'},
    ],
    quote:
      'To combine technology and creativity to build impactful digital experiences and help businesses grow.',
  },

  '02-mission': {
    heroTagline: 'One Vision · Zero Agency Layers · Built Around Business ROI',
    summary: [
      'Most businesses struggle with disconnected vendors—one team builds a website, another runs ads, and a third edits videos with zero shared strategy. My mission eliminates those silos.',
      'By uniting software engineering, performance marketing, and creative production under one roof, every line of code, every ad creative, and every video frame works toward the same business objective.',
    ],
    itemsTitle: 'Strategic Principles',
    items: [
      {
        tag: 'PRINCIPLE 01',
        title: 'Technology Meets Storytelling',
        description:
          'Clean architecture means little if nobody notices your brand—and flashy visuals fail if the landing experience is slow. Both are engineered together.',
        chips: ['UX Speed', 'Brand Clarity', 'Conversion'],
      },
      {
        tag: 'PRINCIPLE 02',
        title: 'Direct Founder-Level Access',
        description:
          'No account managers or telephone games. You work directly with the engineer, strategist, and editor building your digital assets.',
        chips: ['Fast Iteration', 'Clear Updates', 'Full Ownership'],
      },
      {
        tag: 'PRINCIPLE 03',
        title: 'Measurable Business Impact',
        description:
          'Every engagement is scoped around real outcomes: qualified leads, faster workflows, stronger retention, and higher customer trust.',
        chips: ['ROI Focus', 'Analytics', 'Continuous Scaling'],
      },
    ],
    processTitle: 'How Every Engagement Flows',
    process: [
      {
        step: '01',
        title: 'Discover & Blueprint',
        detail: 'Audit business goals, audience intent, technical requirements, and creative positioning.',
      },
      {
        step: '02',
        title: 'Engineer & Produce',
        detail: 'Ship responsive web builds, ad funnels, and high-retention visual assets in tight sprints.',
      },
      {
        step: '03',
        title: 'Launch & Compound',
        detail: 'Measure live performance, refine conversion paths, and scale winning channels.',
      },
    ],
    quote:
      'Build fast, communicate clearly, and ship digital work that actively grows the business.',
  },

  '03-fullstack': {
    heroTagline: 'End-to-End Web Architecture Engineered for Speed & Scale',
    summary: [
      'From crisp corporate websites and high-converting landing pages to full-stack e-commerce stores and multi-role institutional web applications, every build is crafted for speed, maintainability, and mobile-first usability.',
    ],
    itemsTitle: 'Complete Engineering Deliverables',
    items: [
      {
        tag: '01 · WEBSITES',
        title: 'Business, Corporate & Portfolio Sites',
        description:
          'Custom-designed responsive websites built for brand authority, fast Core Web Vitals, and effortless lead capture.',
        chips: ['Responsive UI', 'SEO Ready', 'Fast Load'],
      },
      {
        tag: '02 · COMMERCE',
        title: 'E-Commerce & Booking Engines',
        description:
          'Dynamic product catalogs, itinerary & package builders, cloud media galleries, and streamlined customer checkout/inquiry flows.',
        chips: ['Catalogs', 'Cloudinary', 'Dynamic CMS'],
      },
      {
        tag: '03 · APPLICATIONS',
        title: 'Custom Web Apps & Admin Dashboards',
        description:
          'Role-based portals, student/client management systems, secure authentication, and real-time operational dashboards.',
        chips: ['RBAC Auth', 'Admin Panels', 'Workflows'],
      },
      {
        tag: '04 · BACKEND',
        title: 'REST APIs & Database Architecture',
        description:
          'Structured backend APIs and scalable database schemas connecting frontend experiences reliably with MongoDB, MySQL, and cloud storage.',
        chips: ['Node.js', 'Express.js', 'Python/Django', 'MongoDB'],
      },
    ],
    processTitle: 'Development Lifecycle',
    process: [
      {step: '01', title: 'Architecture & Wireframes', detail: 'Define data models, user flows, and responsive component structure.'},
      {step: '02', title: 'Full-Stack Build', detail: 'Develop clean TypeScript/React UIs wired to secure APIs and databases.'},
      {step: '03', title: 'QA, Speed & Deployment', detail: 'Cross-device testing, SEO metadata tuning, and production Vercel/cloud launch.'},
    ],
  },

  '04-marketing': {
    heroTagline: 'Paid Acquisition, Organic Search & Social Growth Systems',
    summary: [
      'Visibility only matters when it drives real business. I build repeatable marketing systems combining precision Meta Ads, technical SEO, and structured social media operations so your brand captures demand consistently.',
    ],
    itemsTitle: 'Marketing & Social Capabilities',
    items: [
      {
        tag: '01 · PAID ADS',
        title: 'Meta Ads Campaign Management',
        description:
          'Audience research, creative split-testing, retargeting sequences, and conversion tracking across Facebook and Instagram.',
        chips: ['Facebook Ads', 'Instagram Ads', 'Retargeting', 'ROAS'],
      },
      {
        tag: '02 · ORGANIC',
        title: 'Search Engine Optimization (SEO)',
        description:
          'Technical crawl health, semantic structure, Core Web Vitals optimization, and high-intent content SEO to rank where buyers search.',
        chips: ['Technical SEO', 'On-Page', 'Core Web Vitals'],
      },
      {
        tag: '03 · SOCIAL OPS',
        title: 'Instagram & Facebook Management',
        description:
          'End-to-end account stewardship: monthly calendars, Posts & Reels programming, scheduled publishing, and community growth.',
        chips: ['Content Calendar', 'Reels', 'Scheduling', 'Engagement'],
      },
      {
        tag: '04 · PIPELINE',
        title: 'Lead Generation & Brand Awareness',
        description:
          'Dedicated landing funnels, WhatsApp/inquiry conversion hooks, and consistent brand recall campaigns tailored to local and global markets.',
        chips: ['Lead Funnels', 'Brand Recall', 'Conversions'],
      },
    ],
    processTitle: 'Growth Execution Loop',
    process: [
      {step: '01', title: 'Audit & Positioning', detail: 'Identify buyer intent, offer hooks, and highest-leverage channels.'},
      {step: '02', title: 'Creative & Funnel Launch', detail: 'Deploy ad creatives, landing pages, tracking pixels, and social cadence.'},
      {step: '03', title: 'Optimize & Scale', detail: 'Cut wasted spend, double down on winning creatives, and compound leads.'},
    ],
  },

  '05-video-motion': {
    heroTagline: 'Retention-Engineered Video Editing, Motion Graphics & VFX',
    summary: [
      'In modern feeds, you have less than two seconds to earn attention. Every cut, sound cue, kinetic title, and visual effect is engineered for watch-time, emotional pacing, and brand polish.',
    ],
    itemsTitle: 'Video & Post-Production Suite',
    items: [
      {
        tag: '01 · SHORT FORM',
        title: 'Instagram Reels & YouTube Shorts',
        description:
          'High-retention vertical storytelling with tight hooks, dynamic captions, sound design, and punchy rhythm built for algorithms.',
        chips: ['Reels', 'YT Shorts', 'Hook Pacing', 'SFX'],
      },
      {
        tag: '02 · COMMERCIAL',
        title: 'Promotional, Ad & Corporate Videos',
        description:
          'Polished product promos, brand commercials, event recaps, and corporate stories graded for crisp cinema appeal.',
        chips: ['Ad Films', 'Product Promos', 'Color Grading'],
      },
      {
        tag: '03 · MOTION',
        title: 'Logo Animations & Kinetic Typography',
        description:
          'Bespoke animated logo intros/outros, kinetic text callouts, and branded lower-thirds built in Adobe After Effects.',
        chips: ['After Effects', 'Logo Reveals', 'Typography'],
      },
      {
        tag: '04 · VFX',
        title: 'Visual Effects & Cinematic Transitions',
        description:
          'Seamless speed ramps, compositing, clean-up, and custom transition packages that elevate brand films above templates.',
        chips: ['Compositing', 'Transitions', '4K Export'],
      },
    ],
    processTitle: 'Post-Production Pipeline',
    process: [
      {step: '01', title: 'Story & Rough Cut', detail: 'Select peak moments, establish narrative hook, and lock music rhythm.'},
      {step: '02', title: 'Motion, VFX & Sound', detail: 'Layer After Effects animations, transitions, typography, and immersive SFX.'},
      {step: '03', title: 'Grade & Multi-Format Master', detail: 'Final color pass and exports tailored for Reels, YouTube, Ads, and Web.'},
    ],
  },

  '06-creative-design': {
    heroTagline: 'Scroll-Stopping Posters, Ad Creatives & Brand Visual Systems',
    summary: [
      'Sharp graphic design gives a brand instant credibility before a single word is read. I craft bold posters, banners, and ad creatives built around hierarchy, contrast, and unmistakable visual identity.',
    ],
    itemsTitle: 'Graphic & Creative Deliverables',
    items: [
      {
        tag: '01 · SOCIAL',
        title: 'Social Media Posters & Carousels',
        description:
          'Cohesive feed posts, educational carousels, and announcement posters crafted for visual consistency and high shareability.',
        chips: ['Instagram', 'Carousels', 'Brand Grid'],
      },
      {
        tag: '02 · PERFORMANCE',
        title: 'Promotional Ads & Marketing Banners',
        description:
          'Conversion-focused ad visuals engineered to stand out in Meta Ads feeds and communicate the offer in one glance.',
        chips: ['Meta Ad Creatives', 'Web Banners', 'CTR Focus'],
      },
      {
        tag: '03 · BRANDING',
        title: 'Business & Product Launch Kits',
        description:
          'Product promotion creatives, campaign launch materials, and branded marketing collateral ready for digital and print.',
        chips: ['Photoshop', 'Illustrator', 'Figma'],
      },
    ],
    processTitle: 'Design Workflow',
    process: [
      {step: '01', title: 'Visual Direction', detail: 'Align typography, palette, and focal hierarchy with brand identity.'},
      {step: '02', title: 'Craft & Variants', detail: 'Produce crisp master layouts plus multi-ratio formats for feeds & stories.'},
      {step: '03', title: 'Rapid Delivery', detail: '48-hour turnaround on campaign assets ready for immediate publishing.'},
    ],
  },

  '07-work-software': {
    heroTagline: '5 Production Web Platforms Engineered End-to-End',
    summary: [
      'A curated showcase of five real-world software development projects spanning e-commerce, travel booking, edtech portals, online learning, and corporate technology—engineered with modern React, Next.js, TypeScript, Node.js, and MongoDB.',
    ],
    itemsTitle: 'Featured Software Projects (05)',
    items: [
      {
        tag: 'PROJECT 01 · E-COMMERCE & BRAND',
        title: 'Crystalkish',
        subtitle: 'Modern E-Commerce & Brand Storefront Platform',
        description:
          'A sleek, conversion-focused brand storefront built with intuitive product discovery, responsive visual merchandising, fast mobile navigation, and seamless customer inquiry & checkout journeys.',
        chips: ['React.js', 'Modern UI', 'Responsive Storefront', 'Performance'],
        metric: 'LIVE BUILD',
      },
      {
        tag: 'PROJECT 02 · TRAVEL & TOURISM',
        title: 'Kamba Trips',
        subtitle: 'Travel & Tourism Booking Platform',
        description:
          'Full-stack travel platform helping customers discover destinations, explore curated travel packages and itineraries, browse experiences, and manage rich travel media dynamically via Cloudinary.',
        chips: ['React.js', 'Node.js', 'MongoDB', 'Cloudinary'],
        metric: 'BOOKING ENGINE',
      },
      {
        tag: 'PROJECT 03 · ONLINE LEARNING',
        title: 'Daily Tutors',
        subtitle: 'Structured Online Learning Platform',
        description:
          'Student-first educational platform focused on clean course organization, structured learning content management, distraction-free study interfaces, and rapid responsive performance across screens.',
        chips: ['Next.js', 'React.js', 'Tailwind CSS', 'LMS'],
        metric: 'LMS EXPERIENCE',
      },
      {
        tag: 'PROJECT 04 · EDTECH & CAREERS',
        title: 'Incube Careers',
        subtitle: 'Education & Career Development Portal',
        description:
          'Comprehensive career and education platform organizing structured learning resources, course & student management workflows, secure user authentication, and an administrative control dashboard.',
        chips: ['Next.js', 'TypeScript', 'Tailwind CSS', 'MongoDB'],
        metric: 'EDTECH PORTAL',
      },
      {
        tag: 'PROJECT 05 · CORPORATE TECH',
        title: 'Halvenix Technology',
        subtitle: 'Corporate Technology & Digital Solutions Platform',
        description:
          'Enterprise-grade technology company web presence engineered to showcase digital capabilities, software solutions, brand credibility, and streamlined client inquiry conversion.',
        chips: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Corporate UI'],
        metric: 'TECH PLATFORM',
      },
    ],
    processTitle: 'Engineering Standards Across Every Build',
    process: [
      {step: '01', title: 'Component Architecture', detail: 'Reusable TypeScript/React interfaces with clean separation of concerns.'},
      {step: '02', title: 'Data & Media Reliability', detail: 'Structured MongoDB schemas, REST APIs, and optimized Cloudinary delivery.'},
      {step: '03', title: 'Speed & Polish', detail: 'Mobile-first responsive layouts, fast load speeds, and smooth micro-interactions.'},
    ],
  },

  '08-work-marketing': {
    heroTagline: 'Performance Campaigns, Meta Ads & Multi-Channel Brand Promotion',
    summary: [
      'Real-world digital marketing engagements focused on turning brand attention into qualified leads—combining audience-tested Meta Ads, social media growth campaigns, SEO, and custom ad creatives.',
    ],
    itemsTitle: 'Campaign Pillars Delivered',
    items: [
      {
        tag: '01 · PAID SOCIAL',
        title: 'Meta Ads Acquisition Funnels',
        description:
          'Structured Facebook & Instagram ad sets targeting high-intent audiences with continuous creative testing and budget optimization.',
        chips: ['Meta Ads', 'Targeting', 'A/B Creative Testing'],
      },
      {
        tag: '02 · SOCIAL GROWTH',
        title: 'Instagram & Facebook Brand Promotion',
        description:
          'Consistent campaign calendars blending Reels, carousel storytelling, and promotional offers to grow local and online brand authority.',
        chips: ['Instagram Growth', 'Facebook Marketing', 'Reels'],
      },
      {
        tag: '03 · CREATIVES',
        title: 'Conversion Posters & Ad Visuals',
        description:
          'High-contrast promotional posters and carousel graphics engineered to lift click-through rates and lower cost per lead.',
        chips: ['Ad Creatives', 'Posters', 'Copy Hooks'],
      },
    ],
    metersTitle: 'Campaign Performance Focus',
    meters: [
      {label: 'Creative Hook & CTR Strength', level: 93, note: 'Scroll-stopping ad visuals'},
      {label: 'Audience Targeting & Funnel Fit', level: 91, note: 'High-intent lead capture'},
      {label: 'Organic + Paid Synergy', level: 95, note: 'Consistent multi-channel presence'},
    ],
  },

  '09-work-video': {
    heroTagline: 'Commercial Edits, Cinematic Reels, Motion Graphics & VFX',
    summary: [
      'Post-production and visual storytelling delivered for brands, businesses, and digital creators—combining tight narrative pacing in Premiere Pro with bespoke motion graphics and visual effects in After Effects.',
    ],
    itemsTitle: 'Production Showcase Categories',
    items: [
      {
        tag: '01 · ADS & PROMOS',
        title: 'Promotional & Advertisement Videos',
        description:
          'Punchy commercial edits built to spotlight products, services, and brand launches with crisp pacing and clear calls to action.',
        chips: ['Premiere Pro', 'Ad Edits', 'Sound Design'],
      },
      {
        tag: '02 · SHORT-FORM',
        title: 'Cinematic Reels & Viral Storytelling',
        description:
          'Vertical brand reels combining rhythmic cuts, dynamic speed ramps, custom captions, and atmospheric color grading.',
        chips: ['Instagram Reels', 'YouTube Shorts', 'Color Grading'],
      },
      {
        tag: '03 · MOTION & VFX',
        title: 'Animated Logos & Visual Effects',
        description:
          'Custom logo reveals, kinetic typography systems, screen replacements, and smooth cinematic transitions built in After Effects.',
        chips: ['After Effects', 'Logo Animation', 'VFX'],
      },
    ],
    metersTitle: 'Post-Production Craft',
    meters: [
      {label: 'Adobe Premiere Pro Editing', level: 96, note: 'Narrative pacing & color'},
      {label: 'Adobe After Effects & Motion', level: 92, note: 'Logos, typography & VFX'},
      {label: 'Retention & Sound Design', level: 94, note: 'Hooks, rhythm & audio polish'},
    ],
  },

  '10-work-design': {
    heroTagline: 'Editorial Posters, Ad Creatives & Brand Collateral',
    summary: [
      'A portfolio of campaign visuals, social media posters, promotional banners, and brand identity assets crafted to give businesses a bold, unmistakably modern visual voice.',
    ],
    itemsTitle: 'Creative Work Categories',
    items: [
      {
        tag: '01 · FEED VISUALS',
        title: 'Social Media Posters & Carousels',
        description:
          'Bold typographic posters and swipeable storytelling carousels built for brand consistency and high save/share rates.',
        chips: ['Photoshop', 'Illustrator', 'Typography'],
      },
      {
        tag: '02 · CAMPAIGNS',
        title: 'Performance Ad & Offer Banners',
        description:
          'Clean promotional banners and product highlight creatives built for immediate clarity across mobile and desktop screens.',
        chips: ['Ad Creatives', 'Product Promos', 'Banners'],
      },
      {
        tag: '03 · UI SYSTEMS',
        title: 'Interface & Digital Brand Assets',
        description:
          'Modern web visuals, landing hero concepts, and Figma component systems bridging brand identity with live web products.',
        chips: ['Figma', 'Web UI', 'Design Systems'],
      },
    ],
  },

  '11-engineering-stack': {
    heroTagline: 'Full-Stack Engineering Capabilities & Production Toolbelt',
    summary: [
      'Every project is engineered using battle-tested modern web technologies—chosen for developer velocity, clean scalability, and fast user experience across mobile and desktop.',
    ],
    itemsTitle: 'Categorized Technical Stack',
    items: [
      {
        tag: '01 · FRONTEND',
        title: 'Frontend Development',
        description:
          'Component-driven, accessible, responsive user interfaces with modern CSS architecture and smooth interactive animations.',
        chips: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React.js', 'Next.js', 'Tailwind CSS'],
      },
      {
        tag: '02 · BACKEND',
        title: 'Backend & API Engineering',
        description:
          'Scalable server architectures, RESTful APIs, authentication workflows, and business logic layers.',
        chips: ['Node.js', 'Express.js', 'Python', 'Django', 'REST APIs'],
      },
      {
        tag: '03 · DATA & MEDIA',
        title: 'Database & Cloud Storage',
        description:
          'Flexible NoSQL document stores, structured relational databases, and high-speed CDN media pipelines.',
        chips: ['MongoDB', 'MySQL', 'Cloudinary'],
      },
      {
        tag: '04 · WORKFLOW',
        title: 'Development & Deployment Tools',
        description:
          'Clean version control, API verification, and zero-downtime cloud deployments.',
        chips: ['Git', 'GitHub', 'VS Code', 'Postman', 'Vercel'],
      },
    ],
    metersTitle: 'Engineering Proficiency',
    meters: [
      {label: 'React.js / Next.js / TypeScript', level: 96, note: 'Primary web UI stack'},
      {label: 'Node.js / Express / REST APIs', level: 92, note: 'Backend services'},
      {label: 'MongoDB / MySQL / Cloudinary', level: 90, note: 'Data & media storage'},
      {label: 'Python / Django / DevOps', level: 85, note: 'Full-stack versatility'},
    ],
  },

  '12-creative-stack': {
    heroTagline: 'Growth Marketing, Post-Production & Visual Design Toolbelt',
    summary: [
      'A complete creative and growth stack enabling end-to-end execution—from ad campaign architecture and SEO to cinema editing, motion VFX, and brand design.',
    ],
    itemsTitle: 'Marketing, Video & Design Stack',
    items: [
      {
        tag: '01 · GROWTH',
        title: 'Digital Marketing & Acquisition',
        description:
          'Data-backed paid and organic growth strategies spanning search, paid social, and lead generation.',
        chips: ['SEO', 'Social Media Marketing', 'Meta Ads', 'Content Marketing', 'Lead Generation'],
      },
      {
        tag: '02 · VIDEO & VFX',
        title: 'Video Editing & Motion Graphics',
        description:
          'Industry-standard post-production tools for commercial cuts, Reels, logo animations, and visual effects.',
        chips: ['Adobe Premiere Pro', 'Adobe After Effects', 'Motion Graphics', 'Visual Effects'],
      },
      {
        tag: '03 · DESIGN',
        title: 'Graphic & Interface Design',
        description:
          'Pixel-sharp design tools for posters, marketing banners, brand visuals, and interactive web mockups.',
        chips: ['Adobe Photoshop', 'Adobe Illustrator', 'Figma'],
      },
    ],
    metersTitle: 'Creative & Growth Mastery',
    meters: [
      {label: 'Meta Ads & Social Growth', level: 94, note: 'Campaigns & lead gen'},
      {label: 'Premiere Pro & After Effects', level: 95, note: 'Editing, Motion & VFX'},
      {label: 'Photoshop, Illustrator & Figma', level: 91, note: 'Brand & UI creatives'},
      {label: 'Technical & Content SEO', level: 89, note: 'Organic search visibility'},
    ],
  },

  '13-experience': {
    heroTagline: '2+ Years Delivering Software, Marketing & Creative Production',
    summary: [
      'Hands-on real-world execution across engineering, freelance client builds, digital marketing campaigns, and creative studio work—focused on shipping tangible business value.',
    ],
    itemsTitle: 'Core Experience & Value Pillars (01–04)',
    items: [
      {
        tag: 'PILLAR 01',
        title: '2+ Years of Practical Experience',
        description:
          'Real-world delivery across full-stack web engineering, client digital growth, and commercial video production.',
        chips: ['Production Shipped', 'Multi-Domain'],
      },
      {
        tag: 'PILLAR 02',
        title: 'Combination of Technology & Creativity',
        description:
          'A rare seamless blend of full-stack code, cinematic visual storytelling, and conversion-focused performance marketing.',
        chips: ['Code + Visuals', 'Unified Craft'],
      },
      {
        tag: 'PILLAR 03',
        title: 'Complete Digital Solutions',
        description:
          'Websites, custom apps, Meta Ads, SEO, social media, and video production all handled under one unified creative vision.',
        chips: ['360° Execution', 'Zero Fragmentation'],
      },
      {
        tag: 'PILLAR 04',
        title: 'Business-Focused Approach',
        description:
          'Every product, funnel, and creative asset is engineered around measurable ROI, brand trust, and sustainable growth.',
        chips: ['ROI Driven', 'Growth Strategy'],
      },
    ],
    metersTitle: 'Track Record Snapshot',
    meters: [
      {label: 'End-to-End Project Ownership', level: 100, note: 'Concept to live launch'},
      {label: 'Cross-Functional Delivery', level: 95, note: 'Web + Marketing + Video'},
      {label: 'Client Communication Clarity', level: 98, note: 'Direct & transparent'},
    ],
  },

  '14-why-me': {
    heroTagline: 'Direct Collaboration · Modern Tech · Continuous Optimization',
    summary: [
      'When you work with me, you skip agency overhead and collaborate directly with a builder who sweats every detail—from clean TypeScript architecture to the final frame of a brand reel.',
    ],
    itemsTitle: 'Delivery & Partnership Pillars (05–08)',
    items: [
      {
        tag: 'PILLAR 05',
        title: 'Modern Development Technologies',
        description:
          'Fast, responsive, scalable builds powered by React, Next.js, TypeScript, Node.js, Tailwind CSS, and MongoDB.',
        chips: ['React & Next.js', 'TypeScript', 'Scalable'],
      },
      {
        tag: 'PILLAR 06',
        title: 'Creative & Innovative Thinking',
        description:
          'Fresh visual concepts, sharp motion graphics, and memorable interactive web experiences that stand apart from generic templates.',
        chips: ['Custom Design', 'Motion', 'Differentiation'],
      },
      {
        tag: 'PILLAR 07',
        title: 'Direct Communication & Collaboration',
        description:
          'Work directly with the engineer and strategist—fast feedback loops, clear milestones, and zero middle layers.',
        chips: ['Direct Access', 'Bengaluru / Remote'],
      },
      {
        tag: 'PILLAR 08',
        title: 'Commitment to Quality & Improvement',
        description:
          'Detail-obsessed execution with continuous testing, speed tuning, and conversion optimization from launch to scale.',
        chips: ['Quality First', 'Long-Term Scale'],
      },
    ],
    processTitle: 'Ready to Collaborate?',
    process: [
      {step: '01', title: 'Share Your Brief', detail: 'Send your goals, timeline, or rough idea via WhatsApp, email, or the inquiry form.'},
      {step: '02', title: 'Get a Clear Plan', detail: 'Receive a focused scope covering architecture, deliverables, and milestones.'},
      {step: '03', title: 'Build & Launch', detail: 'Iterative transparent delivery until everything is live and performing.'},
    ],
    quote:
      'Zero middle layers. Clean code, sharp visuals, and measurable business momentum.',
  },
};
