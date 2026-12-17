"use client";

import { useEffect, useRef, useState } from "react";

const FALLBACK_IMAGE = "/hero-clinician.png";

export type ProtectedCanvasGraphicProps = {
  src: string;
  alt: string;
  title: string;
  icon: string;
  fallbackSrc?: string;
  watermarkOpacity?: number;
};

export default function ProtectedCanvasGraphic({
  src,
  alt,
  title,
  icon,
  fallbackSrc = FALLBACK_IMAGE,
}: ProtectedCanvasGraphicProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastDrawnImageRef = useRef<HTMLImageElement | null>(null);
  const [sizeTick, setSizeTick] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
          setSizeTick((n) => n + 1);
        }
      }
    });

    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getBoxSize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.round(rect.width || canvas.clientWidth || 0);
      const height = Math.round(rect.height || canvas.clientHeight || 0);
      return { width, height };
    };

    const drawStyledCard = () => {
      const targetCanvas = canvasRef.current;
      if (!targetCanvas) return;
      const ctx = targetCanvas.getContext("2d");
      if (!ctx) return;

      const { width, height } = getBoxSize();
      const w = width || 800;
      const h = height || 500;
      targetCanvas.width = w;
      targetCanvas.height = h;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#0A1628");
      grad.addColorStop(1, "#2563EB");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `bold ${Math.max(20, Math.round(w * 0.04))}px system-ui, sans-serif`;
      ctx.fillText(`${icon}  ${title}`, 32, h * 0.46);

      ctx.fillStyle = "rgba(226, 232, 240, 0.9)";
      ctx.font = `${Math.max(13, Math.round(w * 0.022))}px system-ui, sans-serif`;
      ctx.fillText("CentralCore Enterprise Solutions", 32, h * 0.54);
    };

    const paintLoadedImage = (img: HTMLImageElement) => {
      const targetCanvas = canvasRef.current;
      if (!targetCanvas) return;
      const targetCtx = targetCanvas.getContext("2d");
      if (!targetCtx) return;

      const { width, height } = getBoxSize();
      if (width === 0 || height === 0) return;

      targetCanvas.width = width;
      targetCanvas.height = height;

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

    // Keep previous image visible on resize/source change until the new one is ready
    if (lastDrawnImageRef.current) {
      paintLoadedImage(lastDrawnImageRef.current);
    }

    const loadAndDraw = (targetSrc: string, triedFallback: boolean) => {
      const img = new window.Image();
      img.onload = () => {
        if (cancelled) return;
        requestAnimationFrame(() => {
          if (!cancelled) paintLoadedImage(img);
        });
      };
      img.onerror = () => {
        if (cancelled) return;
        if (!triedFallback && targetSrc !== fallbackSrc) {
          loadAndDraw(fallbackSrc, true);
        } else if (!lastDrawnImageRef.current) {
          drawStyledCard();
        }
      };
      img.src = targetSrc;
    };

    loadAndDraw(src || fallbackSrc, false);

    return () => {
      cancelled = true;
    };
  }, [src, title, icon, fallbackSrc, sizeTick]);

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