"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

import {
  Home,
  Key,
  CheckCircle,
  Monitor,
  CreditCard,
  FileText,
  RefreshCcw,
  Headphones,
  LogOut,
  Menu,
  X,
  ArrowRightLeft,
  History,
  User,
  Wallet,
  Building2,
} from "lucide-react";

export default function ClientSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [open, setOpen] = useState(false);

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);

  useEffect(() => {
    async function loadUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) return;

      const user = session.user;
      setUserEmail(user.email || null);

      const { data: profile } = await supabase
        .from("Profile")
        .select("company, fullname")
        .eq("userid", user.id)
        .single();

      if (profile) {
        setCompanyName(profile.company || null);
        setFullName(profile.fullname || null);
      }
    }

    loadUser();
  }, [supabase]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/auth/client/login");
  }

  const sections = [
    {
      title: "Dashboard",
      icon: Home,
      items: [{ href: "/client", label: "Dashboard", icon: Home }],
    },

    {
      title: "Licensing",
      icon: Key,
      items: [
        { href: "/client/license-request", label: "Send License Request Key", icon: Key },
        { href: "/client/active-licenses", label: "Active Licenses", icon: CheckCircle },
        { href: "/client/machine-history", label: "Machine History", icon: Monitor },
        { href: "/client/transfer-license", label: "Transfer License", icon: ArrowRightLeft },
        { href: "/client/transfer-requests", label: "Transfer Requests", icon: ArrowRightLeft },
      ],
    },

    {
      title: "Billing & Account",
      icon: Wallet,
      items: [
        { href: "/client/payments", label: "Payments", icon: CreditCard },
        { href: "/client/service-payments", label: "Service Payments", icon: Headphones },
        { href: "/client/invoice-history", label: "Invoice History", icon: FileText },
        { href: "/client/renew-annual", label: "Renew Annual Payment", icon: RefreshCcw },
        { href: "/client/renewal-history", label: "Renewal History", icon: History },
      ],
    },

    {
      title: "On‑Site Support",
      icon: Building2,
      items: [
        { href: "/client/service-requests", label: "Service Requests", icon: FileText },
        { href: "/client/service-invoices", label: "Service Invoices", icon: CreditCard },
        { href: "/client/on-site-support", label: "Request On‑Site Support", icon: Headphones },
      ],
    },

    {
      title: "Support",
      icon: Headphones,
      items: [{ href: "/client/support", label: "Contact Support", icon: Headphones }],
    },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Mobile Toggle */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Toggle sidebar"
        className="md:hidden fixed top-4 left-4 z-50 bg-[#0A1628] text-white p-2.5 rounded-xl shadow-2xs border border-slate-700 hover:bg-slate-800 transition"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 min-h-screen w-64 shrink-0 bg-white text-[#0A1628] flex flex-col transition-transform duration-300 z-40 shadow-2xs border-r border-slate-200
        ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Header */}
        <div className="px-5 py-6 border-b border-slate-200 bg-slate-50">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
            CentralCore
          </div>

          <h1 className="text-lg font-extrabold text-[#0A1628] flex items-center gap-2 m-0">
            <User size={18} className="text-[#2563EB]" /> Client Portal
          </h1>

          {companyName && (
            <p className="text-xs font-bold text-[#0A1628] mt-2.5 truncate m-0">
              {companyName}
            </p>
          )}

          {fullName && (
            <p className="text-xs text-slate-600 truncate mt-0.5 m-0">
              {fullName}
            </p>
          )}

          {userEmail && (
            <p className="text-xs text-slate-500 truncate mt-0.5 m-0">
              {userEmail}
            </p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 overflow-y-auto space-y-6">
          {sections.map((section) => {
            const SectionIcon = section.icon;

            return (
              <div key={section.title}>
                {/* Section Title */}
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2 flex items-center gap-2">
                  <SectionIcon size={13} className="text-[#2563EB]" />
                  {section.title}
                </div>

                {/* Items */}
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const active = isActive(item.href);
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold transition-all
                          ${
                            active
                              ? "bg-blue-50 text-[#2563EB] border border-blue-200"
                              : "text-slate-700 hover:bg-slate-100 hover:text-[#0A1628]"
                          }
                        `}
                      >
                        <Icon
                          size={15}
                          className={active ? "text-[#2563EB]" : "text-slate-500"}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-4 py-2.5 rounded-full bg-[#0A1628] hover:bg-slate-800 text-xs font-bold flex items-center justify-center gap-2 text-white shadow-2xs transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}