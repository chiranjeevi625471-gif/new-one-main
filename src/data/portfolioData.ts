export interface ServiceItem {
  number: string;
  title: string;
  icon: 'code' | 'megaphone' | 'share' | 'film' | 'sparkles' | 'palette';
  points: string[];
}

export interface ProjectItem {
  number: string;
  title: string;
  category: string;
  filterGroup: 'web' | 'creative';
  description: string;
  detailLabel: 'Features' | 'Activities';
  details: string[];
  stackLabel: 'Technologies' | 'Software' | 'Focus';
  stack: string[];
  accentFrom: string;
  accentTo: string;
  visualTag: string;
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface WhyWorkItem {
  number: string;
  title: string;
  subtitle: string;
}

export const ABOUT_PARAGRAPHS = [
  "I'm Chiranjeevi C. L, a passionate Software Engineer, Freelancer, and Entrepreneur with 2+ years of experience in software development, digital marketing, and creative production.",
  'I specialize in building modern web applications, developing business websites, creating digital marketing strategies, managing social media content, and producing professional videos.',
  'My approach combines technical knowledge, creative thinking, and business understanding to deliver solutions that create real value.',
  'I enjoy working with startups, businesses, entrepreneurs, and individuals to turn their ideas into meaningful digital solutions.',
] as const;

export const MISSION_STATEMENT =
  'To combine technology and creativity to build impactful digital experiences and help businesses grow.';

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Website & Full-Stack Development',
    icon: 'code',
    points: [
      'Business and corporate websites',
      'Portfolio and landing page development',
      'E-commerce websites',
      'Custom web applications',
      'Frontend and backend development',
      'REST API and database integration',
      'Admin dashboards and management systems',
    ],
  },
  {
    number: '02',
    title: 'Digital Marketing',
    icon: 'megaphone',
    points: [
      'Digital marketing strategies',
      'Social media marketing',
      'Instagram and Facebook marketing',
      'Meta Ads campaign management',
      'Search Engine Optimization (SEO)',
      'Lead generation',
      'Brand awareness campaigns',
      'Online business promotion',
    ],
  },
  {
    number: '03',
    title: 'Social Media Management',
    icon: 'share',
    points: [
      'Instagram and Facebook account management',
      'Social media content planning',
      'Post and Reels management',
      'Content scheduling',
      'Audience engagement',
      'Social media growth strategies',
    ],
  },
  {
    number: '04',
    title: 'Video Editing & Production',
    icon: 'film',
    points: [
      'Professional video editing',
      'Promotional and corporate videos',
      'Cinematic video editing',
      'Instagram Reels and YouTube Shorts',
      'Product promotional videos',
      'Advertisement videos',
      'Event and brand videos',
    ],
  },
  {
    number: '05',
    title: 'Motion Graphics & Visual Effects',
    icon: 'sparkles',
    points: [
      'Animated logo introductions',
      'Motion graphics',
      'Typography animations',
      'Visual effects',
      'Cinematic transitions',
      'Promotional animations',
      'Intro and outro animations',
    ],
  },
  {
    number: '06',
    title: 'Graphic & Creative Design',
    icon: 'palette',
    points: [
      'Social media posters',
      'Marketing banners',
      'Promotional advertisements',
      'Business creatives',
      'Product promotions',
      'Digital campaign designs',
      'Brand promotional materials',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    number: '01',
    title: 'Kamba Trips',
    category: 'Travel & Tourism Booking Platform',
    filterGroup: 'web',
    description:
      'A travel platform designed to help customers discover destinations, explore travel packages, and plan memorable journeys.',
    detailLabel: 'Features',
    details: [
      'Destination management',
      'Travel packages & itineraries',
      'Experiences catalog',
      'Dynamic content management',
    ],
    stackLabel: 'Technologies',
    stack: ['React.js', 'Node.js', 'MongoDB', 'Cloudinary'],
    accentFrom: '#dc1409',
    accentTo: '#380908',
    visualTag: 'BOOKING ENGINE',
  },
  {
    number: '02',
    title: 'Incube Careers',
    category: 'Education & Career Development Platform',
    filterGroup: 'web',
    description:
      'An educational platform designed to organize learning resources and provide structured educational and career development experiences.',
    detailLabel: 'Features',
    details: [
      'Course & student management',
      'Structured learning resources',
      'Administrative dashboard',
      'User authentication',
    ],
    stackLabel: 'Technologies',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'MongoDB'],
    accentFrom: '#b91c1c',
    accentTo: '#17171d',
    visualTag: 'EDTECH PORTAL',
  },
  {
    number: '03',
    title: 'CampusEase',
    category: 'Smart Campus Management System',
    filterGroup: 'web',
    description:
      'A centralized digital platform designed to simplify institutional management and academic workflows.',
    detailLabel: 'Features',
    details: [
      'Student management',
      'Administrative dashboards',
      'Role-based access control',
      'Academic workflow management',
    ],
    stackLabel: 'Technologies',
    stack: ['Next.js', 'TypeScript', 'MongoDB'],
    accentFrom: '#991b1b',
    accentTo: '#0f1117',
    visualTag: 'CAMPUS OS',
  },
  {
    number: '04',
    title: 'Daily Tutors',
    category: 'Online Learning Platform',
    filterGroup: 'web',
    description:
      'An educational platform focused on organizing courses and providing structured learning experiences.',
    detailLabel: 'Features',
    details: [
      'Course organization',
      'Learning content management',
      'Student-focused interfaces',
      'Responsive design',
    ],
    stackLabel: 'Technologies',
    stack: ['Next.js', 'React.js', 'Tailwind CSS'],
    accentFrom: '#dc2626',
    accentTo: '#181316',
    visualTag: 'LMS EXPERIENCE',
  },
  {
    number: '05',
    title: 'Digital Marketing & Brand Promotion',
    category: 'Digital Marketing Projects',
    filterGroup: 'creative',
    description:
      'Creative marketing activities focused on strengthening brand identity and online visibility.',
    detailLabel: 'Activities',
    details: [
      'Social media campaigns',
      'Instagram & Facebook promotions',
      'Meta Ads management',
      'Marketing creatives & posters',
    ],
    stackLabel: 'Focus',
    stack: ['Meta Ads', 'Instagram Growth', 'Facebook Marketing', 'Brand Creatives'],
    accentFrom: '#ef4444',
    accentTo: '#1c0b0b',
    visualTag: 'GROWTH CAMPAIGNS',
  },
  {
    number: '06',
    title: 'Video Editing & Creative Production',
    category: 'Video & Motion Graphics Projects',
    filterGroup: 'creative',
    description:
      'Creative video production and visual storytelling for businesses, brands, and digital platforms.',
    detailLabel: 'Activities',
    details: [
      'Promotional & ad videos',
      'Cinematic editing & Reels',
      'Motion graphics & logo animation',
      'Visual effects',
    ],
    stackLabel: 'Software',
    stack: ['Adobe Premiere Pro', 'Adobe After Effects'],
    accentFrom: '#dc1409',
    accentTo: '#121216',
    visualTag: 'POST PRODUCTION',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Frontend Development',
    skills: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'TypeScript',
      'React.js',
      'Next.js',
      'Tailwind CSS',
    ],
  },
  {
    category: 'Backend Development',
    skills: ['Node.js', 'Express.js', 'Python', 'Django', 'REST APIs'],
  },
  {
    category: 'Database & Storage',
    skills: ['MongoDB', 'MySQL', 'Cloudinary'],
  },
  {
    category: 'Digital Marketing',
    skills: [
      'SEO',
      'Social Media Marketing',
      'Meta Ads',
      'Content Marketing',
      'Lead Generation',
    ],
  },
  {
    category: 'Video Editing',
    skills: [
      'Adobe Premiere Pro',
      'Adobe After Effects',
      'Motion Graphics',
      'Visual Effects',
    ],
  },
  {
    category: 'Graphic Design',
    skills: ['Adobe Photoshop', 'Adobe Illustrator', 'Figma'],
  },
  {
    category: 'Development Tools',
    skills: ['Git', 'GitHub', 'VS Code', 'Postman', 'Vercel'],
  },
];

