"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, FolderKanban, Search, Sparkles } from "lucide-react";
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
      <section className="bg-white border-b border-[#E2EAE5] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" />
              Categories
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl font-medium text-[#0B261E]">
              Accepted waste streams
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-3 border-t border-[#E2EAE5]">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#4B6358] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search item (e.g. bottles, laptop)..."
                className="pl-9 rounded-full bg-[#F6F8F7]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "name", label: "A–Z" },
                { key: "price-asc", label: "Low → High" },
                { key: "price-desc", label: "High → Low" },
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

      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-3xl border border-[#E2EAE5] bg-white p-4 space-y-3"
                >
                  <Skeleton className="h-48 w-full rounded-2xl" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-[#E2EAE5] bg-white p-12 text-center space-y-3 max-w-md mx-auto">
              <FolderKanban className="h-7 w-7 mx-auto text-[#15803D]" />
              <h2 className="font-heading text-xl text-[#0B261E]">
                No matches found
              </h2>
              {search && (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setSearch("")}
                >
                  Reset Search
                </Button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((cat) => (
                <article
                  key={cat._id}
                  className="bento-card group flex flex-col justify-between rounded-3xl border border-[#E2EAE5] bg-white p-4 h-full gap-4"
                >
                  <div className="space-y-3.5">
                    <div
                      onClick={() => setSelectedCategory(cat)}
                      className="relative overflow-hidden rounded-2xl h-48 bg-[#EAF0EC] cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 rounded-full bg-[#061812]/80 backdrop-blur-md px-3 py-1 font-mono text-xs font-semibold text-[#86EFAC]">
                        {formatCurrency(cat.pricePerKg)}/kg
                      </span>
                    </div>

                    <div className="space-y-2 px-1">
                      <h2 className="font-heading text-xl font-medium text-[#0B261E] group-hover:text-[#15803D] transition-colors">
                        {cat.name}
                      </h2>
                      {cat.examples && cat.examples.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {cat.examples.slice(0, 3).map((ex) => (
                            <span
                              key={ex}
                              className="rounded-full bg-[#F6F8F7] border border-[#E2EAE5] px-2.5 py-0.5 text-[11px] font-medium text-[#4B6358]"
                            >
                              {ex}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#E2EAE5]">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => setSelectedCategory(cat)}
                    >
                      Details
                    </Button>
                    <Button
                      asChild
                      variant="default"
                      size="sm"
                      className="rounded-full"
                    >
                      <Link href={pickupHref}>
                        Book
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
        <div className="mx-auto max-w-7xl px-4 py-14 grid sm:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 w-full rounded-3xl" />
          ))}
        </div>
      }
    >
      <WasteCategoriesContent />
    </Suspense>
  );
}
