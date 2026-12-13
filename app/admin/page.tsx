"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import TrafficStatsStrip from "@/components/TrafficStatsStrip";

/* -----------------------------
   TYPES
------------------------------*/
interface ClientRenewal {
  id: string;
  companyName: string;
  renewalDate: string;
  annualFeePaidUntil: string | null;
  email: string;
}

interface SupportTicket {
  id: string;
  subject: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalActiveLicenses: 0,
    totalInactiveLicenses: 0,
    totalExpiredAnnualFee: 0,
    totalPayments: 0,
    totalPlansPurchased: 0,
    pendingLicenseRequests: 0,
    openSupportTickets: 0,
    annualDueSoon: 0,
    overdueCount: 0,
  });

  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [dueSoonClients, setDueSoonClients] = useState<ClientRenewal[]>([]);
  const [overdueClients, setOverdueClients] = useState<ClientRenewal[]>([]);
  const [recentTickets, setRecentTickets] = useState<SupportTicket[]>([]);

  /* -----------------------------
     LOAD DASHBOARD DATA
  ------------------------------*/
  useEffect(() => {
    async function loadAdminData() {
      try {
        setLoading(true);

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || user.email?.endsWith("@client.com")) {
          router.push("/auth/admin/login");
          return;
        }

        const [licensesRes, invoicesRes, requestsRes, ticketsRes, clientsRes] =
          await Promise.all([
            supabase.from("License").select("*"),
            supabase.from("invoices").select("*"),
            supabase.from("LicenseRequest").select("*"),
            supabase.from("support_tickets").select("*"),
            supabase.from("Client").select(
              "id, companyName, renewalDate, annualFeePaidUntil, email"
            ),
          ]);

        const licenses = licensesRes.data || [];
        const invoices = invoicesRes.data || [];
        const requests = requestsRes.data || [];
        const tickets = ticketsRes.data || [];
        const clients: ClientRenewal[] = clientsRes.data || [];

        /* -----------------------------
           LICENSE METRICS
        ------------------------------*/
        const totalActiveLicenses = licenses.filter(
          (l: any) => l.status === "ACTIVE"
        ).length;

        const totalInactiveLicenses = licenses.filter(
          (l: any) => l.status !== "ACTIVE"
        ).length;

        const totalExpiredAnnualFee = licenses.filter((l: any) => {
          if (!l.annualFeePaidUntil) return true;
          return new Date(l.annualFeePaidUntil) < new Date();
        }).length;

        const totalPayments = invoices.length;
        const totalPlansPurchased = invoices.filter(
          (i: any) => i.status === "PAID"
        ).length;

        const pendingLicenseRequests = requests.filter(
          (r: any) => r.status === "PENDING"
        ).length;

        const openSupportTickets = tickets.filter(
          (t: any) => t.status === "OPEN"
        ).length;

        /* -----------------------------
           RENEWAL LOGIC
        ------------------------------*/
        const today = new Date();
        const next14 = new Date();
        next14.setDate(today.getDate() + 14);

        // Due in 14 days
        const dueSoon = clients.filter((c) => {
          if (!c.renewalDate) return false;
          const renewal = new Date(c.renewalDate);
          return renewal >= today && renewal <= next14;
        });

        // Overdue & unpaid
        const overdue = clients.filter((c) => {
          if (!c.renewalDate) return false;
          const renewal = new Date(c.renewalDate);
          if (renewal >= today) return false;

          if (!c.annualFeePaidUntil) return true;

          const paidUntil = new Date(c.annualFeePaidUntil);
          return paidUntil < renewal;
        });

        dueSoon.sort(
          (a, b) =>
            new Date(a.renewalDate).getTime() -
            new Date(b.renewalDate).getTime()
        );

        overdue.sort(
          (a, b) =>
            new Date(a.renewalDate).getTime() -
            new Date(b.renewalDate).getTime()
        );

        /* -----------------------------
           SUPPORT TICKETS
        ------------------------------*/
        const recentTicketsList: SupportTicket[] = tickets
          .filter((t: any) => t.status === "OPEN")
          .slice(0, 5);

        /* -----------------------------
           UPDATE STATE
        ------------------------------*/
        setStats({
          totalActiveLicenses,
          totalInactiveLicenses,
          totalExpiredAnnualFee,
          totalPayments,
          totalPlansPurchased,
          pendingLicenseRequests,
          openSupportTickets,
          annualDueSoon: dueSoon.length,
          overdueCount: overdue.length,
        });

        setPendingRequests(
          requests.filter((r: any) => r.status === "PENDING").slice(0, 5)
        );
        setDueSoonClients(dueSoon);
        setOverdueClients(overdue);
        setRecentTickets(recentTicketsList);
      } finally {
        setLoading(false);
      }
    }

    loadAdminData();
  }, [router, supabase]);

  /* -----------------------------
     URGENCY BADGE COLORS
  ------------------------------*/
  const getUrgencyBadge = (renewalDate: string) => {
    const today = new Date();
    const renewal = new Date(renewalDate);
    const diffDays = Math.ceil(
      (renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays <= 3) return "text-red-700 bg-red-50 border-red-200";
    if (diffDays <= 7) return "text-orange-700 bg-orange-50 border-orange-200";
    return "text-amber-800 bg-amber-50 border-amber-200";
  };

  /* -----------------------------
     EMAIL REMINDER
  ------------------------------*/
  const sendReminderEmail = async (client: ClientRenewal) => {
    await fetch("/api/send-renewal-reminder", {
      method: "POST",
      body: JSON.stringify({
        email: client.email,
        companyName: client.companyName,
        renewalDate: client.renewalDate,
      }),
    });

    alert(`Reminder sent to ${client.companyName}`);
  };

  /* -----------------------------
     RENDER UI
  ------------------------------*/
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="space-y-6 p-6 sm:p-8 max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Administration
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Admin <span className="text-[#2563EB]">Dashboard</span>
            </h2>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Global overview of licenses, renewals, payments, and support.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Pending Requests:</span>
            <span>{stats.pendingLicenseRequests}</span>
          </div>
        </div>

        {/* WEBSITE TRAFFIC MONITORING */}
        <div className="rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-2xs">
          <TrafficStatsStrip />
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading admin data...
          </div>
        ) : (
          <>
            {/* METRIC CARDS */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <DashboardCard
                title="Active Licenses"
                value={stats.totalActiveLicenses}
                subtitle="Across all clients"
                accent="text-emerald-600"
              />

              <DashboardCard
                title="Inactive / Expired Licenses"
                value={stats.totalInactiveLicenses}
                subtitle="Need attention"
                accent="text-[#0A1628]"
              />

              <DashboardCard
                title="Renewal Due in 14 Days"
                value={stats.annualDueSoon}
                subtitle="Clients approaching renewal"
                accent="text-[#2563EB]"
              />

              <DashboardCard
                title="Overdue Renewals"
                value={stats.overdueCount}
                subtitle="Unpaid after due date"
                accent="text-red-600"
              />
            </div>

            {/* LIST SECTIONS */}
            <section className="grid gap-6 md:grid-cols-2">
              {/* DUE SOON */}
              <ListSection
                title="Renewal Due in 14 Days"
                emptyText="No clients due soon."
                items={dueSoonClients}
                renderItem={(client: ClientRenewal) => (
                  <ListItem
                    key={client.id}
                    title={client.companyName}
                    subtitle={`Renewal Date: ${new Date(
                      client.renewalDate
                    ).toLocaleDateString()}`}
                    badge="Due Soon"
                    badgeColor={getUrgencyBadge(client.renewalDate)}
                    onEmail={() => sendReminderEmail(client)}
                  />
                )}
              />

              {/* OVERDUE */}
              <ListSection
                title="Overdue & Unpaid"
                emptyText="No overdue clients."
                items={overdueClients}
                renderItem={(client: ClientRenewal) => (
                  <ListItem
                    key={client.id}
                    title={client.companyName}
                    subtitle={`Renewal Date: ${new Date(
                      client.renewalDate
                    ).toLocaleDateString()}`}
                    badge="Overdue"
                    badgeColor="text-red-700 bg-red-50 border-red-200"
                    onEmail={() => sendReminderEmail(client)}
                  />
                )}
              />
            </section>

            {/* SUPPORT TICKETS */}
            <ListSection
              title="Open Support Tickets"
              emptyText="No open support tickets."
              items={recentTickets}
              renderItem={(t: SupportTicket) => (
                <ListItem
                  key={t.id}
                  title={t.subject}
                  subtitle={`Ticket ID: ${t.id}`}
                  badge="Open"
                  badgeColor="text-[#2563EB] bg-blue-50 border-blue-200"
                  onClick={() => router.push(`/admin/support/${t.id}`)}
                />
              )}
            />
          </>
        )}
      </div>
    </div>
  );
}

