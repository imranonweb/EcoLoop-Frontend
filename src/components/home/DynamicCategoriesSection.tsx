"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, FolderKanban, Scale } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { CategoryDetailModal } from "@/components/public/CategoryDetailModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    <section className="py-18 sm:py-24 bg-white border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <Badge variant="emerald">Live Collection Streams</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F3D2E]">
              Active Waste Categories
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
              Every category below is synced live from our platform catalog.
              Combine multiple waste types into a single convenient pickup.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/waste-categories">
              View All Categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Card key={idx} className="overflow-hidden">
                <Skeleton className="h-48 w-full rounded-none" />
                <div className="p-6 space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-9 w-32 mt-2" />
                </div>
              </Card>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <Card className="p-12 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
              <FolderKanban className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0F3D2E]">
              Categories Coming Soon
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Active waste categories will appear here automatically once
              published by our platform administrators.
            </p>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, index) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                className="h-full"
              >
                <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#16A34A]/50 hover:shadow-[0_14px_32px_rgba(15,61,46,0.09)]">
                  <div className="relative h-48 w-full overflow-hidden bg-secondary">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/90 backdrop-blur-xs px-3 py-1 text-xs font-bold text-white shadow-sm">
                      <Scale className="h-3 w-3 text-emerald-300" />
                      {formatCurrency(cat.pricePerKg)}/kg
                    </span>
                  </div>

                  <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-[#0F3D2E] group-hover:text-[#16A34A] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {cat.description}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-border/70">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#16A34A] transition-colors cursor-pointer"
                      >
                        Learn More
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </button>

                      <Link
                        href={pickupHref}
                        className="text-xs font-semibold text-[#16A34A] hover:underline"
                      >
                        Book Pickup
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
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
