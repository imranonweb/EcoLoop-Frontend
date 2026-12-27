import { requireServerRole } from "@/lib/server-auth";
import { OperatorDashboardClient } from "@/components/dashboards/OperatorDashboardClient";

export default async function OperatorDashboardPage() {
  const user = await requireServerRole(["operator"], "/operator/dashboard");
  return <OperatorDashboardClient userName={user.name} />;
}
