import React, { useEffect, useRef } from 'react';

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isViolet: boolean;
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

    const count = width < 768 ? 24 : 44;
    const nodes: NodePoint[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      radius: Math.random() * 1.4 + 0.8,
      isViolet: idx % 3 === 0,
    }));

    const linkDistance = width < 768 ? 105 : 145;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle connected mesh lines
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < linkDistance) {
            const alpha = (1 - dist / linkDistance) * 0.14;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(122, 162, 247, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = n.isViolet ? 'rgba(187, 154, 247, 0.45)' : 'rgba(122, 162, 247, 0.5)';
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
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: MouseEvent) => {
      if (spotlightRef.current) {
        spotlightRef.current.style.background = `radial-gradient(560px circle at ${e.clientX}px ${e.clientY}px, rgba(122, 162, 247, 0.08), transparent 65%)`;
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
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(122, 162, 247, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(122, 162, 247, 0.03) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div
        className="absolute -top-24 -left-20 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(122, 162, 247, 0.24), transparent 70%)',
        }}
      />
      <div
        className="absolute -bottom-24 -right-16 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(187, 154, 247, 0.22), transparent 70%)',
        }}
      />

      <div ref={spotlightRef} className="absolute inset-0 transition-opacity duration-300" />
      <canvas ref={canvasRef} className="absolute inset-0 block" />
    </div>
  );
};
