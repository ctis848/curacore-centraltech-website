"use client";

import type { ReactNode, ElementType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

import {
  HomeIcon,
  KeyIcon,
  ClipboardDocumentListIcon,
  CreditCardIcon,
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  ClockIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  TagIcon,
  CurrencyDollarIcon,
  Bars3Icon,
  XMarkIcon,
  DocumentTextIcon,
  WrenchScrewdriverIcon,
  ChevronDownIcon,
  ClipboardDocumentCheckIcon,
  ArrowRightOnRectangleIcon,
  ComputerDesktopIcon,
} from "@heroicons/react/24/outline";

/* -----------------------------
   NAV STRUCTURE
------------------------------*/
type NavItem = {
  label: string;
  href: string;
  icon: ElementType;
  roles?: string[];
  logout?: boolean;
};

type NavGroup = {
  section: string;
  items: NavItem[];
};

const navItems: NavGroup[] = [
  {
    section: "General",
    items: [{ label: "Dashboard", href: "/admin", icon: HomeIcon }],
  },
  {
    section: "Licensing System",
    items: [
      {
        label: "License Overview",
        href: "/admin/license-overview",
        icon: ChartBarIcon,
      },
      {
        label: "Active Activations",
        href: "/admin/license-activations",
        icon: ComputerDesktopIcon,
      },
      {
        label: "Active Licenses",
        href: "/admin/active-licenses",
        icon: KeyIcon,
      },
      {
        label: "License Requests",
        href: "/admin/license-requests",
        icon: ClipboardDocumentListIcon,
      },
      {
        label: "License-Transfers",
        href: "/admin/license-transfers",
        icon: ClipboardDocumentCheckIcon,
      },
      { label: "Renewals", href: "/admin/renewals", icon: ClockIcon },
    ],
  },
  {
    section: "Finance",
    items: [
      { label: "Payments", href: "/admin/payments", icon: CreditCardIcon },
      { label: "Invoices", href: "/admin/invoices", icon: DocumentTextIcon },
    ],
  },
  {
    section: "Companies",
    items: [
      { label: "Companies", href: "/admin/company", icon: BuildingOfficeIcon },
    ],
  },
  {
    section: "Support",
    items: [
      {
        label: "Support Tickets",
        href: "/admin/support",
        icon: ChatBubbleLeftRightIcon,
      },
      {
        label: "Service Requests",
        href: "/admin/service-requests",
        icon: ClipboardDocumentCheckIcon,
      },
    ],
  },
  {
    section: "Management",
    items: [
      {
        label: "Hospitality Tenants",
        href: "/admin/hospitality-subscriptions",
        icon: BuildingOfficeIcon,
        roles: ["superadmin"],
      },
      {
        label: "Pricing",
        href: "/admin/pricing",
        icon: CurrencyDollarIcon,
      },
      { label: "Coupons", href: "/admin/coupons", icon: TagIcon },
      {
        label: "Cron Logs",
        href: "/admin/cron-logs",
        icon: ClockIcon,
        roles: ["superadmin"],
      },
      {
        label: "Users",
        href: "/admin/users",
        icon: UserGroupIcon,
        roles: ["superadmin"],
      },
    ],
  },
];

/* -----------------------------
   COMPONENT
------------------------------*/
export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const supabase = supabaseBrowser();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [userRole, setUserRole] = useState<string>("admin");

  useEffect(() => {
    let active = true;

    async function resolveRole() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active || !user) return;

        const metaRole = String(
          user.app_metadata?.role || user.user_metadata?.role || ""
        ).toLowerCase();

        if (metaRole === "superadmin" || metaRole === "super_admin") {
          setUserRole("superadmin");
          return;
        }

        const res = await fetch("/api/whoami", {
          cache: "no-store",
          credentials: "include",
        }).catch(() => null);

        if (res?.ok) {
          const data = await res.json().catch(() => ({}));
          const apiRole = String(data?.role || "").toLowerCase();
          if (apiRole) {
            setUserRole(apiRole);
            return;
          }
        }

        setUserRole(metaRole || "admin");
      } catch {
        // Keep least-privileged default on lookup failure
      }
    }

    void resolveRole();
    return () => {
      active = false;
    };
  }, [supabase]);

  const getActiveSection = useCallback(() => {
    const match = navItems.find((group) =>
      group.items.some((item) =>
        item.href === "/admin"
          ? pathname === "/admin"
          : pathname.startsWith(item.href)
      )
    );
    return match?.section ?? null;
  }, [pathname]);

  const [openSection, setOpenSection] = useState<string | null>(() =>
    getActiveSection()
  );

  useEffect(() => {
    const activeSec = getActiveSection();
    if (activeSec) {
      setOpenSection(activeSec);
    }
  }, [getActiveSection]);

  const toggleSection = (section: string) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await supabase.auth.signOut().catch(() => {});
      await fetch("/api/auth/admin-logout", {
        method: "POST",
        credentials: "include",
      }).catch(() => {});
    } finally {
      window.location.href = "/auth/admin/login";
    }
  }

  const renderNavGroups = (isMobile: boolean) =>
    navItems.map((group) => {
      const isOpen = openSection === group.section;
      const visibleItems = group.items.filter(
        (item) => !item.roles || item.roles.includes(userRole)
      );

      if (visibleItems.length === 0) return null;

      return (
        <div key={group.section} className={isMobile ? "" : "mb-2"}>
          <button
            type="button"
            onClick={() => toggleSection(group.section)}
            aria-expanded={isOpen}
            className={`flex items-center justify-between w-full px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider hover:bg-slate-100 rounded-xl transition cursor-pointer ${
              isMobile ? "mt-2 mb-1" : ""
            }`}
          >
            {(!collapsed || isMobile) && <span>{group.section}</span>}
            <ChevronDownIcon
              className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-[#2563EB]" : "rotate-0"
              }`}
            />
          </button>

          {isOpen && (
            <div className="space-y-1 mt-1">
              {visibleItems.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={isMobile ? () => setMobileOpen(false) : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                      active
                        ? "bg-[#0A1628] text-white shadow-2xs"
                        : "text-slate-700 hover:bg-slate-100 hover:text-[#0A1628]"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        active ? "text-[#2563EB]" : "text-slate-500"
                      }`}
                    />
                    {(!collapsed || isMobile) && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    });

  return (
    <div className="min-h-screen flex bg-slate-50 text-[#0A1628]">
      {/* SIDEBAR (DESKTOP) */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-200 bg-white shadow-2xs sticky top-0 h-screen transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="px-4 py-5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-20">
          {!collapsed && (
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-[#2563EB] text-[10px] font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                CentralCore Admin
              </span>
              <p className="text-xs text-slate-500 mt-1 m-0">
                Management Console
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
          >
            <Bars3Icon className="w-5 h-5 text-[#0A1628]" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
          {renderNavGroups(false)}

          <div className="pt-2 border-t border-slate-200">
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-full bg-[#0A1628] hover:bg-slate-800 disabled:opacity-60 text-xs font-bold text-white shadow-2xs transition cursor-pointer"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4 shrink-0" />
              {!collapsed && (
                <span>{loggingOut ? "Logging out..." : "Logout"}</span>
              )}
            </button>
          </div>
        </nav>
      </aside>

      {/* MOBILE SIDEBAR */}
      {mobileOpen && (
        <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 shadow-2xl z-40 flex flex-col md:hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white">
            <h1 className="text-base font-extrabold text-[#0A1628] m-0">
              Admin Menu
            </h1>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close mobile menu"
              className="p-1.5 rounded-xl hover:bg-slate-100"
            >
              <XMarkIcon className="w-5 h-5 text-[#0A1628]" />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
            {renderNavGroups(true)}

            <div className="pt-2 border-t border-slate-200">
              <button
                type="button"
                disabled={loggingOut}
                onClick={async () => {
                  setMobileOpen(false);
                  await handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#0A1628] hover:bg-slate-800 disabled:opacity-60 text-xs font-bold text-white shadow-2xs transition"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                <span>{loggingOut ? "Logging out..." : "Logout"}</span>
              </button>
            </div>
          </nav>
        </aside>
      )}

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden px-4 py-3.5 flex justify-between items-center bg-white border-b border-slate-200 shadow-2xs sticky top-0 z-30">
          <h1 className="text-base font-extrabold text-[#0A1628] m-0">
            Admin
          </h1>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open mobile menu"
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100"
          >
            <Bars3Icon className="w-5 h-5 text-[#0A1628]" />
          </button>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}