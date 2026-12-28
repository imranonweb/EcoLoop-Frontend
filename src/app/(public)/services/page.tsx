"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Home,
  Recycle,
  Scale,
  Sparkles,
} from "lucide-react";
import { fetchActiveCategories } from "@/lib/public-api";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { CategoryDetailModal } from "@/components/public/CategoryDetailModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const PLATFORM_SERVICES = [
  {
    icon: Home,
    tag: "Residential",
    title: "Household Doorstep Collection",
    description:
      "Scheduled pickups directly from apartments and family homes across active neighborhoods with flexible date and time windows.",
    highlights: ["Multi-category single booking", "Free cancellation before pickup"],
  },
  {
    icon: Building2,
    tag: "Commercial",
    title: "Commercial & Cafe Recycling",
    description:
      "Tailored collection for cafes, coworking offices, studios, and local shops needing verified weight logs and instant digital Stripe receipts.",
    highlights: ["Itemized category weight logs", "Auditable payment history"],
  },
  {
    icon: Scale,
    tag: "Verification",
    title: "On-Site Weight Verification",
    description:
      "Trained EcoLoop Operators weigh every stream on-site and attach optional proof imagery so your final fee reflects actual kilograms.",
    highlights: ["Locked Admin per-kg pricing", "Zero arbitrary fee edits"],
  },
  {
    icon: Recycle,
    tag: "Recovery",
    title: "Certified Sorting & Recovery",
    description:
      "Collected loads are processed into exact recyclable and non-recyclable quantities at partner facilities and published to your timeline.",
    highlights: ["Per-stream recycling split", "Partner recovery hub tracking"],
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
    <div className="bg-[#F6F8F7]">
      {/* Modern Eco-Tech Header */}
      <section className="bg-[#0B261E] text-white py-16 sm:py-24 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#86EFAC]">
              <Sparkles className="h-3.5 w-3.5" />
              Our Services
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-medium leading-[1.06]">
              End-to-end collection built for{" "}
              <span className="italic font-normal text-[#86EFAC]">
                modern households &amp; shops
              </span>
              .
            </h1>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
              Every EcoLoop collection stream is powered live by our
              Admin-managed waste catalog, transparent per-kilogram rates, and
              audited recovery reporting.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="emerald" className="rounded-full px-7">
                <Link href={pickupHref}>
                  Request Pickup Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full px-7 bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white"
              >
                <Link href="/waste-categories">
                  Browse Categories
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Core Service Pillars Bento */}
      <section className="py-18 sm:py-24 bg-white border-b border-[#E2EAE5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              Core Capabilities
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E]">
              How EcoLoop serves your neighborhood
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {PLATFORM_SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="bento-card rounded-3xl border border-[#E2EAE5] p-7 sm:p-9 bg-[#F6F8F7] flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white border border-[#E2EAE5] text-[#15803D]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-white border border-[#E2EAE5] px-3 py-1 text-xs font-semibold text-[#4B6358]">
                        {service.tag}
                      </span>
                    </div>
                    <h3 className="font-heading text-2xl font-medium text-[#0B261E]">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#4B6358] leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-4 border-t border-[#E2EAE5]">
                    {service.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2 text-xs font-medium text-[#0B261E]"
                      >
                        <Check className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dynamic Collection Services backed by MongoDB Waste Categories */}
      <section className="py-18 sm:py-24 bg-[#F6F8F7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
                Live Collection Streams
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E]">
                Collection services by waste category
              </h2>
            </div>
            <Button asChild variant="default" className="rounded-full px-6">
              <Link href={pickupHref}>
                Request Pickup
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-3xl border border-[#E2EAE5] bg-white p-5 space-y-3"
                >
                  <Skeleton className="h-48 w-full rounded-2xl" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-3xl border border-[#E2EAE5] bg-white p-10 text-center text-sm text-[#4B6358]">
              No active waste collection categories are available at the moment.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {categories.map((cat) => (
                <article
                  key={cat._id}
                  className="bento-card group flex flex-col justify-between rounded-3xl border border-[#E2EAE5] bg-white p-5 h-full"
                >
                  <div className="space-y-4">
                    <div className="relative overflow-hidden rounded-2xl h-48 bg-[#EAF0EC]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 rounded-full bg-[#061812]/78 backdrop-blur-md px-3 py-1 font-mono text-xs font-semibold text-[#86EFAC]">
                        {formatCurrency(cat.pricePerKg)}/kg
                      </span>
                    </div>

                    <div className="space-y-2 px-1">
                      <h3 className="font-heading text-xl font-medium text-[#0B261E] group-hover:text-[#15803D] transition-colors">
                        {cat.name} Collection
                      </h3>
                      <p className="text-sm text-[#4B6358] leading-relaxed line-clamp-3">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-4 mt-5 border-t border-[#E2EAE5]">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-xl"
                      onClick={() => setSelectedCategory(cat)}
                    >
                      Details
                    </Button>
                    <Button asChild variant="default" size="sm" className="rounded-xl">
                      <Link href={pickupHref}>Request Pickup</Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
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
