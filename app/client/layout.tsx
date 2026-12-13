"use client";

import type { ReactNode } from "react";
import ClientSidebar from "@/components/client/ClientSidebar";

export default function ClientLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-slate-50 text-[#0A1628]">
      <ClientSidebar />

      {/* FIXED MAIN WRAPPER */}
      <main className="flex-1 min-w-0 overflow-y-auto pb-20">
        {children}
      </main>
    </div>
  );
}