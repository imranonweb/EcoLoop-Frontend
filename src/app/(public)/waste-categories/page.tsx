"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  Scale,
  Search,
} from "lucide-react";
import { fetchActiveCategories } from "@/lib/public-api";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { CategoryDetailModal } from "@/components/public/CategoryDetailModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    <div className="bg-background">
      {/* Page Hero */}
      <section className="bg-eco-grid border-b border-border py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl space-y-3">
            <Badge variant="emerald">Active Waste Catalog</Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0F3D2E] leading-tight">
              Waste Categories &amp; Accepted Materials
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Browse every active waste category currently accepted by EcoLoop,
              complete with transparent per-kilogram collection rates and
              sorting examples.
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-2">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search category or accepted item (e.g. bottles, laptop)..."
                className="pl-9 bg-white"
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

      {/* Dynamic Categories Grid */}
      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Card key={idx} className="overflow-hidden">
                  <Skeleton className="h-52 w-full rounded-none" />
                  <div className="p-6 space-y-3">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-10 w-full mt-3" />
                  </div>
                </Card>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card className="p-14 text-center space-y-3 max-w-lg mx-auto">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <FolderKanban className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                No matching categories found
              </h2>
              <p className="text-sm text-muted-foreground">
                Try clearing your search term to explore all active EcoLoop
                waste categories.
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
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((cat, idx) => (
                <motion.div
                  key={cat._id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="h-full"
                >
                  <Card className="group h-full flex flex-col overflow-hidden hover:border-[#16A34A]/50 hover:shadow-[0_14px_32px_rgba(15,61,46,0.08)] transition-all">
                    <div className="relative h-52 w-full overflow-hidden bg-secondary">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/90 px-3 py-1 text-xs font-bold text-white shadow-sm">
                        <Scale className="h-3.5 w-3.5 text-emerald-300" />
                        {formatCurrency(cat.pricePerKg)} / kg
                      </span>
                    </div>

                    <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-3">
                        <h2 className="text-xl font-bold text-[#0F3D2E]">
                          {cat.name}
                        </h2>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {cat.description}
                        </p>

                        {cat.examples && cat.examples.length > 0 && (
                          <div className="space-y-2 pt-1">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                              Examples of Accepted Waste
                            </p>
                            <ul className="space-y-1.5">
                              {cat.examples.slice(0, 3).map((ex) => (
                                <li
                                  key={ex}
                                  className="flex items-center gap-2 text-xs text-foreground"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                                  <span>{ex}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-border/70">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedCategory(cat)}
                        >
                          View Details
                        </Button>
                        <Button asChild variant="emerald" size="sm">
                          <Link href={pickupHref}>
                            Request Pickup
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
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
            <Skeleton key={i} className="h-80 w-full rounded-2xl" />
          ))}
        </div>
      }
    >
      <WasteCategoriesContent />
    </Suspense>
  );
}
