import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import portraitPoseUrl from '../assets/portrait-pose.png';

const VIDEO_SRC =
  'https://res.cloudinary.com/vswjy5nm/video/upload/Person_turning_head_left_right_9fb81dc6_1080p_1.mp4';

const MAX_CACHE_WIDTH = 960;
const TARGET_FRAME_COUNT = 48;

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

interface CachedFrame {
  time: number;
  canvas: HTMLCanvasElement;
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
  uniform sampler2D uFrameA;
  uniform sampler2D uFrameB;
  uniform sampler2D uPortrait;
  uniform vec2 uViewport;
  uniform vec2 uVideoSize;
  uniform vec2 uLook;
  uniform float uLight;
  uniform float uReady;
  uniform float uFrameMix;
  uniform float uPortraitReady;

  varying vec2 vUv;

  vec4 keyPerson(sampler2D texSampler, vec2 uv) {
    bool inWatermark = (uv.x > 0.865 && uv.y < 0.235);
    vec4 tex = texture2D(texSampler, uv);
    float redExcess = tex.r - max(tex.g, tex.b);

    // Clean studio red chroma-key preserving warm orange skin tones
    float isRedBg = smoothstep(0.47, 0.61, redExcess) * (1.0 - smoothstep(0.28, 0.42, tex.g));
    float personMask = inWatermark ? 0.0 : (1.0 - isRedBg);

    vec3 personCol = tex.rgb;
    float edgeBand = smoothstep(0.05, 0.68, personMask) * (1.0 - smoothstep(0.68, 0.98, personMask));
    float spill = clamp((redExcess - 0.16) * 1.4, 0.0, 1.0);
    personCol.r = max(0.0, personCol.r - spill * edgeBand * 0.28);

    return vec4(personCol, personMask);
  }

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

    // Static cutout portrait layer (renders immediately on mobile/iOS & while video frames warm up on desktop)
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

    // Cover-fit video frame with subtle 120fps micro-parallax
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
      vec4 pA = keyPerson(uFrameA, vidUv);
      if (uFrameMix > 0.001) {
        vec4 pB = keyPerson(uFrameB, vidUv);
        float mask = mix(pA.a, pB.a, uFrameMix);
        vec3 premul = mix(pA.rgb * pA.a, pB.rgb * pB.a, uFrameMix);
        vec3 col = premul / max(mask, 0.001);
        videoComposite = mix(studioBg, col, mask);
      } else {
        videoComposite = mix(studioBg, pA.rgb, pA.a);
      }
    }
    videoComposite = mix(baseCol, videoComposite, mix(0.28, 1.0, baseFade));

    vec3 finalCol = mix(portraitComposite, videoComposite, clamp(uReady, 0.0, 1.0));
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

function configureLinearTexture(tex: THREE.Texture) {
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
}

