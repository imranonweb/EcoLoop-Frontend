"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Home,
  Recycle,
  Scale,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { fetchActiveCategories } from "@/lib/public-api";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { CategoryDetailModal } from "@/components/public/CategoryDetailModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const PLATFORM_SERVICES = [
  {
    icon: Home,
    title: "Household Doorstep Collection",
    description:
      "Convenient scheduled pickups directly from apartments and family homes across active neighborhoods with flexible date and time windows.",
    highlights: ["Multi-category single booking", "Free cancellation before pickup"],
  },
  {
    icon: Building2,
    title: "Commercial & Office Recycling",
    description:
      "Tailored waste collection for cafes, coworking offices, retail spaces, and studios needing verifiable weight logs and digital payment receipts.",
    highlights: ["Itemized category weight breakdown", "Instant Stripe transaction history"],
  },
  {
    icon: Truck,
    title: "Verified On-Site Weighing",
    description:
      "Trained Operators weigh each waste stream during pickup and attach optional proof photos so your final collection fee matches reality.",
    highlights: ["Locked per-kg catalog pricing", "Zero arbitrary operator price edits"],
  },
  {
    icon: Recycle,
    title: "Certified Sorting & Recovery",
    description:
      "Every collected load is processed into recyclable and non-recyclable streams at partner recovery facilities with full summary visibility.",
    highlights: ["Per-category recycling split", "Destination facility tracking"],
  },
];

export default function ServicesPage() {
  const pickupHref = usePickupCtaHref();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] =
    useState<WasteCategory | null>(null);

  useEffect(() => {
    let active = true;
    fetchActiveCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-background">
      {/* Header Banner */}
      <section className="bg-pine-mesh text-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <Badge className="bg-emerald-400/20 text-emerald-200 border-emerald-300/25">
              Our Services
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              End-to-end waste collection built for modern households &amp;
              businesses
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed max-w-2xl">
              From doorstep pickup to certified material sorting, every service
              on EcoLoop is powered by transparent Admin-managed waste
              categories and verified on-site weighing.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="emerald">
                <Link href={pickupHref}>
                  Request Pickup Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
              >
                <Link href="/waste-categories">Browse All Categories</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Core Service Pillars */}
      <section className="py-16 sm:py-20 bg-white border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <Badge variant="emerald">Core Capabilities</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
              How EcoLoop serves your community
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {PLATFORM_SERVICES.map((service, idx) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <Card className="h-full hover:border-[#16A34A]/50 transition-colors">
                  <CardContent className="p-7 flex flex-col justify-between h-full space-y-5">
                    <div className="space-y-3.5">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                        <service.icon className="h-6 w-6" />
                      </span>
                      <h3 className="text-xl font-bold text-[#0F3D2E]">
                        {service.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-3 border-t border-border/70">
                      {service.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-center gap-2 text-xs font-semibold text-[#0F3D2E]"
                        >
                          <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic Collection Services from MongoDB Waste Categories */}
      <section className="py-16 sm:py-20 bg-[#F7F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <Badge variant="emerald">Available Collection Streams</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
                Waste Collection Services by Category
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Dynamically powered by active waste categories managed by our
                platform administrators. Pick one or combine several in a single
                pickup.
              </p>
            </div>
            <Button asChild variant="default">
              <Link href={pickupHref}>
                Request Pickup
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-44 w-full rounded-none" />
                  <div className="p-6 space-y-3">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-9 w-full mt-2" />
                  </div>
                </Card>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <Card className="p-10 text-center text-sm text-muted-foreground">
              No active waste collection categories are available at the moment.
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <Card
                  key={cat._id}
                  className="group h-full flex flex-col overflow-hidden hover:border-[#16A34A]/50 hover:shadow-md transition-all"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-secondary">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/90 px-3 py-1 text-xs font-bold text-white">
                      <Scale className="h-3 w-3 text-emerald-300" />
                      {formatCurrency(cat.pricePerKg)}/kg
                    </span>
                  </div>

                  <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-2.5">
                      <h3 className="text-lg font-bold text-[#0F3D2E]">
                        {cat.name} Collection
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {cat.description}
                      </p>
                      {cat.examples?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {cat.examples.slice(0, 3).map((ex) => (
                            <Badge
                              key={ex}
                              variant="secondary"
                              className="text-[11px] font-medium"
                            >
                              {ex}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedCategory(cat)}
                      >
                        Details
                      </Button>
                      <Button asChild variant="emerald" size="sm">
                        <Link href={pickupHref}>Request Pickup</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Bottom Guarantee Strip */}
          <div className="rounded-3xl bg-white border border-border p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-[#16A34A]">
                <ShieldCheck className="h-5.5 w-5.5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[#0F3D2E]">
                  Ready to schedule a pickup?
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Sign in as a Customer to combine multiple categories and track
                  every step from dispatch to recycling completion.
                </p>
              </div>
            </div>
            <Button asChild variant="default" className="shrink-0">
              <Link href={pickupHref}>
                Request Waste Pickup
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <CategoryDetailModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
        pickupHref={pickupHref}
      />
    </div>
  );
}