export const WHY_WORK_WITH_ME: WhyWorkItem[] = [
  {
    number: '01',
    title: '2+ Years of Practical Experience',
    subtitle: 'Real-world delivery across engineering, digital growth, and creative production.',
  },
  {
    number: '02',
    title: 'Combination of Technology & Creativity',
    subtitle: 'Seamless blend of full-stack code, visual storytelling, and conversion marketing.',
  },
  {
    number: '03',
    title: 'Complete Digital Solutions',
    subtitle: 'Websites, apps, ads, SEO, social media, and video handled under one unified vision.',
  },
  {
    number: '04',
    title: 'Business-Focused Approach',
    subtitle: 'Every product, campaign, and creative asset is engineered to drive measurable ROI.',
  },
  {
    number: '05',
    title: 'Modern Development Technologies',
    subtitle: 'Fast, responsive, scalable builds using React, Next.js, TypeScript, Node.js, and MongoDB.',
  },
  {
    number: '06',
    title: 'Creative & Innovative Thinking',
    subtitle: 'Fresh concepts, sharp motion graphics, and memorable brand experiences that stand out.',
  },
  {
    number: '07',
    title: 'Direct Communication & Collaboration',
    subtitle: 'Work directly with the engineer and strategist—clear updates, zero middle layers.',
  },
  {
    number: '08',
    title: 'Commitment to Quality & Improvement',
    subtitle: 'Detail-obsessed execution with continuous optimization from launch to scale.',
  },
];

export const CONTACT_INFO = {
  name: 'Chiranjeevi C. L',
  location: 'Bengaluru, Karnataka, India',
  email: 'chiranjeevi625471@gmail.com',
  phoneLabel: '+91 96065 39426',
  phoneHref: 'tel:+919606539426',
  whatsappHref: 'https://wa.me/919606539426',
  instagramHandle: '@er.chiru19',
  instagramHref: 'https://www.instagram.com/er.chiru19/?hl=en',
  linkedinHref: 'https://www.linkedin.com/in/chiranjeevi-c-l-414369180/',
  githubHref: 'https://github.com/chiranjeevi625471-gif',
  availability:
    'Open for Freelance Projects, Collaborations & Business Opportunities.',
} as const;
