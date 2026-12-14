import {useEffect, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import type {SiteTheme} from '../App';
import {useTypewriter} from '../hooks/useTypewriter';

const CINEMA_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
  const prefersReducedMotion = useReducedMotion();

  const isLight = theme === 'light';

  useEffect(() => {
    const timer = window.setTimeout(() => setControlsVisible(true), 420);
    return () => window.clearTimeout(timer);
  }, []);

  const renderInteractiveLine = (chars: string[], lineKey: string) => {
    const center = (chars.length - 1) / 2;
    return chars.map((char, idx) => {
      const isSpace = char === ' ';
      const key = `${lineKey}-${idx}`;
      const isHovered = hoveredKey === key;
      const distFromCenter = Math.abs(idx - center);
      const delay = 0.16 + distFromCenter * 0.052;

      return (
        <span
          key={key}
          className="inline-block overflow-hidden align-bottom py-[0.04em]"
          style={{perspective: 720}}
        >
          <motion.span
            initial={
              prefersReducedMotion
                ? false
                : {
                    y: '115%',
                    opacity: 0,
                    rotateX: 52,
                    scale: 1.14,
                    filter: 'blur(8px)',
                  }
            }
            animate={{
              y: '0%',
              opacity: 1,
              rotateX: 0,
              scale: 1,
              filter: 'blur(0px)',
            }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.92,
              delay: prefersReducedMotion ? 0 : delay,
              ease: CINEMA_EASE,
            }}
            className="inline-block will-change-transform"
          >
            <span
              onMouseEnter={() =>
                !isSpace ? setHoveredKey(key) : setHoveredKey(null)
              }
              className={`inline-block transition-all duration-200 ease-out ${
                isSpace ? '' : 'cursor-pointer'
              } ${
                isHovered && !isSpace
                  ? '-translate-y-2 scale-[1.04]'
                  : isLight
                    ? 'hero-char-sheen-light'
                    : 'hero-char-sheen-dark'
              }`}
              style={
                isHovered && !isSpace
                  ? {
                      color: 'transparent',
                      WebkitTextStroke: isLight ? '2px #151112' : '2px #f5f3f2',
                    }
                  : {
                      animationDelay: `${1.15 + idx * 0.055}s`,
                    }
              }
            >
              {isSpace ? '\u00A0' : char}
            </span>
          </motion.span>
        </span>
      );
    });
  };

  return (
    <main className="sticky top-0 z-[1] min-h-[100svh] h-[100svh] flex flex-col justify-between pt-[max(4.75rem,env(safe-area-inset-top))] sm:pt-28 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-10 px-4 sm:px-8 lg:px-12 overflow-hidden">
      {/* Upper spacer + Reference-style centered monumental portrait display (positioned at lower chest on mobile to keep face clear) */}
      <div className="flex-1 flex flex-col items-center justify-end pb-4 sm:pb-0 sm:justify-center relative w-full max-w-6xl mx-auto min-h-0">
        {/* Eyebrow: "Hi, I am" positioned cleanly on the upper-left like the reference */}
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : {opacity: 0, y: 14, filter: 'blur(6px)'}
          }
          animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.9,
            delay: prefersReducedMotion ? 0 : 0.08,
            ease: CINEMA_EASE,
          }}
          className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-1 sm:mb-2 px-0.5 sm:px-6"
        >
          <p
            className={`text-[14px] sm:text-[18px] font-medium tracking-[-0.01em] transition-colors duration-300 ${
              isLight
                ? 'text-[#d01c35]'
                : 'text-[#ffd5ce] drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]'
            }`}
          >
            Hi, I am
          </p>
          <p
            className={`font-subtitle text-[9px] sm:text-[10.5px] font-semibold tracking-[0.16em] sm:tracking-[0.22em] uppercase transition-colors duration-300 ${
              isLight ? 'text-[#151112]/65' : 'text-white/75'
            }`}
          >
            SOFTWARE ENGINEER · FREELANCER · ENTREPRENEUR
          </p>
        </motion.div>

        {/* Monumental single-line display name with cinematic intro pull-back + living drift (both mobile & desktop) */}
        <div
          className={`w-full max-w-full overflow-hidden flex flex-col items-center ${
            prefersReducedMotion ? '' : 'hero-title-drift'
          }`}
        >
          <motion.h1
            aria-label="CHIRANJEEVI C. L"
            onMouseLeave={() => setHoveredKey(null)}
            initial={
              prefersReducedMotion
                ? false
                : {scale: 1.07, letterSpacing: '0.11em', opacity: 0.01}
            }
            animate={{scale: 1, letterSpacing: '0.02em', opacity: 1}}
            transition={{
              duration: prefersReducedMotion ? 0 : 1.35,
              delay: prefersReducedMotion ? 0 : 0.06,
              ease: CINEMA_EASE,
            }}
            className={`w-full max-w-full font-heading font-normal uppercase text-center whitespace-nowrap select-none leading-[0.94] transition-colors duration-300 ${
              isLight
                ? 'text-[#151112] drop-shadow-[0_10px_36px_rgba(245,243,242,0.75)]'
                : 'text-[#f5f3f2] drop-shadow-[0_14px_44px_rgba(0,0,0,0.6)]'
            }`}
            style={{
              fontSize: 'clamp(27px, 9.4vw, 154px)',
            }}
          >
            {renderInteractiveLine(NAME_CHARS, 'name')}
          </motion.h1>

          {/* Subtle cinematic anamorphic light-bar flare beneath the title as it locks in */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              initial={{scaleX: 0, opacity: 0}}
              animate={{scaleX: [0, 1, 0.35], opacity: [0, 0.85, 0]}}
              transition={{
                duration: 1.55,
                delay: 0.45,
                times: [0, 0.52, 1],
                ease: CINEMA_EASE,
              }}
              className="mt-1 sm:mt-2 h-[1.5px] w-3/4 max-w-2xl origin-center pointer-events-none"
              style={{
                background: isLight
                  ? 'linear-gradient(90deg, transparent 0%, rgba(220,20,9,0.75) 50%, transparent 100%)'
                  : 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.9) 42%, rgba(255,95,78,0.9) 58%, transparent 100%)',
              }}
            />
          )}
        </div>
      </div>

      {/* Bottom Interactive Dock — keeps typewriter + service pills + CTA cleanly tucked at base */}
      <div
        className={`w-full max-w-6xl mx-auto flex flex-col gap-2.5 sm:gap-3.5 transition-all duration-500 ${
          controlsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        {/* Live interactive typewriter message */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-3">
          <p
            className={`max-w-2xl text-[13px] sm:text-[17px] leading-[1.4] font-medium tracking-[-0.01em] min-h-[38px] sm:min-h-[24px] transition-colors duration-300 ${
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
            className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-[12px] font-semibold tracking-[0.12em] uppercase backdrop-blur-xl transition-all ${
              isLight
                ? 'border-black/15 bg-white/75 text-[#151112] hover:bg-[#151112] hover:text-white'
                : 'border-white/20 bg-black/45 text-white hover:bg-white hover:text-black'
            }`}
          >
            <span>Explore 3D Showcase</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>

        {/* Sleek glass interactive service pills + Reach me (horizontally scrollable single rail on mobile to keep hero spacious) */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto sm:overflow-visible no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5 sm:pb-0">
          {SERVICE_PILLS.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => onSelectPrompt(label)}
              className={`shrink-0 inline-flex items-center justify-center rounded-full border backdrop-blur-xl text-[11.5px] sm:text-[13px] font-medium px-3 sm:px-4 py-1.5 whitespace-nowrap transition-all duration-200 cursor-pointer active:scale-95 ${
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
            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#ef2317]/60 bg-[#dc1409]/90 text-white text-[11.5px] sm:text-[13px] font-semibold px-3.5 sm:px-4 py-1.5 whitespace-nowrap hover:bg-[#ef2317] transition-all duration-200 active:scale-95"
          >
            <span>Reach me</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </main>
  );
}
