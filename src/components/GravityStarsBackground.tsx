import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  life?: number;
  maxLife?: number;
  twinkle?: number;
}

/**
 * Dual-layer Interactive Gravity Stars & Click-Glitter Canvas:
 * - Background layer (z-0): ambient stars gravitating gently toward pointer.
 * - Foreground glitter layer (z-[80], pointer-events-none): spawns twinkling
 *   4-point glitter stars on EVERY click/tap anywhere, even over cards & buttons.
 */
export function GravityStarsBackground() {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!bgCanvas || !fxCanvas) return;
    const bgCtx = bgCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!bgCtx || !fxCtx) return;

    let animId = 0;
    let width = (bgCanvas.width = fxCanvas.width = window.innerWidth);
    let height = (bgCanvas.height = fxCanvas.height = window.innerHeight);

    const isMobile = width < 768;
    const baseCount = isMobile ? 28 : 54;
    const pointer = { x: width / 2, y: height / 2, active: false };

    const getPalette = () =>
      themeRef.current === 'dark'
        ? ['#A3E635', '#A78BFA', '#FFFFFF', '#FDE047']
        : ['#7C3AED', '#65A30D', '#F59E0B', '#EC4899'];

    const createAmbientStar = (): Star => {
      const palette = getPalette();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        size: Math.random() * 1.9 + 0.9,
        alpha: Math.random() * 0.45 + 0.2,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    };

    const stars: Star[] = Array.from({ length: baseCount }, createAmbientStar);
    const burstStars: Star[] = [];
    let lastBurstAt = 0;

    const spawnBurst = (cx: number, cy: number) => {
      const now = performance.now();
      // Throttle simultaneous / rapid multi-touch bursts
      if (now - lastBurstAt < 140) return;
      lastBurstAt = now;

      const palette = getPalette();
      const count = isMobile ? 5 : 8;
      for (let i = 0; i < count; i++) {
        if (burstStars.length >= 28) burstStars.shift();
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = Math.random() * 2.2 + 0.85;
        burstStars.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 1.6 + 1.5,
          alpha: 0.62,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 0,
          maxLife: 38 + Math.random() * 16,
          twinkle: Math.random() * Math.PI * 2,
        });
      }
    };

    const onResize = () => {
      width = bgCanvas.width = fxCanvas.width = window.innerWidth;
      height = bgCanvas.height = fxCanvas.height = window.innerHeight;
    };

    const onMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      spawnBurst(e.clientX, e.clientY);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    // Capture phase ensures glitter spawns on EVERY click even if a button calls stopPropagation
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

    const drawSparkle = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      r: number,
      color: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = color;
      ctx.translate(x, y);
      ctx.beginPath();
      // 4-point glitter star
      ctx.moveTo(0, -r * 1.8);
      ctx.quadraticCurveTo(0, 0, r * 1.8, 0);
      ctx.quadraticCurveTo(0, 0, 0, r * 1.8);
      ctx.quadraticCurveTo(0, 0, -r * 1.8, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r * 1.8);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      bgCtx.clearRect(0, 0, width, height);
      fxCtx.clearRect(0, 0, width, height);

      for (const s of stars) {
        if (pointer.active) {
          const dx = pointer.x - s.x;
          const dy = pointer.y - s.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 900 && distSq < 48000) {
            const force = 0.018 / Math.sqrt(distSq);
            s.vx += dx * force;
            s.vy += dy * force;
          }
        }
        s.vx *= 0.985;
        s.vy *= 0.985;
        s.x += s.vx;
        s.y += s.vy;

        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;
        if (s.y < 0) s.y = height;
        if (s.y > height) s.y = 0;

        bgCtx.globalAlpha = s.alpha;
        bgCtx.fillStyle = s.color;
        bgCtx.beginPath();
        bgCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        bgCtx.fill();
      }
      bgCtx.globalAlpha = 1;

      for (let i = burstStars.length - 1; i >= 0; i--) {
        const b = burstStars[i];
        b.life = (b.life ?? 0) + 1;
        b.vx *= 0.95;
        b.vy = b.vy * 0.95 + 0.04; // Subtle gravity pull
        b.x += b.vx;
        b.y += b.vy;

        const progress = b.life / (b.maxLife ?? 56);
        if (progress >= 1) {
          burstStars.splice(i, 1);
          continue;
        }

        const flicker = 0.65 + 0.35 * Math.sin((b.twinkle ?? 0) + b.life * 0.45);
        drawSparkle(
          fxCtx,
          b.x,
          b.y,
          b.size * (1 - progress * 0.45),
          b.color,
          (1 - progress) * flicker
        );
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
    };
  }, []);

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-0"
      />
      <canvas
        ref={fxCanvasRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-[80]"
      />
    </>
  );
}
