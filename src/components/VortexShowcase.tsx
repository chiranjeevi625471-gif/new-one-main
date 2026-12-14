import {useCallback, useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import portraitPoseUrl from '../assets/portrait-pose.png';
import {CONTACT_INFO} from '../data/portfolioData';
import {
  VORTEX_CAMPAIGNS,
  VORTEX_SECTION_STARTS,
  type VortexCampaign,
  type VortexSection,
} from '../data/vortexData';
import {renderCardCanvas} from '../utils/vortexCardArt';
import {VortexDetailModal} from './VortexDetailModal';

const CARD_COUNT = VORTEX_CAMPAIGNS.length;
const CARD_W = 2.5;
const CARD_H = 1.5625;
const CARD_SEG_X = 40;

interface RigConfig {
  axisX: number;
  axisY: number;
  r: number;
  step: number;
  dz: number;
  z0: number;
  tilt: number;
  theta0: number;
  dir: number;
  fov: number;
}

const WIDE_RIG: RigConfig = {
  axisX: 1.6,
  axisY: -0.45,
  r: 2.8,
  step: 0.8,
  dz: 1.35,
  z0: -5.4,
  tilt: 0.86,
  theta0: 2.75,
  dir: -1,
  fov: 50,
};

const TALL_RIG: RigConfig = {
  axisX: 0.05,
  axisY: 0.28,
  r: 2.0,
  step: 0.82,
  dz: 1.4,
  z0: -7.1,
  tilt: 0.94,
  theta0: 1.95,
  dir: -1,
  fov: 62,
};

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Parse a hex colour into raw 0..1 RGB without sRGB-to-linear conversion so
 * LinearSRGBColorSpace WebGL output matches CSS colours pixel-for-pixel.
 */
function hexToRawColor(hex: string): THREE.Color {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const c = new THREE.Color();
  c.r = r;
  c.g = g;
  c.b = b;
  return c;
}

const DARK_STAGE_COLOR = hexToRawColor('#0d0809');
const LIGHT_STAGE_COLOR = hexToRawColor('#f5f3f2');
const DARK_LIT_COLOR = new THREE.Color(1, 0.96, 0.95);
const LIGHT_LIT_COLOR = new THREE.Color(1, 1, 1);

const BG_VERT = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const BG_FRAG = /* glsl */ `
  precision highp float;
  uniform vec2 uRes;
  uniform vec2 uCore;
  uniform vec3 uStage;
  uniform vec3 uAccent;
  uniform float uSpin;
  uniform float uDisp;
  uniform float uTravel;
  uniform float uOpen;
  uniform float uLight;
  uniform float uTime;

  void main() {
    vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (gl_FragCoord.xy - uCore) / max(uRes.y, 1.0);
    float r = length(p);

    float vignette = smoothstep(1.35, 0.15, length((uv - 0.5) * vec2(aspect, 1.0)));

    float ringWave = 1.0 - abs(fract(log(r + 0.001) * 2.4 - uTravel) - 0.5) * 2.0;
    float rings = pow(max(ringWave, 0.0), 22.0) * smoothstep(0.14, 0.42, r) * exp(-1.1 * r);

    // Soft studio backlight behind the central portrait (replaces blinding core bulb)
    float halo = exp(-3.6 * r);
    vec3 tint = mix(vec3(0.95, 0.25, 0.22), uAccent, 0.65);

    vec3 darkCol = uStage * mix(0.48, 1.0, vignette)
      + tint * (halo * 0.16)
      + vec3(1.0) * rings * 0.032;
    darkCol *= (1.0 - uOpen * 0.6);

    vec3 lightCol = uStage * mix(0.9, 1.0, vignette);
    lightCol = mix(lightCol, mix(vec3(1.0), uAccent, 0.18), halo * 0.22);
    lightCol -= vec3(0.02) * rings;
    lightCol = mix(lightCol, vec3(0.955, 0.95, 0.94), uOpen * 0.55);

    vec3 col = mix(darkCol, lightCol, uLight);

    float seed = dot(gl_FragCoord.xy + fract(uTime * 19.37) * 256.0, vec2(12.9898, 78.233));
    float noise = fract(sin(seed) * 43758.5453) - 0.5;
    float grainAmp = mix(0.035, 0.024, uLight);
    col += noise * grainAmp;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PERSON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PERSON_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uPortrait;
  uniform vec3 uAccent;
  uniform vec3 uStage;
  uniform float uReady;
  uniform float uOpen;
  uniform float uLight;

  varying vec2 vUv;

  void main() {
    if (uReady < 0.5) discard;

    vec4 tex = texture2D(uPortrait, vUv);
    if (tex.a < 0.015) discard;

    // Soft studio blend along lower torso and outer shoulder edges
    float bottomFade = smoothstep(0.0, 0.28, vUv.y);
    float sideFade = smoothstep(0.0, 0.07, vUv.x) * smoothstep(1.0, 0.93, vUv.x);
    float alpha = tex.a * bottomFade * sideFade;
    if (alpha < 0.015) discard;

    vec3 col = tex.rgb;

    // Subtle studio rim glow along outer hair silhouette tinted by active card
    float edgeBand = smoothstep(0.05, 0.7, tex.a) * (1.0 - smoothstep(0.7, 0.99, tex.a));
    vec3 rimTint = mix(vec3(1.0, 0.94, 0.92), uAccent, 0.55);
    col += rimTint * edgeBand * mix(0.2, 0.08, uLight);

    // Blend lower torso gently into stage colour & dim cleanly when a Case Study opens
    col = mix(uStage, col, smoothstep(0.0, 0.34, vUv.y));
    float dim = 1.0 - uOpen * 0.68;
    col = mix(uStage, col, dim);

    gl_FragColor = vec4(col, alpha * dim);
  }
`;

const CARD_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vLocal;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vLocal = (uv - 0.5) * vec2(2.5, 1.5625);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CARD_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform vec3 uCardColor;
  uniform vec3 uStage;
  uniform vec3 uLit;
  uniform vec3 uCoreWorld;
  uniform float uAlpha;
  uniform float uFog;
  uniform float uHover;
  uniform float uGlint;

  varying vec2 vUv;
  varying vec2 vLocal;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec2 halfSize = vec2(1.25, 0.78125);
    float radius = 0.085;
    vec2 q = abs(vLocal) - (halfSize - vec2(radius));
    float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    float aa = max(fwidth(dist) * 1.2, 0.001);
    float coverage = 1.0 - smoothstep(-aa, aa, dist);
    if (coverage < 0.002) discard;

    vec3 col = gl_FrontFacing ? texture2D(uMap, vUv).rgb : uCardColor * 0.58;
    vec3 N = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uCoreWorld - vWorldPos);

    float facing = clamp(dot(N, V), 0.0, 1.0);
    float lambert = clamp(dot(N, L), 0.0, 1.0);
    float edgeGlow = smoothstep(-0.05, 0.0, dist);
    float fresnel = pow(1.0 - facing, 3.0);

    col *= (0.84 + 0.16 * facing);
    col += uLit * (edgeGlow * 0.3 + fresnel * 0.22) * (0.35 + lambert);

    if (uGlint > -0.4 && uGlint < 1.6) {
      float g = vUv.x * 0.85 + vUv.y * 0.4 - uGlint;
      col += uLit * 0.2 * exp(-60.0 * g * g);
    }

    col += uHover * 0.035;
    col = mix(col, uStage, clamp(uFog, 0.0, 1.0));
    gl_FragColor = vec4(col, coverage * uAlpha);
  }
