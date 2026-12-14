import {type ReactNode, useRef, useState} from 'react';
import {motion, useScroll, useSpring, useTransform} from 'motion/react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  tilt?: boolean;
  /** Subtle directional scroll-linked convergence */
  scrollDirection?: 'up' | 'left' | 'right';
}

export function GlassCard({
  children,
  className = '',
  glowColor = 'rgba(225, 29, 15, 0.16)',
  tilt = true,
  scrollDirection = 'up',
}: GlassCardProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [cursor, setCursor] = useState({x: 50, y: 50, active: false});
  const [rotation, setRotation] = useState({x: 0, y: 0});

  // Critically-damped smooth scroll-driven glide (scrubs forward & reverse seamlessly)
  const {scrollYProgress} = useScroll({
    target: outerRef,
    offset: ['start 96%', 'start 66%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 28,
    mass: 0.45,
  });

  const y = useTransform(smoothProgress, [0, 1], [34, 0]);
  const xStart =
    scrollDirection === 'left' ? -14 : scrollDirection === 'right' ? 14 : 0;
  const x = useTransform(smoothProgress, [0, 1], [xStart, 0]);
  const scale = useTransform(smoothProgress, [0, 1], [0.968, 1]);
  const opacity = useTransform(smoothProgress, [0, 0.85, 1], [0.22, 0.96, 1]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const xPct = (px / rect.width) * 100;
    const yPct = (py / rect.height) * 100;

    setCursor({x: xPct, y: yPct, active: true});

    if (tilt) {
      const rotY = (px / rect.width - 0.5) * 3.5;
      const rotX = -(py / rect.height - 0.5) * 3.5;
      setRotation({x: rotX, y: rotY});
    }
  };

  const handleMouseLeave = () => {
    setCursor((prev) => ({...prev, active: false}));
    setRotation({x: 0, y: 0});
  };

  return (
    <motion.div
      ref={outerRef}
      style={{x, y, scale, opacity}}
      className="will-change-transform h-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: tilt
            ? `perspective(1100px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`
            : undefined,
          transition: cursor.active
            ? 'transform 160ms ease-out, border-color 300ms ease, background-color 300ms ease'
            : 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms ease, background-color 300ms ease',
          backgroundColor: 'var(--site-glass)',
          borderColor: 'var(--site-line)',
          boxShadow: 'var(--site-shadow)',
        }}
        className={`group relative h-full overflow-hidden rounded-2xl border backdrop-blur-xl ${className}`}
      >
        {/* Subtle cursor-tracking glassy spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: cursor.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${cursor.x}% ${cursor.y}%, ${glowColor}, transparent 65%)`,
          }}
        />
        {/* Clean top glass specular hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </motion.div>
  );
}
