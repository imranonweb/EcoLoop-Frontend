import Link from "next/link";
import { FolderKanban, MapPin, Users, Factory, ArrowRight } from "lucide-react";
import { requireServerRole } from "@/lib/server-auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminDashboardPage() {
  const user = await requireServerRole(["admin"], "/admin/dashboard");

  const quickModules = [
    {
      title: "Manage Waste Categories",
      desc: "Create categories, upload Cloudinary images, set per-kg pricing & accepted waste items.",
      href: "/admin/categories",
      icon: FolderKanban,
    },
    {
      title: "Manage Operators",
      desc: "Provision Operator accounts, view assigned collection stats, or deactivate staff.",
      href: "/admin/operators",
      icon: Users,
    },
    {
      title: "Manage Collection Areas",
      desc: "Configure active pickup zones and districts available for Customer requests.",
      href: "/admin/areas",
      icon: MapPin,
    },
    {
      title: "Manage Recycling Centers",
      desc: "Maintain active sorting & recovery facilities for Operator waste processing.",
      href: "/admin/recycling-centers",
      icon: Factory,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Badge variant="emerald">Admin Control Center</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
          Welcome back, {user.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage platform master data below. Live MongoDB aggregation charts and
          KPI summary cards unlock in Phase 7.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {quickModules.map((mod) => (
          <Link key={mod.href} href={mod.href} className="group block">
            <Card className="h-full transition-all duration-200 group-hover:border-[#16A34A] group-hover:shadow-md">
              <CardContent className="p-6 flex flex-col justify-between h-full space-y-4">
                <div className="space-y-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#0F3D2E] group-hover:bg-[#0F3D2E] group-hover:text-white transition-colors">
                    <mod.icon className="h-5 w-5" />
                  </span>
                  <h2 className="text-lg font-bold text-[#0F3D2E]">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {mod.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                  Open Module
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
