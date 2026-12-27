import { requireServerRole } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerRole(["operator"], "/operator/dashboard");
  return <>{children}</>;
}
