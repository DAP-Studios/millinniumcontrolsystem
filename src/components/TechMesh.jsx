import { useEffect, useRef } from 'react';

export default function TechMesh() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rows = 18;
    const cols = 32;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let frame;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let gradient;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, 'rgba(56,189,248,0.02)');
      gradient.addColorStop(0.5, 'rgba(100,210,255,0.48)');
      gradient.addColorStop(1, 'rgba(56,189,248,0.04)');
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !frame && !reducedMotion.matches) {
        frame = requestAnimationFrame(animate);
      }
      if (!isVisible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    visibilityObserver.observe(canvas);

    const points = Array.from({ length: rows + 1 }, () =>
      Array.from({ length: cols + 1 }, () => ({ x: 0, y: 0 }))
    );

    const animate = (timestamp) => {
      frame = 0;
      if (!isVisible) return;
      const time = reducedMotion.matches ? 0 : timestamp * 0.0008;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i <= rows; i += 1) {
        for (let j = 0; j <= cols; j += 1) {
          const u = j / cols;
          const v = i / rows;
          const wave =
            Math.sin(u * 8 + v * 4 - time) * height * 0.12 +
            Math.cos(v * 7 - u * 5 + time * 0.7) * height * 0.08;

          points[i][j].x =
            width * 0.5 +
            (u - 0.5) * width * 1.15 +
            (v - 0.5) * width * 0.35;
          points[i][j].y =
            height * 0.5 +
            (v - 0.5) * height * 0.55 +
            wave;
        }
      }

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 0.7;
      ctx.beginPath();

      for (let i = 0; i <= rows; i += 1) {
        for (let j = 0; j <= cols; j += 1) {
          const { x, y } = points[i][j];
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }

      for (let j = 0; j <= cols; j += 1) {
        for (let i = 0; i <= rows; i += 1) {
          const { x, y } = points[i][j];
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }

      ctx.stroke();

      for (let i = 0; i <= rows; i += 4) {
        for (let j = 0; j <= cols; j += 5) {
          const { x, y } = points[i][j];
          const opacity =
            0.25 + 0.65 * Math.pow(Math.sin(time + i + j), 4);

          ctx.beginPath();
          ctx.arc(x, y, 1.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(160,225,255,${opacity})`;
          ctx.fill();
        }
      }

      if (!reducedMotion.matches) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  return (
    <div className="home-hero__tech-canvas" aria-hidden="true">
      <canvas ref={canvasRef} className="home-hero__mesh" />
    </div>
  );
}
