import {useEffect, useState} from 'react';
import type {SiteTheme} from '../App';
import {useTypewriter} from '../hooks/useTypewriter';

const SERVICE_PILLS = [
  'Tools & Technology',
  'Meta Ads',
  'Digital Marketing',
  'SEO',
  'Video Editing',
  'Strategy for Your Business',
] as const;

const NAME_CHARS = Array.from('CHIRANJEEVI C. L');
const CONTACT_EMAIL = 'chiranjeevi625471@gmail.com';

interface HeroProps {
  theme: SiteTheme;
  message: string;
  startDelay: number;
  onSelectPrompt: (label: string) => void;
}

export function Hero({theme, message, startDelay, onSelectPrompt}: HeroProps) {
  const {displayed, done} = useTypewriter(message, 34, startDelay);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const isLight = theme === 'light';

  useEffect(() => {
    const timer = window.setTimeout(() => setControlsVisible(true), 320);
    return () => window.clearTimeout(timer);
  }, []);

  const renderInteractiveLine = (chars: string[], lineKey: string) =>
    chars.map((char, idx) => {
      const isSpace = char === ' ';
      const key = `${lineKey}-${idx}`;
      const isHovered = hoveredKey === key;
      return (
        <span
          key={key}
          onMouseEnter={() => (!isSpace ? setHoveredKey(key) : setHoveredKey(null))}
          className={`inline-block transition-all duration-200 ease-out ${
            isSpace ? '' : 'cursor-pointer'
          } ${isHovered && !isSpace ? '-translate-y-2 scale-[1.04]' : ''}`}
          style={
            isHovered && !isSpace
              ? {
                  color: 'transparent',
                  WebkitTextStroke: isLight ? '2px #151112' : '2px #f5f3f2',
                }
              : undefined
          }
        >
          {isSpace ? '\u00A0' : char}
        </span>
      );
    });

  return (
    <main className="sticky top-0 z-[1] min-h-[100svh] h-[100svh] flex flex-col justify-between pt-24 sm:pt-28 pb-7 sm:pb-10 px-5 sm:px-8 lg:px-12 overflow-hidden">
      {/* Upper spacer + Reference-style centered monumental portrait display */}
      <div className="flex-1 flex flex-col items-center justify-center relative w-full max-w-6xl mx-auto">
        {/* Eyebrow: "Hi, I am" positioned cleanly on the upper-left like the reference */}
        <div className="w-full max-w-4xl flex items-center justify-between mb-1 sm:mb-2 px-1 sm:px-6">
          <p
            className={`text-[15px] sm:text-[18px] font-medium tracking-[-0.01em] transition-colors duration-300 ${
              isLight ? 'text-[#d01c35]' : 'text-[#ff5747]'
            }`}
          >
            Hi, I am
          </p>
          <p
            className={`hidden sm:block font-subtitle text-[10.5px] font-semibold tracking-[0.22em] uppercase transition-colors duration-300 ${
              isLight ? 'text-[#151112]/60' : 'text-white/65'
            }`}
          >
            SOFTWARE ENGINEER · FREELANCER · ENTREPRENEUR
          </p>
        </div>

        {/* Monumental single-line display name across the portrait */}
        <h1
          aria-label="CHIRANJEEVI C. L"
          onMouseLeave={() => setHoveredKey(null)}
          className={`font-heading font-normal uppercase text-center whitespace-nowrap select-none leading-[0.92] tracking-[0.02em] transition-colors duration-300 ${
            isLight
              ? 'text-[#151112] drop-shadow-[0_10px_36px_rgba(245,243,242,0.75)]'
              : 'text-[#f5f3f2] drop-shadow-[0_14px_44px_rgba(0,0,0,0.55)]'
          }`}
          style={{
            fontSize: 'clamp(40px, 10.4vw, 154px)',
          }}
        >
          {renderInteractiveLine(NAME_CHARS, 'name')}
        </h1>
      </div>

      {/* Bottom Interactive Dock — keeps typewriter + service pills + CTA cleanly tucked at base */}
      <div
        className={`w-full max-w-6xl mx-auto flex flex-col gap-3.5 transition-all duration-500 ${
          controlsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        {/* Live interactive typewriter message */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <p
            className={`max-w-2xl text-[14px] sm:text-[17px] leading-[1.4] font-medium tracking-[-0.01em] min-h-[24px] transition-colors duration-300 ${
              isLight ? 'text-[#151112]/85' : 'text-white/90'
            }`}
          >
            {displayed}
            {!done && (
              <span
                aria-hidden="true"
                className={`inline-block w-[2px] h-[1.05em] align-middle ml-[2px] animate-blink ${
                  isLight ? 'bg-[#151112]' : 'bg-white'
                }`}
              />
            )}
          </p>

          <a
            href="#about"
            aria-label="Explore 3D Showcase"
            className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-1.5 text-[12px] font-semibold tracking-[0.12em] uppercase backdrop-blur-xl transition-all ${
              isLight
                ? 'border-black/15 bg-white/75 text-[#151112] hover:bg-[#151112] hover:text-white'
                : 'border-white/20 bg-black/45 text-white hover:bg-white hover:text-black'
            }`}
          >
            <span>Explore 3D Showcase</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>

        {/* Sleek glass interactive service pills + Reach me */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {SERVICE_PILLS.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => onSelectPrompt(label)}
              className={`inline-flex items-center justify-center rounded-full border backdrop-blur-xl text-[12px] sm:text-[13px] font-medium px-3.5 sm:px-4 py-1.5 whitespace-nowrap transition-all duration-200 cursor-pointer active:scale-95 ${
                isLight
                  ? 'border-black/12 bg-white/70 text-[#151112] hover:bg-[#151112] hover:text-white hover:border-[#151112]'
                  : 'border-white/15 bg-black/45 text-white/90 hover:bg-white hover:text-black hover:border-white'
              }`}
            >
              {label}
            </button>
          ))}

          <a
            href={`mailto:${CONTACT_EMAIL}`}
            aria-label="Reach Chiranjeevi via email"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#ef2317]/60 bg-[#dc1409]/90 text-white text-[12px] sm:text-[13px] font-semibold px-4 py-1.5 whitespace-nowrap hover:bg-[#ef2317] transition-all duration-200 active:scale-95"
          >
            <span>Reach me</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </main>
  );
}
