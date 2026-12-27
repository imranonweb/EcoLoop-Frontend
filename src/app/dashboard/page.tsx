import { requireServerRole } from "@/lib/server-auth";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default async function CustomerDashboardPage() {
  const user = await requireServerRole(["customer"], "/dashboard");

  return (
    <main className="min-h-screen bg-eco-grid p-6 sm:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <SignOutButton />
        </div>
        <Card>
          <CardContent className="p-8 space-y-3">
            <Badge variant="emerald">Customer Portal — Role Verified</Badge>
            <h1 className="text-2xl font-bold text-[#0F3D2E]">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              Signed in as <strong>{user.email}</strong> (role:{" "}
              <code>{user.role}</code>). Your full Customer Dashboard, Pickup
              Request Wizard, Payment History, and Analytics will be unlocked in
              upcoming phases.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
