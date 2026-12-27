import { BrandLogo } from "@/components/shared/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-eco-grid flex items-center justify-center p-6">
      <Card className="max-w-xl w-full border-emerald-900/10">
        <CardContent className="p-8 space-y-5 text-center">
          <div className="flex justify-center">
            <BrandLogo size="lg" href="" />
          </div>
          <Badge variant="emerald">Phase 1 Foundation Ready</Badge>
          <h1 className="text-3xl font-bold text-[#0F3D2E]">
            Smart Waste Collection &amp; Recycling Platform
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Next.js App Router, TypeScript, Tailwind CSS, ShadCN UI primitives,
            and the EcoLoop Organic Editorial design system are configured and
            ready for Phase 2 Authentication &amp; Role-Based Access Control.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
