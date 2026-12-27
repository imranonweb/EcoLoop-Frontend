import { requireServerRole } from "@/lib/server-auth";
import { CustomerDashboardClient } from "@/components/dashboards/CustomerDashboardClient";

export default async function CustomerDashboardPage() {
  const user = await requireServerRole(["customer"], "/dashboard");
  return <CustomerDashboardClient userName={user.name} />;
}
