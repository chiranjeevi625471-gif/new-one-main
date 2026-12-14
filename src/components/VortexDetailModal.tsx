import {type ReactNode, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import type {VortexCampaign} from '../data/vortexData';
import {VORTEX_DEEP_DETAILS} from '../data/vortexDeepDetails';

interface VortexDetailModalProps {
  open: boolean;
  campaign: VortexCampaign;
  index: number;
  total: number;
  theme: 'dark' | 'light';
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onInquire: (serviceFormKey: string) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Glass3DCardProps {
  children: ReactNode;
  accent: string;
  delay?: number;
  className?: string;
  tiltStrength?: number;
}

function Glass3DCard({
  children,
  accent,
  delay = 0.2,
  className = '',
  tiltStrength = 7,
}: Glass3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({rx: 0, ry: 0});
  const [spot, setSpot] = useState({x: 24, y: 18});

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setSpot({x: px * 100, y: py * 100});
    setTilt({
      rx: -(py - 0.5) * tiltStrength * 2,
      ry: (px - 0.5) * tiltStrength * 2,
    });
  };

  const handleMouseEnter = () => {
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }
    setHovered(true);
  };
  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({rx: 0, ry: 0});
    setSpot({x: 24, y: 18});
  };

  return (
    <motion.div
      initial={{opacity: 0, y: 22, scale: 0.96}}
      animate={{opacity: 1, y: 0, scale: 1}}
      transition={{duration: 0.5, delay, ease: EASE_OUT}}
      style={{perspective: 1000}}
      className="h-full"
    >
      <div
        ref={cardRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: hovered
            ? `perspective(950px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-5px) scale(1.012)`
            : 'perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)',
          transition: hovered
            ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, border-color 260ms ease'
            : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 360ms ease, border-color 360ms ease',
          background:
            'linear-gradient(145deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.05) 42%, rgba(255,255,255,0.02) 100%)',
          borderColor: hovered
            ? 'rgba(255,255,255,0.34)'
            : 'rgba(255,255,255,0.18)',
          boxShadow: hovered
            ? `inset 0 1px 0 rgba(255,255,255,0.44), inset 1px 0 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.45), 0 26px 56px -14px rgba(0,0,0,0.85), 0 0 36px -10px ${accent}55`
            : 'inset 0 1px 0 rgba(255,255,255,0.3), inset 1px 0 0 rgba(255,255,255,0.14), inset 0 -1px 0 rgba(0,0,0,0.45), 0 18px 42px -14px rgba(0,0,0,0.72)',
          transformStyle: 'preserve-3d',
        }}
        className={`group relative h-full overflow-hidden rounded-2xl border backdrop-blur-2xl backdrop-saturate-150 will-change-transform ${className}`}
      >
        {/* Static Diagonal 3D Glass Reflection Glaze */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 24%, transparent 48%, rgba(255,255,255,0.03) 82%, rgba(255,255,255,0.09) 100%)',
          }}
        />

        {/* Cursor-Tracking Specular & Accent Glass Caustic */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0.35,
            background: `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.2), ${accent}2e 36%, transparent 70%)`,
          }}
        />

        {/* Crisp Top Specular Rim Hairline + Hover Accent Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
          style={{
            background: `linear-gradient(90deg, ${accent}, rgba(255,255,255,0.85), transparent)`,
          }}
        />

        {/* Subtle Inner Bottom Glass Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />

        <div className="relative z-10 h-full">{children}</div>
      </div>
    </motion.div>
  );
}

export function VortexDetailModal({
  open,
  campaign,
  index,
  total,
  theme,
  onClose,
  onPrev,
  onNext,
  onInquire,
}: VortexDetailModalProps) {
  const isLight = theme === 'light';
  const detail = VORTEX_DEEP_DETAILS[campaign.id];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        onPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose, onNext, onPrev]);

  const cardBg = campaign.color;
  const cardInk = campaign.ink;
  const accent = campaign.artMeta.accent;

  return (
    <AnimatePresence>
      {open && detail && (
        <motion.div
          key="vortex-card-modal-backdrop"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.28, ease: EASE_OUT}}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`${campaign.brand} full details`}
          className={`fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-5 md:p-7 backdrop-blur-2xl ${
            isLight ? 'bg-[#f5f3f2]/80' : 'bg-black/82'
          }`}
          style={{
            perspective: 1400,
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={campaign.id}
              initial={{opacity: 0, y: 42, scale: 0.93, rotateX: 7}}
              animate={{opacity: 1, y: 0, scale: 1, rotateX: 0}}
              exit={{opacity: 0, y: -24, scale: 0.96, rotateX: -4}}
              transition={{duration: 0.46, ease: EASE_OUT}}
              className="relative w-full max-w-5xl max-h-[94dvh] sm:max-h-[93svh] flex flex-col rounded-[22px] sm:rounded-[34px] p-3 sm:p-6 md:p-7 shadow-[0_38px_120px_rgba(0,0,0,0.75)] overflow-hidden"
              style={{
                backgroundColor: cardBg,
                color: cardInk,
              }}
            >
              {/* ============ TOP CARD BAND (EXACT CARD COLOUR & INK) ============ */}
              <div className="relative z-10 flex flex-col gap-3 sm:gap-4 px-1.5 sm:px-2 pb-3.5 sm:pb-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                      style={{backgroundColor: cardInk}}
                      aria-hidden="true"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{backgroundColor: cardBg}}
                      />
                    </span>
                    <span
                      className="font-bold tracking-[-0.02em] text-[18px] sm:text-[22px] truncate"
                      style={{fontFamily: "'Anybody', system-ui, sans-serif"}}
                    >
                      {campaign.brand}
                    </span>
                    <span
                      className="inline-flex items-center rounded-full px-2 sm:px-2.5 py-0.5 text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] shrink-0"
                      style={{
                        border: `1px solid ${cardInk}33`,
                        color: cardInk,
                        opacity: 0.85,
                      }}
                    >
                      <span className="hidden sm:inline">
                        {campaign.sectionLabel} ·{' '}
                      </span>
                      {String(index + 1).padStart(2, '0')} / {total}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <motion.button
                      type="button"
                      whileHover={{scale: 1.07}}
                      whileTap={{scale: 0.93}}
                      onClick={onPrev}
                      aria-label="Previous card"
                      className="flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-80 cursor-pointer"
                      style={{
                        border: `1.5px solid ${cardInk}44`,
                        color: cardInk,
                        backgroundColor: `${cardInk}10`,
                      }}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{scale: 1.07}}
                      whileTap={{scale: 0.93}}
                      onClick={onNext}
                      aria-label="Next card"
                      className="flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-80 cursor-pointer"
                      style={{
                        border: `1.5px solid ${cardInk}44`,
                        color: cardInk,
                        backgroundColor: `${cardInk}10`,
                      }}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{scale: 1.07, rotate: 90}}
                      whileTap={{scale: 0.93}}
                      onClick={onClose}
                      aria-label="Close full card details"
                      className="flex h-9 w-9 items-center justify-center rounded-full cursor-pointer"
                      style={{
                        backgroundColor: cardInk,
                        color: cardBg,
                      }}
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                {/* Masked Reveal Bold Condensed Headline */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
                  <div
                    className="leading-[0.94] tracking-[-0.03em] font-extrabold"
                    style={{
                      fontFamily: "'Anybody', system-ui, sans-serif",
                      fontStretch: '78%',
                      fontSize: 'clamp(24px, 6.4vw, 52px)',
                    }}
                  >
                    {campaign.headline.map((line, li) => (
                      <div key={line} className="overflow-hidden">
                        <motion.span
                          className="block"
                          initial={{y: '105%', opacity: 0}}
                          animate={{y: '0%', opacity: 1}}
                          transition={{
                            duration: 0.55,
                            delay: 0.08 + li * 0.07,
                            ease: EASE_OUT,
                          }}
                        >
                          {line}
                        </motion.span>
                      </div>
                    ))}
                  </div>

                  <motion.p
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 0.85, y: 0}}
                    transition={{duration: 0.45, delay: 0.2, ease: EASE_OUT}}
                    className="text-[13px] sm:text-[14.5px] font-semibold max-w-sm md:text-right leading-snug"
                  >
                    {campaign.title}
                  </motion.p>
                </div>
              </div>

              {/* ============ INNER DARK TECHNICAL STUDIO VIEWPORT WITH 3D GLASS CARDS ============ */}
              <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden rounded-[20px] sm:rounded-[24px] bg-[#0b0809] text-[#f5f3f2] border border-white/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                {/* Technical Studio Grid Background (refracts through the 3D glass cards!) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.2]"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                    backgroundSize: '42px 42px',
                  }}
                />

                {/* Rich Animated Light Orbs Behind the 3D Glass so Frosted Refraction Pops */}
                <motion.div
                  aria-hidden="true"
                  animate={{
                    opacity: [0.32, 0.48, 0.32],
                    scale: [1, 1.12, 1],
                    x: [0, -18, 0],
                  }}
                  transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute -top-20 -right-20 h-[420px] w-[420px] rounded-full blur-3xl"
                  style={{
                    background: `radial-gradient(circle, ${accent} 0%, ${cardBg}66 45%, transparent 72%)`,
                  }}
                />
                <motion.div
                  aria-hidden="true"
                  animate={{
                    opacity: [0.22, 0.36, 0.22],
                    scale: [1, 1.09, 1],
                    y: [0, -14, 0],
                  }}
                  transition={{
                    duration: 8.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute top-[45%] left-[22%] h-[340px] w-[340px] rounded-full blur-3xl"
                  style={{
                    background: `radial-gradient(circle, ${cardBg}aa 0%, transparent 72%)`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full opacity-28 blur-3xl"
                  style={{
                    background: `radial-gradient(circle, ${accent} 0%, transparent 72%)`,
                  }}
                />

                {/* Scrollable Content */}
                <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
                  {/* Top Telemetry Badge + 3D Glass KPI Stat Tiles */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <motion.div
                      initial={{opacity: 0, x: -16}}
                      animate={{opacity: 1, x: 0}}
                      transition={{duration: 0.45, delay: 0.14, ease: EASE_OUT}}
                      className="space-y-3 max-w-2xl"
                    >
                      <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] backdrop-blur-xl px-3.5 py-1 text-[10.5px] font-semibold tracking-[0.2em] uppercase text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                        <span
                          className="h-2 w-2 rounded-full animate-pulse"
                          style={{backgroundColor: accent}}
                        />
                        <span>{campaign.artMeta.badge}</span>
                      </div>

                      <div className="space-y-2.5">
                        {detail.summary.map((para, pi) => (
                          <p
                            key={pi}
                            className={`text-[14.5px] sm:text-[15.5px] leading-[1.68] ${
                              pi === 0 ? 'text-white/95 font-medium' : 'text-white/70'
                            }`}
                          >
                            {para}
                          </p>
                        ))}
                      </div>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:w-[310px] shrink-0">
                      {campaign.stats.map((st, si) => (
                        <Glass3DCard
                          key={`${campaign.id}-stat-${si}`}
                          accent={accent}
                          delay={0.2 + si * 0.08}
                          tiltStrength={9}
                          className="p-3.5 sm:p-4"
                        >
                          <div
                            className="text-[24px] sm:text-[34px] font-extrabold leading-none tracking-[-0.03em]"
                            style={{
                              fontFamily: "'Anybody', system-ui, sans-serif",
                              color: accent,
                              textShadow: `0 0 24px ${accent}55`,
                            }}
                          >
                            {st.value}
                          </div>
                          <div className="mt-1.5 text-[11.5px] text-white/65 leading-snug">
                            {st.label}
                          </div>
                        </Glass3DCard>
                      ))}
                    </div>
                  </div>

                  {/* Main 3D Glass Cards Grid (Projects / Services / Skills / Experience) */}
                  <div>
                    <motion.div
                      initial={{opacity: 0, y: 10}}
                      animate={{opacity: 1, y: 0}}
                      transition={{duration: 0.4, delay: 0.22}}
                      className="flex items-center gap-2.5 mb-4"
                    >
                      <Sparkles className="w-4 h-4" style={{color: accent}} />
                      <h3 className="font-subtitle text-[11px] font-semibold tracking-[0.22em] uppercase text-white/90">
                        {detail.itemsTitle}
                      </h3>
                      <span className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent" />
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                      {detail.items.map((item, idx) => (
                        <Glass3DCard
                          key={item.title}
                          accent={accent}
                          delay={0.24 + idx * 0.065}
                          tiltStrength={6.5}
                          className="p-5 sm:p-6"
                        >
                          <div className="flex h-full flex-col justify-between gap-4">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2.5">
                                {item.tag && (
                                  <span
                                    className="font-subtitle text-[10px] font-semibold tracking-[0.2em] uppercase"
                                    style={{color: accent}}
                                  >
                                    {item.tag}
                                  </span>
                                )}
                                {item.metric && (
                                  <span
                                    className="font-subtitle rounded-full border px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.16em] uppercase backdrop-blur-md"
                                    style={{
                                      borderColor: `${accent}66`,
                                      backgroundColor: `${accent}22`,
                                      color: '#ffffff',
                                      boxShadow:
                                        'inset 0 1px 0 rgba(255,255,255,0.28)',
                                    }}
                                  >
                                    {item.metric}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-[18px] sm:text-[19.5px] font-semibold tracking-[-0.015em] text-white">
                                {item.title}
                              </h4>
                              {item.subtitle && (
                                <p className="text-[12.5px] font-medium mt-0.5 text-white/55">
                                  {item.subtitle}
                                </p>
                              )}
                              <p className="mt-2.5 text-[13.5px] leading-[1.62] text-white/75 group-hover:text-white/92 transition-colors">
                                {item.description}
                              </p>
                            </div>

                            {item.chips && item.chips.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/12">
                                {item.chips.map((chip, ci) => (
                                  <motion.span
                                    key={chip}
                                    initial={{opacity: 0, scale: 0.9}}
                                    animate={{opacity: 1, scale: 1}}
                                    transition={{
                                      duration: 0.3,
                                      delay: 0.34 + idx * 0.05 + ci * 0.03,
                                    }}
                                    className="rounded-lg border border-white/18 bg-white/[0.08] backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                                  >
                                    {chip}
                                  </motion.span>
                                ))}
                              </div>
                            )}
                          </div>
                        </Glass3DCard>
                      ))}
                    </div>
                  </div>

                  {/* 3D Glass Proficiency / Track-Record Bars */}
                  {detail.meters && detail.meters.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2.5 mb-4">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{backgroundColor: accent}}
                        />
                        <h3 className="font-subtitle text-[11px] font-semibold tracking-[0.22em] uppercase text-white/90">
                          {detail.metersTitle ?? 'Proficiency & Metrics'}
                        </h3>
                        <span className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {detail.meters.map((m, mi) => (
                          <Glass3DCard
                            key={m.label}
                            accent={accent}
                            delay={0.32 + mi * 0.07}
                            tiltStrength={6}
                            className="p-4 sm:p-5"
                          >
                            <div className="flex items-baseline justify-between gap-3 mb-2.5">
                              <span className="text-[14px] font-semibold text-white">
                                {m.label}
                              </span>
                              <span
                                className="font-subtitle text-[12px] font-bold tabular-nums"
                                style={{color: accent}}
                              >
                                {m.level}%
                              </span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
                              <motion.div
                                initial={{scaleX: 0}}
                                animate={{scaleX: m.level / 100}}
                                transition={{
                                  duration: 0.9,
                                  delay: 0.38 + mi * 0.09,
                                  ease: EASE_OUT,
                                }}
                                className="h-full origin-left rounded-full"
                                style={{
                                  background: `linear-gradient(90deg, ${cardBg}, ${accent})`,
                                  boxShadow: `0 0 16px ${accent}99`,
                                }}
                              />
                            </div>
                            <p className="mt-2 text-[12px] text-white/60">
                              {m.note}
                            </p>
                          </Glass3DCard>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3D Glass Execution Process Timeline */}
                  {detail.process && detail.process.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2.5 mb-4">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{backgroundColor: accent}}
                        />
                        <h3 className="font-subtitle text-[11px] font-semibold tracking-[0.22em] uppercase text-white/90">
                          {detail.processTitle ?? 'Execution Process'}
                        </h3>
                        <span className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent" />
                      </div>

                      <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4">
                        <motion.div
                          aria-hidden="true"
                          initial={{scaleX: 0}}
                          animate={{scaleX: 1}}
                          transition={{duration: 0.9, delay: 0.42, ease: EASE_OUT}}
                          className="hidden md:block absolute top-8 left-10 right-10 h-px origin-left opacity-50"
                          style={{
                            background: `linear-gradient(90deg, ${accent}, ${cardBg}, ${accent})`,
                          }}
                        />

                        {detail.process.map((st, si) => (
                          <Glass3DCard
                            key={st.step}
                            accent={accent}
                            delay={0.36 + si * 0.09}
                            tiltStrength={7}
                            className="p-5"
                          >
                            <div className="flex items-center gap-2.5 mb-2.5">
                              <span
                                className="font-heading text-[22px] leading-none"
                                style={{color: accent}}
                              >
                                {st.step}
                              </span>
                              <CheckCircle2
                                className="w-4 h-4"
                                style={{color: accent}}
                              />
                            </div>
                            <h4 className="text-[15.5px] font-semibold text-white">
                              {st.title}
                            </h4>
                            <p className="mt-1.5 text-[13px] leading-[1.55] text-white/70">
                              {st.detail}
                            </p>
                          </Glass3DCard>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3D Glass Highlight Quote */}
                  {detail.quote && (
                    <Glass3DCard
                      accent={accent}
                      delay={0.44}
                      tiltStrength={4}
                      className="p-5 sm:p-6"
                    >
                      <blockquote className="text-[17px] sm:text-[20px] font-medium leading-[1.48] text-white">
                        &ldquo;{detail.quote}&rdquo;
                      </blockquote>
                    </Glass3DCard>
                  )}
                </div>

                {/* Frosted Glass Bottom Bar */}
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-8 py-3.5 sm:py-4 border-t border-white/15 bg-white/[0.04] backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                  <div className="min-w-0">
                    <div className="font-subtitle text-[10.5px] sm:text-[11px] font-bold tracking-[0.14em] uppercase text-white/90 truncate">
                      {campaign.artMeta.metric}
                    </div>
                    <div className="text-[10.5px] sm:text-[11px] tracking-[0.1em] uppercase text-white/50 truncate">
                      {campaign.artMeta.sub}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-full border border-white/20 bg-white/[0.07] backdrop-blur-xl px-4 py-2.5 sm:py-2 text-[12.5px] font-medium text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <motion.button
                      type="button"
                      whileHover={{scale: 1.03}}
                      whileTap={{scale: 0.96}}
                      onClick={() => onInquire(campaign.serviceFormKey)}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-[12.5px] sm:text-[13px] font-bold shadow-[0_10px_28px_rgba(0,0,0,0.45)] cursor-pointer"
                      style={{
                        backgroundColor: cardBg,
                        color: cardInk,
                      }}
                    >
                      <span className="truncate">{campaign.ctaLabel}</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
