"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, FolderKanban, Search, Sparkles } from "lucide-react";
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
    <div className="bg-[#F6F8F7]">
      {/* Modern Catalog Header */}
      <section className="bg-white border-b border-[#E2EAE5] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" />
              Material Catalog
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl font-medium text-[#0B261E] leading-[1.06]">
              Waste categories &amp;{" "}
              <span className="italic font-normal text-[#15803D]">
                accepted materials
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#4B6358] leading-relaxed">
              Every active waste category published by our operations team,
              complete with transparent per-kilogram collection pricing and
              accepted examples.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-4 border-t border-[#E2EAE5]">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#4B6358] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search category or item (e.g. bottles, laptop)..."
                className="pl-9 rounded-full bg-[#F6F8F7]"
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
                  className="rounded-full"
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

      {/* Catalog Bento Grid */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-3xl border border-[#E2EAE5] bg-white p-5 space-y-3"
                >
                  <Skeleton className="h-52 w-full rounded-2xl" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-[#E2EAE5] bg-white p-14 text-center space-y-3 max-w-lg mx-auto">
              <FolderKanban className="h-7 w-7 mx-auto text-[#15803D]" />
              <h2 className="font-heading text-xl text-[#0B261E]">
                No matching categories found
              </h2>
              <p className="text-sm text-[#4B6358]">
                Clear your search to browse all active EcoLoop waste categories.
              </p>
              {search && (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setSearch("")}
                >
                  Clear Search
                </Button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((cat) => (
                <article
                  key={cat._id}
                  className="bento-card group flex flex-col justify-between rounded-3xl border border-[#E2EAE5] bg-white p-5 h-full"
                >
                  <div className="space-y-4">
                    <div className="relative overflow-hidden rounded-2xl h-52 bg-[#EAF0EC]">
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

                    <div className="space-y-2.5 px-1">
                      <h2 className="font-heading text-2xl font-medium text-[#0B261E] group-hover:text-[#15803D] transition-colors">
                        {cat.name}
                      </h2>
                      <p className="text-sm text-[#4B6358] leading-relaxed">
                        {cat.description}
                      </p>

                      {cat.examples && cat.examples.length > 0 && (
                        <div className="pt-2 space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B6358]">
                            Accepted Examples
                          </p>
                          <ul className="space-y-1">
                            {cat.examples.slice(0, 3).map((ex) => (
                              <li
                                key={ex}
                                className="flex items-center gap-2 text-xs text-[#0B261E]"
                              >
                                <Check className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                                <span>{ex}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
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
                      View Details
                    </Button>
                    <Button asChild variant="default" size="sm" className="rounded-xl">
                      <Link href={pickupHref}>
                        Request Pickup
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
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

export default function WasteCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 grid sm:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80 w-full rounded-3xl" />
          ))}
        </div>
      }
    >
      <WasteCategoriesContent />
    </Suspense>
  );
}
