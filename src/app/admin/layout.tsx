import { requireServerRole } from "@/lib/server-auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireServerRole(["admin"], "/admin/dashboard");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
