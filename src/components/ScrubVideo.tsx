import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import portraitPoseUrl from '../assets/portrait-pose.png';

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
  uniform sampler2D uPortrait;
  uniform vec2 uViewport;
  uniform vec2 uVideoSize;
  uniform vec2 uLook;
  uniform float uLight;
  uniform float uReady;
  uniform float uPortraitReady;

  varying vec2 vUv;

  void main() {
    float vpAspect = uViewport.x / max(uViewport.y, 1.0);
    float vidAspect = uVideoSize.x / max(uVideoSize.y, 1.0);

    // Rich cinematic studio backdrop matching the reference composition in our crimson palette
    vec2 center = vec2(
      (vpAspect < 0.85 ? 0.50 : 0.56) + uLook.x * 0.015,
      (vpAspect < 0.85 ? 0.50 : 0.46) + uLook.y * 0.01
    );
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
    vec3 baseCol = mix(darkBase, lightBase, uLight);
    float baseFade = smoothstep(0.0, 0.22, vUv.y);

    // Static cutout portrait layer (renders immediately on mobile/iOS & while video buffers on desktop)
    vec3 portraitComposite = studioBg;
    if (uPortraitReady > 0.5) {
      float imgAspect = 842.0 / 867.0;
      float hFrac = vpAspect < 0.72 ? 0.68 : (vpAspect < 0.95 ? 0.76 : 0.88);
      float wFrac = (hFrac * imgAspect) / max(vpAspect, 0.25);
      float yBottom = vpAspect < 0.72 ? 0.16 : (vpAspect < 0.95 ? 0.11 : 0.04);
      float xCenter = vpAspect < 0.85 ? 0.50 : 0.52;

      vec2 pUv = vec2(
        (vUv.x - (xCenter - uLook.x * 0.014)) / wFrac + 0.5,
        (vUv.y - (yBottom - uLook.y * 0.008)) / hFrac
      );

      if (pUv.x >= 0.0 && pUv.x <= 1.0 && pUv.y >= 0.0 && pUv.y <= 1.0) {
        vec4 pTex = texture2D(uPortrait, pUv);
        float torsoFade = smoothstep(0.0, 0.26, pUv.y);
        float pAlpha = pTex.a * torsoFade;
        vec3 pCol = mix(baseCol, pTex.rgb, smoothstep(0.0, 0.30, pUv.y));
        portraitComposite = mix(studioBg, pCol, pAlpha);
      }
      portraitComposite = mix(baseCol, portraitComposite, mix(0.28, 1.0, baseFade));
    }

    if (uReady < 0.001) {
      gl_FragColor = vec4(portraitComposite, 1.0);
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

    vec3 videoComposite = studioBg;
    if (vidUv.x >= 0.0 && vidUv.x <= 1.0 && vidUv.y >= 0.0 && vidUv.y <= 1.0) {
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

      videoComposite = mix(studioBg, personCol, personMask);
    }
    videoComposite = mix(baseCol, videoComposite, mix(0.28, 1.0, baseFade));

    vec3 finalCol = mix(portraitComposite, videoComposite, clamp(uReady, 0.0, 1.0));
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
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // GPU WebGL renderer + exponentially damped smooth video scrubbing loop
  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const isCoarsePointer = window.matchMedia(
      '(hover: none), (pointer: coarse)',
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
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

    let disposed = false;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]),
        3,
      ),
    );

    const textureLoader = new THREE.TextureLoader();
    const portraitTexture = textureLoader.load(portraitPoseUrl, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      mat.uniforms.uPortraitReady.value = 1;
    });

    const mat = new THREE.ShaderMaterial({
      vertexShader: HERO_BG_VERT,
      fragmentShader: HERO_BG_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uVideo: {value: videoTexture},
        uPortrait: {value: portraitTexture},
        uViewport: {
          value: new THREE.Vector2(window.innerWidth, window.innerHeight),
        },
        uVideoSize: {value: new THREE.Vector2(1920, 1080)},
        uLook: {value: new THREE.Vector2(0, 0)},
        uLight: {value: themeRef.current === 'light' ? 1 : 0},
        uReady: {value: 0},
        uPortraitReady: {value: 0},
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

    // On desktop fine pointers, prime the video so frame 0 decodes promptly even on Safari
    if (!isCoarsePointer) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            video.pause();
          })
          .catch(() => {
            // If autoplay is blocked, portrait-pose.png remains cleanly displayed
          });
      }
    }

    let rafId = 0;
    let rvfcId: number | undefined;
    let lightVal = themeRef.current === 'light' ? 1 : 0;
    let videoBlend = 0;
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
    if (!isCoarsePointer) {
      scheduleVideoFrame();
    }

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

      // On desktop fine pointers, crossfade to cursor-scrubbed video once decoded;
      // on mobile/touch (coarse pointer), keep the razor-sharp cutout portrait visible instantaneously
      if (
        !isCoarsePointer &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        Number.isFinite(video.duration) &&
        video.duration > 0
      ) {
        mat.uniforms.uVideoSize.value.set(video.videoWidth, video.videoHeight);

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

        if (uploadedFirst && videoBlend < 0.999) {
          videoBlend += (1 - videoBlend) * (1 - Math.exp(-8 * dt));
          mat.uniforms.uReady.value = videoBlend;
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
      portraitTexture.dispose();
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
      style={
        webglFailed
          ? {
              background:
                theme === 'light'
                  ? 'radial-gradient(circle at 50% 48%, #f8c6bc 0%, #f5f3f2 70%)'
                  : 'radial-gradient(circle at 50% 48%, #dc1409 0%, #5c0a08 42%, #0d0809 78%)',
            }
          : undefined
      }
    >
      {webglFailed && (
        <img
          src={portraitPoseUrl}
          alt=""
          className="absolute left-1/2 bottom-[14%] -translate-x-1/2 h-[68svh] sm:h-[84svh] w-auto max-w-none object-contain select-none"
          style={{
            maskImage:
              'linear-gradient(to top, transparent 0%, black 26%, black 100%)',
            WebkitMaskImage:
              'linear-gradient(to top, transparent 0%, black 26%, black 100%)',
          }}
        />
      )}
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
        className="fixed bottom-0 right-0 w-4 h-4 opacity-[0.001] pointer-events-none"
      />
    </div>
  );
}
