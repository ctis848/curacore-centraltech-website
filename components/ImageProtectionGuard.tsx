"use client";

import { useEffect, useState } from "react";

export default function ImageProtectionGuard() {
  const [obscured, setObscured] = useState(false);

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (
        target.tagName === "IMG" ||
        target.closest("picture") ||
        target.closest("[data-protected-media='true']")
      ) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === "IMG") {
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

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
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