"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DeleteModal from "@/components/DeleteModal";

// Coupon Type
export interface Coupon {
  id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  expires: string;
  max_uses: number;
  used: number;
  active: boolean;
  created_at: string;
}

type SortKey = "code" | "value" | "used" | "expires" | "created_at";
type SortDirection = "asc" | "desc";

export default function CouponListPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [search, setSearch] = useState("");

  // Filters
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "inactive" | "expired"
  >("all");
  const [filterType, setFilterType] = useState<"all" | "percentage" | "fixed">(
    "all"
  );

  // Sorting
  const [sortKey, setSortKey] = useState<SortKey>("created_at");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Loading
  const [loading, setLoading] = useState(true);

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Load coupons
  const loadCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/coupons/list");
      const json = await res.json();
      setCoupons(json.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  // Toggle active/inactive
  const toggleActive = async (id: string, active: boolean) => {
    await fetch("/api/coupons/toggle", {
      method: "POST",
      body: JSON.stringify({ id, active }),
    });
    loadCoupons();
  };

  // Open delete modal
  const confirmDelete = (id: string) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  // Perform delete
  const deleteCoupon = async () => {
    if (!deleteId) return;

    await fetch("/api/coupons/delete", {
      method: "POST",
      body: JSON.stringify({ id: deleteId }),
    });

    setShowDeleteModal(false);
    setDeleteId(null);
    loadCoupons();
  };

  // Apply filters
  const applyFilters = (list: Coupon[]) => {
    let result = [...list];

    // Search
    result = result.filter((c) =>
      c.code.toLowerCase().includes(search.toLowerCase())
    );

    // Status filter
    if (filterStatus === "active") result = result.filter((c) => c.active);
    if (filterStatus === "inactive") result = result.filter((c) => !c.active);
    if (filterStatus === "expired")
      result = result.filter((c) => new Date(c.expires) < new Date());

    // Type filter
    if (filterType !== "all") result = result.filter((c) => c.type === filterType);

    return result;
  };

  // Apply sorting
  const applySorting = (list: Coupon[]) => {
    return [...list].sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  };

  // Apply pagination
  const applyPagination = (list: Coupon[]) => {
    const start = (page - 1) * pageSize;
    return list.slice(start, start + pageSize);
  };

  const filtered = applySorting(applyFilters(coupons));
  const paginated = applyPagination(filtered);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER + CREATE BUTTON */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Promotions &amp; Discounts
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Coupons <span className="text-[#2563EB]">Manager</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Create, filter, and manage promotional codes for license checkouts.
            </p>
          </div>

          <Link
            href="/admin/coupons/create"
            className="bg-[#2563EB] text-white px-5 py-3 rounded-full text-xs font-bold hover:bg-blue-700 transition shadow-2xs self-start sm:self-auto shrink-0"
          >
            + Create Coupon
          </Link>
        </div>

        {/* Filters & Sorting Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <input
              type="text"
              placeholder="Search coupon code..."
              className="border border-slate-300 bg-white text-[#0A1628] px-4 py-2.5 rounded-xl text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            {/* Status Filter */}
            <select
              className="border border-slate-300 bg-white text-[#0A1628] px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value as any);
                setPage(1);
              }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="expired">Expired</option>
            </select>

            {/* Type Filter */}
            <select
              className="border border-slate-300 bg-white text-[#0A1628] px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value as any);
                setPage(1);
              }}
            >
              <option value="all">All Types</option>
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </div>

          {/* Sorting & Page Size */}
          <div className="flex flex-wrap gap-3 items-center pt-1">
            <select
              className="border border-slate-300 bg-white text-[#0A1628] px-3.5 py-2 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
            >
              <option value="created_at">Created Date</option>
              <option value="code">Code</option>
              <option value="value">Value</option>
              <option value="used">Usage</option>
              <option value="expires">Expiry Date</option>
            </select>

            <select
              className="border border-slate-300 bg-white text-[#0A1628] px-3.5 py-2 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={sortDirection}
              onChange={(e) => setSortDirection(e.target.value as SortDirection)}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>

            {/* Page Size */}
            <select
              className="border border-slate-300 bg-white text-[#0A1628] px-3.5 py-2 rounded-xl text-xs font-semibold ml-auto focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading coupons...
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No coupons found.
          </div>
        )}

        {/* Table */}
        {!loading && filtered.length > 0 && (
          <>
            <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-2xs">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                    <th className="px-4 py-3.5 font-bold">Code</th>
                    <th className="px-4 py-3.5 font-bold">Type</th>
                    <th className="px-4 py-3.5 font-bold">Value</th>
                    <th className="px-4 py-3.5 font-bold">Usage</th>
                    <th className="px-4 py-3.5 font-bold">Status</th>
                    <th className="px-4 py-3.5 font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {paginated.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="px-4 py-3.5 font-mono font-bold text-[#0A1628]">
                        {c.code}
                      </td>
                      <td className="px-4 py-3.5 capitalize text-slate-700">
                        {c.type}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#0A1628]">
                        {c.type === "percentage"
                          ? `${c.value}%`
                          : `₦${c.value.toLocaleString("en-NG")}`}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {c.used} / {c.max_uses}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                            c.active
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-red-50 text-red-700 border-red-200"
                          }`}
                        >
                          {c.active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 flex items-center gap-4 whitespace-nowrap">
                        <Link
                          href={`/admin/coupons/${c.id}/edit`}
                          className="text-xs font-bold text-[#2563EB] hover:underline"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => toggleActive(c.id, !c.active)}
                          className="text-xs font-bold text-[#0A1628] hover:underline"
                        >
                          Toggle
                        </button>

                        <button
                          type="button"
                          onClick={() => confirmDelete(c.id)}
                          className="text-xs font-bold text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className={`px-5 py-2.5 rounded-full border border-slate-300 bg-white text-[#0A1628] text-xs font-bold transition ${
                  page === 1
                    ? "opacity-40 cursor-not-allowed"
                    : "hover:bg-slate-100"
                }`}
              >
                Previous
              </button>

              <div className="flex gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-3.5 py-1.5 rounded-full border text-xs font-bold transition ${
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
                className={`px-5 py-2.5 rounded-full border border-slate-300 bg-white text-[#0A1628] text-xs font-bold transition ${
                  page === totalPages
                    ? "opacity-40 cursor-not-allowed"
                    : "hover:bg-slate-100"
                }`}
              >
                Next
              </button>
            </div>
          </>
        )}

        {/* Delete Modal */}
        <DeleteModal
          open={showDeleteModal}
          title="Delete Coupon"
          message="Are you sure you want to delete this coupon? This action cannot be undone."
          onCancel={() => setShowDeleteModal(false)}
          onConfirm={deleteCoupon}
        />
      </div>
    </div>
  );
}