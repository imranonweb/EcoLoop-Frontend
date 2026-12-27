import { requireServerRole } from "@/lib/server-auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export const dynamic = "force-dynamic";

export default async function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireServerRole(["operator"], "/operator/dashboard");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
