"use client";

import { useEffect, useRef } from "react";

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

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const drawStyledCard = (targetCanvas: HTMLCanvasElement) => {
      const ctx = targetCanvas.getContext("2d");
      if (!ctx) return;

      const width = targetCanvas.clientWidth || 800;
      const height = targetCanvas.clientHeight || 500;
      targetCanvas.width = width;
      targetCanvas.height = height;

      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#0A1628");
      grad.addColorStop(1, "#2563EB");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
      ctx.beginPath();
      ctx.arc(
        width * 0.82,
        height * 0.28,
        Math.min(width, height) * 0.24,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `bold ${Math.max(20, Math.round(width * 0.045))}px system-ui, sans-serif`;
      ctx.fillText(`${icon}  ${title}`, 36, height * 0.46);

      ctx.fillStyle = "rgba(226, 232, 240, 0.9)";
      ctx.font = `${Math.max(13, Math.round(width * 0.022))}px system-ui, sans-serif`;
      ctx.fillText("CentralCore Enterprise Solutions", 36, height * 0.54);
    };

    const drawImageToCanvas = (imgSrc: string, triedFallback: boolean) => {
      const img = new window.Image();
      img.onload = () => {
        if (cancelled || !canvasRef.current) return;
        const targetCanvas = canvasRef.current;
        const targetCtx = targetCanvas.getContext("2d");
        if (!targetCtx) return;

        const width = targetCanvas.clientWidth || 800;
        const height = targetCanvas.clientHeight || 500;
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
          offsetY = 0;
        }

        targetCtx.clearRect(0, 0, width, height);
        targetCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
      };

      img.onerror = () => {
        if (cancelled || !canvasRef.current) return;
        if (!triedFallback && imgSrc !== fallbackSrc) {
          drawImageToCanvas(fallbackSrc, true);
        } else {
          drawStyledCard(canvasRef.current);
        }
      };

      img.src = imgSrc;
    };

    drawImageToCanvas(src || fallbackSrc, false);

    return () => {
      cancelled = true;
    };
  }, [src, title, icon, fallbackSrc]);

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