import Link from "next/link";
import { ShieldAlert, LayoutDashboard, Home } from "lucide-react";
import { getServerSessionUser } from "@/lib/server-auth";
import { getDashboardPathForRole } from "@/lib/utils";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AccessDeniedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const user = await getServerSessionUser();
  const isInactive = reason === "inactive";

  return (
    <main className="min-h-screen bg-[#F6F8F7] flex flex-col items-center justify-center p-4 sm:p-6 text-center overflow-x-hidden">
      <div className="max-w-md w-full rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-white p-6 sm:p-10 shadow-sm space-y-5 sm:space-y-6 min-w-0">
        <div className="flex justify-center">
          <BrandLogo size="md" />
        </div>
        <div className="mx-auto flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7 sm:h-8 sm:w-8" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            403 Access Denied
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B261E]">
            {isInactive ? "Account Deactivated" : "Permission Restricted"}
          </h1>
          <p className="text-xs sm:text-sm text-[#4B6358] leading-relaxed">
            {isInactive
              ? "Your EcoLoop account is currently inactive. Please contact an administrator for assistance."
              : "You do not have permission to view this dashboard or resource with your current account role."}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center pt-1 sm:pt-2">
          {user && user.isActive && (
            <Button asChild className="rounded-full">
              <Link href={getDashboardPathForRole(user.role)}>
                <LayoutDashboard className="h-4 w-4" />
                My Dashboard
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/">
              <Home className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
