import { requireServerRole } from "@/lib/server-auth";
import { AdminDashboardClient } from "@/components/dashboards/AdminDashboardClient";

export default async function AdminDashboardPage() {
  const user = await requireServerRole(["admin"], "/admin/dashboard");
  return <AdminDashboardClient userName={user.name} />;
}
