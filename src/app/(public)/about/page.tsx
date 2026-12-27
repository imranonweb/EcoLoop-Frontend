import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Leaf,
  Recycle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "About Us",
  description:
    "Learn about EcoLoop's mission to modernize urban waste collection and make recycling transparent for households and businesses.",
};

export default function AboutPage() {
  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="bg-pine-mesh text-white py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Badge className="bg-emerald-400/20 text-emerald-200 border-emerald-300/25">
              About EcoLoop
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              Reimagining neighborhood waste collection around radical
              transparency
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed max-w-2xl">
              EcoLoop was built on a simple principle: people recycle more when
              collection is effortless and the impact is proven. By uniting
              Customers, field Operators, and Admin dispatch on one platform, we
              replace guesswork with verified weights and auditable recovery
              outcomes.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1100&q=85"
                alt="Smiling community sustainability volunteers collaborating outdoors"
                className="h-72 sm:h-80 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="py-16 sm:py-20 bg-white border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <Badge variant="emerald">Our Core Pillars</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
              Three roles, one accountable sustainability loop
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Users,
                title: "Empowered Customers",
                body: "Households and businesses request multi-stream pickups online, follow live status updates, pay verified fees via Stripe, and inspect exact recycling summaries.",
              },
              {
                icon: Recycle,
                title: "Accountable Operators",
                body: "Assigned field Operators confirm pickup times, record actual collected weights with optional proof images, and document recyclable vs. non-recyclable sorting yields.",
              },
              {
                icon: ShieldCheck,
                title: "Transparent Governance",
                body: "Platform Admins manage active waste categories, transparent per-kg rates, service coverage zones, and real-time analytics across every recovery facility.",
              },
            ].map((item) => (
              <Card key={item.title} className="h-full bg-[#F7F8F5]/70">
                <CardContent className="p-7 space-y-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                    <item.icon className="h-6 w-6" />
                  </span>
                  <h3 className="text-xl font-bold text-[#0F3D2E]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Environmental Pledge */}
      <section className="py-16 sm:py-20 bg-[#F7F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-white p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#16A34A]">
                <Globe2 className="h-4 w-4" />
                Our Sustainability Pledge
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
                Every kilogram weighed, tracked, and accounted for
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We never mix unverified estimates with final billing or hide
                non-recyclable residue. Both Customer and Admin dashboards show
                honest recyclable vs. non-recyclable outcomes so communities can
                continuously improve sorting habits.
              </p>
              <ul className="grid sm:grid-cols-2 gap-2.5 pt-2">
                {[
                  "Strict actual-weight billing formula",
                  "Verified partner recovery facilities",
                  "Protected role-based data privacy",
                  "AI-guided recycling education",
                ].map((pledge) => (
                  <li
                    key={pledge}
                    className="flex items-center gap-2 text-xs font-semibold text-[#0F3D2E]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                    {pledge}
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="rounded-2xl bg-pine-mesh text-white p-6 space-y-3">
                <Leaf className="h-7 w-7 text-emerald-300" />
                <h3 className="text-lg font-bold">
                  Join the circular waste movement
                </h3>
                <p className="text-xs text-emerald-100/80 leading-relaxed">
                  Explore our active waste categories or create a free Customer
                  account to book your first doorstep pickup.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <Button asChild variant="emerald" size="sm">
                    <Link href="/register">
                      Get Started
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
                  >
                    <Link href="/services">Our Services</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
