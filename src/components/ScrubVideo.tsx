import {useEffect, useRef} from 'react';
import * as THREE from 'three';

const VIDEO_SRC =
  'https://res.cloudinary.com/vswjy5nm/video/upload/Person_turning_head_left_right_9fb81dc6_1080p_1.mp4';
const MOUSE_SENSITIVITY = 0.72;

export interface BackgroundMaskFrame {
  dataUrl: string;
  renderedW: number;
  renderedH: number;
  offsetX: number;
  offsetY: number;
}

interface ScrubVideoProps {
  theme: 'dark' | 'light';
  onMaskFrame?: (frame: BackgroundMaskFrame) => void;
}

const HERO_BG_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const HERO_BG_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uVideo;
  uniform vec2 uViewport;
  uniform vec2 uVideoSize;
  uniform vec2 uLook;
  uniform float uLight;
  uniform float uReady;

  varying vec2 vUv;

  void main() {
    float vpAspect = uViewport.x / max(uViewport.y, 1.0);
    float vidAspect = uVideoSize.x / max(uVideoSize.y, 1.0);

    // Rich cinematic studio backdrop matching the reference composition in our crimson palette
    vec2 center = vec2(0.56 + uLook.x * 0.015, 0.46 + uLook.y * 0.01);
    vec2 dp = (vUv - center) * vec2(vpAspect, 1.0);
    float r = length(dp);

    vec3 darkBase = vec3(0.051, 0.031, 0.035); // #0d0809
    vec3 darkMid = vec3(0.62, 0.08, 0.05);
    vec3 darkGlow = vec3(0.92, 0.16, 0.09);
    float horizonBand = exp(-pow((vUv.y - 0.48) * 2.35, 2.0));
    float radialGlow = exp(-1.65 * r * r);
    float topShadow = smoothstep(1.0, 0.62, vUv.y);
    float bottomShadow = smoothstep(0.0, 0.38, vUv.y);

    vec3 darkStudio = darkBase;
    darkStudio = mix(darkStudio, darkMid, clamp(horizonBand * 0.85 * topShadow * bottomShadow, 0.0, 1.0));
    darkStudio += darkGlow * radialGlow * 0.62 * topShadow * bottomShadow;
    float cornerVig = smoothstep(1.35, 0.25, length((vUv - vec2(0.52, 0.5)) * vec2(vpAspect, 1.0)));
    darkStudio *= mix(0.32, 1.0, cornerVig);

    vec3 lightBase = vec3(0.961, 0.953, 0.949); // #f5f3f2
    vec3 lightGlow = vec3(0.98, 0.78, 0.74);
    vec3 lightStudio = mix(lightBase, lightGlow, radialGlow * 0.48 * bottomShadow);

    vec3 studioBg = mix(darkStudio, lightStudio, uLight);

    if (uReady < 0.5) {
      gl_FragColor = vec4(studioBg, 1.0);
      return;
    }

    // Cover-fit video with subtle 120fps micro-parallax so motion stays silky between video frames
    float scaleX = 1.0;
    float scaleY = 1.0;
    if (vpAspect > vidAspect) {
      scaleY = vidAspect / vpAspect;
    } else {
      scaleX = vpAspect / vidAspect;
    }
    float anchorX = (vpAspect < 0.72 ? 0.53 : vpAspect < 0.85 ? 0.57 : 0.56) - uLook.x * 0.012;
    vec2 vidUv = vec2(
      (vUv.x - 0.5) * scaleX + anchorX,
      1.0 - (1.0 - vUv.y) * scaleY - uLook.y * 0.008
    );

    if (vidUv.x < 0.0 || vidUv.x > 1.0 || vidUv.y < 0.0 || vidUv.y > 1.0) {
      gl_FragColor = vec4(studioBg, 1.0);
      return;
    }

    // Mask out 4-point star watermark in bottom-right of 1920x1080 source
    bool inWatermark = (vidUv.x > 0.865 && vidUv.y < 0.235);
    vec4 tex = texture2D(uVideo, vidUv);
    float redExcess = tex.r - max(tex.g, tex.b);

    // Clean studio red chroma-key preserving warm orange skin tones
    float isRedBg = smoothstep(0.47, 0.61, redExcess) * (1.0 - smoothstep(0.28, 0.42, tex.g));
    float personMask = inWatermark ? 0.0 : (1.0 - isRedBg);

    vec3 personCol = tex.rgb;
    float edgeBand = smoothstep(0.05, 0.68, personMask) * (1.0 - smoothstep(0.68, 0.98, personMask));
    float spill = clamp((redExcess - 0.16) * 1.4, 0.0, 1.0);
    personCol.r = max(0.0, personCol.r - spill * edgeBand * 0.28);

    float baseFade = smoothstep(0.0, 0.22, vUv.y);
    vec3 finalCol = mix(studioBg, personCol, personMask);
    finalCol = mix(mix(darkBase, lightBase, uLight), finalCol, mix(0.28, 1.0, baseFade));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export function ScrubVideo({theme}: ScrubVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prevXRef = useRef<number | null>(null);
  const targetTimeRef = useRef<number>(0);
  const smoothTimeRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);
  const targetLookRef = useRef<{x: number; y: number}>({x: 0, y: 0});
  const themeRef = useRef<'dark' | 'light'>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // GPU WebGL renderer + exponentially damped smooth video scrubbing loop
  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.domElement.className = 'h-full w-full block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const videoTexture = new THREE.VideoTexture(video);
    videoTexture.colorSpace = THREE.NoColorSpace;
    videoTexture.minFilter = THREE.LinearFilter;
    videoTexture.magFilter = THREE.LinearFilter;
    videoTexture.generateMipmaps = false;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]),
        3,
      ),
    );

    const mat = new THREE.ShaderMaterial({
      vertexShader: HERO_BG_VERT,
      fragmentShader: HERO_BG_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uVideo: {value: videoTexture},
        uViewport: {
          value: new THREE.Vector2(window.innerWidth, window.innerHeight),
        },
        uVideoSize: {value: new THREE.Vector2(1920, 1080)},
        uLook: {value: new THREE.Vector2(0, 0)},
        uLight: {value: themeRef.current === 'light' ? 1 : 0},
        uReady: {value: video.readyState >= 2 ? 1 : 0},
      },
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const resize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h, false);
      mat.uniforms.uViewport.value.set(w, h);
    };
    resize();
    window.addEventListener('resize', resize, {passive: true});

    let rafId = 0;
    let rvfcId: number | undefined;
    let disposed = false;
    let lightVal = themeRef.current === 'light' ? 1 : 0;
    let lookX = 0;
    let lookY = 0;
    let lastTime = performance.now();
    let lastUploadedTime = -1;
    let uploadedFirst = false;

    const videoWithRvfc = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
      cancelVideoFrameCallback?: (id: number) => void;
    };

    const scheduleVideoFrame = () => {
      if (!videoWithRvfc.requestVideoFrameCallback || disposed) return;
      rvfcId = videoWithRvfc.requestVideoFrameCallback(() => {
        if (disposed) return;
        videoTexture.needsUpdate = true;
        lastUploadedTime = video.currentTime;
        uploadedFirst = true;
        scheduleVideoFrame();
      });
    };
    scheduleVideoFrame();

    const renderLoop = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(renderLoop);
      if (document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Smooth dark/light studio transition
      const targetLight = themeRef.current === 'light' ? 1 : 0;
      if (Math.abs(targetLight - lightVal) > 0.0005) {
        lightVal += (targetLight - lightVal) * (1 - Math.exp(-8 * dt));
        mat.uniforms.uLight.value = lightVal;
      }

      // Smooth 60-120fps micro-parallax damping
      const lookEase = 1 - Math.exp(-6 * dt);
      lookX += (targetLookRef.current.x - lookX) * lookEase;
      lookY += (targetLookRef.current.y - lookY) * lookEase;
      mat.uniforms.uLook.value.set(lookX, lookY);

      // Exponentially damped video timeline scrubbing (zero harsh jumps)
      if (
        video.readyState >= 2 &&
        Number.isFinite(video.duration) &&
        video.duration > 0
      ) {
        mat.uniforms.uVideoSize.value.set(video.videoWidth, video.videoHeight);
        mat.uniforms.uReady.value = 1;

        const dur = video.duration;
        const target = Math.max(0, Math.min(dur - 0.001, targetTimeRef.current));
        const timeEase = 1 - Math.exp(-8.5 * dt);
        smoothTimeRef.current += (target - smoothTimeRef.current) * timeEase;

        // Only issue a new decode seek when decoder is idle and delta is meaningful
        if (
          !isSeekingRef.current &&
          Math.abs(video.currentTime - smoothTimeRef.current) > 0.006
        ) {
          isSeekingRef.current = true;
          video.currentTime = smoothTimeRef.current;
        }

        if (
          !uploadedFirst ||
          Math.abs(video.currentTime - lastUploadedTime) > 0.001
        ) {
          videoTexture.needsUpdate = true;
          lastUploadedTime = video.currentTime;
          uploadedFirst = true;
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (rvfcId !== undefined && videoWithRvfc.cancelVideoFrameCallback) {
        videoWithRvfc.cancelVideoFrameCallback(rvfcId);
      }
      window.removeEventListener('resize', resize);
      geo.dispose();
      mat.dispose();
      videoTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Cursor-only input: portrait animates ONLY while the cursor is moving (never on scroll or idle)
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const currentX = event.clientX;
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);

      if (prevXRef.current === null) {
        prevXRef.current = currentX;
        return;
      }

      const delta = currentX - prevXRef.current;
      prevXRef.current = currentX;
      if (delta === 0) return;

      targetLookRef.current.x = (currentX / vw) * 2 - 1;
      targetLookRef.current.y = -((event.clientY / vh) * 2 - 1);

      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }

      const dur = video.duration;
      const clampedDelta = Math.max(-120, Math.min(120, delta));
      const timeOffset = (clampedDelta / vw) * MOUSE_SENSITIVITY * dur;
      targetTimeRef.current = Math.max(
        0,
        Math.min(dur - 0.001, targetTimeRef.current + timeOffset),
      );
    };

    const handleMouseLeave = () => {
      prevXRef.current = null;
    };

    window.addEventListener('mousemove', handleMouseMove, {passive: true});
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    const t = video.currentTime || 0;
    targetTimeRef.current = t;
    smoothTimeRef.current = t;
    isSeekingRef.current = false;
  };

  const handleSeeked = () => {
    isSeekingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
    >
      <video
        id="hero-scrub-video"
        ref={videoRef}
        src={VIDEO_SRC}
        crossOrigin="anonymous"
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={handleLoadedMetadata}
        onSeeked={handleSeeked}
        className="sr-only"
      />
    </div>
  );
}
