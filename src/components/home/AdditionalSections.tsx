"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Minus,
  Plus,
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
    issue: "VOL. 01",
  },
  {
    quote:
      "Booking a combined pickup for old electronics, folded boxes, and glass jars took two minutes. Our Operator arrived right in the morning window.",
    author: "Daniel Brooks",
    role: "Household Member, Oakridge North",
    issue: "VOL. 02",
  },
  {
    quote:
      "Transparent per-kilogram pricing and server-verified Stripe receipts make monthly sustainability reporting effortless for our neighborhood cafe.",
    author: "Priya Nair",
    role: "Founder, Roast & Roots Cafe",
    issue: "VOL. 03",
  },
];

const FAQS = [
  {
    q: "How is my final collection fee calculated?",
    a: "During booking you enter an estimated weight so you know what to expect. When your assigned Operator collects the waste, they record the verified actual weight per category. The backend automatically multiplies each actual weight by the saved per-kg price—Operators cannot alter unit rates.",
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
      {/* Additional Section 1: Interactive Field-Ticket Pickup & CO2 Estimator (Approach B Craft) */}
      <section className="py-20 sm:py-26 bg-[#F5F1E8] border-b border-[#D8D2C5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
                  Section 05 — Interactive Weight Ledger
                </p>
                <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#102A22] leading-[1.08]">
                  Estimate your pickup fee &amp;{" "}
                  <span className="italic font-normal text-[#1E7E4C]">
                    carbon impact
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-[#4C5E56] leading-relaxed max-w-xl">
                  Dial in estimated kilograms using live MongoDB rates to see
                  your transparent pickup ticket before booking.
                </p>
              </div>

              {visibleEstimatorCategories.length > 0 ? (
                <div className="divide-y divide-[#D8D2C5] border-t border-b border-[#D8D2C5] bg-[#FDFBF7]">
                  {visibleEstimatorCategories.map((cat, idx) => {
                    const kg = weights[cat._id] || 0;
                    return (
                      <div
                        key={cat._id}
                        className={cn(
                          "px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors",
                          kg > 0 && "bg-[#E1ECE4]/45"
                        )}
                      >
                        <div className="flex items-baseline gap-3 min-w-0">
                          <span className="font-mono text-[11px] text-[#C25934]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <div className="min-w-0">
                            <p className="font-heading text-lg font-medium text-[#102A22] truncate">
                              {cat.name}
                            </p>
                            <p className="font-mono text-[11px] text-[#4C5E56]">
                              {formatCurrency(cat.pricePerKg)} / KG
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-5">
                          <div className="inline-flex items-center border border-[#CFC8B8] bg-[#FDFBF7] rounded-md">
                            <button
                              type="button"
                              onClick={() => updateWeight(cat._id, -2)}
                              aria-label={`Decrease ${cat.name} weight`}
                              className="flex h-8 w-8 items-center justify-center text-[#102A22] hover:bg-[#EBE5D8] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-16 text-center font-mono text-xs font-semibold text-[#102A22] tabular-nums">
                              {kg} kg
                            </span>
                            <button
                              type="button"
                              onClick={() => updateWeight(cat._id, 2)}
                              aria-label={`Increase ${cat.name} weight`}
                              className="flex h-8 w-8 items-center justify-center text-[#102A22] hover:bg-[#EBE5D8] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="w-20 text-right font-mono text-sm font-semibold text-[#102A22] tabular-nums">
                            {formatCurrency(kg * cat.pricePerKg)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="border border-[#D8D2C5] bg-[#FDFBF7] p-6 text-sm text-[#4C5E56]">
                  Active categories load here automatically from MongoDB.
                </div>
              )}
            </div>

            {/* Tactile Field-Ticket Summary Stub (Approach B signature) */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="bg-[#102A22] text-[#F5F1E8] border border-[#102A22] p-7 sm:p-8 shadow-[0_20px_48px_rgba(16,42,34,0.16)] space-y-6">
                <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.18em]">
                  <span className="text-[#86EFAC]">DISPATCH TICKET · EST.</span>
                  <span className="text-[#F5F1E8]/55">USD</span>
                </div>

                <div className="field-ticket-divider" />

                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F1E8]/65">
                    Estimated Collection Total
                  </p>
                  <p className="font-heading text-5xl font-medium tracking-tight tabular-nums text-[#F5F1E8]">
                    {formatCurrency(totals.totalCost)}
                  </p>
                </div>

                <div className="grid grid-cols-2 border-t border-b border-[#F5F1E8]/15 divide-x divide-[#F5F1E8]/15">
                  <div className="py-4 pr-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8]/60">
                      Total Load
                    </p>
                    <p className="font-mono text-xl font-semibold mt-1 tabular-nums">
                      {totals.totalKg} kg
                    </p>
                  </div>
                  <div className="py-4 pl-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8]/60">
                      Est. CO₂e Avoided
                    </p>
                    <p className="font-mono text-xl font-semibold text-[#86EFAC] mt-1 tabular-nums">
                      {totals.co2SavedKg} kg
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#F5F1E8]/70 leading-relaxed">
                  * Planning estimate only. Final billing is strictly computed
                  on our server after your Operator verifies actual weights at
                  collection.
                </p>

                <div className="field-ticket-divider" />

                <Button
                  asChild
                  variant="emerald"
                  size="lg"
                  className="w-full h-12"
                >
                  <Link href={pickupHref}>
                    Schedule This Pickup
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Section 2: Active Service Zones, Community Pull-Quotes & Editorial FAQ */}
      <section className="py-20 sm:py-26 bg-[#FDFBF7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Active Coverage Ledger Bar */}
          {areas.length > 0 && (
            <div className="border border-[#D8D2C5] bg-[#F5F1E8] p-6 sm:p-9 grid lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C25934] inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  Active Dispatch Zones
                </p>
                <h3 className="font-heading text-2xl sm:text-3xl font-medium text-[#102A22]">
                  Currently serving {areas.length} active neighborhoods
                </h3>
              </div>
              <div className="lg:col-span-7 flex flex-wrap gap-2.5">
                {areas.map((area) => (
                  <span
                    key={area._id}
                    className="inline-flex items-center gap-2 border border-[#CFC8B8] bg-[#FDFBF7] px-3.5 py-2 font-mono text-xs text-[#102A22]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1E7E4C]" />
                    <span className="font-semibold">{area.name}</span>
                    <span className="text-[#4C5E56]">/ {area.city}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Editorial Community Pull-Quotes */}
          <div className="space-y-10">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
                Section 06 — Community Notes
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#102A22]">
                Voices from neighbors &amp; local shops
              </h2>
            </div>

            <div className="grid md:grid-cols-3 border-t border-b border-[#D8D2C5] divide-y md:divide-y-0 md:divide-x divide-[#D8D2C5]">
              {TESTIMONIALS.map((item, idx) => (
                <motion.blockquote
                  key={item.author}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="py-8 md:px-7 first:md:pl-0 last:md:pr-0 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#C25934]">
                      {item.issue}
                    </span>
                    <p className="font-heading italic text-lg sm:text-xl text-[#102A22] leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="pt-2">
                    <p className="text-sm font-semibold text-[#102A22]">
                      {item.author}
                    </p>
                    <p className="font-mono text-[11px] text-[#4C5E56] mt-0.5">
                      {item.role}
                    </p>
                  </footer>
                </motion.blockquote>
              ))}
            </div>
          </div>

          {/* Hairline Editorial FAQ Accordion */}
          <div className="grid lg:grid-cols-12 gap-10 items-start pt-4">
            <div className="lg:col-span-5 space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
                Questions &amp; Answers
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#102A22] leading-tight">
                Clear policies before your first doorstep pickup
              </h2>
              <p className="text-sm text-[#4C5E56] leading-relaxed">
                Have a specific sorting question? Open{" "}
                <strong className="text-[#102A22]">Ask EcoBot</strong> in the
                corner anytime for live guidance.
              </p>
              <div className="pt-2">
                <Button asChild variant="default">
                  <Link href={pickupHref}>
                    Request First Pickup
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 border-t border-[#102A22]/25 divide-y divide-[#D8D2C5]">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left cursor-pointer group"
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-mono text-xs text-[#C25934]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-heading text-lg font-medium text-[#102A22] group-hover:text-[#1E7E4C] transition-colors">
                          {faq.q}
                        </span>
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4.5 w-4.5 shrink-0 text-[#4C5E56] transition-transform duration-200",
                          isOpen && "rotate-180 text-[#102A22]"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-6 pl-8 pr-4 text-sm text-[#4C5E56] leading-relaxed">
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
