"use client";

import { useEffect, useState } from "react";

export default function ImageProtectionGuard() {
  const [obscured, setObscured] = useState(false);

  useEffect(() => {
    let longPressTimer: number | undefined;

    const isProtectedElement = (el: HTMLElement | null) =>
      Boolean(
        el &&
          (el.tagName === "IMG" ||
            el.tagName === "CANVAS" ||
            el.closest("picture") ||
            el.closest("[data-protected-media='true']"))
      );

    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (isProtectedElement(target)) {
        e.preventDefault();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!isProtectedElement(target)) return;

      window.clearTimeout(longPressTimer);
      longPressTimer = window.setTimeout(() => {
        setObscured(true);
        window.setTimeout(() => setObscured(false), 1200);
      }, 450);
    };

    const clearLongPress = () => {
      window.clearTimeout(longPressTimer);
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (isProtectedElement(target)) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;

      if (e.key === "PrintScreen") {
        setObscured(true);
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText("").catch(() => {});
        }
        window.setTimeout(() => setObscured(false), 1800);
      }

      if (isCtrlOrMeta && (key === "s" || key === "u" || key === "p")) {
        e.preventDefault();
      }

      if (
        e.key === "F12" ||
        (isCtrlOrMeta && e.shiftKey && (key === "i" || key === "j" || key === "c"))
      ) {
        e.preventDefault();
      }
    };

    const handleVisibilityChange = () => {
      setObscured(document.hidden);
    };
    const handleBlur = () => setObscured(true);
    const handleFocus = () => setObscured(false);
    const handlePageHide = () => setObscured(true);

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchend", clearLongPress);
    document.addEventListener("touchmove", clearLongPress);
    document.addEventListener("touchcancel", clearLongPress);
    document.addEventListener("dragstart", handleDragStart);
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.clearTimeout(longPressTimer);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchend", clearLongPress);
      document.removeEventListener("touchmove", clearLongPress);
      document.removeEventListener("touchcancel", clearLongPress);
      document.removeEventListener("dragstart", handleDragStart);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, []);

  if (!obscured) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9999] bg-[#0A1628]/85 backdrop-blur-xl flex items-center justify-center pointer-events-none select-none"
    >
      <div className="px-6 py-3 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
        CentralCore Media Protected
      </div>
    </div>
  );
}