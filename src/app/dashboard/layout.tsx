import { requireServerRole } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerRole(["customer"], "/dashboard");
  return <>{children}</>;
}
