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
    quote:
      "We used to guess pickup fees and never knew if our office cardboard actually got recycled. EcoLoop weighs everything at the door and shows the exact sorting split afterward.",
    author: "Nadia Karim",
    role: "Operations Lead, Harborview Studio",
    tag: "Commercial",
  },
  {
    quote:
      "Booking a combined pickup for old electronics, folded boxes, and glass jars took two minutes. Our Operator arrived right in the morning window.",
    author: "Daniel Brooks",
    role: "Household Member, Oakridge North",
    tag: "Household",
  },
  {
    quote:
      "Transparent per-kilogram pricing and server-verified Stripe receipts make monthly sustainability reporting effortless for our neighborhood cafe.",
    author: "Priya Nair",
    role: "Founder, Roast & Roots Cafe",
    tag: "Small Business",
  },
];

const FAQS = [
  {
    q: "How is my final collection fee calculated?",
    a: "During booking you enter an estimated weight so you know what to expect. When your assigned Operator collects the waste, they record the verified actual weight per category. The backend automatically multiplies each actual weight by the saved per-kg price — Operators cannot alter unit rates.",
  },
  {
    q: "Can I cancel a pickup request after submitting it?",
    a: "Yes. Customers can cancel any request directly from their dashboard while its status is REQUESTED, APPROVED, or SCHEDULED. Once waste collection begins, direct cancellation is disabled.",
  },
  {
    q: "Can I combine multiple waste types in a single pickup?",
    a: "Absolutely. Our multi-step request wizard lets you select as many active waste categories as you need in one pickup, with individual estimated weights and optional photos for each stream.",
  },
  {
    q: "How do I know my waste was actually recycled?",
    a: "After payment verification, your Operator records exact recyclable and non-recyclable weights for each category along with the destination recycling center. Your Request Details page displays the complete recycling summary.",
  },
];

interface AdditionalSectionsProps {
  categories: WasteCategory[];
  areas: ServiceArea[];
}

