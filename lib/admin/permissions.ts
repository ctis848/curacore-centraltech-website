export const ADMIN_PERMISSIONS = [
  { key: "finance.global.view", label: "Global Financial Income", group: "Finance" },
  { key: "finance.emr.view", label: "EMR Financial Income", group: "Finance" },
  { key: "finance.hospitality.view", label: "Hospitality Financial Income", group: "Finance" },
  { key: "hospitality.tenants.manage", label: "Manage Hospitality Tenants", group: "Hospitality" },
  { key: "hospitality.provision.run", label: "Trigger Tenant Provisioning", group: "Hospitality" },
  { key: "payments.gateways.manage", label: "Manage Payment Gateways", group: "Payments" },
  { key: "licenses.manage", label: "Generate & Manage Licenses", group: "Licensing" },
  { key: "pricing.manage", label: "Manage Pricing & Coupons", group: "Licensing" },
  { key: "users.manage", label: "Create Users & Permissions", group: "Access Control" },
  { key: "logs.view", label: "View Cron & Audit Logs", group: "Access Control" },
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number]["key"];

export const ROLE_DEFAULT_PERMISSIONS: Record<string, AdminPermission[]> = {
  admin: ADMIN_PERMISSIONS.map((p) => p.key),
  staff: [
    "finance.emr.view",
    "finance.hospitality.view",
    "hospitality.tenants.manage",
    "logs.view",
  ],
  tenant: [],
};