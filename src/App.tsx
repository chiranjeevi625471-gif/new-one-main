import {useCallback, useEffect, useState} from 'react';
import {Hero} from './components/Hero';
import {Navbar} from './components/Navbar';
import {PortfolioSections} from './components/PortfolioSections';
import {ScrubVideo} from './components/ScrubVideo';

export type SiteTheme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'rw-theme';

const INITIAL_MESSAGE =
  'Software Engineer, Freelancer & Entrepreneur in Bengaluru. Let’s build something people remember.';

const RESPONSES: Record<string, string> = {
  'Explore 3D Showcase':
    'Scroll into the interactive 3D Vortex below to explore About, Services, Work, Capabilities & Experience—click any card to open it.',
  'How I Work':
    'Direct founder-to-engineer collaboration, zero agency layers, rapid builds, and full ownership across code, growth marketing, and video.',
  'Start a Project':
    'Have a website, web app, ad campaign, or brand film in mind? Click Reach me below or drop your brief in the contact form.',
  'View Credentials':
    '2+ years shipping full-stack React/Next.js platforms, performance Meta Ads funnels, technical SEO, and cinema-grade brand edits.',
  About:
    'I am Chiranjeevi C. L — a Software Engineer, Freelancer, and Entrepreneur blending engineering, digital growth, and creative execution.',
  Services:
    'From custom web tools and technology to Meta Ads, Digital Marketing, SEO, Video Editing, and tailored business growth strategy.',
  Experience:
    'Hands-on experience building scalable software products, freelance client platforms, and high-converting digital marketing campaigns.',
  Projects:
    'Software Development (Crystalkish, Kamba Trips, Daily Tutors, Incube Careers & Halvenix Technology), plus Digital Marketing, Video Editing, and Brand Design.',
  Skills:
    'Full-stack engineering, modern web tools & technology, Meta Ads, Digital Marketing, SEO, Video Editing, and end-to-end business strategy.',
  Contact:
    'Ready to build or scale your business? Click Reach me below to send an email directly or jump to the inquiry form.',
  "Let's Talk":
    'Direct line, no friction. Tell me what you want to build or scale for your business.',
  'Tools & Technology':
    'Full-stack software engineering, custom web apps, REST APIs, and modern technology stacks engineered to scale your business.',
  'Meta Ads':
    'Performance-driven Meta Ads across Facebook and Instagram—sharp targeting, creative testing, and conversion-focused scaling.',
  'Digital Marketing':
    'End-to-end digital marketing systems built to grow your brand visibility, generate qualified leads, and drive measurable revenue.',
  SEO:
    'Technical and content SEO strategies that strengthen search rankings, grow organic traffic, and capture high-intent customers.',
  'Video Editing':
    'Scroll-stopping video editing for ads, reels, YouTube, and brand storytelling—crafted for retention, pacing, and engagement.',
  'Strategy for Your Business':
    'Tailored growth roadmaps uniting technology, marketing, and creative execution—built around the exact strategy your business needs.',
};

export default function App() {
  const [theme, setTheme] = useState<SiteTheme>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [message, setMessage] = useState(INITIAL_MESSAGE);
  const [startDelay, setStartDelay] = useState(500);
  const [vortexImmersed, setVortexImmersed] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f5f3f2' : '#0d0809');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleSelectPrompt = (label: string) => {
    const nextMessage = RESPONSES[label] ?? INITIAL_MESSAGE;
    setStartDelay(0);
    setMessage(nextMessage);
  };

  const handleReset = () => {
    setStartDelay(0);
    setMessage(INITIAL_MESSAGE);
  };

  return (
    <div id="home" className="relative min-h-screen w-full">
      <ScrubVideo theme={theme} />
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectItem={handleSelectPrompt}
        onReset={handleReset}
        hidden={vortexImmersed}
      />
      <Hero
        theme={theme}
        message={message}
        startDelay={startDelay}
        onSelectPrompt={handleSelectPrompt}
      />
      <PortfolioSections
        theme={theme}
        onToggleTheme={toggleTheme}
        onVortexImmersedChange={setVortexImmersed}
      />
    </div>
  );
}
