"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, FolderKanban } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { CategoryDetailModal } from "@/components/public/CategoryDetailModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface DynamicCategoriesSectionProps {
  categories: WasteCategory[];
  loading: boolean;
}

export function DynamicCategoriesSection({
  categories,
  loading,
}: DynamicCategoriesSectionProps) {
  const pickupHref = usePickupCtaHref();
  const [selectedCategory, setSelectedCategory] =
    useState<WasteCategory | null>(null);

  return (
    <section className="py-20 sm:py-26 bg-[#FDFBF7] border-b border-[#D8D2C5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#D8D2C5]">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              Section 01 — Material Index
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#102A22] leading-[1.08]">
              Active waste categories{" "}
              <span className="italic font-normal text-[#1E7E4C]">
                ready for pickup
              </span>
            </h2>
          </div>
          <div className="space-y-3 md:text-right">
            <p className="text-sm text-[#4C5E56] max-w-sm">
              Synced live from EcoLoop&apos;s catalog. Combine multiple streams
              into one doorstep booking.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href="/waste-categories">
                Browse Full Material Index
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="border border-[#D8D2C5] bg-[#F5F1E8]/50 p-4 space-y-4"
              >
                <Skeleton className="h-52 w-full rounded-none" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="border border-[#D8D2C5] bg-[#F5F1E8] p-12 text-center space-y-3">
            <FolderKanban className="h-6 w-6 mx-auto text-[#102A22]" />
            <h3 className="font-heading text-xl text-[#102A22]">
              Material Catalog Updating
            </h3>
            <p className="text-sm text-[#4C5E56] max-w-md mx-auto">
              Active waste categories will appear here automatically once
              published by administrators.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {categories.map((cat, index) => (
              <motion.article
                key={cat._id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                className="group flex flex-col justify-between border-t border-[#102A22]/20 pt-4 h-full"
              >
                <div className="space-y-4">
                  {/* Top Catalog Meta Row */}
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
                    <span className="text-[#4C5E56]">
                      NO. {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-semibold text-[#102A22]">
                      {formatCurrency(cat.pricePerKg)} / KG
                    </span>
                  </div>

                  {/* Clean Sharp Editorial Frame */}
                  <div
                    onClick={() => setSelectedCategory(cat)}
                    className="relative h-56 w-full overflow-hidden border border-[#D8D2C5] bg-[#EBE5D8] cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <h3 className="font-heading text-2xl font-medium text-[#102A22] group-hover:text-[#1E7E4C] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-[#4C5E56] leading-relaxed line-clamp-3">
                      {cat.description}
                    </p>
                  </div>
                </div>

                {/* Editorial Footer Action Strip */}
                <div className="pt-5 mt-5 border-t border-[#D8D2C5] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className="editorial-link inline-flex items-center gap-1.5 text-sm font-semibold text-[#102A22] cursor-pointer"
                  >
                    Learn More
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                  <Link
                    href={pickupHref}
                    className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C25934] hover:text-[#102A22] transition-colors"
                  >
                    Book →
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      <CategoryDetailModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
        pickupHref={pickupHref}
      />
    </section>
  );
}
