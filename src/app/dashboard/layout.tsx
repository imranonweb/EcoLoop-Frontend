import { requireServerRole } from "@/lib/server-auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireServerRole(["customer"], "/dashboard");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
