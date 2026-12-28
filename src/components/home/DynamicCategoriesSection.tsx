"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FolderKanban, Sparkles } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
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
    <section className="py-20 sm:py-24 bg-[#F6F8F7] border-b border-[#E2EAE5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Clean Modern Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" />
              Live Material Catalog
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#0B261E] leading-[1.08]">
              Active waste streams{" "}
              <span className="italic font-normal text-[#15803D]">
                ready for pickup
              </span>
            </h2>
          </div>
          <div className="space-y-3 md:text-right">
            <p className="text-sm text-[#4B6358] max-w-sm">
              Synced directly from EcoLoop&apos;s live pricing catalog. Combine
              multiple materials into a single doorstep request.
            </p>
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <Link href="/waste-categories">
                Browse All Categories
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className={cn(
                  "rounded-3xl border border-[#E2EAE5] bg-white p-5 space-y-4",
                  idx === 0 ? "lg:col-span-6" : idx === 1 ? "lg:col-span-6" : "lg:col-span-3"
                )}
              >
                <Skeleton className="h-48 w-full rounded-2xl" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-3xl border border-[#E2EAE5] bg-white p-12 text-center space-y-3">
            <FolderKanban className="h-7 w-7 mx-auto text-[#15803D]" />
            <h3 className="font-heading text-xl text-[#0B261E]">
              Material Catalog Updating
            </h3>
            <p className="text-sm text-[#4B6358] max-w-md mx-auto">
              Active waste categories will appear here automatically once
              published by administrators.
            </p>
          </div>
        ) : (
          /* Asymmetric Bento Grid (Featured Top Row + Compact Stream Tiles) */
          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {categories.map((cat, index) => {
              const isFeatured = index < 2;
              return (
                <article
                  key={cat._id}
                  className={cn(
                    "bento-card group flex flex-col justify-between rounded-3xl border border-[#E2EAE5] bg-white p-5 overflow-hidden",
                    isFeatured ? "lg:col-span-6" : "lg:col-span-3 sm:col-span-1"
                  )}
                >
                  <div className="space-y-4">
                    <div
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        "relative w-full overflow-hidden rounded-2xl bg-[#EAF0EC] cursor-pointer",
                        isFeatured ? "h-56" : "h-44"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 rounded-full bg-[#061812]/78 backdrop-blur-md border border-white/15 px-3 py-1 font-mono text-xs font-semibold text-[#86EFAC]">
                        {formatCurrency(cat.pricePerKg)}/kg
                      </span>
                    </div>

                    <div className="space-y-1.5 px-1">
                      <h3
                        className={cn(
                          "font-heading font-medium text-[#0B261E] group-hover:text-[#15803D] transition-colors",
                          isFeatured ? "text-2xl" : "text-xl"
                        )}
                      >
                        {cat.name}
                      </h3>
                      <p className="text-sm text-[#4B6358] leading-relaxed line-clamp-2">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-5 border-t border-[#E2EAE5] flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B261E] hover:text-[#15803D] transition-colors cursor-pointer"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                    <Link
                      href={pickupHref}
                      className="rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
                    >
                      Book Pickup
                    </Link>
                  </div>
                </article>
              );
            })}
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
