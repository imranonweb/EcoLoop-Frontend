"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calculator,
  ChevronDown,
  Leaf,
  MapPin,
  Minus,
  Plus,
  Quote,
  TreePine,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import type { ServiceArea, WasteCategory } from "@/types";
import { usePickupCtaHref } from "@/components/home/HeroSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const CO2_FACTOR_DEFAULT = 1.9; // Conservative avg kg CO2e saved per kg diverted

const TESTIMONIALS = [
  {
    quote:
      "We used to guess pickup costs and never knew if our office paper actually got recycled. EcoLoop weighs everything at the door and shows the exact sorting split afterward.",
    author: "Nadia Karim",
    role: "Operations Lead, Harborview Studio",
  },
  {
    quote:
      "Booking a combined pickup for old electronics, cardboard boxes, and glass jars took less than two minutes. The Operator arrived right on schedule.",
    author: "Daniel Brooks",
    role: "Household Customer, Oakridge North",
  },
  {
    quote:
      "Having transparent per-kilogram rates and instant Stripe receipts makes monthly sustainability reporting effortless for our cafe.",
    author: "Priya Nair",
    role: "Founder, Roast & Roots Cafe",
  },
];

const FAQS = [
  {
    q: "How is my final collection fee calculated?",
    a: "During booking you enter an estimated weight so you know what to expect. When your assigned Operator collects the waste, they record the verified actual weight per category. The backend automatically multiplies each actual weight by the saved per-kg price—Operators cannot alter prices.",
  },
  {
    q: "Can I cancel a pickup request after submitting it?",
    a: "Yes. Customers can cancel any request directly from their dashboard while its status is REQUESTED, APPROVED, or SCHEDULED. Once waste collection has started, direct cancellation is disabled.",
  },
  {
    q: "Can I combine multiple waste types in a single pickup?",
    a: "Absolutely! Our multi-step request wizard lets you select as many active waste categories as you need in one pickup, with individual estimated weights and optional photos for each stream.",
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
      {/* Additional Section 1: Interactive Fee & CO2 Impact Estimator */}
      <section className="py-18 sm:py-24 bg-[#F7F8F5] border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2.5">
                <Badge variant="emerald">
                  <Calculator className="h-3.5 w-3.5" />
                  Interactive Estimator
                </Badge>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#0F3D2E]">
                  Estimate your pickup fee &amp; carbon savings
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Adjust estimated kilograms across our live MongoDB waste
                  categories to preview transparent pricing before booking.
                </p>
              </div>

              {visibleEstimatorCategories.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {visibleEstimatorCategories.map((cat) => {
                    const kg = weights[cat._id] || 0;
                    return (
                      <div
                        key={cat._id}
                        className={cn(
                          "rounded-2xl border bg-white p-4 transition-all flex flex-col justify-between gap-3",
                          kg > 0
                            ? "border-[#16A34A] ring-2 ring-[#16A34A]/15"
                            : "border-border"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[#0F3D2E]">
                              {cat.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatCurrency(cat.pricePerKg)} / kg
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#16A34A]">
                            {formatCurrency(kg * cat.pricePerKg)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => updateWeight(cat._id, -2)}
                            aria-label={`Decrease ${cat.name} weight`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-secondary cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-sm font-bold text-[#0F3D2E] tabular-nums">
                            {kg} kg
                          </span>
                          <button
                            type="button"
                            onClick={() => updateWeight(cat._id, 2)}
                            aria-label={`Increase ${cat.name} weight`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-secondary cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Card className="p-6 text-sm text-muted-foreground">
                  Active waste categories will load here automatically when
                  available.
                </Card>
              )}
            </div>

            {/* Live Estimate Summary Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-3xl bg-pine-mesh text-white p-7 sm:p-8 shadow-xl border border-white/10 space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
                    Live Pickup Estimate
                  </span>
                  <Leaf className="h-5 w-5 text-emerald-300" />
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-emerald-100/75">
                    Estimated Collection Fee
                  </p>
                  <p className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums">
                    {formatCurrency(totals.totalCost)}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3.5 pt-2">
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-4">
                    <p className="text-xs text-emerald-100/75">Total Weight</p>
                    <p className="text-xl font-bold mt-1 tabular-nums">
                      {totals.totalKg} kg
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-4">
                    <p className="text-xs text-emerald-100/75 flex items-center gap-1">
                      <TreePine className="h-3.5 w-3.5 text-emerald-300" />
                      Est. CO₂e Avoided
                    </p>
                    <p className="text-xl font-bold text-emerald-300 mt-1 tabular-nums">
                      {totals.co2SavedKg} kg
                    </p>
                  </div>
                </div>

                <p className="text-xs text-emerald-100/75 leading-relaxed">
                  * Estimate only. Final fee is verified after your Operator
                  weighs the collected waste on-site.
                </p>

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

      {/* Additional Section 2: Active Service Zones, Community Voices & FAQ */}
      <section className="py-18 sm:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-18">
          {/* Active Coverage Strip */}
          {areas.length > 0 && (
            <div className="rounded-3xl border border-border bg-secondary/40 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-md">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#16A34A]">
                  <MapPin className="h-3.5 w-3.5" />
                  Live Service Coverage
                </div>
                <h3 className="text-2xl font-bold text-[#0F3D2E]">
                  Currently serving {areas.length} active neighborhoods
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Managed live by EcoLoop operations so every scheduled pickup
                  has dedicated fleet coverage.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 lg:max-w-xl">
                {areas.map((area) => (
                  <span
                    key={area._id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-[#0F3D2E] shadow-2xs"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                    {area.name} ·{" "}
                    <span className="text-muted-foreground font-medium">
                      {area.city}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Community Voices */}
          <div className="space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <Badge variant="emerald">Community Voices</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0F3D2E]">
                Trusted by households &amp; eco-conscious businesses
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item, idx) => (
                <motion.div
                  key={item.author}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                >
                  <Card className="h-full bg-[#F7F8F5]/70">
                    <CardContent className="p-7 h-full flex flex-col justify-between space-y-5">
                      <div className="space-y-4">
                        <Quote className="h-7 w-7 text-[#16A34A]/45" />
                        <p className="text-sm text-foreground leading-relaxed">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      </div>
                      <div className="pt-3 border-t border-border">
                        <p className="text-sm font-bold text-[#0F3D2E]">
                          {item.author}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.role}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="grid lg:grid-cols-12 gap-10 items-start pt-4">
            <div className="lg:col-span-5 space-y-3">
              <Badge variant="emerald">Common Questions</Badge>
              <h2 className="text-3xl font-bold text-[#0F3D2E]">
                Everything you need to know before your first pickup
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Have another question about accepted materials or sorting? Our
                services and categories pages—plus our AI recycling assistant—are
                here to help.
              </p>
              <div className="pt-2">
                <Button asChild variant="default">
                  <Link href={pickupHref}>
                    Request Your First Pickup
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
                    className="rounded-2xl border border-border bg-[#F7F8F5]/60 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-bold text-[#0F3D2E]">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4.5 w-4.5 shrink-0 text-muted-foreground transition-transform duration-200",
                          isOpen && "rotate-180 text-[#16A34A]"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-3 bg-white">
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