export function ScrubVideo({theme}: ScrubVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const targetNormRef = useRef<number>(0.5);
  const smoothNormRef = useRef<number>(0.5);
  const isSeekingRef = useRef<boolean>(false);
  const targetLookRef = useRef<{x: number; y: number}>({x: 0, y: 0});
  const themeRef = useRef<'dark' | 'light'>(theme);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // GPU WebGL renderer + zero-latency in-RAM decoded frame filmstrip
  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const isTouchOnly = window.matchMedia(
      '(hover: none) and (pointer: coarse)',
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

    let disposed = false;

    const videoTexture = new THREE.VideoTexture(video);
    configureLinearTexture(videoTexture);

    // Two lightweight GPU frame textures for zero-latency sub-frame interpolation
    const placeholderCanvasA = document.createElement('canvas');
    placeholderCanvasA.width = 2;
    placeholderCanvasA.height = 2;
    const placeholderCanvasB = document.createElement('canvas');
    placeholderCanvasB.width = 2;
    placeholderCanvasB.height = 2;

    const frameTexA = new THREE.CanvasTexture(placeholderCanvasA);
    configureLinearTexture(frameTexA);
    const frameTexB = new THREE.CanvasTexture(placeholderCanvasB);
    configureLinearTexture(frameTexB);

    const textureLoader = new THREE.TextureLoader();
    const portraitTexture = textureLoader.load(portraitPoseUrl, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      configureLinearTexture(tex);
      tex.needsUpdate = true;
      mat.uniforms.uPortraitReady.value = 1;
    });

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
        uFrameA: {value: videoTexture},
        uFrameB: {value: videoTexture},
        uPortrait: {value: portraitTexture},
        uViewport: {
          value: new THREE.Vector2(window.innerWidth, window.innerHeight),
        },
        uVideoSize: {value: new THREE.Vector2(1920, 1080)},
        uLook: {value: new THREE.Vector2(0, 0)},
        uLight: {value: themeRef.current === 'light' ? 1 : 0},
        uReady: {value: 0},
        uFrameMix: {value: 0},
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

    // In-RAM decoded frame cache state (desktop fine pointers)
    const frames: CachedFrame[] = [];
    let cacheReady = false;
    let fallbackToDirectSeek = false;
    let lastIdxA = -1;
    let lastIdxB = -1;
    let blobUrl: string | null = null;
    let captureRvfcId: number | undefined;
    let captureRafId = 0;

    const videoWithRvfc = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
      cancelVideoFrameCallback?: (id: number) => void;
    };
    const hasRvfc =
      typeof videoWithRvfc.requestVideoFrameCallback === 'function';

    // Fetch MP4 into local RAM Blob and linearly decode ~48 frames once (~1s),
    // eliminating all H.264 keyframe seek stalls and network latency permanently.
    const startFrameExtraction = async () => {
      if (isTouchOnly || disposed) return;

      try {
        const res = await fetch(VIDEO_SRC, {mode: 'cors'});
        if (res.ok && !disposed) {
          const blob = await res.blob();
          if (disposed) return;
          blobUrl = URL.createObjectURL(blob);
          video.src = blobUrl;
        } else {
          video.src = VIDEO_SRC;
        }
      } catch {
        if (disposed) return;
        video.src = VIDEO_SRC;
      }

      const waitMetadata = () =>
        new Promise<void>((resolve, reject) => {
          if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
            resolve();
            return;
          }
          const onMeta = () => {
            cleanup();
            resolve();
          };
          const onErr = () => {
            cleanup();
            reject(new Error('video metadata failed'));
          };
          const cleanup = () => {
            video.removeEventListener('loadedmetadata', onMeta);
            video.removeEventListener('error', onErr);
          };
          video.addEventListener('loadedmetadata', onMeta);
          video.addEventListener('error', onErr);
          video.load();
        });

      try {
        await waitMetadata();
      } catch {
        return;
      }
      if (disposed) return;

      const dur = video.duration;
      const vw = video.videoWidth || 1920;
      const vh = video.videoHeight || 1080;
      mat.uniforms.uVideoSize.value.set(vw, vh);

      const scale = Math.min(1, MAX_CACHE_WIDTH / vw);
      const frameW = Math.max(2, Math.round(vw * scale));
      const frameH = Math.max(2, Math.round(vh * scale));
      const minStep = dur / TARGET_FRAME_COUNT;

      let lastCapturedTime = -1;

      const grabCurrentFrame = () => {
        if (disposed || video.readyState < 2 || video.videoWidth === 0) return;
        const t = video.currentTime;
        if (lastCapturedTime >= 0 && t - lastCapturedTime < minStep * 0.72) {
          return;
        }
        lastCapturedTime = t;
        const cvs = document.createElement('canvas');
        cvs.width = frameW;
        cvs.height = frameH;
        const ctx = cvs.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(video, 0, 0, frameW, frameH);
        frames.push({time: t, canvas: cvs});
      };

      const finishCapture = () => {
        if (disposed) return;
        video.pause();
        video.playbackRate = 1;
        if (captureRvfcId !== undefined && videoWithRvfc.cancelVideoFrameCallback) {
          videoWithRvfc.cancelVideoFrameCallback(captureRvfcId);
          captureRvfcId = undefined;
        }
        if (captureRafId) {
          cancelAnimationFrame(captureRafId);
          captureRafId = 0;
        }

        if (frames.length >= 10) {
          frames.sort((a, b) => a.time - b.time);
          mat.uniforms.uFrameA.value = frameTexA;
          mat.uniforms.uFrameB.value = frameTexB;
          cacheReady = true;
        } else {
          // Fallback: direct scrubbing on already-loaded in-memory Blob video
          fallbackToDirectSeek = true;
          video.currentTime = targetNormRef.current * dur;
        }
      };

      const onEnded = () => {
        grabCurrentFrame();
        video.removeEventListener('ended', onEnded);
        finishCapture();
      };
      video.addEventListener('ended', onEnded);

      // Run a single fast linear playback pass to capture all frames without random seeks
      video.currentTime = 0;
      video.playbackRate = Math.max(1.5, Math.min(4.0, dur / 0.95));

      const pollCapture = () => {
        if (disposed || cacheReady || fallbackToDirectSeek) return;
        grabCurrentFrame();
        if (!video.ended && !video.paused) {
          captureRafId = requestAnimationFrame(pollCapture);
        }
      };

      const scheduleRvfcCapture = () => {
        if (disposed || cacheReady || fallbackToDirectSeek || !hasRvfc) return;
        captureRvfcId = videoWithRvfc.requestVideoFrameCallback!(() => {
          if (disposed || cacheReady || fallbackToDirectSeek) return;
          grabCurrentFrame();
          if (!video.ended && !video.paused) {
            scheduleRvfcCapture();
          }
        });
      };

      try {
        await video.play();
        if (disposed) return;
        if (hasRvfc) {
          scheduleRvfcCapture();
        } else {
          captureRafId = requestAnimationFrame(pollCapture);
        }
      } catch {
        // Autoplay blocked: fall back to direct scrubbing on in-memory Blob video
        video.removeEventListener('ended', onEnded);
        fallbackToDirectSeek = true;
      }
    };

    startFrameExtraction();

    let rafId = 0;
    let lightVal = themeRef.current === 'light' ? 1 : 0;
    let videoBlend = 0;
    let lookX = 0;
    let lookY = 0;
    let lastTime = performance.now();
    let lastUploadedTime = -1;
    let uploadedFirstDirect = false;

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

      // Snappy 60-120fps micro-parallax damping
      const lookEase = 1 - Math.exp(-12 * dt);
      lookX += (targetLookRef.current.x - lookX) * lookEase;
      lookY += (targetLookRef.current.y - lookY) * lookEase;
      mat.uniforms.uLook.value.set(lookX, lookY);

      // Instant, critically-damped cursor-to-head-turn tracking (no 2s delay!)
      const followEase = 1 - Math.exp(-18 * dt);
      smoothNormRef.current +=
        (targetNormRef.current - smoothNormRef.current) * followEase;
      const norm = Math.max(0, Math.min(1, smoothNormRef.current));

      if (cacheReady && frames.length >= 2) {
        const scaled = norm * (frames.length - 1);
        const idxA = Math.min(frames.length - 1, Math.floor(scaled));
        const idxB = Math.min(frames.length - 1, idxA + 1);
        const mixFrac = scaled - idxA;

        if (idxA !== lastIdxA) {
          frameTexA.image = frames[idxA].canvas;
          frameTexA.needsUpdate = true;
          lastIdxA = idxA;
        }
        if (idxB !== lastIdxB) {
          frameTexB.image = frames[idxB].canvas;
          frameTexB.needsUpdate = true;
          lastIdxB = idxB;
        }

        mat.uniforms.uFrameMix.value = idxA === idxB ? 0 : mixFrac;

        if (videoBlend < 0.999) {
          videoBlend += (1 - videoBlend) * (1 - Math.exp(-10 * dt));
          mat.uniforms.uReady.value = videoBlend;
        }
      } else if (
        fallbackToDirectSeek &&
        !isTouchOnly &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        Number.isFinite(video.duration) &&
        video.duration > 0
      ) {
        mat.uniforms.uVideoSize.value.set(video.videoWidth, video.videoHeight);
        mat.uniforms.uFrameMix.value = 0;

        const targetSec = norm * (video.duration - 0.001);
        if (
          !isSeekingRef.current &&
          Math.abs(video.currentTime - targetSec) > 0.012
        ) {
          isSeekingRef.current = true;
          video.currentTime = targetSec;
        }

        if (
          !uploadedFirstDirect ||
          Math.abs(video.currentTime - lastUploadedTime) > 0.001
        ) {
          videoTexture.needsUpdate = true;
          lastUploadedTime = video.currentTime;
          uploadedFirstDirect = true;
        }

        if (uploadedFirstDirect && videoBlend < 0.999) {
          videoBlend += (1 - videoBlend) * (1 - Math.exp(-10 * dt));
          mat.uniforms.uReady.value = videoBlend;
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (captureRafId) cancelAnimationFrame(captureRafId);
      if (captureRvfcId !== undefined && videoWithRvfc.cancelVideoFrameCallback) {
        videoWithRvfc.cancelVideoFrameCallback(captureRvfcId);
      }
      window.removeEventListener('resize', resize);
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
      frames.length = 0;
      geo.dispose();
      mat.dispose();
      videoTexture.dispose();
      frameTexA.dispose();
      frameTexB.dispose();
      portraitTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Direct, instant cursor-X tracking across viewport (0 = left, 0.5 = center, 1 = right)
  useEffect(() => {
    const handlePointerMove = (event: MouseEvent) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const normX = Math.max(0, Math.min(1, event.clientX / vw));
      const normY = Math.max(0, Math.min(1, event.clientY / vh));

      targetNormRef.current = normX;
      targetLookRef.current.x = normX * 2 - 1;
      targetLookRef.current.y = -(normY * 2 - 1);
    };

    window.addEventListener('mousemove', handlePointerMove, {passive: true});
    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
    };
  }, []);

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
        crossOrigin="anonymous"
        muted
        playsInline
        preload="auto"
        onSeeked={handleSeeked}
        className="fixed bottom-0 right-0 w-4 h-4 opacity-[0.001] pointer-events-none"
      />
    </div>
  );
}
