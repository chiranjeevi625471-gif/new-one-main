import {type FormEvent, useCallback, useEffect, useRef, useState} from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowUp,
  CheckCircle2,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  User,
} from 'lucide-react';
import type {SiteTheme} from '../App';
import {CONTACT_INFO, SERVICES} from '../data/portfolioData';
import {GlassCard} from './GlassCard';
import {VortexShowcase} from './VortexShowcase';

const MARQUEE_ITEMS = [
  'CHIRANJEEVI C. L',
  'ABOUT & MISSION',
  'FULL-STACK DEVELOPMENT',
  'DIGITAL MARKETING & SEO',
  'VIDEO & MOTION VFX',
  'CAPABILITIES & STACK',
  'EXPERIENCE & ROI',
] as const;

interface PortfolioSectionsProps {
  theme: SiteTheme;
  onToggleTheme: () => void;
  onVortexImmersedChange?: (immersed: boolean) => void;
}

export function PortfolioSections({
  theme,
  onToggleTheme,
  onVortexImmersedChange,
}: PortfolioSectionsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isLight = theme === 'light';

  const {scrollYProgress} = useScroll({
    target: containerRef,
    offset: ['start end', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  const {scrollYProgress: seamProgress} = useScroll({
    target: containerRef,
    offset: ['start end', 'start 20%'],
  });
  const smoothSeam = useSpring(seamProgress, {
    stiffness: 115,
    damping: 28,
    mass: 0.45,
  });

  const marqueeX = useTransform(smoothSeam, [0, 1], ['2%', '-12%']);
  const marqueeOpacity = useTransform(smoothSeam, [0, 0.2, 0.9], [0, 1, 0.92]);

  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);
  const smoothX = useSpring(mouseX, {stiffness: 95, damping: 28});
  const smoothY = useSpring(mouseY, {stiffness: 95, damping: 28});

  useEffect(() => {
    const handlePointerMove = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
    };
    window.addEventListener('mousemove', handlePointerMove, {passive: true});
    return () => window.removeEventListener('mousemove', handlePointerMove);
  }, [mouseX, mouseY]);

  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    service: 'Website & Full-Stack Development',
    details: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleInquireService = useCallback((serviceName: string) => {
    setSubmitted(false);
    setFormState((prev) => ({...prev, service: serviceName}));
  }, []);

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    const subject = encodeURIComponent(
      `Project Inquiry: ${formState.service} — ${formState.fullName}`,
    );
    const body = encodeURIComponent(
      `Full Name: ${formState.fullName}\nEmail: ${formState.email}\nPhone: ${formState.phone || 'Not provided'}\nService Required: ${formState.service}\n\nProject Details:\n${formState.details}`,
    );
    window.location.href = `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
  };

  const fg = isLight ? 'text-[#151112]' : 'text-white';
  const soft = isLight ? 'text-[#151112]/74' : 'text-white/75';
  const mute = isLight ? 'text-[#151112]/52' : 'text-white/45';
  const inputCls = isLight
    ? 'w-full rounded-xl border border-black/12 bg-black/[0.03] px-3.5 sm:px-4 py-3 text-[16px] sm:text-[14px] text-[#151112] placeholder:text-[#151112]/35 outline-none focus:border-[#dc1409] focus:bg-white transition-colors'
    : 'w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 sm:px-4 py-3 text-[16px] sm:text-[14px] text-white placeholder:text-white/30 outline-none focus:border-[#ef2317] focus:bg-white/[0.07] transition-colors';

  return (
    <div ref={containerRef} className="relative z-[10]">
      {/* Top sticky crimson scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{scaleX: smoothProgress, transformOrigin: '0% 50%'}}
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-gradient-to-r from-[#dc1409] via-[#ef2317] to-white/90 pointer-events-none"
      />

      {/* Elevated rounded card sheet that glides smoothly up over the sticky Home Hero */}
      <div
        className={`relative z-[10] mx-2 sm:mx-4 md:mx-6 rounded-t-[28px] sm:rounded-t-[40px] border-t border-x overflow-x-clip transition-colors duration-300 ${fg} ${
          isLight
            ? 'bg-[#f5f3f2] border-black/14 shadow-[0_-28px_80px_rgba(40,18,20,0.22)]'
            : 'bg-[#0d0809] border-white/18 shadow-[0_-36px_100px_rgba(0,0,0,0.88)]'
        }`}
      >
        {/* Top glass specular hairline + subtle sheet pill handle */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent to-transparent ${
            isLight ? 'via-black/25' : 'via-white/40'
          }`}
        />

        {/* Scroll-linked frosted specialty ribbon at top of the rising card */}
        <div
          className={`relative z-10 rounded-t-[28px] sm:rounded-t-[40px] border-b backdrop-blur-xl pt-3 pb-4 overflow-hidden transition-colors duration-300 ${
            isLight
              ? 'border-black/10 bg-white/70'
              : 'border-white/12 bg-white/[0.03]'
          }`}
        >
          <div className="flex justify-center mb-2.5" aria-hidden="true">
            <span
              className={`h-1 w-11 rounded-full ${
                isLight ? 'bg-black/18' : 'bg-white/25'
              }`}
            />
          </div>
          <motion.div
            style={{x: marqueeX, opacity: marqueeOpacity}}
            className="flex items-center gap-8 whitespace-nowrap will-change-transform"
          >
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-8"
              >
                <span
                  className={`font-subtitle text-[11px] sm:text-[12px] font-medium tracking-[0.26em] uppercase ${
                    isLight ? 'text-[#151112]/80' : 'text-white/80'
                  }`}
                >
                  {item}
                </span>
                <span
                  aria-hidden="true"
                  className="text-[13px] text-[#ef2317] leading-none"
                >
                  ✳︎
                </span>
              </span>
            ))}
          </motion.div>
        </div>

        {/* Subtle cursor-following ambient glow (desktop fine pointers only) */}
        <motion.div
          aria-hidden="true"
          style={{
            x: smoothX,
            y: smoothY,
            translateX: '-50%',
            translateY: '-50%',
          }}
          className="hidden md:block pointer-events-none fixed top-0 left-0 z-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(220,20,9,0.09)_0%,transparent_70%)] blur-2xl"
        />

        {/* ==== CARD 2: ALL-IN-ONE 3D VORTEX ==== */}
        <VortexShowcase
          theme={theme}
          onToggleTheme={onToggleTheme}
          onPinnedChange={onVortexImmersedChange}
          onInquireService={handleInquireService}
        />
      </div>

      {/* ==== CARD 3: DIRECT CONTACT & FOOTER CARD GLIDING UP OVER THE PINNED 3D VORTEX ==== */}
      <div
        id="contact"
        className={`relative z-[20] -mt-[100svh] mx-2 sm:mx-4 md:mx-6 rounded-t-[28px] sm:rounded-t-[40px] border-t border-x overflow-x-clip scroll-mt-0 transition-colors duration-300 ${fg} ${
          isLight
            ? 'bg-[#f5f3f2] border-black/14 shadow-[0_-28px_80px_rgba(40,18,20,0.22)]'
            : 'bg-[#0d0809] border-white/18 shadow-[0_-36px_100px_rgba(0,0,0,0.9)]'
        }`}
      >
        {/* Top specular hairline + sheet handle */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent to-transparent ${
            isLight ? 'via-black/25' : 'via-white/40'
          }`}
        />
        <div className="flex justify-center pt-3.5" aria-hidden="true">
          <span
            className={`h-1 w-11 rounded-full ${
              isLight ? 'bg-black/18' : 'bg-white/25'
            }`}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          {/* ============ LET'S WORK TOGETHER & CONTACT ME ============ */}
          <section className="pt-12 pb-16 sm:pt-24 sm:pb-32">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-12 items-start">
              {/* Left info column */}
              <div className="lg:col-span-5 space-y-6 sm:space-y-7">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="h-px w-6 bg-[#ef2317]" />
                    <p className="font-subtitle text-[11px] tracking-[0.26em] uppercase text-[#ef2317] font-semibold">
                      Direct Contact
                    </p>
                  </div>
                  <h2
                    className={`font-heading font-normal text-[clamp(32px,8vw,58px)] uppercase leading-[0.98] tracking-[0.02em] ${fg}`}
                  >
                    LET&apos;S WORK
                    <br />
                    TOGETHER <span className="text-[#ef2317]">+</span>
                  </h2>
                  <p className={`mt-3.5 sm:mt-4 text-[16px] sm:text-[18px] font-medium ${fg}`}>
                    Have an Idea? Let&apos;s Make It Happen.
                  </p>
                  <p className={`mt-2.5 text-[14px] sm:text-[14.5px] leading-[1.7] ${soft}`}>
                    I&apos;m always open to new opportunities, freelance
                    projects, business collaborations, and creative
                    partnerships. Whether you need a professional website,
                    custom web application, digital marketing strategy, social
                    media management, or professional video editing, let&apos;s
                    build something remarkable together.
                  </p>
                </div>

                <div
                  className={`inline-flex max-w-full items-center gap-2.5 rounded-2xl sm:rounded-full border backdrop-blur-xl px-3.5 sm:px-4 py-2 ${
                    isLight
                      ? 'border-[#dc1409]/30 bg-white/80 text-[#b3122b]'
                      : 'border-[#ff4b3e]/40 bg-black/45 text-[#ff8e86]'
                  }`}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#ef2317] animate-pulse" />
                  <span className="font-subtitle text-[10px] sm:text-[10.5px] font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase leading-snug">
                    {CONTACT_INFO.availability}
                  </span>
                </div>

                {/* Clean structured contact list */}
                <div
                  className={`divide-y rounded-2xl border backdrop-blur-xl px-4 sm:px-5 ${
                    isLight
                      ? 'divide-black/10 border-black/12 bg-white/75'
                      : 'divide-white/10 border-white/15 bg-black/40'
                  }`}
                >
                  {[
                    {
                      icon: User,
                      label: 'Name',
                      value: CONTACT_INFO.name,
                      href: undefined,
                    },
                    {
                      icon: MapPin,
                      label: 'Location',
                      value: CONTACT_INFO.location,
                      href: undefined,
                    },
                    {
                      icon: Mail,
                      label: 'Email',
                      value: CONTACT_INFO.email,
                      href: `mailto:${CONTACT_INFO.email}`,
                    },
                    {
                      icon: Phone,
                      label: 'Phone / WhatsApp',
                      value: CONTACT_INFO.phoneLabel,
                      href: CONTACT_INFO.phoneHref,
                      external: false,
                    },
                    {
                      icon: Instagram,
                      label: 'Instagram',
                      value: CONTACT_INFO.instagramHandle,
                      href: CONTACT_INFO.instagramHref,
                      external: true,
                    },
                  ].map((row) => {
                    const RowIcon = row.icon;
                    const content = (
                      <div className="flex items-center gap-4 py-4">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-[#ef2317] ${
                            isLight
                              ? 'border-black/12 bg-black/[0.03]'
                              : 'border-white/12 bg-white/[0.04]'
                          }`}
                        >
                          <RowIcon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`font-subtitle text-[10px] tracking-[0.18em] uppercase ${mute}`}
                          >
                            {row.label}
                          </div>
                          <div className={`text-[13.5px] sm:text-[14px] font-medium break-all sm:truncate ${fg}`}>
                            {row.value}
                          </div>
                        </div>
                      </div>
                    );

                    return row.href ? (
                      <a
                        key={row.label}
                        href={row.href}
                        target={row.external ? '_blank' : undefined}
                        rel={row.external ? 'noopener noreferrer' : undefined}
                        className="block hover:opacity-80 transition-opacity"
                      >
                        {content}
                      </a>
                    ) : (
                      <div key={row.label}>{content}</div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    {label: 'Instagram', icon: Instagram, href: CONTACT_INFO.instagramHref, external: true},
                    {label: 'WhatsApp', icon: MessageCircle, href: CONTACT_INFO.whatsappHref, external: true},
                    {label: 'LinkedIn', icon: Linkedin, href: CONTACT_INFO.linkedinHref, external: true},
                    {label: 'GitHub', icon: Github, href: CONTACT_INFO.githubHref, external: true},
                  ].map((social) => {
                    const SocialIcon = social.icon;
                    return (
                      <motion.a
                        key={social.label}
                        href={social.href}
                        target={social.external ? '_blank' : undefined}
                        rel={social.external ? 'noopener noreferrer' : undefined}
                        whileHover={{y: -2}}
                        className={`inline-flex items-center gap-2 rounded-full border backdrop-blur-xl px-4 py-2 text-[12.5px] font-medium transition-colors ${
                          isLight
                            ? 'border-black/14 bg-white/75 text-[#151112] hover:border-[#dc1409]'
                            : 'border-white/18 bg-black/40 text-white/85 hover:border-[#ff4b3e]/70 hover:text-white'
                        }`}
                      >
                        <SocialIcon className="w-3.5 h-3.5 text-[#ef2317]" />
                        <span>{social.label}</span>
                      </motion.a>
                    );
                  })}
                </div>
              </div>

              {/* Right: Clean glassy contact form */}
              <div className="lg:col-span-7">
                <GlassCard
                  className="p-5 sm:p-10"
                  tilt={false}
                  scrollDirection="right"
                >
                  <div id="contact-form" className="mb-7">
                    <p className="font-subtitle text-[10.5px] tracking-[0.24em] uppercase text-[#ef2317] font-semibold">
                      Direct Inquiry
                    </p>
                    <h3
                      className={`font-heading text-[28px] sm:text-[34px] uppercase tracking-[0.03em] mt-1 ${fg}`}
                    >
                      CONTACT ME
                    </h3>
                  </div>

                  {submitted ? (
                    <motion.div
                      initial={{opacity: 0, scale: 0.97}}
                      animate={{opacity: 1, scale: 1}}
                      className="rounded-xl border border-[#ef2317]/35 bg-[#dc1409]/10 p-8 text-center space-y-3"
                    >
                      <CheckCircle2 className="w-10 h-10 text-[#ef2317] mx-auto" />
                      <h4 className={`text-[20px] font-semibold ${fg}`}>
                        Ready to Send!
                      </h4>
                      <p className={`text-[14px] max-w-md mx-auto ${soft}`}>
                        Your email client has been prepared with your project
                        brief addressed to Chiranjeevi C. L.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className={`mt-2 inline-flex items-center gap-2 rounded-full border px-5 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                          isLight
                            ? 'border-black/20 bg-black text-white hover:bg-[#dc1409] hover:border-[#dc1409]'
                            : 'border-white/20 bg-white/10 text-white hover:bg-white hover:text-black'
                        }`}
                      >
                        Send Another Message
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleFormSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="contact-full-name"
                            className={`font-subtitle block text-[10.5px] tracking-[0.18em] uppercase mb-2 ${mute}`}
                          >
                            Full Name *
                          </label>
                          <input
                            id="contact-full-name"
                            type="text"
                            required
                            value={formState.fullName}
                            onChange={(e) =>
                              setFormState((s) => ({
                                ...s,
                                fullName: e.target.value,
                              }))
                            }
                            placeholder="Enter your full name"
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact-email"
                            className={`font-subtitle block text-[10.5px] tracking-[0.18em] uppercase mb-2 ${mute}`}
                          >
                            Email Address *
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            value={formState.email}
                            onChange={(e) =>
                              setFormState((s) => ({
                                ...s,
                                email: e.target.value,
                              }))
                            }
                            placeholder="you@company.com"
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="contact-phone"
                            className={`font-subtitle block text-[10.5px] tracking-[0.18em] uppercase mb-2 ${mute}`}
                          >
                            Phone Number
                          </label>
                          <input
                            id="contact-phone"
                            type="tel"
                            value={formState.phone}
                            onChange={(e) =>
                              setFormState((s) => ({
                                ...s,
                                phone: e.target.value,
                              }))
                            }
                            placeholder="+91 XXXXX XXXXX"
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact-service"
                            className={`font-subtitle block text-[10.5px] tracking-[0.18em] uppercase mb-2 ${mute}`}
                          >
                            Service Required
                          </label>
                          <select
                            id="contact-service"
                            value={formState.service}
                            onChange={(e) =>
                              setFormState((s) => ({
                                ...s,
                                service: e.target.value,
                              }))
                            }
                            className={
                              isLight
                                ? 'w-full rounded-xl border border-black/12 bg-white px-3.5 sm:px-4 py-3 text-[16px] sm:text-[14px] text-[#151112] outline-none focus:border-[#dc1409] transition-colors'
                                : 'w-full rounded-xl border border-white/12 bg-[#140e0f] px-3.5 sm:px-4 py-3 text-[16px] sm:text-[14px] text-white outline-none focus:border-[#ef2317] transition-colors'
                            }
                          >
                            {SERVICES.map((s) => (
                              <option key={s.number} value={s.title}>
                                {s.title}
                              </option>
                            ))}
                            <option value="Business Strategy & Complete Growth">
                              Business Strategy &amp; Complete Growth
                            </option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-details"
                          className={`font-subtitle block text-[10.5px] tracking-[0.18em] uppercase mb-2 ${mute}`}
                        >
                          Project Details *
                        </label>
                        <textarea
                          id="contact-details"
                          rows={4}
                          required
                          value={formState.details}
                          onChange={(e) =>
                            setFormState((s) => ({
                              ...s,
                              details: e.target.value,
                            }))
                          }
                          placeholder="Share your goals, scope, timeline, or idea..."
                          className={`${inputCls} resize-none`}
                        />
                      </div>

                      <motion.button
                        type="submit"
                        whileHover={{scale: 1.008}}
                        whileTap={{scale: 0.992}}
                        className={`w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#dc1409] px-6 py-3.5 text-[14.5px] font-semibold text-white shadow-[0_12px_30px_rgba(220,20,9,0.3)] transition-colors cursor-pointer ${
                          isLight
                            ? 'hover:bg-[#151112] hover:text-white'
                            : 'hover:bg-white hover:text-black'
                        }`}
                      >
                        <span>Send Message</span>
                        <Send className="w-4 h-4" />
                      </motion.button>
                    </form>
                  )}
                </GlassCard>
              </div>
            </div>
          </section>

          {/* ======================== EXECUTIVE FOOTER ======================== */}
          <footer
            className={`mt-4 sm:mt-8 rounded-t-3xl border-t border-x backdrop-blur-2xl px-5 sm:px-10 pt-10 sm:pt-14 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:pb-14 transition-colors duration-300 ${
              isLight
                ? 'border-black/12 bg-white/80'
                : 'border-white/15 bg-black/45'
            }`}
          >
            <div
              className={`grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b ${
                isLight ? 'border-black/10' : 'border-white/[0.08]'
              }`}
            >
              <div className="md:col-span-6">
                <div
                  className={`font-heading text-[28px] sm:text-[32px] tracking-[0.04em] ${fg}`}
                >
                  CHIRANJEEVI C. L
                </div>
                <p className="font-subtitle mt-1.5 text-[10.5px] sm:text-[11px] tracking-[0.16em] uppercase text-[#ef2317]">
                  Software Engineer | Freelancer | Digital Marketer | Video
                  Editor | Entrepreneur
                </p>
                <p className={`mt-3 text-[14px] max-w-md ${soft}`}>
                  Building Digital Experiences. Creating Innovative Solutions.
                </p>
              </div>

              <div className="md:col-span-3">
                <p
                  className={`font-subtitle text-[10px] tracking-[0.22em] uppercase mb-3 ${mute}`}
                >
                  Navigation
                </p>
                <nav
                  aria-label="Footer navigation"
                  className={`flex flex-wrap md:flex-col gap-x-4 gap-y-2 text-[13.5px] ${soft}`}
                >
                  {[
                    {label: 'Home', href: '#home'},
                    {label: 'About', href: '#about'},
                    {label: 'Services', href: '#services'},
                    {label: 'Projects', href: '#projects'},
                    {label: 'Skills', href: '#skills'},
                    {label: 'Experience', href: '#experience'},
                    {label: 'Contact', href: '#contact'},
                  ].map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      className="hover:text-[#ef2317] transition-colors"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="md:col-span-3 flex flex-col justify-between gap-6">
                <div>
                  <p
                    className={`font-subtitle text-[10px] tracking-[0.22em] uppercase mb-3 ${mute}`}
                  >
                    Connect
                  </p>
                  <div
                    className={`flex flex-wrap md:flex-col gap-x-4 gap-y-2 text-[13.5px] ${soft}`}
                  >
                    {[
                      {label: CONTACT_INFO.phoneLabel, href: CONTACT_INFO.phoneHref, external: false},
                      {label: `Instagram (${CONTACT_INFO.instagramHandle})`, href: CONTACT_INFO.instagramHref, external: true},
                      {label: 'WhatsApp', href: CONTACT_INFO.whatsappHref, external: true},
                      {label: 'LinkedIn', href: CONTACT_INFO.linkedinHref, external: true},
                      {label: 'GitHub', href: CONTACT_INFO.githubHref, external: true},
                    ].map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target={social.external ? '_blank' : undefined}
                        rel={social.external ? 'noopener noreferrer' : undefined}
                        className="hover:text-[#ef2317] transition-colors"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
                  className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    isLight
                      ? 'border-black/15 bg-black/[0.03] text-[#151112]/80 hover:border-[#dc1409] hover:text-[#151112]'
                      : 'border-white/15 bg-white/[0.03] text-white/75 hover:border-[#ef2317] hover:text-white'
                  }`}
                >
                  <span>Back to Top</span>
                  <ArrowUp className="w-3.5 h-3.5 text-[#ef2317]" />
                </button>
              </div>
            </div>

            <div
              className={`pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] ${mute}`}
            >
              <p>© 2026 Chiranjeevi C. L. All Rights Reserved.</p>
              <p>Designed, Developed &amp; Maintained by Chiranjeevi C. L.</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
