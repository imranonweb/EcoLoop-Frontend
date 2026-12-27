import { requireServerRole } from "@/lib/server-auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function OperatorDashboardPage() {
  const user = await requireServerRole(["operator"], "/operator/dashboard");

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Badge variant="blue">Operator Workspace</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
          Welcome, {user.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Your Assigned Pickups, Weighing, Recycling Sorting, and Analytics
          charts unlock in Phases 5 &amp; 7.
        </p>
      </div>
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Use the sidebar to update your Operator profile photo and contact
          details anytime.
        </CardContent>
      </Card>
    </div>
  );
}
