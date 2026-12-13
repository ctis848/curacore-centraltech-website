"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/dashboard/Topbar";

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50 text-[#0A1628]">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={`flex-1 min-h-screen bg-slate-50 transition-all ${
          collapsed ? "ml-20" : "ml-64"
        }`}
      >
        <Topbar
          collapsed={collapsed}
          toggleCollapse={() => setCollapsed(!collapsed)}
          openMobile={() => setMobileOpen(true)}
        />

        <main className="p-6 sm:p-10 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}