"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function PortalRoleToggle() {
  const pathname = usePathname();
  const isAdmin = pathname?.includes("/auth/admin");

  return (
    <div
      role="group"
      aria-label="Switch between Client and Admin login"
      className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200"
    >
      <Link
        href="/auth/client/login"
        className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
          !isAdmin
            ? "bg-[#0A1628] text-white shadow-2xs"
            : "text-slate-600 hover:text-[#0A1628]"
        }`}
      >
        Client Login
      </Link>

      <Link
        href="/auth/admin/login"
        className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
          isAdmin
            ? "bg-[#2563EB] text-white shadow-2xs"
            : "text-slate-600 hover:text-[#0A1628]"
        }`}
      >
        Admin Login
      </Link>
    </div>
  );
}