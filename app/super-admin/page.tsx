// app/super-admin/page.tsx
"use client";

import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [admins, setAdmins] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || user.user_metadata?.role !== "super-admin") {
        router.push("/portal/login");
        return;
      }
      setUser(user);

      const res = await fetch("/api/list-users");
      const { users } = await res.json();
      setAdmins(users.filter((u: any) => u.user_metadata?.role === "admin"));
      setAllUsers(users.filter((u: any) => u.user_metadata?.role === "user"));

      setLoading(false);
    };
    checkUser();
  }, [router]);

  const handleCreateAdmin = async () => {
    if (!newAdminEmail.trim()) return;
    setCreating(true);

    const res = await fetch("/api/create-admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail.trim() }),
    });
    const data = await res.json();

    if (data.error) {
      alert("Failed: " + data.error);
    } else {
      alert(
        `Admin created successfully!\nEmail: ${newAdminEmail}\nPassword: ${data.password}`
      );
      setNewAdminEmail("");
      const res2 = await fetch("/api/list-users");
      const { users } = await res2.json();
      setAdmins(users.filter((u: any) => u.user_metadata?.role === "admin"));
    }
    setCreating(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-[#0A1628] p-6">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-6 text-sm font-bold text-slate-600 shadow-2xs">
          Loading Super Admin Dashboard...
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen py-10 px-4 sm:px-6 bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Super Administration
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Super Admin <span className="text-[#2563EB]">Dashboard</span>
            </h1>
            {user?.email && (
              <p className="text-xs font-semibold text-slate-500 mt-1 m-0">
                Signed in as {user.email}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 self-start sm:self-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold">
              Admins: {admins.length}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#0A1628] border border-slate-200 text-xs font-bold">
              Customers: {allUsers.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Manage Admins */}
          <div className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0A1628] m-0">
                Manage Admins
              </h2>
              <p className="text-xs text-slate-600 mt-1 m-0">
                Provision new administrator accounts and review active admins.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter new admin email"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                className="flex-1 px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="button"
                onClick={handleCreateAdmin}
                disabled={creating}
                className="bg-[#2563EB] hover:bg-blue-700 text-white px-6 py-3 rounded-full text-xs font-bold disabled:opacity-60 transition shadow-2xs shrink-0"
              >
                {creating ? "Creating..." : "Create Admin"}
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-bold">Email</th>
                    <th className="py-3.5 px-4 font-bold">Created On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {admins.length === 0 ? (
                    <tr>
                      <td
                        colSpan={2}
                        className="py-8 px-4 text-center text-slate-500 text-sm"
                      >
                        No admins yet.
                      </td>
                    </tr>
                  ) : (
                    admins.map((admin) => (
                      <tr
                        key={admin.id}
                        className="hover:bg-slate-50/80 transition"
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#0A1628] break-all">
                          {admin.email}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                          {new Date(admin.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* All Users Overview */}
          <div className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0A1628] m-0">
                All Customer Accounts
              </h2>
              <p className="text-xs text-slate-600 mt-1 m-0">
                Overview of customer accounts, subscribed plans, and seat allocations.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-bold">Email</th>
                    <th className="py-3.5 px-4 font-bold">Plan</th>
                    <th className="py-3.5 px-4 font-bold">Seats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {allUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="py-8 px-4 text-center text-slate-500 text-sm"
                      >
                        No customer accounts yet.
                      </td>
                    </tr>
                  ) : (
                    allUsers.map((u) => (
                      <tr
                        key={u.id}
                        className="hover:bg-slate-50/80 transition"
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#0A1628] break-all">
                          {u.email}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                            {u.user_metadata?.plan || "Starter"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-700">
                          {u.user_metadata?.quantity || 1}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}