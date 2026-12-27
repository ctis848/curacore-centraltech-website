"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ADMIN_PERMISSIONS,
  ROLE_DEFAULT_PERMISSIONS,
} from "@/lib/admin/permissions";

interface UserRow {
  id: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  status: string | null;
  permissions?: string[] | null;
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  // Create User Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"admin" | "staff" | "tenant">("staff");
  const [status, setStatus] = useState<"active" | "disabled">("active");
  const [password, setPassword] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<string[]>(
    ROLE_DEFAULT_PERMISSIONS.staff
  );
  const [createdCreds, setCreatedCreds] = useState<{
    email: string;
    password?: string;
  } | null>(null);

  // Edit Permissions Modal
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [editRole, setEditRole] = useState<"admin" | "staff" | "tenant">("staff");
  const [editStatus, setEditStatus] = useState<"active" | "disabled">("active");
  const [editPerms, setEditPerms] = useState<string[]>([]);
  const [savingPerms, setSavingPerms] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/admin/users", {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to load users.");
      } else {
        setUsers(Array.isArray(json.data) ? json.data : []);
      }
    } catch {
      setErrorMsg("Network error loading users.");
    }

    setLoading(false);
  }

  function togglePerm(list: string[], key: string): string[] {
    return list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
  }

  function handleCreateRoleChange(nextRole: "admin" | "staff" | "tenant") {
    setRole(nextRole);
    setSelectedPerms(ROLE_DEFAULT_PERMISSIONS[nextRole] ?? []);
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || null,
          role,
          status,
          password: password || undefined,
          permissions: selectedPerms,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to create user.");
      } else {
        setUsers((prev) => [json.user, ...prev]);
        setCreatedCreds({ email, password: json.generatedPassword || password || undefined });
        setFullName("");
        setEmail("");
        setPhone("");
        setPassword("");
      }
    } catch {
      setErrorMsg("Network error creating user.");
    }

    setCreating(false);
  }

  function openPermissionsModal(u: UserRow) {
    setEditingUser(u);
    const r = u.role === "admin" || u.role === "tenant" ? u.role : "staff";
    setEditRole(r);
    setEditStatus(u.status === "disabled" ? "disabled" : "active");
    setEditPerms(Array.isArray(u.permissions) ? u.permissions : []);
  }

  async function handleSavePermissions(e: React.FormEvent) {
    e.preventDefault();
    if (!editingUser) return;
    setSavingPerms(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}/permissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          role: editRole,
          status: editStatus,
          permissions: editPerms,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to update permissions.");
      } else {
        setUsers((prev) =>
          prev.map((row) => (row.id === editingUser.id ? json.user : row))
        );
        setEditingUser(null);
      }
    } catch {
      setErrorMsg("Network error saving permissions.");
    }

    setSavingPerms(false);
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

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = sorted.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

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
              Users &amp; <span className="text-[#2563EB]">Permissions</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Create staff/admin accounts, assign roles, and control module-level permissions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
              <span>Total Users:</span>
              <span>{loading ? "…" : filtered.length}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCreatedCreds(null);
                setCreateOpen(true);
              }}
              className="px-5 py-2.5 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition"
            >
              + Create User
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 text-sm font-medium">
            {errorMsg}
          </div>
        )}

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
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl"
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
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl"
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
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                <th
                  className="px-4 py-3.5 cursor-pointer font-bold"
                  onClick={() => {
                    setSortKey("fullName");
                    setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
                  }}
                >
                  Name
                </th>
                <th
                  className="px-4 py-3.5 cursor-pointer font-bold"
                  onClick={() => {
                    setSortKey("email");
                    setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
                  }}
                >
                  Email
                </th>
                <th className="px-4 py-3.5 font-bold">Phone</th>
                <th className="px-4 py-3.5 font-bold">Role</th>
                <th className="px-4 py-3.5 font-bold">Permissions</th>
                <th
                  className="px-4 py-3.5 cursor-pointer font-bold"
                  onClick={() => {
                    setSortKey("createdAt");
                    setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
                  }}
                >
                  Created
                </th>
                <th className="px-4 py-3.5 font-bold">Status</th>
                <th className="px-4 py-3.5 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Loading users…
                  </td>
                </tr>
              )}
              {!loading && paginated.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    No users found.
                  </td>
                </tr>
              )}
              {!loading &&
                paginated.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                      {u.fullName || "Unnamed User"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 break-all">
                      {u.email || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{u.phone || "—"}</td>
                    <td className="px-4 py-3.5 capitalize">
                      <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-[#0A1628] border border-slate-200">
                        {u.role || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                      {(u.permissions?.length ?? 0)} granted
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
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
                    <td className="px-4 py-3.5 whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openPermissionsModal(u)}
                        className="inline-block px-3 py-1 rounded-full bg-[#2563EB] text-white hover:bg-blue-700 text-xs font-bold transition"
                      >
                        Permissions
                      </button>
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
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs font-bold text-slate-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}

        {/* CREATE USER MODAL */}
        {createOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleCreateUser}
              className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold m-0">Create User Account</h2>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="text-sm font-bold text-slate-500"
                >
                  Close
                </button>
              </div>

              {createdCreds && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 space-y-1">
                  <p className="font-bold m-0">Account created for {createdCreds.email}</p>
                  {createdCreds.password && (
                    <p className="font-mono m-0">
                      Initial password: {createdCreds.password}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="text"
                  placeholder="Phone (optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="password"
                  placeholder="Temp password (leave blank to auto-generate)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
                <select
                  value={role}
                  onChange={(e) =>
                    handleCreateRoleChange(
                      e.target.value as "admin" | "staff" | "tenant"
                    )
                  }
                  className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                >
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                  <option value="tenant">Tenant</option>
                </select>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "active" | "disabled")
                  }
                  className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                >
                  <option value="active">Active</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Permissions
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ADMIN_PERMISSIONS.map((perm) => (
                    <label
                      key={perm.key}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPerms.includes(perm.key)}
                        onChange={() =>
                          setSelectedPerms((prev) => togglePerm(prev, perm.key))
                        }
                      />
                      <span>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-full bg-[#0A1628] text-white text-xs font-bold disabled:opacity-50"
                >
                  {creating ? "Creating…" : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* EDIT PERMISSIONS MODAL */}
        {editingUser && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleSavePermissions}
              className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold m-0">Edit Permissions</h2>
                  <p className="text-xs text-slate-500 m-0">{editingUser.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="text-sm font-bold text-slate-500"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={editRole}
                  onChange={(e) =>
                    setEditRole(e.target.value as "admin" | "staff" | "tenant")
                  }
                  className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                >
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                  <option value="tenant">Tenant</option>
                </select>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as "active" | "disabled")
                  }
                  className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                >
                  <option value="active">Active</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ADMIN_PERMISSIONS.map((perm) => (
                  <label
                    key={perm.key}
                    className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={editPerms.includes(perm.key)}
                      onChange={() =>
                        setEditPerms((prev) => togglePerm(prev, perm.key))
                      }
                    />
                    <span>{perm.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPerms}
                  className="px-5 py-2 rounded-full bg-[#2563EB] text-white text-xs font-bold disabled:opacity-50"
                >
                  {savingPerms ? "Saving…" : "Save Permissions"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}