"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { fetchActiveCategories } from "@/lib/public-api";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { CategoryDetailModal } from "@/components/public/CategoryDetailModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const PLATFORM_SERVICES = [
  {
    num: "01",
    tag: "Residential",
    title: "Household Doorstep Collection",
    description:
      "Scheduled pickups directly from apartments and family homes across active neighborhoods with flexible date and time windows.",
    highlights: ["Multi-category single booking", "Free cancellation before pickup"],
  },
  {
    num: "02",
    tag: "Commercial",
    title: "Commercial & Cafe Recycling",
    description:
      "Tailored collection for cafes, coworking offices, studios, and local shops needing verified weight logs and instant digital Stripe receipts.",
    highlights: ["Itemized category weight logs", "Auditable payment history"],
  },
  {
    num: "03",
    tag: "Verification",
    title: "On-Site Weight Verification",
    description:
      "Trained EcoLoop Operators weigh every stream on-site and attach optional proof imagery so your final fee reflects actual kilograms.",
    highlights: ["Locked Admin per-kg pricing", "Zero arbitrary fee edits"],
  },
  {
    num: "04",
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
    <div className="bg-[#F5F1E8]">
      {/* Editorial Dark-Pine Masthead */}
      <section className="bg-[#102A22] text-[#F5F1E8] py-16 sm:py-24 border-b border-[#F5F1E8]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              03 / Our Services
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-medium leading-[1.06]">
              End-to-end collection built for{" "}
              <span className="italic font-normal text-[#86EFAC]">
                modern households &amp; shops
              </span>
              .
            </h1>
            <p className="text-sm sm:text-base text-[#F5F1E8]/75 leading-relaxed max-w-2xl">
              Every EcoLoop collection stream is powered live by our
              Admin-managed waste catalog, transparent per-kilogram rates, and
              audited recovery reporting.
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
                className="bg-transparent text-[#F5F1E8] border-[#F5F1E8]/25 hover:bg-white/10 hover:text-white"
              >
                <Link href="/waste-categories">
                  Material Index
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Core Service Pillars */}
      <section className="py-18 sm:py-24 bg-[#FDFBF7] border-b border-[#D8D2C5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              Core Capabilities
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#102A22]">
              How EcoLoop serves your neighborhood
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 border-t border-l border-[#D8D2C5]">
            {PLATFORM_SERVICES.map((service, idx) => (
              <motion.div
                key={service.num}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="border-r border-b border-[#D8D2C5] p-7 sm:p-9 bg-[#FDFBF7] flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
                    <span className="text-[#C25934] font-semibold">
                      {service.num}
                    </span>
                    <span className="text-[#4C5E56]">{service.tag}</span>
                  </div>
                  <h3 className="font-heading text-2xl font-medium text-[#102A22]">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#4C5E56] leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <ul className="space-y-2 pt-4 border-t border-[#D8D2C5]">
                  {service.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-xs font-medium text-[#102A22]"
                    >
                      <Check className="h-3.5 w-3.5 text-[#1E7E4C] shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic Collection Services backed by MongoDB Waste Categories */}
      <section className="py-18 sm:py-24 bg-[#F5F1E8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D8D2C5]">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
                Live Collection Streams
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#102A22]">
                Collection services by waste category
              </h2>
            </div>
            <Button asChild variant="default">
              <Link href={pickupHref}>
                Request Pickup
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="border border-[#D8D2C5] bg-[#FDFBF7] p-4 space-y-3"
                >
                  <Skeleton className="h-48 w-full rounded-none" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="border border-[#D8D2C5] bg-[#FDFBF7] p-10 text-center text-sm text-[#4C5E56]">
              No active waste collection categories are available at the moment.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {categories.map((cat, idx) => (
                <article
                  key={cat._id}
                  className="group flex flex-col justify-between border-t border-[#102A22]/25 pt-4 bg-transparent h-full"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
                      <span className="text-[#4C5E56]">
                        STREAM {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold text-[#102A22]">
                        {formatCurrency(cat.pricePerKg)} / KG
                      </span>
                    </div>

                    <div className="overflow-hidden border border-[#D8D2C5] h-48 bg-[#EBE5D8]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-heading text-2xl font-medium text-[#102A22]">
                        {cat.name} Collection
                      </h3>
                      <p className="text-sm text-[#4C5E56] leading-relaxed line-clamp-3">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-5 mt-5 border-t border-[#D8D2C5]">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCategory(cat)}
                    >
                      Details
                    </Button>
                    <Button asChild variant="default" size="sm">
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
