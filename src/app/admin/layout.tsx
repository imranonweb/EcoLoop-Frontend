import { requireServerRole } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerRole(["admin"], "/admin/dashboard");
  return <>{children}</>;
}
