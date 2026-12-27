import { redirect } from "next/navigation";
import { getServerSessionUser } from "@/lib/server-auth";
import { getDashboardPathForRole } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AuthRedirectPage() {
  const user = await getServerSessionUser();

  if (!user) {
    redirect("/login");
  }

  if (!user.isActive) {
    redirect("/access-denied?reason=inactive");
  }

  redirect(getDashboardPathForRole(user.role));
}
