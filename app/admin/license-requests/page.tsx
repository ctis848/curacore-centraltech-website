"use client";

import { useEffect, useState, useMemo } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Button } from "@mui/material";

type LicenseRequest = {
  id: string;
  emailDisplay: string;
  companyDisplay: string;
  productName: string;
  requestKey: string;
  licenseKey?: string | null;
  status: string;
  sentAt?: string | null;
};

export default function LicenseRequestListPage() {
  const [requests, setRequests] = useState<LicenseRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [companyFilter, setCompanyFilter] = useState("ALL");

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [licenseInputs, setLicenseInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadRequests() {
      const res = await fetch("/api/admin/license-requests", {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok) {
        const normalized = data.map((r: any) => ({
          ...r,
          emailDisplay: r.userEmail || r.email || "—",
          companyDisplay: r.companyname || r.companyName || "—",
          licenseKey: r.licenseKey || "",
          sentAt: r.sentAt || null,
        }));

        setRequests(normalized);
      }

      setLoading(false);
    }

    loadRequests();
  }, []);

  function updateLicenseInput(id: string, value: string) {
    setLicenseInputs((prev) => ({ ...prev, [id]: value }));
  }

  async function handleSaveLicense(row: LicenseRequest) {
    const licenseKey = licenseInputs[row.id] ?? "";

    if (!licenseKey.trim()) {
      alert("Please paste a license key first.");
      return;
    }

    const payload = {
      id: row.id,
      licenseKey,
    };

    const res = await fetch("/api/admin/license-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      alert("License saved!");

      setRequests((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? {
                ...r,
                licenseKey,
                status: "APPROVED",
                sentAt: new Date().toLocaleString(),
              }
            : r
        )
      );

      setLicenseInputs((prev) => ({ ...prev, [row.id]: "" }));
    } else {
      alert("Failed to save license.");
    }
  }

  async function handleReject(id: string) {
    const res = await fetch(`/api/admin/license-requests/${id}/reject`, {
      method: "POST",
    });

    if (!res.ok) return;

    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "REJECTED" } : r))
    );
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    alert("Copied!");
  }

  const filteredRows = useMemo(() => {
    return requests.filter((r) => {
      const matchesSearch =
        r.emailDisplay.toLowerCase().includes(search.toLowerCase()) ||
        r.companyDisplay.toLowerCase().includes(search.toLowerCase()) ||
        r.productName.toLowerCase().includes(search.toLowerCase()) ||
        r.status.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || r.status === statusFilter;

      const matchesCompany =
        companyFilter === "ALL" || r.companyDisplay === companyFilter;

      return matchesSearch && matchesStatus && matchesCompany;
    });
  }, [search, statusFilter, companyFilter, requests]);

  const columns = [
    { field: "emailDisplay", headerName: "Email", flex: 1, minWidth: 160 },
    { field: "companyDisplay", headerName: "Company", flex: 1, minWidth: 160 },
    { field: "productName", headerName: "Product", flex: 1, minWidth: 130 },

    {
      field: "requestKey",
      headerName: "Request Key",
      flex: 2,
      minWidth: 220,
      renderCell: (params: any) => (
        <div className="flex flex-col items-start gap-1 w-full py-1">
          <span className="font-mono text-xs text-[#0A1628] break-all">
            {params.value}
          </span>
          <button
            type="button"
            onClick={() => copyToClipboard(params.value)}
            className="text-xs font-bold text-[#2563EB] hover:underline"
          >
            Copy
          </button>
        </div>
      ),
    },

    {
      field: "licenseKey",
      headerName: "License Key",
      flex: 2,
      minWidth: 220,
      renderCell: (params: any) => (
        <span className="font-mono text-xs font-semibold text-emerald-700 break-all">
          {params.value || "—"}
        </span>
      ),
    },

    {
      field: "sentAt",
      headerName: "Sent At",
      flex: 1,
      minWidth: 155,
      renderCell: (params: any) =>
        params.value ? (
          <span className="text-emerald-700 text-xs font-medium">
            {params.value}
          </span>
        ) : (
          <span className="text-slate-400 text-xs">—</span>
        ),
    },

    {
      field: "status",
      headerName: "Status",
      flex: 1,
      minWidth: 125,
      renderCell: (params: any) => {
        const value = params.value;
        const base =
          "px-2.5 py-1 rounded-full text-xs font-bold border inline-block";

        let cls = "bg-slate-100 text-slate-700 border-slate-200";
        if (value === "PENDING")
          cls = "bg-amber-50 text-amber-800 border-amber-200";
        if (value === "APPROVED")
          cls = "bg-emerald-50 text-emerald-700 border-emerald-200";
        if (value === "REJECTED")
          cls = "bg-red-50 text-red-700 border-red-200";

        return <span className={`${base} ${cls}`}>{value}</span>;
      },
    },

    {
      field: "action",
      headerName: "Action",
      flex: 0,
      minWidth: 220,
      sortable: false,
      filterable: false,
      renderCell: (params: any) => {
        const id = params.row.id;

        return (
          <div className="flex flex-col gap-2 w-full py-2 min-h-[100px]">
            <textarea
              className="border border-slate-300 p-2 rounded-xl w-full text-xs bg-slate-50 text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              rows={3}
              placeholder="Paste license key..."
              value={licenseInputs[id] ?? ""}
              onChange={(e) => updateLicenseInput(id, e.target.value)}
            />

            <button
              type="button"
              onClick={() => handleSaveLicense(params.row)}
              className="bg-[#2563EB] text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-2xs hover:bg-blue-700 transition"
            >
              Save
            </button>

            <button
              type="button"
              onClick={() => handleReject(id)}
              className="text-red-600 font-bold hover:underline text-xs disabled:opacity-40"
              disabled={params.row.status === "REJECTED"}
            >
              Reject
            </button>
          </div>
        );
      },
    },
  ];

  const grouped = useMemo(() => {
    const groups: Record<string, LicenseRequest[]> = {};

    filteredRows.forEach((r) => {
      const company = r.companyDisplay || "Unknown Company";
      if (!groups[company]) groups[company] = [];
      groups[company].push(r);
    });

    return groups;
  }, [filteredRows]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-7xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
          Loading requests…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Provisioning
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              License <span className="text-[#2563EB]">Requests</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Review incoming activation requests, assign license keys, or reject invalid requests.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Matching Requests:</span>
            <span>{filteredRows.length}</span>
          </div>
        </div>

        {/* FILTERS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-wrap gap-3.5 items-center">
          <input
            type="text"
            placeholder="Search..."
            className="border border-slate-300 bg-white text-[#0A1628] px-4 py-2.5 rounded-xl text-sm flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="border border-slate-300 bg-white text-[#0A1628] px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            className="border border-slate-300 bg-white text-[#0A1628] px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
          >
            <option value="ALL">All Companies</option>
            {Object.keys(grouped).map((company) => (
              <option key={company} value={company}>
                {company}
              </option>
            ))}
          </select>

          <Button
            variant="contained"
            sx={{
              backgroundColor: "#0A1628",
              borderRadius: "9999px",
              textTransform: "none",
              fontWeight: 700,
              px: 2.5,
              "&:hover": { backgroundColor: "#1e293b" },
            }}
          >
            Export Excel
          </Button>

          <Button
            variant="contained"
            sx={{
              backgroundColor: "#2563EB",
              borderRadius: "9999px",
              textTransform: "none",
              fontWeight: 700,
              px: 2.5,
              "&:hover": { backgroundColor: "#1d4ed8" },
            }}
          >
            Export PDF
          </Button>
        </div>

        {/* GROUPED TABLES */}
        {Object.entries(grouped).map(([company, rows]) => {
          const isOpen = openGroups[company] ?? true;

          return (
            <div
              key={company}
              className="border border-slate-200 rounded-2xl shadow-2xs bg-white overflow-hidden"
            >
              <div
                className="cursor-pointer bg-slate-100 hover:bg-slate-200/70 border-b border-slate-200 px-5 py-3.5 font-bold flex justify-between items-center transition"
                onClick={() =>
                  setOpenGroups((prev) => ({
                    ...prev,
                    [company]: !isOpen,
                  }))
                }
              >
                <span className="text-sm text-[#0A1628]">
                  {company} —{" "}
                  <span className="text-[#2563EB]">{rows.length} requests</span>
                </span>
                <span className="text-[#0A1628] text-xs font-bold">
                  {isOpen ? "▼" : "▶"}
                </span>
              </div>

              {isOpen && (
                <div style={{ height: 450, width: "100%" }}>
                  <DataGrid
                    rows={rows}
                    columns={columns}
                    getRowId={(row) => row.id}
                    pageSizeOptions={[5, 10, 20]}
                    disableRowSelectionOnClick
                    getRowHeight={() => "auto"}
                    sx={{
                      border: "none",
                      color: "#0A1628",
                      "& .MuiDataGrid-columnHeaders": {
                        backgroundColor: "#F8FAFC",
                        color: "#334155",
                        fontWeight: 700,
                      },
                      "& .MuiDataGrid-cell": {
                        borderColor: "#E2E8F0",
                      },
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}