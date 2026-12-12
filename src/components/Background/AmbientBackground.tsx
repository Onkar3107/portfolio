import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  accent: 'blue' | 'violet' | 'white';
}

export const AmbientBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 768 ? 32 : 64;
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16 - 0.04,
      radius: Math.random() * 1.4 + 0.5,
      alpha: Math.random() * 0.45 + 0.15,
      accent: idx % 6 === 0 ? 'blue' : idx % 6 === 3 ? 'violet' : 'white',
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle =
          p.accent === 'blue'
            ? `rgba(122, 162, 247, ${p.alpha})`
            : p.accent === 'violet'
              ? `rgba(187, 154, 247, ${p.alpha})`
              : `rgba(230, 237, 247, ${p.alpha * 0.65})`;
        ctx.fill();
      }
    };

    if (prefersReduced) {
      drawFrame();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    const tick = () => {
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8;
        if (p.y > height + 8) p.y = -8;
      }
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: MouseEvent) => {
      if (spotlightRef.current) {
        spotlightRef.current.style.background = `radial-gradient(520px circle at ${e.clientX}px ${e.clientY}px, rgba(122, 162, 247, 0.075), transparent 65%)`;
      }
    };

    tick();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handlePointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handlePointerMove);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(122, 162, 247, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(122, 162, 247, 0.03) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Tokyo Night ambient orbs */}
      <div
        className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(187, 154, 247, 0.22), transparent 70%)',
        }}
      />
      <div
        className="absolute -top-20 -right-16 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(122, 162, 247, 0.22), transparent 70%)',
        }}
      />

      {/* Interactive cursor spotlight */}
      <div ref={spotlightRef} className="absolute inset-0 transition-opacity duration-300" />

      {/* Lightweight drifting particle field */}
      <canvas ref={canvasRef} className="absolute inset-0 block" />
    </div>
  );
};
