import LicenseAdministrationConsole from "@/components/admin/LicenseAdministrationConsole";

export const dynamic = "force-dynamic";

export default function AdminLicenseRequestsPage() {
  return <LicenseAdministrationConsole mode="requests" />;
}