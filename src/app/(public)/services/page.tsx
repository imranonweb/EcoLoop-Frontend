"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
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
    title: "Household Pickup",
    tagline: "Multi-stream doorstep collection.",
  },
  {
    icon: Building2,
    tag: "Commercial",
    title: "Business Recycling",
    tagline: "Itemized logs & Stripe receipts.",
  },
  {
    icon: Scale,
    tag: "Verified",
    title: "On-Site Weighing",
    tagline: "Pay strictly for real kg.",
  },
  {
    icon: Recycle,
    tag: "Audited",
    title: "Certified Sorting",
    tagline: "Full recyclable split report.",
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
    <div className="bg-[#F6F8F7] overflow-x-hidden">
      <section className="bg-[#0B261E] text-white pt-20 pb-10 sm:py-20 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-5">
          <div className="max-w-3xl space-y-4 sm:space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#86EFAC]">
              <Sparkles className="h-3.5 w-3.5" />
              Services
            </span>
            <h1 className="font-heading text-2xl sm:text-5xl font-medium leading-[1.08]">
              Pickup &amp; recovery for{" "}
              <span className="italic font-normal text-[#86EFAC]">
                homes &amp; businesses
              </span>
            </h1>
            <div className="flex flex-wrap gap-2.5 sm:gap-3 pt-1">
              <Button asChild size="lg" variant="emerald" className="rounded-full h-9.5 sm:h-11 px-4 sm:px-7 text-xs sm:text-sm">
                <Link href={pickupHref}>
                  Request Pickup
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full h-9.5 sm:h-11 px-4 sm:px-7 text-xs sm:text-sm bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white"
              >
                <Link href="/waste-categories">
                  Categories
                  <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-white border-b border-[#E2EAE5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {PLATFORM_SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                className="bento-card rounded-2xl sm:rounded-3xl border border-[#E2EAE5] p-3.5 sm:p-6 bg-[#F6F8F7] space-y-2.5 sm:space-y-4 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-white border border-[#E2EAE5] text-[#15803D]">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <span className="rounded-full bg-white border border-[#E2EAE5] px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-[#4B6358] truncate">
                    {service.tag}
                  </span>
                </div>
                <div className="min-w-0">
                  <h2 className="font-heading text-base sm:text-xl font-medium text-[#0B261E]">
                    {service.title}
                  </h2>
                  <p className="text-[11px] sm:text-sm text-[#4B6358] mt-1 leading-snug">
                    {service.tagline}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-10 sm:py-20 bg-[#F6F8F7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-2xl sm:text-4xl font-medium text-[#0B261E]">
              Live pickup rates
            </h2>
            <Button asChild variant="default" size="sm" className="rounded-full h-8.5 sm:h-9 px-3.5 sm:px-5 text-xs sm:text-sm shrink-0">
              <Link href={pickupHref}>
                Book Now
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-white p-3.5 sm:p-4 space-y-3"
                >
                  <Skeleton className="h-44 w-full rounded-xl sm:rounded-2xl" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {categories.map((cat) => (
                <article
                  key={cat._id}
                  className="bento-card group rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-white p-3 sm:p-4 flex flex-col justify-between gap-3 sm:gap-4 min-w-0"
                >
                  <div
                    onClick={() => setSelectedCategory(cat)}
                    className="relative overflow-hidden rounded-xl sm:rounded-2xl h-44 bg-[#EAF0EC] cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 rounded-full bg-[#061812]/80 backdrop-blur-md px-2.5 sm:px-3 py-0.5 sm:py-1 font-mono text-[11px] sm:text-xs font-semibold text-[#86EFAC]">
                      {formatCurrency(cat.pricePerKg)}/kg
                    </span>
                  </div>

                  <div className="px-1 flex items-center justify-between gap-2.5">
                    <h3 className="font-heading text-base sm:text-lg font-medium text-[#0B261E] truncate">
                      {cat.name}
                    </h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-full h-8 px-3 text-xs"
                        onClick={() => setSelectedCategory(cat)}
                      >
                        Info
                      </Button>
                      <Button
                        asChild
                        variant="default"
                        size="sm"
                        className="rounded-full h-8 px-3 text-xs"
                      >
                        <Link href={pickupHref}>Book</Link>
                      </Button>
                    </div>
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
