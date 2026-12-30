"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  ChevronDown,
  MapPin,
  Minus,
  Plus,
  Quote,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import type { ServiceArea, WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { Button } from "@/components/ui/button";

const CO2_FACTOR_DEFAULT = 1.9;

const TESTIMONIALS = [
  {
    quote: "Weighed at the door with exact recycling splits afterward.",
    author: "Nadia Karim",
    role: "Harborview Studio",
    tag: "Commercial",
  },
  {
    quote: "Combined e-waste, boxes, and glass pickup in two minutes.",
    author: "Daniel Brooks",
    role: "Oakridge North",
    tag: "Household",
  },
  {
    quote: "Clean per-kg pricing and instant Stripe receipts for our cafe.",
    author: "Priya Nair",
    role: "Roast & Roots Cafe",
    tag: "Small Business",
  },
];

const FAQS = [
  {
    q: "How is my final fee calculated?",
    a: "Actual collected weight × saved per-kg rate, computed strictly on our backend.",
  },
  {
    q: "Can I cancel after booking?",
    a: "Yes — anytime while status is Requested, Approved, or Scheduled.",
  },
  {
    q: "Can I combine multiple waste types?",
    a: "Yes — add as many active categories as needed in one pickup.",
  },
  {
    q: "How do I verify recycling?",
    a: "Your request details page shows exact recyclable vs. non-recyclable kg and facility name.",
  },
];

interface EstimatorSectionProps {
  categories: WasteCategory[];
}

export function EstimatorSection({ categories }: EstimatorSectionProps) {
  const pickupHref = usePickupCtaHref();
  const [weights, setWeights] = useState<Record<string, number>>({});

  const visibleEstimatorCategories = useMemo(
    () => categories.slice(0, 6),
    [categories]
  );

  const updateWeight = (id: string, delta: number) => {
    setWeights((prev) => {
      const next = Math.max(0, Math.min(200, (prev[id] || 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const totals = useMemo(() => {
    let totalKg = 0;
    let totalCost = 0;

    for (const cat of visibleEstimatorCategories) {
      const kg = weights[cat._id] || 0;
      totalKg += kg;
      totalCost += kg * cat.pricePerKg;
    }

    return {
      totalKg,
      totalCost,
      co2SavedKg: Number((totalKg * CO2_FACTOR_DEFAULT).toFixed(1)),
    };
  }, [visibleEstimatorCategories, weights]);

  return (
      <section id="estimator" className="scroll-mt-20 overflow-x-hidden py-10 sm:py-22 bg-white border-b border-[#E2EAE5]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
            <div className="min-w-0 w-full lg:col-span-7 space-y-3.5 sm:space-y-5">
              <div className="space-y-1.5 sm:space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#15803D]">
                  <Calculator className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  Fee Estimator
                </span>
                <h2 className="font-heading text-2xl sm:text-4xl font-medium text-[#0B261E]">
                  Estimate cost &amp; CO₂ impact
                </h2>
              </div>

              {visibleEstimatorCategories.length > 0 ? (
                <div className="w-full rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-white divide-y divide-[#E2EAE5] overflow-hidden shadow-2xs">
                  {visibleEstimatorCategories.map((cat) => {
                    const kg = weights[cat._id] || 0;
                    return (
                      <div
                        key={cat._id}
                        className={cn(
                          "px-3 py-2.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3 transition-colors",
                          kg > 0 && "bg-[#ECFDF5]/60"
                        )}
                      >
                        <div className="min-w-0 flex-1 pr-1">
                          <p className="font-heading text-sm sm:text-base font-medium text-[#0B261E] truncate">
                            {cat.name}
                          </p>
                          <p className="font-mono text-[11px] sm:text-xs text-[#4B6358]">
                            {formatCurrency(cat.pricePerKg)}/kg
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
                          <div className="inline-flex items-center border border-[#D2DFD8] bg-white rounded-full p-0.5">
                            <button
                              type="button"
                              onClick={() => updateWeight(cat._id, -2)}
                              aria-label={`Decrease ${cat.name} weight`}
                              className="flex h-6.5 w-6.5 sm:h-8 sm:w-8 items-center justify-center rounded-full text-[#0B261E] hover:bg-[#EDF3EF] cursor-pointer"
                            >
                              <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            </button>
                            <span className="w-9 sm:w-14 text-center font-mono text-[10.5px] sm:text-xs font-semibold text-[#0B261E] tabular-nums">
                              {kg}kg
                            </span>
                            <button
                              type="button"
                              onClick={() => updateWeight(cat._id, 2)}
                              aria-label={`Increase ${cat.name} weight`}
                              className="flex h-6.5 w-6.5 sm:h-8 sm:w-8 items-center justify-center rounded-full text-[#0B261E] hover:bg-[#EDF3EF] cursor-pointer"
                            >
                              <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            </button>
                          </div>

                          <span className="w-12 sm:w-18 text-right font-mono text-[11.5px] sm:text-sm font-semibold text-[#0B261E] tabular-nums">
                            {formatCurrency(kg * cat.pricePerKg)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="w-full rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-white p-5 text-xs sm:text-sm text-[#4B6358]">
                  Live categories load automatically.
                </div>
              )}
            </div>

            {/* Summary Bento Card */}
            <div className="min-w-0 w-full lg:col-span-5 lg:sticky lg:top-24">
              <div className="w-full rounded-2xl sm:rounded-3xl bg-[#0B261E] text-white p-5 sm:p-7 shadow-[0_20px_50px_rgba(11,38,30,0.18)] space-y-4 sm:space-y-5">
                <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold uppercase tracking-wider">
                  <span className="text-[#86EFAC]">Estimate</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white/75">
                    USD
                  </span>
                </div>

                <p className="font-heading text-4xl sm:text-5xl font-medium tracking-tight tabular-nums text-white">
                  {formatCurrency(totals.totalCost)}
                </p>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="rounded-xl sm:rounded-2xl bg-white/8 border border-white/12 p-3 sm:p-3.5">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-white/60">
                      Weight
                    </p>
                    <p className="font-mono text-lg sm:text-xl font-semibold mt-0.5 tabular-nums">
                      {totals.totalKg} kg
                    </p>
                  </div>
                  <div className="rounded-xl sm:rounded-2xl bg-[#10B981]/15 border border-[#34D399]/30 p-3 sm:p-3.5">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#DCFCE7]/80">
                      CO₂e Saved
                    </p>
                    <p className="font-mono text-lg sm:text-xl font-semibold text-[#86EFAC] mt-0.5 tabular-nums">
                      {totals.co2SavedKg} kg
                    </p>
                  </div>
                </div>

                <Button
                  asChild
                  variant="emerald"
                  size="lg"
                  className="group w-full h-10 sm:h-12 rounded-full text-xs sm:text-sm"
                >
                  <Link href={pickupHref}>
                    Schedule Pickup
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}

interface CommunityAndFaqSectionProps {
  areas: ServiceArea[];
}

export function CommunityAndFaqSection({ areas }: CommunityAndFaqSectionProps) {
  const pickupHref = usePickupCtaHref();
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
      <section className="overflow-x-hidden py-10 sm:py-22 bg-[#F6F8F7] border-t border-[#E2EAE5]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-16">
          {areas.length > 0 && (
            <div className="rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-white p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-5">
              <div className="space-y-0.5 sm:space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                  <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  Active Zones
                </span>
                <h3 className="font-heading text-xl sm:text-2xl font-medium text-[#0B261E]">
                  {areas.length} active service areas
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {areas.map((area) => (
                  <span
                    key={area._id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E2EAE5] bg-[#F6F8F7] px-3 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs text-[#0B261E]"
                  >
                    <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#10B981]" />
                    <span className="font-semibold">{area.name}</span>
                    <span className="text-[#4B6358]">· {area.city}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Compact Voices Grid */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="bento-card rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-white p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-5"
              >
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex items-center justify-between">
                    <Quote className="h-4 w-4 text-[#15803D]/60" />
                    <span className="rounded-full bg-[#F6F8F7] border border-[#E2EAE5] px-2 py-0.5 text-[10px] sm:text-[11px] font-medium text-[#4B6358]">
                      {item.tag}
                    </span>
                  </div>
                  <p className="font-heading text-base sm:text-lg text-[#0B261E] leading-snug">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="text-[11px] sm:text-xs text-[#4B6358]">
                  <span className="font-semibold text-[#0B261E]">
                    {item.author}
                  </span>{" "}
                  · {item.role}
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Concise FAQ */}
          <div id="faq" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
            <div className="min-w-0 lg:col-span-4 space-y-2 sm:space-y-3">
              <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#15803D]">
                Quick FAQ
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-medium text-[#0B261E]">
                Common questions
              </h2>
              <Button asChild variant="default" size="sm" className="h-8 sm:h-9 rounded-full px-4 sm:px-5 text-xs mt-1">
                <Link href={pickupHref}>
                  Book Pickup
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            <div className="min-w-0 lg:col-span-8 space-y-2 sm:space-y-2.5">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className={cn(
                      "rounded-xl sm:rounded-2xl border transition-colors",
                      isOpen
                        ? "border-[#BBF7D0] bg-[#F0FDF4]/60"
                        : "border-[#E2EAE5] bg-white hover:border-[#0B261E]/25"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5 text-left cursor-pointer"
                    >
                      <span className="font-heading text-sm sm:text-base font-medium text-[#0B261E]">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-[#4B6358] transition-transform duration-200",
                          isOpen && "rotate-180 text-[#15803D]"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3 sm:px-5 sm:pb-4 text-xs sm:text-sm text-[#4B6358]">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
  );
}

export function AdditionalSections({
  categories,
  areas,
}: {
  categories: WasteCategory[];
  areas: ServiceArea[];
}) {
  return (
    <>
      <EstimatorSection categories={categories} />
      <CommunityAndFaqSection areas={areas} />
    </>
  );
}
