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
    <section id="categories" className="scroll-mt-20 py-16 sm:py-22 bg-[#F6F8F7] border-b border-[#E2EAE5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" />
              Waste Streams
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E]">
              What we collect
            </h2>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-full self-start sm:self-auto">
            <Link href="/waste-categories">
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className={cn(
                  "rounded-3xl border border-[#E2EAE5] bg-white p-4 space-y-3",
                  idx < 2 ? "lg:col-span-6" : "lg:col-span-3"
                )}
              >
                <Skeleton className="h-44 w-full rounded-2xl" />
                <Skeleton className="h-5 w-1/2" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-3xl border border-[#E2EAE5] bg-white p-10 text-center space-y-2">
            <FolderKanban className="h-7 w-7 mx-auto text-[#15803D]" />
            <p className="font-heading text-lg text-[#0B261E]">
              Catalog updating
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {categories.map((cat, index) => {
              const isFeatured = index < 2;
              return (
                <article
                  key={cat._id}
                  className={cn(
                    "bento-card group flex flex-col justify-between rounded-3xl border border-[#E2EAE5] bg-white p-4 overflow-hidden",
                    isFeatured ? "lg:col-span-6" : "lg:col-span-3"
                  )}
                >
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
                    <span className="absolute top-3 right-3 rounded-full bg-[#061812]/80 backdrop-blur-md border border-white/15 px-3 py-1 font-mono text-xs font-semibold text-[#86EFAC]">
                      {formatCurrency(cat.pricePerKg)}/kg
                    </span>
                  </div>

                  <div className="pt-3.5 px-1 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-heading text-lg font-medium text-[#0B261E] truncate group-hover:text-[#15803D] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[#4B6358] truncate">
                        {cat.examples?.slice(0, 2).join(" · ") || cat.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        aria-label={`View ${cat.name} details`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2EAE5] text-[#0B261E] hover:bg-[#EDF3EF] cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <Link
                        href={pickupHref}
                        className="rounded-full bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
                      >
                        Book
                      </Link>
                    </div>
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
