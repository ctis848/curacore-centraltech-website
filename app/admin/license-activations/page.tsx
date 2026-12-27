"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type ActivationRow = {
  id: string;
  activationId: string | null;
  licenseId: string | null;
  licenseKey: string;
  companyName: string;
  productName: string;
  billingModel: string;
  licenseStatus: string;
  expiresAt: string | null;
  seatLimit: number;
  machineFingerprint: string;
  machineLabel: string | null;
  appVersion: string | null;
  isOnlineReported: boolean;
  pendingDeactivation: boolean;
  deactivationRequestedAt: string | null;
  state:
    | "ACTIVE"
    | "PENDING_DEACTIVATION"
    | "CRASH_REPLACED"
    | "RELEASED"
    | "AWAITING_SYNC";
  activatedAt: string;
  lastSeenAt: string;
  releasedAt: string | null;
};

export default function AdminLicenseActivationsPage() {
  const [stateFilter, setStateFilter] = useState<string>("ALL_ACTIVE");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<ActivationRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ state: stateFilter });
      if (search.trim()) params.set("q", search.trim());

      const res = await fetch(`/api/admin/license-activations?${params}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Failed to load machine activations.");
        return;
      }
      setRows(json.rows ?? []);
      setSelectedIds([]);
    } catch {
      setError("Network error loading machine activations.");
    } finally {
      setLoading(false);
    }
  }, [stateFilter, search]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const allSelected = useMemo(
    () => rows.length > 0 && rows.every((r) => selectedIds.includes(r.id)),
    [rows, selectedIds]
  );

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(rows.map((r) => r.id));
    }
  }

  function toggleRow(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function runDeactivate(targets: ActivationRow[]) {
    if (targets.length === 0) return;
    const confirmed = window.confirm(
      `Deactivate ${targets.length} license(s)? Online machines will lock immediately on their next verification check-in.`
    );
    if (!confirmed) return;

    setBulkBusy(targets.length > 1);
    if (targets.length === 1) setBusyId(targets[0].id);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/license-activations/deactivate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: targets.map((r) => ({
            activationId: r.activationId,
            licenseId: r.licenseId,
            licenseKey: r.licenseKey,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Failed to deactivate license(s).");
        return;
      }
      setNotice(json.message || "Deactivation queued.");
      await loadData();
    } catch {
      setError("Network error queuing deactivation.");
    } finally {
      setBulkBusy(false);
      setBusyId(null);
    }
  }

  async function handleReleaseSeat(row: ActivationRow) {
    if (!row.activationId || busyId) return;
    const label = row.machineLabel || row.machineFingerprint.slice(0, 16);
    const confirmed = window.confirm(
      `Release seat for ${label}? The license seat will become available for another machine.`
    );
    if (!confirmed) return;

    setBusyId(row.id);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(
        `/api/admin/license-activations/${row.activationId}/release`,
        { method: "POST" }
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Failed to release seat.");
        return;
      }
      setNotice(`Released seat for ${label}.`);
      await loadData();
    } catch {
      setError("Network error releasing seat.");
    } finally {
      setBusyId(null);
    }
  }

  const selectedRows = rows.filter((r) => selectedIds.includes(r.id));

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            Licensing Telemetry
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] mt-2 m-0">
            Active Machine Activations
          </h1>
          <p className="text-sm text-slate-600 mt-1 m-0">
            All active licenses appear here automatically. Machine telemetry fills in on online check-in, and queued deactivations apply when the machine is online.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {selectedRows.length > 0 && (
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => void runDeactivate(selectedRows)}
              className="px-4 py-2.5 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-60 transition cursor-pointer"
            >
              {bulkBusy
                ? "Deactivating..."
                : `Deactivate Selected (${selectedRows.length})`}
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadData()}
            className="px-4 py-2.5 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "ALL_ACTIVE", label: "All Active" },
            { id: "ACTIVE", label: "Online Active" },
            { id: "AWAITING_SYNC", label: "Awaiting Sync" },
            { id: "PENDING_DEACTIVATION", label: "Pending Deactivation" },
            { id: "RELEASED", label: "Released / Revoked" },
            { id: "ALL", label: "All History" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStateFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                stateFilter === tab.id
                  ? "bg-[#0A1628] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company, key, product, PC name..."
          className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />
      </div>

      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          {notice}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
          {error}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
              <th className="px-3 py-3 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  aria-label="Select all licenses"
                />
              </th>
              <th className="px-4 py-3 font-bold">Product / Company</th>
              <th className="px-4 py-3 font-bold">License Key</th>
              <th className="px-4 py-3 font-bold">Machine Details</th>
              <th className="px-4 py-3 font-bold">State</th>
              <th className="px-4 py-3 font-bold">Last Online</th>
              <th className="px-4 py-3 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading active licenses and machine telemetry...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No licenses match this filter.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(row.id)}
                      onChange={() => toggleRow(row.id)}
                      aria-label={`Select ${row.licenseKey}`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#0A1628]">
                      {row.productName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {row.companyName} · {row.billingModel}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700 max-w-[240px] truncate">
                    {row.licenseKey}
                  </td>
                  <td className="px-4 py-3">
                    {row.isOnlineReported ? (
                      <>
                        <div className="font-semibold text-[#0A1628]">
                          {row.machineLabel || "Windows EMR PC"}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {row.machineFingerprint.slice(0, 16)}...
                          {row.appVersion ? ` · v${row.appVersion}` : ""}
                        </div>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Awaiting first online check-in
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        row.state === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : row.state === "PENDING_DEACTIVATION"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : row.state === "AWAITING_SYNC"
                              ? "bg-blue-50 text-[#2563EB] border border-blue-200"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                      }`}
                    >
                      {row.state.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                    {row.lastSeenAt
                      ? new Date(row.lastSeenAt).toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    {row.state === "ACTIVE" && row.activationId && (
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => void handleReleaseSeat(row)}
                        className="px-3 py-1.5 rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-60 text-xs font-bold transition cursor-pointer"
                      >
                        Release Seat
                      </button>
                    )}
                    {row.state !== "RELEASED" && !row.pendingDeactivation && (
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => void runDeactivate([row])}
                        className="px-3 py-1.5 rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-60 text-xs font-bold transition cursor-pointer"
                      >
                        {busyId === row.id ? "Queuing..." : "Deactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}