/* -----------------------------
   COMPONENTS
------------------------------*/

function DashboardCard({
  title,
  value,
  subtitle,
  accent,
}: {
  title: string;
  value: number;
  subtitle: string;
  accent: string;
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 p-6 shadow-2xs bg-white hover:border-slate-300 transition">
      <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">
        {title}
      </span>
      <span className={`mt-3 text-3xl font-extrabold ${accent}`}>{value}</span>
      <span className="mt-1 text-xs text-slate-600">{subtitle}</span>
    </div>
  );
}

function ListSection({
  title,
  emptyText,
  items,
  renderItem,
}: {
  title: string;
  emptyText: string;
  items: any[];
  renderItem: (item: any) => React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4 m-0">
        {title}
      </h3>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500 m-0">{emptyText}</p>
      ) : (
        <ul className="space-y-3 text-sm list-none p-0 m-0">
          {items.map(renderItem)}
        </ul>
      )}
    </div>
  );
}

function ListItem({
  title,
  subtitle,
  badge,
  badgeColor,
  onClick,
  onEmail,
}: {
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  onClick?: () => void;
  onEmail?: () => void;
}) {
  return (
    <li className="flex items-center justify-between gap-3 border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 hover:bg-slate-100/70 transition">
      <div className="min-w-0">
        <p className="font-bold text-[#0A1628] truncate m-0">{title}</p>
        <p className="text-xs text-slate-500 truncate mt-0.5 m-0">{subtitle}</p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full border ${badgeColor}`}
        >
          {badge}
        </span>

        {onEmail && (
          <button
            type="button"
            onClick={onEmail}
            className="text-xs font-bold px-3 py-1 rounded-full bg-white border border-slate-300 text-[#0A1628] hover:bg-slate-100 transition"
          >
            Email
          </button>
        )}

        {onClick && (
          <button
            type="button"
            onClick={onClick}
            className="text-xs font-bold px-3.5 py-1 rounded-full bg-[#0A1628] text-white hover:bg-slate-800 transition"
          >
            View
          </button>
        )}
      </div>
    </li>
  );
}