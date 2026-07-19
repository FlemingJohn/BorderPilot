import { useEffect, useRef } from "react";

export function HexHalo() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hexSize = 34;
    const hexWidth = Math.sqrt(3) * hexSize;
    const hexHeight = 2 * hexSize;
    const xOffset = hexWidth;
    const yOffset = hexHeight * 0.75;

    let width = 0;
    let height = 0;
    let time = 0;
    let animationId = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function isDark() {
      const theme = document.documentElement.getAttribute("data-theme");
      if (theme) return theme === "dark";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawHex(x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const hx = x + r * Math.cos(angle);
        const hy = y + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
    }

    function render() {
      ctx.clearRect(0, 0, width, height);
      const stroke = isDark() ? "184, 245, 47" : "96, 135, 0";
      const rows = Math.ceil(height / yOffset) + 1;
      const cols = Math.ceil(width / xOffset) + 1;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * xOffset + (row % 2) * (xOffset / 2);
          const y = row * yOffset;
          const dist = Math.sqrt(x * x + y * y);
          const wave = Math.sin(dist * 0.006 - time * 0.02);
          const alpha = ((wave + 1) / 2) * 0.34 + 0.04;
          const highlight = wave > 0.94;
          ctx.strokeStyle = `rgba(${stroke}, ${alpha})`;
          ctx.lineWidth = 1;
          if (highlight) {
            ctx.fillStyle = "rgba(184, 245, 47, 0.18)";
            ctx.shadowBlur = 14;
            ctx.shadowColor = "#b8f52f";
          } else {
            ctx.fillStyle = "transparent";
            ctx.shadowBlur = 0;
          }
          drawHex(x, y, hexSize - 2);
          if (highlight) ctx.fill();
        }
      }
    }

    function loop() {
      render();
      time++;
      animationId = window.requestAnimationFrame(loop);
    }

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (reduce) render();
    });
    observer.observe(canvas);

    if (reduce) {
      time = 40;
      render();
    } else {
      loop();
    }

    return () => {
      window.cancelAnimationFrame(animationId);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
