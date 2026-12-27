import { requireServerRole } from "@/lib/server-auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function CustomerDashboardPage() {
  const user = await requireServerRole(["customer"], "/dashboard");

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Badge variant="emerald">Customer Workspace</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
          Welcome, {user.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Your Multi-Step Pickup Request Wizard, Tracking Timeline, Stripe
          Payments, and Overview KPIs unlock in Phases 5, 6 &amp; 7.
        </p>
      </div>
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Use the sidebar to review or update your Customer profile and default
          pickup address anytime.
        </CardContent>
      </Card>
    </div>
  );
}