export function AdditionalSections({
  categories,
  areas,
}: AdditionalSectionsProps) {
  const pickupHref = usePickupCtaHref();
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [openFaq, setOpenFaq] = useState<number>(0);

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
    <>
      {/* Interactive Pickup & CO2 Impact Estimator Bento */}
      <section className="py-20 sm:py-24 bg-[#F6F8F7] border-b border-[#E2EAE5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
                  <Calculator className="h-3.5 w-3.5" />
                  Instant Fee Estimator
                </span>
                <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#0B261E] leading-[1.08]">
                  Estimate your pickup fee &amp;{" "}
                  <span className="italic font-normal text-[#15803D]">
                    carbon impact
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-[#4B6358] leading-relaxed max-w-xl">
                  Adjust estimated kilograms using live platform rates to preview
                  your pickup cost and CO₂ savings before booking.
                </p>
              </div>

              {visibleEstimatorCategories.length > 0 ? (
                <div className="rounded-3xl border border-[#E2EAE5] bg-white divide-y divide-[#E2EAE5] overflow-hidden shadow-2xs">
                  {visibleEstimatorCategories.map((cat) => {
                    const kg = weights[cat._id] || 0;
                    return (
                      <div
                        key={cat._id}
                        className={cn(
                          "px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors",
                          kg > 0 && "bg-[#ECFDF5]/60"
                        )}
                      >
                        <div className="min-w-0">
                          <p className="font-heading text-lg font-medium text-[#0B261E] truncate">
                            {cat.name}
                          </p>
                          <p className="font-mono text-xs text-[#4B6358]">
                            {formatCurrency(cat.pricePerKg)} / kg
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-5">
                          <div className="inline-flex items-center border border-[#D2DFD8] bg-white rounded-full p-0.5">
                            <button
                              type="button"
                              onClick={() => updateWeight(cat._id, -2)}
                              aria-label={`Decrease ${cat.name} weight`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[#0B261E] hover:bg-[#EDF3EF] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-16 text-center font-mono text-xs font-semibold text-[#0B261E] tabular-nums">
                              {kg} kg
                            </span>
                            <button
                              type="button"
                              onClick={() => updateWeight(cat._id, 2)}
                              aria-label={`Increase ${cat.name} weight`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[#0B261E] hover:bg-[#EDF3EF] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="w-20 text-right font-mono text-sm font-semibold text-[#0B261E] tabular-nums">
                            {formatCurrency(kg * cat.pricePerKg)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-3xl border border-[#E2EAE5] bg-white p-6 text-sm text-[#4B6358]">
                  Active categories load here automatically from the catalog.
                </div>
              )}
            </div>

            {/* Summary Bento Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-3xl bg-[#0B261E] text-white p-7 sm:p-8 shadow-[0_20px_50px_rgba(11,38,30,0.18)] space-y-6">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                  <span className="text-[#86EFAC]">Pickup Estimate</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white/75">
                    USD
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider text-white/65">
                    Estimated Collection Total
                  </p>
                  <p className="font-heading text-5xl font-medium tracking-tight tabular-nums text-white transition-all duration-200">
                    {formatCurrency(totals.totalCost)}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/8 border border-white/12 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-white/60">
                      Total Weight
                    </p>
                    <p className="font-mono text-xl font-semibold mt-1 tabular-nums">
                      {totals.totalKg} kg
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#10B981]/15 border border-[#34D399]/30 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#DCFCE7]/80">
                      Est. CO₂e Saved
                    </p>
                    <p className="font-mono text-xl font-semibold text-[#86EFAC] mt-1 tabular-nums">
                      {totals.co2SavedKg} kg
                    </p>
                  </div>
                </div>

                <p className="text-xs text-white/70 leading-relaxed">
                  Planning estimate only. Final billing is strictly computed on
                  our server after your Operator verifies actual weights at
                  collection.
                </p>

                <Button
                  asChild
                  variant="emerald"
                  size="lg"
                  className="group w-full h-12 rounded-full"
                >
                  <Link href={pickupHref}>
                    Schedule This Pickup
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Coverage, Community Testimonials & FAQ */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Active Coverage Bento Strip */}
          {areas.length > 0 && (
            <div className="rounded-3xl border border-[#E2EAE5] bg-[#F6F8F7] p-6 sm:p-9 grid lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                  <MapPin className="h-3.5 w-3.5" />
                  Active Service Areas
                </span>
                <h3 className="font-heading text-2xl sm:text-3xl font-medium text-[#0B261E]">
                  Currently serving {areas.length} active neighborhoods
                </h3>
              </div>
              <div className="lg:col-span-7 flex flex-wrap gap-2.5">
                {areas.map((area) => (
                  <span
                    key={area._id}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E2EAE5] bg-white px-4 py-2 text-xs text-[#0B261E] shadow-2xs"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                    <span className="font-semibold">{area.name}</span>
                    <span className="text-[#4B6358]">· {area.city}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Community Voices Bento */}
          <div className="space-y-10">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
                Community Voices
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E]">
                Trusted by households &amp; local businesses
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.author}
                  className="bento-card rounded-3xl border border-[#E2EAE5] bg-[#F6F8F7] p-7 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Quote className="h-5 w-5 text-[#15803D]/60" />
                      <span className="rounded-full bg-white border border-[#E2EAE5] px-2.5 py-0.5 text-[11px] font-medium text-[#4B6358]">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-[#0B261E] leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="pt-4 border-t border-[#E2EAE5]">
                    <p className="text-sm font-semibold text-[#0B261E]">
                      {item.author}
                    </p>
                    <p className="text-xs text-[#4B6358] mt-0.5">{item.role}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>

          {/* FAQ Accordion Bento */}
          <div className="grid lg:grid-cols-12 gap-10 items-start pt-2">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
                Questions &amp; Answers
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E] leading-tight">
                Clear policies before your first doorstep pickup
              </h2>
              <p className="text-sm text-[#4B6358] leading-relaxed">
                Have a specific sorting question? Sign in and open{" "}
                <strong className="text-[#0B261E]">Ask EcoBot</strong> in the
                corner anytime for live guidance.
              </p>
              <div className="pt-2">
                <Button asChild variant="default" className="rounded-full px-6">
                  <Link href={pickupHref}>
                    Request First Pickup
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className={cn(
                      "rounded-2xl border transition-colors",
                      isOpen
                        ? "border-[#BBF7D0] bg-[#F0FDF4]/60"
                        : "border-[#E2EAE5] bg-white hover:border-[#0B261E]/25"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer group"
                    >
                      <span className="font-heading text-base sm:text-lg font-medium text-[#0B261E] group-hover:text-[#15803D] transition-colors">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4.5 w-4.5 shrink-0 text-[#4B6358] transition-transform duration-200",
                          isOpen && "rotate-180 text-[#15803D]"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-sm text-[#4B6358] leading-relaxed">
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
    </>
  );
}