`;

function parseStatValue(raw: string): {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
} | null {
  const match = raw.match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numStr, suffix] = match;
  const dotIdx = numStr.indexOf('.');
  return {
    prefix,
    target: parseFloat(numStr),
    decimals: dotIdx >= 0 ? numStr.length - dotIdx - 1 : 0,
    suffix,
  };
}

function CountUpStat({
  value,
  active,
  triggerKey,
  reducedMotion,
}: {
  value: string;
  active: boolean;
  triggerKey: string;
  reducedMotion: boolean;
}) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!active) return;
    const parsed = parseStatValue(value);
    if (!parsed || reducedMotion) {
      setDisplay(value);
      return;
    }

    setDisplay(
      `${parsed.prefix}${(0).toFixed(parsed.decimals)}${parsed.suffix}`,
    );

    let rafId = 0;
    const startAt = performance.now() + 420;
    const duration = 900;

    const tick = (now: number) => {
      if (now < startAt) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const t = clamp((now - startAt) / duration, 0, 1);
      const current = parsed.target * easeOutCubic(t);
      setDisplay(
        `${parsed.prefix}${current.toFixed(parsed.decimals)}${parsed.suffix}`,
      );
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, active, triggerKey, reducedMotion]);

  return <>{display}</>;
}

interface CardRuntime {
  index: number;
  campaign: VortexCampaign;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  baseX: Float32Array;
  lastK: number;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  hover: number;
  glint: number;
  openProgress: number;
  openFrom: number;
  openTarget: number;
  openStartTime: number;
  openDuration: number;
  rollSign: number;
  alpha: number;
}

interface VortexShowcaseProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onPinnedChange?: (immersed: boolean) => void;
  onInquireService?: (serviceName: string) => void;
}

export function VortexShowcase({
  theme,
  onToggleTheme,
  onPinnedChange,
  onInquireService,
}: VortexShowcaseProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const casePanelRef = useRef<HTMLDivElement | null>(null);
  const indexListRef = useRef<HTMLDivElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const pillDotRef = useRef<HTMLSpanElement | null>(null);
  const pillBrandRef = useRef<HTMLSpanElement | null>(null);

  const [entered, setEntered] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [hintGone, setHintGone] = useState(false);
  const [openCaseIdx, setOpenCaseIdx] = useState<number | null>(null);
  const [renderedCaseIdx, setRenderedCaseIdx] = useState<number>(0);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [fallbackImgs, setFallbackImgs] = useState<string[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Refs synced to animation loop
  const themeRef = useRef<'dark' | 'light'>(theme);
  const openCaseRef = useRef<number | null>(null);
  const indexOpenRef = useRef(false);
  const contactOpenRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const isPinnedRef = useRef(false);
  const cardsRef = useRef<CardRuntime[]>([]);
  const dispRef = useRef(-5.5);
  const hintGoneRef = useRef(false);
  const currentIdxRef = useRef(0);
  const hasPlayedIntroRef = useRef(false);
  const dragStateRef = useRef({
    down: false,
    dragging: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    hoverIdx: -1,
  });

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    openCaseRef.current = openCaseIdx;
    if (openCaseIdx !== null) {
      setRenderedCaseIdx(openCaseIdx);
    }
  }, [openCaseIdx]);

  useEffect(() => {
    indexOpenRef.current = indexOpen;
  }, [indexOpen]);

  useEffect(() => {
    contactOpenRef.current = contactOpen;
  }, [contactOpen]);

  // Listen to prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      reducedMotionRef.current = mq.matches;
      setReducedMotion(mq.matches);
      if (mq.matches && dispRef.current < 0) {
        dispRef.current = 0;
      }
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  const getScrollProgress = useCallback(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin) return 0;
    const rect = root.getBoundingClientRect();
    const runway = Math.max(1, root.offsetHeight - pin.offsetHeight * 2);
    return clamp(-rect.top / runway, 0, 1) * (CARD_COUNT - 1);
  }, []);

  const scrollToCard = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const root = rootRef.current;
      const pin = pinRef.current;
      if (!root || !pin) return;
      const clamped = clamp(Math.round(index), 0, CARD_COUNT - 1);
      const runway = Math.max(1, root.offsetHeight - pin.offsetHeight * 2);
      const rootTop = root.getBoundingClientRect().top + window.scrollY;
      const targetY = rootTop + (clamped / (CARD_COUNT - 1)) * runway;
      window.scrollTo({top: targetY, behavior});
    },
    [],
  );

  const triggerCardFlight = useCallback((idx: number, target: 0 | 1) => {
    const card = cardsRef.current[idx];
    if (!card) return;
    card.openFrom = card.openProgress;
    card.openTarget = target;
    card.openStartTime = performance.now();
    card.openDuration = reducedMotionRef.current
      ? 320
      : target === 1
        ? 950
        : 850;
    if (target === 1) {
      card.rollSign = Math.random() < 0.5 ? -1 : 1;
    }
  }, []);

  const openCase = useCallback(
    (idx: number) => {
      const clamped = ((idx % CARD_COUNT) + CARD_COUNT) % CARD_COUNT;
      const prev = openCaseRef.current;
      if (prev !== null && prev !== clamped) {
        triggerCardFlight(prev, 0);
      }
      setIndexOpen(false);
      setContactOpen(false);
      setOpenCaseIdx(clamped);
      scrollToCard(clamped, 'instant' as ScrollBehavior);
      triggerCardFlight(clamped, 1);
    },
    [scrollToCard, triggerCardFlight],
  );

  const closeCase = useCallback(() => {
    const prev = openCaseRef.current;
    if (prev !== null) {
      triggerCardFlight(prev, 0);
    }
    setDetailModalOpen(false);
    setOpenCaseIdx(null);
  }, [triggerCardFlight]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      window.location.href = `mailto:${CONTACT_INFO.email}`;
    }
  }, []);

  // Notify parent when Vortex is pinned / modal active so global Navbar hides cleanly
  useEffect(() => {
    const updateImmersion = () => {
      const root = rootRef.current;
      const pin = pinRef.current;
      if (!root || !pin) return;
      const rect = root.getBoundingClientRect();
      const runway = Math.max(1, root.offsetHeight - pin.offsetHeight * 2);
      const scrolledIn = -rect.top;
      const pinned =
        scrolledIn >= -4 && scrolledIn <= runway + pin.offsetHeight * 0.18;
      isPinnedRef.current = pinned;
      onPinnedChange?.(pinned || openCaseRef.current !== null || indexOpenRef.current);
    };

    updateImmersion();
    window.addEventListener('scroll', updateImmersion, {passive: true});
    window.addEventListener('resize', updateImmersion, {passive: true});
    return () => {
      window.removeEventListener('scroll', updateImmersion);
      window.removeEventListener('resize', updateImmersion);
    };
  }, [onPinnedChange, openCaseIdx, indexOpen]);

  // Global keyboard shortcuts (Escape + case prev/next arrows)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openCaseRef.current !== null) {
          closeCase();
        }
        if (indexOpenRef.current) setIndexOpen(false);
        if (contactOpenRef.current) setContactOpen(false);
        return;
      }

      if (openCaseRef.current !== null) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          openCase(openCaseRef.current + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          openCase(openCaseRef.current - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeCase, openCase]);

  // Lock wheel / touchmove outside case panel or index list when open
  useEffect(() => {
    if (openCaseIdx === null && !indexOpen) return;

    const blockScroll = (e: Event) => {
      if (detailModalOpen) return;
      const target = e.target as Node | null;
      if (
        (openCaseIdx !== null &&
          casePanelRef.current &&
          target &&
          casePanelRef.current.contains(target)) ||
        (indexOpen &&
          indexListRef.current &&
          target &&
          indexListRef.current.contains(target))
      ) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener('wheel', blockScroll, {passive: false});
    window.addEventListener('touchmove', blockScroll, {passive: false});
    return () => {
      window.removeEventListener('wheel', blockScroll);
      window.removeEventListener('touchmove', blockScroll);
    };
  }, [openCaseIdx, indexOpen, detailModalOpen]);

  // Lock body scroll cleanly while the full-detail modal is open
  useEffect(() => {
    if (!detailModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [detailModalOpen]);

  // Scroll snapping (170 ms after last scroll while pinned on screen)
  useEffect(() => {
    let timer: number | undefined;
    const onScroll = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (
          !isPinnedRef.current ||
          openCaseRef.current !== null ||
          indexOpenRef.current ||
          dragStateRef.current.dragging
        ) {
          return;
        }
        const p = getScrollProgress();
        // Do not yank user if they are right at entry/exit edges of the Vortex section
        if (p <= 0.01 || p >= CARD_COUNT - 1 - 0.01) return;
        const nearest = Math.round(p);
        if (Math.abs(p - nearest) > 0.01) {
          scrollToCard(nearest, 'smooth');
        }
      }, 170);
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [getScrollProgress, scrollToCard]);

  // Close Contact popup on outside click
  useEffect(() => {
    if (!contactOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.vx-contact-wrap')) return;
      setContactOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [contactOpen]);

  // Three.js WebGL Engine
  useEffect(() => {
    const stageEl = stageRef.current;
    const rootEl = rootRef.current;
    const pinEl = pinRef.current;
    if (!stageEl || !rootEl || !pinEl) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      const urls = VORTEX_CAMPAIGNS.map((c) => {
        const cvs = document.createElement('canvas');
        renderCardCanvas(cvs, c);
        return cvs.toDataURL('image/png');
      });
      setFallbackImgs(urls);
      return;
    }

    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(
      themeRef.current === 'light' ? LIGHT_STAGE_COLOR : DARK_STAGE_COLOR,
      1,
    );
    stageEl.innerHTML = '';
    stageEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 120);
    camera.position.set(0, 0, 0);

    // Background full-screen triangle
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]),
        3,
      ),
    );
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: {value: new THREE.Vector2(1, 1)},
        uCore: {value: new THREE.Vector2(0.5, 0.5)},
        uStage: {
          value: (themeRef.current === 'light'
            ? LIGHT_STAGE_COLOR
            : DARK_STAGE_COLOR
          ).clone(),
        },
        uAccent: {value: hexToRawColor(VORTEX_CAMPAIGNS[0].color)},
        uSpin: {value: 0},
        uDisp: {value: 0},
        uTravel: {value: 0},
        uOpen: {value: 0},
        uLight: {value: themeRef.current === 'light' ? 1 : 0},
        uTime: {value: 0},
      },
    });
    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.frustumCulled = false;
    bgMesh.renderOrder = -1000;
    scene.add(bgMesh);

    // Central 3D single-pose portrait plane (static pose, no person movement)
    // Native image aspect: 842 x 867
    const PERSON_PLANE_W = 4.65;
    const PERSON_PLANE_H = 4.65 * (867 / 842);
    const personGeo = new THREE.PlaneGeometry(PERSON_PLANE_W, PERSON_PLANE_H);
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    let disposed = false;

    const personMat = new THREE.ShaderMaterial({
      vertexShader: PERSON_VERT,
      fragmentShader: PERSON_FRAG,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      uniforms: {
        uPortrait: {value: null},
        uAccent: {value: hexToRawColor(VORTEX_CAMPAIGNS[0].color)},
        uStage: {
          value: (themeRef.current === 'light'
            ? LIGHT_STAGE_COLOR
            : DARK_STAGE_COLOR
          ).clone(),
        },
        uReady: {value: 0},
        uOpen: {value: 0},
        uLight: {value: themeRef.current === 'light' ? 1 : 0},
      },
    });

    const personMesh = new THREE.Mesh(personGeo, personMat);
    scene.add(personMesh);

    const textureLoader = new THREE.TextureLoader();
    const portraitTexture = textureLoader.load(portraitPoseUrl, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.NoColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      personMat.uniforms.uPortrait.value = tex;
      personMat.uniforms.uReady.value = 1;
    });

    const cardRuntimes: CardRuntime[] = VORTEX_CAMPAIGNS.map((campaign, idx) => {
      const canvas = document.createElement('canvas');
      renderCardCanvas(canvas, campaign);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.NoColorSpace;
      texture.anisotropy = maxAniso;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true;
      texture.needsUpdate = true;

      const geo = new THREE.PlaneGeometry(CARD_W, CARD_H, CARD_SEG_X, 1);
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const baseX = new Float32Array(posAttr.count);
      for (let i = 0; i < posAttr.count; i++) {
        baseX[i] = posAttr.getX(i);
      }

      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERT,
        fragmentShader: CARD_FRAG,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: true,
        uniforms: {
          uMap: {value: texture},
          uCardColor: {value: hexToRawColor(campaign.color)},
          uStage: {
            value: (themeRef.current === 'light'
              ? LIGHT_STAGE_COLOR
              : DARK_STAGE_COLOR
            ).clone(),
          },
          uLit: {
            value: (themeRef.current === 'light'
              ? LIGHT_LIT_COLOR
              : DARK_LIT_COLOR
            ).clone(),
          },
          uCoreWorld: {value: new THREE.Vector3(1.6, -0.45, -21.6)},
          uAlpha: {value: 1},
          uFog: {value: 0},
          uHover: {value: 0},
          uGlint: {value: 2.0},
        },
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.cardIndex = idx;
      scene.add(mesh);

      return {
        index: idx,
        campaign,
        mesh,
        baseX,
        lastK: -1,
        canvas,
        texture,
        hover: 0,
        glint: 2.0,
        openProgress: 0,
        openFrom: 0,
        openTarget: 0,
        openStartTime: 0,
        openDuration: 950,
        rollSign: 1,
        alpha: 1,
      };
    });
    cardsRef.current = cardRuntimes;

    // Redraw card art once Anybody Variable font weights are ready
    if (document.fonts && typeof document.fonts.load === 'function') {
      Promise.allSettled([
        document.fonts.load('800 64px "Anybody"'),
        document.fonts.load('900 100px "Anybody"'),
      ]).then(() => {
        if (disposed) return;
        for (const rt of cardRuntimes) {
          renderCardCanvas(rt.canvas, rt.campaign);
          rt.texture.needsUpdate = true;
        }
      });
    }

    // Resize handling
    let stageW = 1;
    let stageH = 1;
    let currentRig: RigConfig = WIDE_RIG;

    const resize = () => {
      const rect = stageEl.getBoundingClientRect();
      stageW = Math.max(1, Math.round(rect.width));
      stageH = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(dpr);
      renderer.setSize(stageW, stageH, false);
      const aspect = stageW / stageH;
      currentRig = aspect < 0.85 ? TALL_RIG : WIDE_RIG;
      camera.fov = currentRig.fov;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      bgMat.uniforms.uRes.value.set(stageW * dpr, stageH * dpr);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(stageEl);

    // Motion & pointer state
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const pointerNdc = new THREE.Vector2(0, 0);
    const pointerClient = {x: -999, y: -999, inside: false};
    const pillPos = {x: -999, y: -999, scale: 0.6};
    const look = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const accentColor = hexToRawColor(VORTEX_CAMPAIGNS[0].color);
    const targetAccent = new THREE.Color();
    const stageColorLive = (
      themeRef.current === 'light' ? LIGHT_STAGE_COLOR : DARK_STAGE_COLOR
    ).clone();
    let lightBlend = themeRef.current === 'light' ? 1 : 0;

    let warp = 0;
    let spin = 0;
    let openAmount = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let inView = false;
    let tabVisible = !document.hidden;
    let rafId = 0;

    // Reusable math temporaries
    const worldUp = new THREE.Vector3(0, 1, 0);
    const vN = new THREE.Vector3();
    const vUp = new THREE.Vector3();
    const vRight = new THREE.Vector3();
    const rotMat = new THREE.Matrix4();
    const spiralPos = new THREE.Vector3();
    const spiralQuat = new THREE.Quaternion();
    const targetPos = new THREE.Vector3();
    const targetQuat = new THREE.Quaternion();
    const tiltEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    const tiltQuat = new THREE.Quaternion();
    const rollQuat = new THREE.Quaternion();
    const zAxis = new THREE.Vector3(0, 0, 1);
    const coreWorld = new THREE.Vector3();
    const coreProj = new THREE.Vector3();
    const toAxis = new THREE.Vector2();

    const bendGeometry = (rt: CardRuntime, k: number) => {
      if (Math.abs(k - rt.lastK) < 1e-4) return;
      rt.lastK = k;
      const geo = rt.mesh.geometry;
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const norm = geo.attributes.normal as THREE.BufferAttribute;
      const baseX = rt.baseX;
      const count = pos.count;

      if (k < 1e-4) {
        for (let i = 0; i < count; i++) {
          pos.setX(i, baseX[i]);
          pos.setZ(i, 0);
          norm.setXYZ(i, 0, 0, 1);
        }
      } else {
        const invK = 1 / k;
        for (let i = 0; i < count; i++) {
          const x = baseX[i];
          const a = x * k;
          const s = Math.sin(a);
          const c = Math.cos(a);
          pos.setX(i, s * invK);
          pos.setZ(i, (1 - c) * invK);
          norm.setXYZ(i, -s, 0, c);
        }
      }
      pos.needsUpdate = true;
      norm.needsUpdate = true;
      geo.computeBoundingSphere();
    };

    const computeSlotTargetWorld = (out: THREE.Vector3) => {
      const slotEl = slotRef.current;
      if (!slotEl) {
        out.set(-1.3, 0, -4.5);
        return;
      }
      const sRect = slotEl.getBoundingClientRect();
      const stRect = stageEl.getBoundingClientRect();
      if (sRect.width < 10 || sRect.height < 10 || stRect.width < 10) {
        out.set(-1.3, 0, -4.5);
        return;
      }
      const F = Math.max(40, Math.min(sRect.width, sRect.height * 1.6));
      const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov) * 0.5);
      const D = (CARD_W * stRect.height) / (2 * F * halfTan);

      const cx = sRect.left - stRect.left + sRect.width * 0.5;
      const cy = sRect.top - stRect.top + sRect.height * 0.5;
      const ndcX = (cx / stRect.width) * 2 - 1;
      const ndcY = -((cy / stRect.height) * 2 - 1);

      const aspect = stRect.width / stRect.height;
      out.set(ndcX * D * halfTan * aspect, ndcY * D * halfTan, -D);
      out.applyMatrix4(camera.matrixWorld);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = pinEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      pointerNdc.set(clamp(nx, -1, 1), clamp(ny, -1, 1));
      pointerClient.x = e.clientX;
      pointerClient.y = e.clientY;
      pointerClient.inside = true;

      if (dragStateRef.current.down) {
        const dx = e.clientX - dragStateRef.current.lastX;
        const dy = e.clientY - dragStateRef.current.lastY;
        const totalDist = Math.hypot(
          e.clientX - dragStateRef.current.startX,
          e.clientY - dragStateRef.current.startY,
        );
        dragStateRef.current.lastX = e.clientX;
        dragStateRef.current.lastY = e.clientY;
        const threshold = e.pointerType === 'touch' ? 12 : 5;
        if (totalDist > threshold) {
          dragStateRef.current.dragging = true;
          // Let native touch vertical momentum scrolling handle touch devices cleanly;
          // only manually drive window.scrollBy for mouse drag or deliberate horizontal swipe.
          if (e.pointerType === 'mouse') {
            stageEl.setAttribute('data-drag', 'true');
            window.scrollBy({
              top: -(dy * 2.2 + dx * 1.4),
              left: 0,
              behavior: 'instant' as ScrollBehavior,
            });
          } else if (Math.abs(dx) > Math.abs(dy) * 1.35) {
            window.scrollBy({
              top: -(dx * 1.5),
              left: 0,
              behavior: 'instant' as ScrollBehavior,
            });
          }
        }
      }
    };

    const onPointerLeave = () => {
      pointerNdc.set(0, 0);
      pointerClient.inside = false;
      dragStateRef.current.hoverIdx = -1;
      stageEl.removeAttribute('data-hover');
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (openCaseRef.current !== null || indexOpenRef.current) return;
      dragStateRef.current.down = true;
      dragStateRef.current.dragging = false;
      dragStateRef.current.startX = e.clientX;
      dragStateRef.current.startY = e.clientY;
      dragStateRef.current.lastX = e.clientX;
      dragStateRef.current.lastY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasDown = dragStateRef.current.down;
      const wasDragging = dragStateRef.current.dragging;
      dragStateRef.current.down = false;
      dragStateRef.current.dragging = false;
      stageEl.removeAttribute('data-drag');

      if (!wasDown || wasDragging) return;
      if (openCaseRef.current !== null || indexOpenRef.current) return;

      // Raycast against cards with alpha > 0.35 on click
      const rect = stageEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const pickables = cardRuntimes
        .filter((c) => c.alpha > 0.35 && c.mesh.visible)
        .map((c) => c.mesh);
      const hits = raycaster.intersectObjects(pickables, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.cardIndex as number;
        openCase(hitIdx);
      }
    };

    pinEl.addEventListener('pointermove', onPointerMove, {passive: true});
    pinEl.addEventListener('pointerleave', onPointerLeave, {passive: true});
    stageEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    // IntersectionObserver + visibilitychange to pause render loop off-screen
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = entry.isIntersecting;
        if (inView && !hasPlayedIntroRef.current) {
          hasPlayedIntroRef.current = true;
          setEntered(true);
          dispRef.current = reducedMotionRef.current ? getScrollProgress() : -5.5;
        }
        if (inView && tabVisible && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(loop);
        }
      },
      {threshold: 0.01},
    );
    io.observe(rootEl);

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (inView && tabVisible && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const loop = (now: number) => {
      if (disposed || !inView || !tabVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(loop);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const reduced = reducedMotionRef.current;
      const isLight = themeRef.current === 'light';
      const targetP = getScrollProgress();

      // Hint fades out permanently once scroll progress passes 0.05
      if (!hintGoneRef.current && targetP > 0.05) {
        hintGoneRef.current = true;
        setHintGone(true);
      }

      // Exponential motion state
      const prevDisp = dispRef.current;
      const dispRate = reduced ? 40 : 6;
      dispRef.current += (targetP - dispRef.current) * (1 - Math.exp(-dispRate * dt));
      const disp = dispRef.current;

      const vel = (disp - prevDisp) / dt;
      const warpTarget = reduced ? 0 : clamp(Math.abs(vel) * 0.32, 0, 1.3);
      warp += (warpTarget - warp) * (1 - Math.exp(-5 * dt));

      const hasOpenCase = openCaseRef.current !== null;
      openAmount += ((hasOpenCase ? 1 : 0) - openAmount) * (1 - Math.exp(-5 * dt));

      if (!reduced) {
        spin += dt * 0.03 * (1 - openAmount * 0.7);
      }
      const travel = reduced ? disp * 0.5 : disp * 0.5 + elapsed * 0.04;

      // Pointer parallax
      const lookTargetX = reduced ? 0 : pointerNdc.x;
      const lookTargetY = reduced ? 0 : pointerNdc.y;
      const lookEase = 1 - Math.exp(-3 * dt);
      look.x += (lookTargetX - look.x) * lookEase;
      look.y += (lookTargetY - look.y) * lookEase;
      camera.rotation.set(look.y * 0.035, -look.x * 0.05, 0, 'YXZ');
      camera.updateMatrixWorld();

      // Current displayed index
      const dispIdx = clamp(Math.round(disp), 0, CARD_COUNT - 1);
      if (dispIdx !== currentIdxRef.current) {
        currentIdxRef.current = dispIdx;
        setCurrentIdx(dispIdx);
      }

      // Update progress meter bar directly at 60fps
      if (barFillRef.current) {
        const frac = clamp(disp / (CARD_COUNT - 1), 0, 1);
        const isMobile = window.innerWidth <= 760;
        barFillRef.current.style.transform = isMobile
          ? `scaleX(${frac})`
          : `scaleY(${frac})`;
      }

      // Theme & Accent colour easing
      const targetStage = isLight ? LIGHT_STAGE_COLOR : DARK_STAGE_COLOR;
      const colorEase = 1 - Math.exp(-6 * dt);
      stageColorLive.lerp(targetStage, colorEase);
      lightBlend += ((isLight ? 1 : 0) - lightBlend) * colorEase;
      renderer.setClearColor(stageColorLive, 1);

      const accentIdx =
        openCaseRef.current !== null
          ? openCaseRef.current
          : ((Math.round(disp) % CARD_COUNT) + CARD_COUNT) % CARD_COUNT;
      targetAccent.copy(hexToRawColor(VORTEX_CAMPAIGNS[accentIdx].color));
      accentColor.lerp(targetAccent, 1 - Math.exp(-3 * dt));

      // Core / Person world position at the heart of the spiral (fixed single pose)
      const rig = currentRig;
      const isTall = stageW / stageH < 0.85;
      const personZ = rig.z0 - rig.dz * 2.25;
      const personY = rig.axisY - (isTall ? 0.1 : 0.22);
      coreWorld.set(rig.axisX, rig.axisY, rig.z0 - rig.dz * 12);

      // Keep the single-pose portrait completely stationary at the spiral center
      const pScale = isTall ? 0.85 : 1.0;
      personMesh.position.set(rig.axisX, personY, personZ);
      personMesh.scale.setScalar(pScale);
      personMesh.rotation.set(0, 0, 0);
      personMesh.renderOrder = Math.round(personZ * 10);
      personMat.uniforms.uAccent.value.copy(accentColor);
      personMat.uniforms.uStage.value.copy(stageColorLive);
      personMat.uniforms.uOpen.value = openAmount;
      personMat.uniforms.uLight.value = lightBlend;

      // Project the person's heart position for subtle background rings & halo
      coreProj.set(rig.axisX, personY + 0.35, personZ).project(camera);
      const res = bgMat.uniforms.uRes.value as THREE.Vector2;
      bgMat.uniforms.uCore.value.set(
        (coreProj.x * 0.5 + 0.5) * res.x,
        (coreProj.y * 0.5 + 0.5) * res.y,
      );
      bgMat.uniforms.uStage.value.copy(stageColorLive);
      bgMat.uniforms.uAccent.value.copy(accentColor);
      bgMat.uniforms.uSpin.value = spin;
      bgMat.uniforms.uDisp.value = disp;
      bgMat.uniforms.uTravel.value = travel;
      bgMat.uniforms.uOpen.value = openAmount;
      bgMat.uniforms.uLight.value = lightBlend;
      bgMat.uniforms.uTime.value = elapsed;

      // Desktop hover raycast
      let hoveredIdx = -1;
      if (
        isFinePointer.matches &&
        pointerClient.inside &&
        !hasOpenCase &&
        !indexOpenRef.current &&
        !contactOpenRef.current &&
        !dragStateRef.current.dragging
      ) {
        raycaster.setFromCamera(pointerNdc, camera);
        const pickables = cardRuntimes
          .filter((c) => c.alpha > 0.35 && c.mesh.visible)
          .map((c) => c.mesh);
        const hits = raycaster.intersectObjects(pickables, false);
        if (hits.length > 0) {
          hoveredIdx = hits[0].object.userData.cardIndex as number;
        }
      }

      if (hoveredIdx !== dragStateRef.current.hoverIdx) {
        dragStateRef.current.hoverIdx = hoveredIdx;
        if (hoveredIdx >= 0) {
          stageEl.setAttribute('data-hover', 'true');
          if (!reduced) {
            cardRuntimes[hoveredIdx].glint = -0.4;
          }
        } else {
          stageEl.removeAttribute('data-hover');
        }
      }

      // Follow pill update
      const pillEl = pillRef.current;
      if (pillEl && isFinePointer.matches) {
        const showPill = hoveredIdx >= 0 && !hasOpenCase && !indexOpenRef.current;
        pillEl.setAttribute('data-show', showPill ? 'true' : 'false');
        if (showPill) {
          const c = VORTEX_CAMPAIGNS[hoveredIdx];
          if (pillDotRef.current) pillDotRef.current.style.background = c.color;
          if (pillBrandRef.current) pillBrandRef.current.textContent = c.brand;
        }
        const tx = pointerClient.x + 18;
        const ty = pointerClient.y + 18;
        if (pillPos.x < -500) {
          pillPos.x = tx;
          pillPos.y = ty;
        } else {
          pillPos.x += (tx - pillPos.x) * 0.22;
          pillPos.y += (ty - pillPos.y) * 0.22;
        }
        const targetScale = showPill ? 1 : 0.6;
        pillPos.scale += (targetScale - pillPos.scale) * 0.24;
        pillEl.style.transform = `translate3d(${pillPos.x.toFixed(1)}px, ${pillPos.y.toFixed(1)}px, 0) scale(${pillPos.scale.toFixed(3)})`;
      }

      // Precompute case slot target once per frame if any card is flying/open
      let slotComputed = false;
      const litColor = isLight ? LIGHT_LIT_COLOR : DARK_LIT_COLOR;

      for (const rt of cardRuntimes) {
        // Animate openProgress
        if (rt.openProgress !== rt.openTarget) {
          const t = clamp((now - rt.openStartTime) / rt.openDuration, 0, 1);
          const eased =
            rt.openTarget === 1 ? easeInOutCubic(t) : easeOutQuart(t);
          rt.openProgress =
            rt.openFrom + (rt.openTarget - rt.openFrom) * eased;
          if (t >= 1) {
            rt.openProgress = rt.openTarget;
          }
        }

        // Hover easing & glint sweep
        const isHovered = rt.index === hoveredIdx && !hasOpenCase;
        rt.hover += ((isHovered ? 1 : 0) - rt.hover) * (1 - Math.exp(-9 * dt));
        if (!reduced && rt.glint < 1.65) {
          rt.glint += dt * 2.2;
        }

        // Spiral slot X
        let X = (((rt.index - disp) % CARD_COUNT) + CARD_COUNT) % CARD_COUNT;
        if (X > 11.5) X -= CARD_COUNT;

        const U =
          rig.theta0 + rig.dir * X * rig.step * (1 - warp * 0.06) + spin;
        const z = rig.z0 - X * rig.dz * (1 + warp * 0.2);

        const cosU = Math.cos(U);
        const sinU = Math.sin(U);
        const px = rig.axisX + rig.r * cosU;
        const py = rig.axisY + rig.r * sinU;

        // Hover lift toward axis (.32) and toward camera (.3)
        toAxis.set(rig.axisX - px, rig.axisY - py);
        if (toAxis.lengthSq() > 1e-6) toAxis.normalize();
        spiralPos.set(
          px + toAxis.x * rt.hover * 0.32,
          py + toAxis.y * rt.hover * 0.32,
          z + rt.hover * 0.3,
        );

        // Card normal & orthonormal basis (right, up, n)
        vN.set(-cosU, -sinU, rig.tilt * (1 + rt.hover * 0.35)).normalize();
        vUp.copy(worldUp).addScaledVector(vN, -vN.y);
        if (vUp.lengthSq() < 1e-5) vUp.set(0, 0, 1);
        vUp.normalize();
        vRight.crossVectors(vUp, vN).normalize();
        rotMat.makeBasis(vRight, vUp, vN);
        spiralQuat.setFromRotationMatrix(rotMat);

        // Visibility & fog
        const back = smoothstep(1.5, 11, X);
        const frontFade =
          smoothstep(-0.95, -0.25, X) *
          (1 - back * 0.9) *
          (1 - smoothstep(9.5, 11.3, X));
        const dim = 1 - openAmount * (1 - rt.openProgress) * 0.6;
        const alpha =
          (frontFade + (1 - frontFade) * rt.openProgress) * dim;
        const fog = Math.min(
          1,
          back * 0.35 * (1 - rt.openProgress) +
            openAmount * (1 - rt.openProgress) * 0.6,
        );
        rt.alpha = alpha;

        if (alpha < 0.002) {
          rt.mesh.visible = false;
          continue;
        }
        rt.mesh.visible = true;

        // Curvature k
        const flatFactor = 1 - smoothstep(0.12, 0.85, rt.openProgress);
        const k = 0.42 * (1 + warp * 0.9) * (1 - rt.hover * 0.25) * flatFactor;
        bendGeometry(rt, k);

        // Apply spiral or shared-element flight transform
        if (rt.openProgress > 0.0005) {
          if (!slotComputed) {
            computeSlotTargetWorld(targetPos);
            slotComputed = true;
          }
          const prog = rt.openProgress;
          if (reduced) {
            // Reduced motion: clean cross-fade directly in slot
            rt.mesh.position.copy(prog > 0.5 ? targetPos : spiralPos);
            rt.mesh.quaternion.copy(prog > 0.5 ? camera.quaternion : spiralQuat);
          } else {
            rt.mesh.position.lerpVectors(spiralPos, targetPos, prog);
            rt.mesh.position.z += Math.sin(Math.PI * prog) * 0.7;

            tiltEuler.set(
              pointerNdc.y * 0.1,
              -pointerNdc.x * 0.14,
              0,
              'YXZ',
            );
            tiltQuat.setFromEuler(tiltEuler);
            targetQuat.copy(camera.quaternion).multiply(tiltQuat);
            rt.mesh.quaternion.slerpQuaternions(spiralQuat, targetQuat, prog);

            const rollAngle = Math.sin(Math.PI * prog) * 0.22 * rt.rollSign;
            rollQuat.setFromAxisAngle(zAxis, rollAngle);
            rt.mesh.quaternion.multiply(rollQuat);
          }
          const s = 1 + rt.hover * 0.035 * (1 - prog);
          rt.mesh.scale.setScalar(s);
        } else {
          rt.mesh.position.copy(spiralPos);
          rt.mesh.quaternion.copy(spiralQuat);
          rt.mesh.scale.setScalar(1 + rt.hover * 0.035);
        }

        const isFlying = rt.openProgress > 0.02;
        rt.mesh.material.depthTest = !isFlying;
        rt.mesh.material.depthWrite = !isFlying;
        rt.mesh.renderOrder = isFlying
          ? 1000 + Math.round(rt.openProgress * 100)
          : Math.round(rt.mesh.position.z * 10);

        const u = rt.mesh.material.uniforms;
        u.uStage.value.copy(stageColorLive);
        u.uLit.value.copy(litColor);
        u.uCoreWorld.value.copy(coreWorld);
        u.uAlpha.value = alpha;
        u.uFog.value = fog;
        u.uHover.value = rt.hover;
        u.uGlint.value = reduced ? 2.0 : rt.glint;
      }

      renderer.render(scene, camera);
    };

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      pinEl.removeEventListener('pointermove', onPointerMove);
      pinEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      bgGeo.dispose();
      bgMat.dispose();
      personGeo.dispose();
      personMat.dispose();
      portraitTexture.dispose();
      for (const rt of cardRuntimes) {
        rt.mesh.geometry.dispose();
        rt.mesh.material.dispose();
        rt.texture.dispose();
      }
      renderer.dispose();
    };
  }, [getScrollProgress, openCase]);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (openCaseIdx !== null || indexOpen) return;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
      case 'PageDown':
        e.preventDefault();
        scrollToCard(currentIdx + 1, 'smooth');
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        scrollToCard(currentIdx - 1, 'smooth');
        break;
      case 'Home':
        e.preventDefault();
        scrollToCard(0, 'smooth');
        break;
      case 'End':
        e.preventDefault();
        scrollToCard(CARD_COUNT - 1, 'smooth');
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        openCase(currentIdx);
        break;
    }
  };

  const activeCampaign: VortexCampaign =
    VORTEX_CAMPAIGNS[renderedCaseIdx] ?? VORTEX_CAMPAIGNS[0];
  const currentCampaign = VORTEX_CAMPAIGNS[currentIdx] ?? VORTEX_CAMPAIGNS[0];

  const sectionTabs: Array<{id: VortexSection; label: string}> = [
    {id: 'about', label: 'About'},
    {id: 'service', label: 'Services'},
    {id: 'work', label: 'Work'},
    {id: 'skills', label: 'Skills'},
    {id: 'experience', label: 'Experience'},
  ];

  return (
    <>
      <section
        id="about"
        ref={rootRef}
        className="vx"
        data-theme={theme}
        data-entered={entered ? 'true' : 'false'}
        data-case={openCaseIdx !== null ? 'open' : 'closed'}
        data-index={indexOpen ? 'open' : 'closed'}
        aria-label="About, Services, Selected Work, Capabilities, and Experience 3D Showcase"
      >
        {/* Scroll anchors aligned to each chapter card inside the 14-card 3D Vortex */}
        <div id="services" className="vx-anchor vx-anchor-services" aria-hidden="true" />
        <div id="projects" className="vx-anchor vx-anchor-projects" aria-hidden="true" />
        <div id="skills" className="vx-anchor vx-anchor-skills" aria-hidden="true" />
        <div id="experience" className="vx-anchor vx-anchor-experience" aria-hidden="true" />

        <div ref={pinRef} className="vx-pin">
          {/* 1. 3D WebGL Stage (or horizontal fallback) */}
          <div
            ref={stageRef}
            className="vx-stage"
            tabIndex={0}
            role="group"
            aria-roledescription="carousel"
            aria-label="14 services and selected projects. Scroll or use the arrow keys to move through them, Enter to open the one in front."
            onKeyDown={handleStageKeyDown}
          >
            {webglFailed && (
              <div className="vx-fallback">
                {VORTEX_CAMPAIGNS.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    className="vx-fallback-card"
                    onClick={() => openCase(i)}
                    aria-label={`Open ${c.brand} — ${c.title}`}
                  >
                    {fallbackImgs[i] && (
                      <img src={fallbackImgs[i]} alt={`${c.brand}: ${c.title}`} />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Top Bar */}
          <header className="vx-top">
            <a
              href="#home"
              className="vx-wordmark"
              onClick={(e) => {
                e.preventDefault();
                closeCase();
                setIndexOpen(false);
                setContactOpen(false);
                window.scrollTo({top: 0, behavior: 'smooth'});
              }}
            >
              <span>CHIRANJEEVI C. L</span>
              <span className="vx-wordmark-star" aria-hidden="true">
                ✳︎
              </span>
            </a>

            <p className="vx-tagline">
              About · Services · Work · Capabilities · Experience · Bengaluru
            </p>

            <nav className="vx-nav" aria-label="Showcase controls">
              {/* Quick chapter jump across About, Services, Work, Skills, Experience */}
              <div className="vx-seg-group" role="group" aria-label="Jump to chapter">
                {sectionTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className="vx-seg-btn"
                    data-active={currentCampaign.section === tab.id ? 'true' : 'false'}
                    onClick={() =>
                      scrollToCard(VORTEX_SECTION_STARTS[tab.id], 'smooth')
                    }
                  >
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Theme Toggle Pill */}
              <button
                type="button"
                className="vx-glass-btn vx-theme-btn"
                aria-label={
                  theme === 'dark'
                    ? 'Switch showcase to light theme'
                    : 'Switch showcase to dark theme'
                }
                onClick={onToggleTheme}
              >
                <span className="vx-theme-icon" aria-hidden="true">
                  {/* Sun */}
                  <svg className="vx-sun" viewBox="0 0 20 20">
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
                  {/* Moon */}
                  <svg className="vx-moon" viewBox="0 0 20 20">
                    <path d="M15.6 12.4A6.2 6.2 0 0 1 7.6 4.4a6.2 6.2 0 1 0 8 8Z" />
                  </svg>
                </span>
              </button>

              {/* Index Pill */}
              <button
                type="button"
                className="vx-glass-btn"
                aria-expanded={indexOpen}
                aria-controls="vx-index-dialog"
                onClick={() => {
                  setContactOpen(false);
                  setIndexOpen((v) => !v);
                }}
              >
                <span>Index</span>
                <sup className="vx-sup">{CARD_COUNT}</sup>
              </button>

              {/* Contact Pill + Anchored Pop-up */}
              <div className="vx-contact-wrap" style={{position: 'relative'}}>
                <button
                  type="button"
                  className="vx-glass-btn"
                  aria-expanded={contactOpen}
                  aria-controls="vx-contact-popup"
                  onClick={() => {
                    setIndexOpen(false);
                    setContactOpen((v) => !v);
                  }}
                >
                  <span>Contact</span>
                </button>

                <div
                  id="vx-contact-popup"
                  role="dialog"
                  aria-label="Contact Chiranjeevi C. L"
                  className="vx-contact-pop"
                  data-open={contactOpen ? 'true' : 'false'}
                  aria-hidden={!contactOpen}
                >
                  <p className="vx-contact-copy">
                    I build full-stack web platforms, growth campaigns, and
                    high-retention video edits from Bengaluru. One rule: ship
                    work that moves the business forward.
                  </p>

                  <button
                    type="button"
                    className="vx-email-btn"
                    data-copied={copiedEmail ? 'true' : 'false'}
                    onClick={handleCopyEmail}
                  >
                    <span>{CONTACT_INFO.email}</span>
                    <span className="vx-copy-icons" aria-hidden="true">
                      <svg className="vx-copy-svg" viewBox="0 0 20 20">
                        <rect x="7" y="7" width="9" height="9" rx="2" />
                        <path d="M5 13H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1" />
                      </svg>
                      <svg className="vx-check-svg" viewBox="0 0 20 20">
                        <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                      </svg>
                    </span>
                  </button>

                  <span className="vx-sr-only" aria-live="polite">
                    {copiedEmail ? 'Email copied' : ''}
                  </span>

                  <div className="vx-social-row">
                    <a href={CONTACT_INFO.phoneHref}>
                      {CONTACT_INFO.phoneLabel}
                    </a>
                    <a
                      href={CONTACT_INFO.instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {CONTACT_INFO.instagramHandle}
                    </a>
                    <a
                      href={CONTACT_INFO.linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      LinkedIn
                    </a>
                    <a
                      href={CONTACT_INFO.githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>
                    <a
                      href={CONTACT_INFO.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                    <a
                      href="#contact"
                      onClick={() => setContactOpen(false)}
                    >
                      Inquiry ↗
                    </a>
                  </div>
                </div>
              </div>
            </nav>

            {/* Mobile & Tablet compact chapter jump bar (<= 1080px) */}
            <div
              className="vx-mobile-tabs no-scrollbar"
              role="group"
              aria-label="Jump to showcase chapter"
            >
              {sectionTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="vx-mobile-tab"
                  data-active={currentCampaign.section === tab.id ? 'true' : 'false'}
                  onClick={() =>
                    scrollToCard(VORTEX_SECTION_STARTS[tab.id], 'smooth')
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </header>

          {/* 3. Caption Block (bottom left) */}
          <div className="vx-cap">
            <div className="vx-counter">
              <span className="vx-counter-win" aria-hidden="true">
                <span
                  className="vx-counter-strip"
                  style={{
                    transform: `translateY(${-currentIdx * 1.3}em)`,
                  }}
                >
                  {VORTEX_CAMPAIGNS.map((c, i) => (
                    <span key={c.id}>{String(i + 1).padStart(2, '0')}</span>
                  ))}
                </span>
              </span>
              <span className="vx-counter-total">/ {CARD_COUNT}</span>
              <span className="vx-kind-badge">
                {currentCampaign.sectionLabel}
              </span>
            </div>

            <div className="vx-meta-stack">
              {VORTEX_CAMPAIGNS.map((c, i) => {
                const pos =
                  i < currentIdx ? 'prev' : i === currentIdx ? 'curr' : 'next';
                return (
                  <div key={c.id} className="vx-meta-item" data-pos={pos}>
                    {c.role} · {c.channels} · {c.year}
                  </div>
                );
              })}
            </div>

            <p className="vx-hint" data-gone={hintGone ? 'true' : 'false'}>
              Scroll to travel · click a card to open
            </p>

            <div className="vx-title-stack">
              {VORTEX_CAMPAIGNS.map((c, i) => {
                const pos =
                  i < currentIdx ? 'prev' : i === currentIdx ? 'curr' : 'next';
                return (
                  <h2 key={c.id} className="vx-title-item" data-pos={pos}>
                    <span
                      className="vx-dot"
                      style={{backgroundColor: c.color}}
                      aria-hidden="true"
                    />
                    <span className="vx-title-text">{c.brand}</span>
                  </h2>
                );
              })}
            </div>

            {/* Mobile thumb-friendly card open & step controls */}
            <div className="vx-mobile-controls">
              <button
                type="button"
                className="vx-mobile-open-btn"
                onClick={() => openCase(currentIdx)}
              >
                <span>Explore Card</span>
                <span aria-hidden="true">↗</span>
              </button>
              <div className="vx-mobile-step-group">
                <button
                  type="button"
                  className="vx-mobile-step-btn"
                  aria-label="Previous card"
                  onClick={() =>
                    scrollToCard(Math.max(0, currentIdx - 1), 'smooth')
                  }
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="vx-mobile-step-btn"
                  aria-label="Next card"
                  onClick={() =>
                    scrollToCard(
                      Math.min(CARD_COUNT - 1, currentIdx + 1),
                      'smooth',
                    )
                  }
                >
                  ›
                </button>
              </div>
            </div>
          </div>

          {/* 4. Vertical Progress Meter (right edge) */}
          <aside className="vx-meter" aria-label="Services and work progress">
            <div className="vx-ticks">
              {VORTEX_CAMPAIGNS.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className="vx-tick"
                  data-curr={i === currentIdx ? 'true' : 'false'}
                  style={{'--tick-color': c.color} as React.CSSProperties}
                  aria-label={`Jump to ${c.brand} (${c.section === 'service' ? 'Service' : 'Work'})`}
                  onClick={() => scrollToCard(i, 'smooth')}
                >
                  <span className="vx-tick-line" aria-hidden="true" />
                  <span className="vx-tick-tip">
                    {c.brand}
                  </span>
                </button>
              ))}
            </div>
            <div className="vx-bar" aria-hidden="true">
              <div ref={barFillRef} className="vx-bar-fill" />
            </div>
          </aside>

          {/* 6. Case Study Layer */}
          <div
            className="vx-case"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeCampaign.brand} details`}
            data-open={openCaseIdx !== null ? 'true' : 'false'}
            aria-hidden={openCaseIdx === null}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeCase();
              }
            }}
          >
            {/* Left measuring slot for WebGL card flight — clicking the opened card opens full animated details */}
            <div
              ref={slotRef}
              className="vx-case-slot"
              role="button"
              tabIndex={openCaseIdx !== null ? 0 : -1}
              aria-label={`Open full animated details for ${activeCampaign.brand}`}
              onClick={(e) => {
                e.stopPropagation();
                if (openCaseIdx !== null) {
                  setDetailModalOpen(true);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (openCaseIdx !== null) setDetailModalOpen(true);
                }
              }}
            >
              <span className="vx-slot-hint">
                <span>Open full details</span>
                <span aria-hidden="true">↗</span>
              </span>
            </div>

            {/* Close button */}
            <button
              type="button"
              className="vx-close-btn"
              aria-label="Close case study"
              tabIndex={openCaseIdx !== null ? 0 : -1}
              onClick={closeCase}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>

            {/* Right staggered case panel */}
            <div ref={casePanelRef} className="vx-case-panel">
              <div
                className="vx-case-child vx-case-eyebrow"
                style={{'--i': 0} as React.CSSProperties}
              >
                <span
                  className="vx-case-eyebrow-dot"
                  style={{backgroundColor: activeCampaign.color}}
                  aria-hidden="true"
                />
                <span>
                  {activeCampaign.sectionLabel}{' '}
                  {String(renderedCaseIdx + 1).padStart(2, '0')} / {CARD_COUNT}{' '}
                  · {activeCampaign.year}
                </span>
              </div>

              <h3
                className="vx-case-child vx-case-brand"
                style={{'--i': 1} as React.CSSProperties}
              >
                {activeCampaign.brand}
              </h3>

              <p
                className="vx-case-child vx-case-title"
                style={{'--i': 2} as React.CSSProperties}
              >
                {activeCampaign.title}
              </p>

              <p
                className="vx-case-child vx-case-desc"
                style={{'--i': 3} as React.CSSProperties}
              >
                {activeCampaign.caseText}
              </p>

              <div
                className="vx-case-child vx-case-stats"
                style={{'--i': 4} as React.CSSProperties}
              >
                {activeCampaign.stats.map((st, si) => (
                  <div key={`${activeCampaign.id}-st-${si}`}>
                    <div className="vx-stat-val">
                      <CountUpStat
                        value={st.value}
                        active={openCaseIdx !== null}
                        triggerKey={`${activeCampaign.id}-${openCaseIdx}`}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                    <div className="vx-stat-lbl">{st.label}</div>
                  </div>
                ))}
              </div>

              <div
                className="vx-case-child vx-case-highlights"
                style={{'--i': 5} as React.CSSProperties}
              >
                <p className="vx-case-highlights-lbl">
                  {activeCampaign.highlightsLabel}
                </p>
                <ul className="vx-case-highlights-list">
                  {activeCampaign.highlights.map((item) => (
                    <li key={item}>
                      <span
                        className="vx-case-highlights-dot"
                        style={{backgroundColor: activeCampaign.color}}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="vx-case-child vx-case-specs"
                style={{'--i': 6} as React.CSSProperties}
              >
                <div className="vx-case-spec-row">
                  <span className="vx-case-spec-k">Scope</span>
                  <span className="vx-case-spec-v">{activeCampaign.role}</span>
                </div>
                <div className="vx-case-spec-row">
                  <span className="vx-case-spec-k">Stack / Focus</span>
                  <span className="vx-case-spec-v">
                    {activeCampaign.channels}
                  </span>
                </div>
              </div>

              <div
                className="vx-case-child vx-case-actions"
                style={{'--i': 7} as React.CSSProperties}
              >
                <button
                  type="button"
                  className="vx-case-cta"
                  tabIndex={openCaseIdx !== null ? 0 : -1}
                  onClick={() => setDetailModalOpen(true)}
                >
                  <span>Explore Full Details</span>
                  <span className="vx-case-cta-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>

                <button
                  type="button"
                  className="vx-glass-btn"
                  style={{height: 46, padding: '0 18px'}}
                  tabIndex={openCaseIdx !== null ? 0 : -1}
                  onClick={() => {
                    closeCase();
                    onInquireService?.(activeCampaign.serviceFormKey);
                    const contactEl = document.getElementById('contact');
                    if (contactEl) {
                      window.setTimeout(() => {
                        contactEl.scrollIntoView({behavior: 'smooth'});
                      }, 120);
                    }
                  }}
                >
                  <span>{activeCampaign.ctaLabel}</span>
                </button>

                <button
                  type="button"
                  className="vx-round-btn"
                  aria-label="Previous item"
                  tabIndex={openCaseIdx !== null ? 0 : -1}
                  onClick={() => openCase(renderedCaseIdx - 1)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M10 3.5L5.5 8 10 12.5" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="vx-round-btn"
                  aria-label="Next item"
                  tabIndex={openCaseIdx !== null ? 0 : -1}
                  onClick={() => openCase(renderedCaseIdx + 1)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 3.5L10.5 8 6 12.5" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* 7. Index List Dialog */}
          <div
            id="vx-index-dialog"
            className="vx-index"
            role="dialog"
            aria-label="Index of all 14 services and selected work"
            data-open={indexOpen ? 'true' : 'false'}
            aria-hidden={!indexOpen}
          >
            <div ref={indexListRef} className="vx-index-list">
              {VORTEX_CAMPAIGNS.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className="vx-index-row"
                  data-curr={i === currentIdx ? 'true' : 'false'}
                  style={{'--i': i} as React.CSSProperties}
                  tabIndex={indexOpen ? 0 : -1}
                  onMouseEnter={() => {
                    if (
                      window.matchMedia('(hover: hover) and (pointer: fine)')
                        .matches
                    ) {
                      scrollToCard(i, 'smooth');
                    }
                  }}
                  onFocus={() => scrollToCard(i, 'smooth')}
                  onClick={() => openCase(i)}
                >
                  <span className="vx-idx-num">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="vx-idx-dot"
                    style={{backgroundColor: c.color}}
                    aria-hidden="true"
                  />
                  <span className="vx-idx-brand">{c.brand}</span>
                  <span className="vx-idx-title">{c.title}</span>
                  <span className="vx-idx-year">{c.sectionLabel}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Cursor-following Follow Pill (fixed, rendered outside sticky clip) */}
      <div
        ref={pillRef}
        className="vx-pill"
        data-show="false"
        aria-hidden="true"
        style={{
          background: theme === 'light' ? '#151112' : '#f5f3f2',
          color: theme === 'light' ? '#f5f3f2' : '#151112',
          boxShadow:
            theme === 'light'
              ? '0 18px 50px -18px rgba(40,18,20,.35)'
              : '0 18px 50px -18px rgba(0,0,0,.8)',
        }}
      >
        <span ref={pillDotRef} className="vx-pill-dot" />
        <span ref={pillBrandRef} />
        <span className="vx-pill-view">View</span>
      </div>
      {/* Full Animated Detail Sheet triggered by clicking the enlarged left card or Explore Full Details */}
      <VortexDetailModal
        open={detailModalOpen}
        campaign={activeCampaign}
        index={renderedCaseIdx}
        total={CARD_COUNT}
        theme={theme}
        onClose={() => setDetailModalOpen(false)}
        onPrev={() => openCase(renderedCaseIdx - 1)}
        onNext={() => openCase(renderedCaseIdx + 1)}
        onInquire={(serviceKey) => {
          setDetailModalOpen(false);
          closeCase();
          onInquireService?.(serviceKey);
          const contactEl = document.getElementById('contact');
          if (contactEl) {
            window.setTimeout(() => {
              contactEl.scrollIntoView({behavior: 'smooth'});
            }, 140);
          }
        }}
      />
    </>
  );
}
