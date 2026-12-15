"use client";

import { useState, useEffect, useRef } from "react";

const FALLBACK_IMAGE = "/hero-clinician.png";

const images = [
  { src: "/emr-1.jpg", alt: "CentralCore EMR Dashboard" },
  { src: "/emr-2.jpg", alt: "CentralCore EMR Interface" },
  { src: "/emr-3.jpg", alt: "CentralCore EMR Dashboard" },
  { src: "/emr-4.jpg", alt: "CentralCore EMR Interface" },
  { src: "/emr-5.jpg", alt: "CentralCore EMR Dashboard" },
  { src: "/emr-6.jpg", alt: "CentralCore EMR Interface" },
  { src: "/emr-7.jpg", alt: "CentralCore EMR Interface" },
  { src: "/emr-8.jpg", alt: "CentralCore EMR Interface" },
];

function drawCanvasWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opacity = 0.22
) {
  ctx.save();
  ctx.font = `bold ${Math.max(14, Math.round(width * 0.022))}px system-ui, sans-serif`;
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-0.35);

  const stepX = Math.max(220, Math.round(width * 0.34));
  const stepY = Math.max(110, Math.round(height * 0.24));

  for (let y = -height; y <= height; y += stepY) {
    for (let x = -width; x <= width; x += stepX) {
      // Dark offset pass for readability on bright screens
      ctx.globalAlpha = opacity * 0.75;
      ctx.fillStyle = "#0A1628";
      ctx.fillText("© CENTRALCORE • CTIS", x + 1, y + 1);

      // Light pass for readability on dark areas
      ctx.globalAlpha = opacity;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText("© CENTRALCORE • CTIS", x, y);
    }
  }
  ctx.restore();
}

function ProtectedCarouselCanvas({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drawToCanvas = (imgSrc: string, isRetry: boolean) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (cancelled || !canvasRef.current) return;
        const targetCanvas = canvasRef.current;
        const targetCtx = targetCanvas.getContext("2d");
        if (!targetCtx) return;

        const width = targetCanvas.clientWidth || 1200;
        const height =
          targetCanvas.clientHeight || Math.round((width * 9) / 16) || 675;

        targetCanvas.width = width;
        targetCanvas.height = height;

        const imgRatio = img.width / img.height;
        const boxRatio = width / height;
        let drawW = width;
        let drawH = height;
        let offsetX = 0;
        let offsetY = 0;

        if (imgRatio > boxRatio) {
          drawW = height * imgRatio;
          offsetX = (width - drawW) / 2;
        } else {
          drawH = width / imgRatio;
          offsetY = (height - drawH) / 2;
        }

        targetCtx.clearRect(0, 0, width, height);
        targetCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
        drawCanvasWatermark(targetCtx, width, height, 0.22);
      };

      img.onerror = () => {
        if (!cancelled && !isRetry && imgSrc !== FALLBACK_IMAGE) {
          drawToCanvas(FALLBACK_IMAGE, true);
        }
      };

      img.src = imgSrc;
    };

    drawToCanvas(src || FALLBACK_IMAGE, false);

    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className="w-full h-full block select-none pointer-events-none"
    />
  );
}

export default function EMRCarousel() {
  const [index, setIndex] = useState(0);

  // Auto-rotate every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const currentImage = images[index] ?? images[0];

  return (
    <div
      data-protected-media="true"
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full max-w-5xl mx-auto select-none"
    >
      {/* Protected Canvas Container */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 bg-slate-100">
        <ProtectedCarouselCanvas
          key={`${index}-${currentImage.src}`}
          src={currentImage.src}
          alt={currentImage.alt}
        />

        {/* Transparent Anti-Copy Shield */}
        <div
          aria-hidden="true"
          onContextMenu={(e) => e.preventDefault()}
          className="absolute inset-0 z-10 bg-transparent"
        />

        {/* Subtle Brand Watermark */}
        <div
          aria-hidden="true"
          className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-[#0A1628]/55 backdrop-blur-xs border border-white/15 text-[10px] font-bold uppercase tracking-widest text-white/85 pointer-events-none"
        >
          &copy; CentralCore
        </div>
      </div>

      {/* Navigation dots */}
      <div className="flex justify-center mt-6 space-x-3">
        {images.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show slide ${i + 1}`}
            className={`w-4 h-4 rounded-full transition-all cursor-pointer ${
              i === index
                ? "bg-teal-600 scale-110"
                : "bg-gray-400 dark:bg-gray-600"
            }`}
          />
        ))}
      </div>
    </div>
  );
}