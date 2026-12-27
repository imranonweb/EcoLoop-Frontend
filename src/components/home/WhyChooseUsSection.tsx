"use client";

import { motion } from "framer-motion";
import {
  Bot,
  CalendarClock,
  Layers,
  Recycle,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const BENEFITS = [
  {
    icon: Scale,
    title: "Verified On-Site Weight Pricing",
    description:
      "Never overpay for rough guesses. Your Operator records exact actual kilograms upon collection and the system calculates your final fee automatically.",
    featured: true,
  },
  {
    icon: Layers,
    title: "Multi-Category Single Pickup",
    description:
      "Bundle plastics, paper, glass, metals, e-waste, and organics into one unified pickup request with transparent per-category breakdown.",
  },
  {
    icon: Recycle,
    title: "Audited Recycling Outcomes",
    description:
      "Once paid, your Operator logs exact recyclable vs. non-recyclable yields and the destination recovery facility right in your request history.",
  },
  {
    icon: CalendarClock,
    title: "Flexible Area & Slot Scheduling",
    description:
      "Pick preferred dates and time windows across active service zones, with real-time confirmation and free cancellation before pickup begins.",
  },
  {
    icon: ShieldCheck,
    title: "Bank-Grade Stripe Checkout",
    description:
      "Every collection payment is verified server-side directly against Stripe with built-in duplicate transaction prevention and instant receipts.",
  },
  {
    icon: Bot,
    title: "Smart AI Sorting Guidance",
    description:
      "Unsure which waste category fits an item? Our built-in EcoBot assistant explains recycling rules and waste reduction tips anytime.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="py-18 sm:py-24 bg-[#F7F8F5] border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-2.5">
          <Badge variant="emerald">Why Choose EcoLoop</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F3D2E]">
            Engineered for accountability, ease, and real circular impact
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Traditional waste pickup disappears into a black box. EcoLoop makes
            every step measurable—from your doorstep to the sorting plant.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {BENEFITS.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className={
                benefit.featured
                  ? "rounded-3xl bg-pine-mesh text-white p-7 flex flex-col justify-between shadow-lg border border-white/10"
                  : "rounded-3xl bg-white border border-border p-7 flex flex-col justify-between shadow-[0_2px_12px_rgba(15,61,46,0.04)] hover:border-[#16A34A]/40 transition-colors"
              }
            >
              <div className="space-y-4">
                <span
                  className={
                    benefit.featured
                      ? "inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300"
                      : "inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]"
                  }
                >
                  <benefit.icon className="h-5.5 w-5.5" />
                </span>
                <h3
                  className={
                    benefit.featured
                      ? "text-xl font-bold text-white"
                      : "text-xl font-bold text-[#0F3D2E]"
                  }
                >
                  {benefit.title}
                </h3>
                <p
                  className={
                    benefit.featured
                      ? "text-sm text-emerald-100/85 leading-relaxed"
                      : "text-sm text-muted-foreground leading-relaxed"
                  }
                >
                  {benefit.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
