import { useEffect, useRef } from 'react';

// Luminous Crystal Sky -> Deep Xanh Biếc Aurora canvas over soft porcelain white
export default function AuroraBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const blobs = [
      { cx: 0.16, cy: 0.14, r: 0.50, speedX: 0.18, speedY: 0.13, phase: 0.0, color: 'rgba(125, 211, 252, 0.42)' },
      { cx: 0.84, cy: 0.22, r: 0.52, speedX: -0.15, speedY: 0.17, phase: 1.7, color: 'rgba(56, 189, 248, 0.28)' },
      { cx: 0.52, cy: 0.62, r: 0.55, speedX: 0.13, speedY: -0.16, phase: 3.1, color: 'rgba(186, 230, 253, 0.40)' },
      { cx: 0.25, cy: 0.82, r: 0.46, speedX: -0.18, speedY: -0.12, phase: 4.4, color: 'rgba(2, 132, 199, 0.18)' },
    ];

    let animId = 0;
    const startTime = performance.now();

    const drawFrame = (now) => {
      const t = (now - startTime) * 0.00034;
      ctx.clearRect(0, 0, width, height);

      const base = Math.max(width, height);
      for (const b of blobs) {
        const x = (b.cx + Math.sin(t * b.speedX * 4 + b.phase) * 0.09) * width;
        const y = (b.cy + Math.cos(t * b.speedY * 4 + b.phase) * 0.08) * height;
        const radius = b.r * base;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, b.color);
        grad.addColorStop(0.55, b.color.replace(/[\d.]+\)$/, '0.12)'));
        grad.addColorStop(1, 'rgba(247, 251, 255, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="aurora-canvas"
    />
  );
}
