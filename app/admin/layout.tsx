"use client";

import type { ReactNode, ElementType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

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
  Bars3Icon,
  XMarkIcon,
  DocumentTextIcon,
  WrenchScrewdriverIcon,
  ChevronDownIcon,
  ClipboardDocumentCheckIcon,
} from "@heroicons/react/24/outline";

/* -----------------------------
   ROLE (dynamic in real system)
------------------------------*/
const userRole = "superadmin";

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
        label: "Machine History",
        href: "/admin/machine-history",
        icon: WrenchScrewdriverIcon,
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
  {
    section: "Account",
    items: [
      {
        label: "Logout",
        href: "/api/auth/admin-logout",
        icon: XMarkIcon,
        logout: true,
      },
    ],
  },
];

/* -----------------------------
   COMPONENT
------------------------------*/
export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-[#0A1628]">
      {/* SIDEBAR (DESKTOP) */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-200 bg-white shadow-2xs sticky top-0 h-screen transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        {/* HEADER */}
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
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 transition"
          >
            <Bars3Icon className="w-5 h-5 text-[#0A1628]" />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
          {navItems.map((group, index) => {
            const isOpen = openSections[group.section] ?? true;

            return (
              <div key={index} className="mb-2">
                {/* SECTION HEADER */}
                <button
                  type="button"
                  onClick={() => toggleSection(group.section)}
                  className="flex items-center justify-between w-full px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider hover:bg-slate-100 rounded-xl transition"
                >
                  {!collapsed && <span>{group.section}</span>}
                  <ChevronDownIcon
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>

                {/* SECTION ITEMS */}
                <div
                  className={`overflow-hidden transition-all duration-300 space-y-1 mt-1 ${
                    isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  {group.items
                    .filter(
                      (item) => !item.roles || item.roles.includes(userRole)
                    )
                    .map((item) => {
                      const active = isActive(item.href);
                      const Icon = item.icon;

                      const content = (
                        <div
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
                          {!collapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </div>
                      );

                      if (item.logout) {
                        return (
                          <form
                            key={item.href}
                            action="/auth/admin/login"
                            method="POST"
                            className="w-full"
                          >
                            <button type="submit" className="w-full text-left">
                              {content}
                            </button>
                          </form>
                        );
                      }

                      return (
                        <Link key={item.href} href={item.href}>
                          {content}
                        </Link>
                      );
                    })}
                </div>
              </div>
            );
          })}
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
            {navItems.map((group, index) => (
              <div key={index}>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-3 mb-1 px-3">
                  {group.section}
                </div>

                <div className="space-y-1">
                  {group.items
                    .filter(
                      (item) => !item.roles || item.roles.includes(userRole)
                    )
                    .map((item) => {
                      const active = isActive(item.href);
                      const Icon = item.icon;

                      if (item.logout) {
                        return (
                          <form
                            key={item.href}
                            action="/auth/admin/login"
                            method="POST"
                            className="w-full"
                          >
                            <button
                              type="submit"
                              onClick={() => setMobileOpen(false)}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold w-full text-left transition ${
                                active
                                  ? "bg-[#0A1628] text-white"
                                  : "text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              <Icon
                                className={`w-5 h-5 ${
                                  active ? "text-[#2563EB]" : "text-slate-500"
                                }`}
                              />
                              {item.label}
                            </button>
                          </form>
                        );
                      }

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                            active
                              ? "bg-[#0A1628] text-white"
                              : "text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 ${
                              active ? "text-[#2563EB]" : "text-slate-500"
                            }`}
                          />
                          {item.label}
                        </Link>
                      );
                    })}
                </div>
              </div>
            ))}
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