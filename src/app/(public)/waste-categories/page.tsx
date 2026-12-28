"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, FolderKanban, Search } from "lucide-react";
import { fetchActiveCategories } from "@/lib/public-api";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { CategoryDetailModal } from "@/components/public/CategoryDetailModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function WasteCategoriesContent() {
  const searchParams = useSearchParams();
  const initialCategoryId = searchParams.get("category");
  const pickupHref = usePickupCtaHref();

  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "price-asc" | "price-desc">(
    "name"
  );
  const [selectedCategory, setSelectedCategory] =
    useState<WasteCategory | null>(null);

  useEffect(() => {
    let active = true;
    fetchActiveCategories()
      .then((data) => {
        if (!active) return;
        setCategories(data);
        if (initialCategoryId) {
          const match = data.find((c) => c._id === initialCategoryId);
          if (match) setSelectedCategory(match);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialCategoryId]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = categories.filter((cat) => {
      if (!query) return true;
      const inName = cat.name.toLowerCase().includes(query);
      const inDesc = cat.description.toLowerCase().includes(query);
      const inExamples = (cat.examples || []).some((e) =>
        e.toLowerCase().includes(query)
      );
      return inName || inDesc || inExamples;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.pricePerKg - b.pricePerKg;
      if (sortBy === "price-desc") return b.pricePerKg - a.pricePerKg;
      return a.name.localeCompare(b.name);
    });
  }, [categories, search, sortBy]);

  return (
    <div className="bg-[#F5F1E8]">
      {/* Editorial Catalog Header */}
      <section className="bg-[#FDFBF7] border-b border-[#D8D2C5] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              04 / Material Index
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-medium text-[#102A22] leading-[1.06]">
              Waste categories &amp;{" "}
              <span className="italic font-normal text-[#1E7E4C]">
                accepted materials
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#4C5E56] leading-relaxed">
              Every active waste category published by our operations team,
              complete with transparent per-kilogram collection pricing and
              accepted examples.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-4 border-t border-[#D8D2C5]">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#4C5E56] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search category or item (e.g. bottles, laptop)..."
                className="pl-9 bg-[#F5F1E8]/60"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "name", label: "A–Z" },
                { key: "price-asc", label: "Price: Low → High" },
                { key: "price-desc", label: "Price: High → Low" },
              ].map((opt) => (
                <Button
                  key={opt.key}
                  type="button"
                  size="sm"
                  variant={sortBy === opt.key ? "default" : "outline"}
                  onClick={() =>
                    setSortBy(opt.key as "name" | "price-asc" | "price-desc")
                  }
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="border border-[#D8D2C5] bg-[#FDFBF7] p-4 space-y-3"
                >
                  <Skeleton className="h-52 w-full rounded-none" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-[#D8D2C5] bg-[#FDFBF7] p-14 text-center space-y-3 max-w-lg mx-auto">
              <FolderKanban className="h-6 w-6 mx-auto text-[#102A22]" />
              <h2 className="font-heading text-xl text-[#102A22]">
                No matching categories found
              </h2>
              <p className="text-sm text-[#4C5E56]">
                Clear your search to browse all active EcoLoop waste categories.
              </p>
              {search && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSearch("")}
                >
                  Clear Search
                </Button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filtered.map((cat, idx) => (
                <motion.article
                  key={cat._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="group flex flex-col justify-between border border-[#D8D2C5] bg-[#FDFBF7] p-5 h-full hover:border-[#102A22]/45 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
                      <span className="text-[#C25934]">
                        CAT-{String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold text-[#102A22]">
                        {formatCurrency(cat.pricePerKg)} / KG
                      </span>
                    </div>

                    <div className="overflow-hidden border border-[#D8D2C5] h-52 bg-[#EBE5D8]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <h2 className="font-heading text-2xl font-medium text-[#102A22]">
                        {cat.name}
                      </h2>
                      <p className="text-sm text-[#4C5E56] leading-relaxed">
                        {cat.description}
                      </p>

                      {cat.examples && cat.examples.length > 0 && (
                        <div className="pt-2 space-y-1.5">
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#4C5E56]">
                            Accepted Examples
                          </p>
                          <ul className="space-y-1">
                            {cat.examples.slice(0, 3).map((ex) => (
                              <li
                                key={ex}
                                className="flex items-center gap-2 text-xs text-[#102A22]"
                              >
                                <Check className="h-3.5 w-3.5 text-[#1E7E4C] shrink-0" />
                                <span>{ex}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-5 mt-5 border-t border-[#D8D2C5]">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCategory(cat)}
                    >
                      View Details
                    </Button>
                    <Button asChild variant="default" size="sm">
                      <Link href={pickupHref}>
                        Request Pickup
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </motion.article>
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

export default function WasteCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 grid sm:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80 w-full rounded-none" />
          ))}
        </div>
      }
    >
      <WasteCategoriesContent />
    </Suspense>
  );
}
