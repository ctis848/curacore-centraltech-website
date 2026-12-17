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

function ProtectedCarouselCanvas({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastDrawnImageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const paintImage = (img: HTMLImageElement) => {
      const targetCanvas = canvasRef.current;
      if (!targetCanvas) return;
      const targetCtx = targetCanvas.getContext("2d");
      if (!targetCtx) return;

      const width = targetCanvas.clientWidth || 1200;
      const height =
        targetCanvas.clientHeight || Math.round((width * 9) / 16) || 675;

      if (targetCanvas.width !== width || targetCanvas.height !== height) {
        targetCanvas.width = width;
        targetCanvas.height = height;
      }

      const natW = img.naturalWidth || width;
      const natH = img.naturalHeight || height;
      const imgRatio = natW / natH;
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

      targetCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
      lastDrawnImageRef.current = img;
    };

    if (lastDrawnImageRef.current) {
      paintImage(lastDrawnImageRef.current);
    }

    const drawToCanvas = (imgSrc: string, isRetry: boolean) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (cancelled) return;
        requestAnimationFrame(() => {
          if (!cancelled) {
            paintImage(img);
          }
        });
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

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const nextItem = images[(index + 1) % images.length];
    if (!nextItem?.src) return;
    const preloader = new window.Image();
    preloader.src = nextItem.src;
  }, [index]);

  const currentImage = images[index] ?? images[0];

  return (
    <div
      data-protected-media="true"
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full max-w-5xl mx-auto select-none"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 bg-slate-100">
        <ProtectedCarouselCanvas
          src={currentImage.src}
          alt={currentImage.alt}
        />

        {/* Transparent Anti-Copy Shield */}
        <div
          aria-hidden="true"
          onContextMenu={(e) => e.preventDefault()}
          className="absolute inset-0 z-10 bg-transparent"
        />
      </div>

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