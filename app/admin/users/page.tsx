"use client";

import { useEffect, useState, useMemo } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

interface UserRow {
  id: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  status: string | null;
  createdAt: string;
}

export default function UsersPage() {
  const supabase = supabaseBrowser();

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Sorting
  const [sortKey, setSortKey] = useState<"fullName" | "email" | "createdAt">(
    "fullName"
  );
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);

    const { data, error } = await supabase
      .from("User")
      .select("*")
      .order("createdAt", { ascending: false });

    if (!error && data) {
      setUsers(data as UserRow[]);
    }

    setLoading(false);
  }

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();

    return users.filter((u) => {
      const matchesRole = roleFilter ? u.role === roleFilter : true;
      const matchesStatus = statusFilter ? u.status === statusFilter : true;

      const matchesSearch =
        !s ||
        u.fullName?.toLowerCase().includes(s) ||
        u.email?.toLowerCase().includes(s) ||
        u.phone?.toLowerCase().includes(s);

      return matchesRole && matchesStatus && matchesSearch;
    });
  }, [users, search, roleFilter, statusFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const A = (a[sortKey] || "").toString().toLowerCase();
      const B = (b[sortKey] || "").toString().toLowerCase();

      if (A < B) return sortDirection === "asc" ? -1 : 1;
      if (A > B) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDirection]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, page]);

  const totalPages = Math.ceil(sorted.length / pageSize);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Access Directory
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              <span className="text-[#2563EB]">Users</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Search, filter, and inspect registered platform accounts by role and status.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Users:</span>
            <span>{loading ? "…" : filtered.length}</span>
          </div>
        </div>

        {/* FILTERS */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
            <option value="tenant">Tenant</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto bg-white shadow-2xs rounded-2xl border border-slate-200">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider sticky top-0 z-10">
                <th
                  className="px-4 py-3.5 cursor-pointer font-bold"
                  onClick={() => setSortKey("fullName")}
                >
                  Name{" "}
                  {sortKey === "fullName" && (sortDirection === "asc" ? "↑" : "↓")}
                </th>

                <th
                  className="px-4 py-3.5 cursor-pointer font-bold"
                  onClick={() => setSortKey("email")}
                >
                  Email{" "}
                  {sortKey === "email" && (sortDirection === "asc" ? "↑" : "↓")}
                </th>

                <th className="px-4 py-3.5 font-bold">Phone</th>

                <th className="px-4 py-3.5 font-bold">Role</th>

                <th
                  className="px-4 py-3.5 cursor-pointer font-bold"
                  onClick={() => setSortKey("createdAt")}
                >
                  Created{" "}
                  {sortKey === "createdAt" && (sortDirection === "asc" ? "↑" : "↓")}
                </th>

                <th className="px-4 py-3.5 font-bold">Status</th>

                <th className="px-4 py-3.5 font-bold">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {loading && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    Loading users…
                  </td>
                </tr>
              )}

              {!loading && paginated.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    No users found.
                  </td>
                </tr>
              )}

              {!loading &&
                paginated.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                      {u.fullName || "Unnamed User"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 break-all">
                      {u.email || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {u.phone || "—"}
                    </td>
                    <td className="px-4 py-3.5 capitalize">
                      <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-[#0A1628] border border-slate-200">
                        {u.role || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                          u.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {u.status || "unknown"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <a
                        href={`/admin/users/${u.id}`}
                        className="inline-block px-3 py-1 rounded-full bg-[#0A1628] text-white hover:bg-slate-800 text-xs font-bold transition"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className={`px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full transition ${
                page === 1
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-slate-100"
              }`}
            >
              Previous
            </button>

            <div className="flex flex-wrap gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3.5 py-1.5 border text-xs font-bold rounded-full transition ${
                    p === page
                      ? "bg-[#0A1628] text-white border-[#0A1628]"
                      : "bg-white text-[#0A1628] border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className={`px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full transition ${
                page === totalPages
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-slate-100"
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}