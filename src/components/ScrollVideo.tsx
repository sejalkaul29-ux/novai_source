import { useEffect, useRef, useState } from 'react';

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260729_102822_0e6c87e8-c141-4744-bf32-ad30db296371.mp4';
const POSTER_SRC = '/hero-poster.jpg';

const MAX_FRAMES = 90;
const MIN_FRAMES = 24;
const FRAMES_PER_SECOND = 12;
const MAX_FRAME_WIDTH = 960;

function drawCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  const scale = Math.max(canvasWidth / sourceWidth, canvasHeight / sourceHeight);
  const drawWidth = sourceWidth * scale;
  const drawHeight = sourceHeight * scale;
  const dx = (canvasWidth - drawWidth) / 2;
  const dy = (canvasHeight - drawHeight) / 2;
  ctx.drawImage(source, dx, dy, drawWidth, drawHeight);
}

export default function ScrollVideo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const posterRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const offscreenVideoRef = useRef<HTMLVideoElement | null>(null);
  const framesRef = useRef<ImageBitmap[]>([]);
  const framesReadyRef = useRef(false);

  const smoothedRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastSeekTimeRef = useRef(0);

  const [posterFaded, setPosterFaded] = useState(false);
  const [framesReady, setFramesReady] = useState(false);
  const [videoHasFrame, setVideoHasFrame] = useState(false);

  // Track scroll progress target (raw, unsmoothed).
  useEffect(() => {
    function onScroll() {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
      targetRef.current = Math.min(1, Math.max(0, progress));
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Set up visible video: fade poster out once it has a decoded frame.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    function handleLoadedData() {
      setVideoHasFrame(true);
      setPosterFaded(true);
    }

    video.addEventListener('loadeddata', handleLoadedData);
    video.load();

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
    };
  }, []);

  // Build the offscreen frame cache once the visible video has data.
  useEffect(() => {
    if (!videoHasFrame) return;

    let cancelled = false;

    async function extractFrames() {
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (cancelled) return;

      const offVideo = document.createElement('video');
      offVideo.src = VIDEO_SRC;
      offVideo.crossOrigin = 'anonymous';
      offVideo.muted = true;
      offVideo.playsInline = true;
      offVideo.preload = 'auto';
      offscreenVideoRef.current = offVideo;

      await new Promise<void>((resolve, reject) => {
        offVideo.addEventListener('loadedmetadata', () => resolve(), { once: true });
        offVideo.addEventListener('error', () => reject(new Error('offscreen video failed')), {
          once: true,
        });
      }).catch(() => null);

      if (cancelled || !offVideo.duration || Number.isNaN(offVideo.duration)) return;

      const duration = offVideo.duration;
      const frameCount = Math.min(
        MAX_FRAMES,
        Math.max(MIN_FRAMES, Math.floor(duration * FRAMES_PER_SECOND)),
      );

      const scale = Math.min(1, MAX_FRAME_WIDTH / (offVideo.videoWidth || MAX_FRAME_WIDTH));
      const frameWidth = Math.round((offVideo.videoWidth || MAX_FRAME_WIDTH) * scale);
      const frameHeight = Math.round((offVideo.videoHeight || 540) * scale);

      const offCanvas = document.createElement('canvas');
      offCanvas.width = frameWidth;
      offCanvas.height = frameHeight;
      const offCtx = offCanvas.getContext('2d');
      if (!offCtx) return;

      const frames: ImageBitmap[] = [];

      for (let i = 0; i < frameCount; i++) {
        if (cancelled) return;
        const t = (i / (frameCount - 1)) * Math.max(0, duration - 0.05);
        await new Promise<void>((resolve) => {
          function onSeeked() {
            offVideo.removeEventListener('seeked', onSeeked);
            resolve();
          }
          offVideo.addEventListener('seeked', onSeeked);
          offVideo.currentTime = t;
        });
        if (cancelled) return;
        offCtx.drawImage(offVideo, 0, 0, frameWidth, frameHeight);
        try {
          const bitmap = await createImageBitmap(offCanvas);
          frames.push(bitmap);
        } catch {
          // ignore individual frame failures
        }
      }

      if (!cancelled && frames.length > 0) {
        framesRef.current = frames;
        framesReadyRef.current = true;
        setFramesReady(true);
      }
    }

    extractFrames();

    return () => {
      cancelled = true;
    };
  }, [videoHasFrame]);

  // Main render loop: lerp-smooth progress, draw the right layer.
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function resizeCanvas() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function tick() {
      smoothedRef.current += (targetRef.current - smoothedRef.current) * 0.12;
      const progress = smoothedRef.current;

      if (framesReadyRef.current && framesRef.current.length > 0 && canvas && ctx) {
        const frames = framesRef.current;
        const idx = Math.min(frames.length - 1, Math.round(progress * (frames.length - 1)));
        const bitmap = frames[idx];
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawCover(ctx, bitmap, bitmap.width, bitmap.height, canvas.width, canvas.height);
      } else if (video && video.duration) {
        const targetTime = progress * Math.max(0, video.duration - 0.05);
        if (Math.abs(video.currentTime - targetTime) > 0.04) {
          lastSeekTimeRef.current = targetTime;
          try {
            video.currentTime = targetTime;
          } catch {
            // ignore seek errors before metadata is ready
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 overflow-hidden bg-[#0a0a0a] pointer-events-none"
      aria-hidden="true"
    >
      <img
        ref={posterRef}
        src={POSTER_SRC}
        alt=""
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          posterFaded ? 'opacity-0' : 'opacity-100'
        }`}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        muted
        playsInline
        preload="auto"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          videoHasFrame && !framesReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
          framesReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
