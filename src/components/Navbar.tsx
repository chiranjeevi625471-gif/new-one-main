import {useEffect, useState} from 'react';
import type {SiteTheme} from '../App';

const PILL_LINKS = [
  {label: 'About', targetId: 'about'},
  {label: 'Work', targetId: 'projects'},
  {label: 'Services', targetId: 'services'},
  {label: 'Skills', targetId: 'skills'},
  {label: 'Contact', targetId: 'contact'},
] as const;

interface NavbarProps {
  theme: SiteTheme;
  onToggleTheme: () => void;
  onSelectItem: (label: string) => void;
  onReset: () => void;
  hidden?: boolean;
}

export function Navbar({
  theme,
  onToggleTheme,
  onSelectItem,
  onReset,
  hidden = false,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('about');

  const isLight = theme === 'light';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.72);
      if (window.scrollY < window.innerHeight * 0.5) {
        setActiveId('about');
        return;
      }
      const probeY = window.scrollY + window.innerHeight * 0.35;
      let current = 'about';
      for (const item of PILL_LINKS) {
        const el = document.getElementById(item.targetId);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= probeY) {
          current = item.targetId;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, {passive: true});
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    label: string,
    targetId: string,
  ) => {
    event.preventDefault();
    onSelectItem(label);
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({behavior: 'smooth'});
    }
    setMenuOpen(false);
  };

  void onReset;
  const barTone = isLight ? 'bg-[#151112]' : 'bg-[#f5f3f2]';

  return (
    <>
      <header
        aria-hidden={hidden && !menuOpen}
        className={`fixed top-0 left-0 right-0 z-50 w-full px-5 sm:px-8 lg:px-12 py-4 sm:py-6 flex justify-between items-center transition-all duration-300 ${
          hidden && !menuOpen
            ? '-translate-y-full opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100'
        } ${
          scrolled
            ? isLight
              ? 'bg-[#f5f3f2]/80 backdrop-blur-xl border-b border-black/10'
              : 'bg-[#0d0809]/75 backdrop-blur-xl border-b border-white/10'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        {/* Left: compact brand mark on mobile so right controls stay anchored right; spacer on desktop */}
        <a
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            setMenuOpen(false);
            window.scrollTo({top: 0, behavior: 'smooth'});
          }}
          className={`md:hidden inline-flex items-center gap-1.5 font-heading text-[18px] tracking-[0.04em] uppercase whitespace-nowrap ${
            isLight ? 'text-[#151112]' : 'text-[#f5f3f2]'
          }`}
        >
          <span>CHIRANJEEVI</span>
          <span className="text-[#ef2317]" aria-hidden="true">
            ✳︎
          </span>
        </a>
        <div className="hidden md:block w-[140px] shrink-0" aria-hidden="true" />

        {/* Center: Floating Frosted Glass Pill Navigation (matching reference layout) */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-1 rounded-full p-1.5 backdrop-blur-2xl border transition-colors duration-300 ${
            isLight
              ? 'bg-white/60 border-black/10 shadow-[0_12px_32px_rgba(40,18,20,0.08)]'
              : 'bg-black/35 border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.35)]'
          }`}
        >
          {PILL_LINKS.map((item) => {
            const isActive = activeId === item.targetId;
            return (
              <a
                key={item.label}
                href={`#${item.targetId}`}
                onClick={(event) =>
                  handleNavClick(event, item.label, item.targetId)
                }
                className={`rounded-full px-4 py-1.5 text-[13.5px] font-medium transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? isLight
                      ? 'bg-[#151112] text-[#f5f3f2]'
                      : 'bg-white/18 text-white'
                    : isLight
                      ? 'text-[#151112]/70 hover:text-[#151112] hover:bg-black/5'
                      : 'text-white/75 hover:text-white hover:bg-white/8'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Global Dark/Light Theme Toggle + Crimson CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              isLight ? 'Switch website to dark theme' : 'Switch website to light theme'
            }
            title={isLight ? 'Dark Theme' : 'Light Theme'}
            className={`relative flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-200 active:scale-95 cursor-pointer ${
              isLight
                ? 'bg-white/70 border-black/12 text-[#151112] hover:bg-white'
                : 'bg-black/40 border-white/15 text-[#f5f3f2] hover:bg-black/65'
            }`}
          >
            <span className="relative block h-[18px] w-[18px]" aria-hidden="true">
              {/* Sun icon (visible in light mode) */}
              <svg
                viewBox="0 0 20 20"
                className={`absolute inset-0 h-[18px] w-[18px] fill-none stroke-current stroke-[1.6] transition-all duration-500 ${
                  isLight
                    ? 'opacity-100 rotate-0 scale-100'
                    : 'opacity-0 rotate-90 scale-50'
                }`}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="10" cy="10" r="3.6" />
                <line x1="10" y1="2.2" x2="10" y2="4.1" />
                <line x1="10" y1="15.9" x2="10" y2="17.8" />
                <line x1="2.2" y1="10" x2="4.1" y2="10" />
                <line x1="15.9" y1="10" x2="17.8" y2="10" />
                <line x1="4.5" y1="4.5" x2="5.8" y2="5.8" />
                <line x1="14.2" y1="14.2" x2="15.5" y2="15.5" />
                <line x1="15.5" y1="4.5" x2="14.2" y2="5.8" />
                <line x1="5.8" y1="14.2" x2="4.5" y2="15.5" />
              </svg>
              {/* Moon icon (visible in dark mode) */}
              <svg
                viewBox="0 0 20 20"
                className={`absolute inset-0 h-[18px] w-[18px] fill-none stroke-current stroke-[1.6] transition-all duration-500 ${
                  isLight
                    ? 'opacity-0 -rotate-70 scale-50'
                    : 'opacity-100 rotate-0 scale-100'
                }`}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15.6 12.4A6.2 6.2 0 0 1 7.6 4.4a6.2 6.2 0 1 0 8 8Z" />
              </svg>
            </span>
          </button>

          <a
            href="#contact"
            onClick={(event) => handleNavClick(event, "Let's Talk", 'contact')}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#dc1409] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_8px_24px_rgba(220,20,9,0.4)] hover:bg-[#ef2317] transition-all active:scale-95 whitespace-nowrap"
          >
            <span>Let&apos;s Talk</span>
            <span aria-hidden="true">↗</span>
          </a>

          {/* Mobile hamburger */}
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden flex flex-col justify-center items-center gap-[5px] p-2 -mr-1 cursor-pointer"
          >
            <span
              className={`block w-6 h-[2px] transition-all duration-300 ${
                menuOpen
                  ? `${barTone} rotate-45 translate-y-[7px]`
                  : barTone
              }`}
            />
            <span
              className={`block w-6 h-[2px] transition-all duration-300 ${
                menuOpen ? 'opacity-0' : `opacity-100 ${barTone}`
              }`}
            />
            <span
              className={`block w-6 h-[2px] transition-all duration-300 ${
                menuOpen
                  ? `${barTone} -rotate-45 -translate-y-[7px]`
                  : barTone
              }`}
            />
          </button>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 md:hidden backdrop-blur-2xl flex flex-col justify-center items-start px-6 sm:px-8 pt-20 pb-[max(2rem,env(safe-area-inset-bottom))] gap-4 overflow-y-auto transition-opacity duration-300 ${
          isLight ? 'bg-[#f5f3f2]/96 text-[#151112]' : 'bg-[#0d0809]/96 text-white'
        } ${
          menuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {PILL_LINKS.map((item) => {
          const isActive = activeId === item.targetId;
          return (
            <a
              key={item.label}
              href={`#${item.targetId}`}
              tabIndex={menuOpen ? 0 : -1}
              onClick={(event) => handleNavClick(event, item.label, item.targetId)}
              className={`font-heading text-[clamp(28px,8.5vw,38px)] leading-tight tracking-[0.03em] uppercase transition-colors whitespace-nowrap py-1 ${
                isActive ? 'text-[#ef2317]' : 'hover:text-[#ef2317]'
              }`}
            >
              {item.label}
            </a>
          );
        })}
        <a
          href="#contact"
          tabIndex={menuOpen ? 0 : -1}
          onClick={(event) => handleNavClick(event, "Let's Talk", 'contact')}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#dc1409] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#ef2317] transition-colors whitespace-nowrap"
        >
          Let&apos;s Talk ↗
        </a>
      </div>
    </>
  );
}
