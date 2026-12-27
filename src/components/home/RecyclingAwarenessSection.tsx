"use client";

import { motion } from "framer-motion";
import { Droplets, Flame, Leaf, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const AWARENESS_CARDS = [
  {
    material: "Plastics (PET & HDPE)",
    impactStat: "Up to 70% less energy",
    tip: "Rinse bottles briefly and keep caps on so optical sorters capture small resin pieces.",
    fact: "Recycling a single ton of clean plastic saves roughly 5,774 kWh of electricity and keeps persistent polymers out of waterways.",
    icon: Droplets,
  },
  {
    material: "Paper & Cardboard",
    impactStat: "17 trees saved per ton",
    tip: "Flatten corrugated boxes and keep paper dry—oil or food grease shortens paper fibers.",
    fact: "Recycled paper pulp uses 40% less energy and up to 50% less water than virgin wood-pulp production.",
    icon: Leaf,
  },
  {
    material: "Metals & Aluminum",
    impactStat: "95% energy reduction",
    tip: "Empty drink cans and tin containers; aluminum can be recycled infinitely without losing strength.",
    fact: "Remelting recycled aluminum uses just 5% of the energy required to mine and refine raw bauxite ore.",
    icon: Flame,
  },
  {
    material: "Glass & E-Waste",
    impactStat: "Zero toxic landfill leach",
    tip: "Keep batteries and electronics separate from household bins so precious copper and gold are safely recovered.",
    fact: "Glass cullet melts at lower furnace temperatures, cutting CO₂ emissions while keeping heavy metals from electronics out of soil.",
    icon: Sparkles,
  },
];

export function RecyclingAwarenessSection() {
  return (
    <section className="py-18 sm:py-24 bg-[#0F3D2E] text-white relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <Badge className="bg-emerald-400/20 text-emerald-200 border-emerald-300/25">
              Recycling Awareness
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              Cleaner sorting at home multiplies what recovery facilities can
              save
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-emerald-100/80 leading-relaxed">
            Contamination is the #1 reason recyclable loads end up in landfills.
            Following four simple prep habits raises material recovery rates
            dramatically.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {AWARENESS_CARDS.map((card, idx) => (
            <motion.article
              key={card.material}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="rounded-3xl bg-white/8 border border-white/12 p-6 flex flex-col justify-between space-y-5 backdrop-blur-xs"
            >
              <div className="space-y-3.5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
                  <card.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    {card.impactStat}
                  </p>
                  <h3 className="text-lg font-bold text-white mt-1">
                    {card.material}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                  {card.fact}
                </p>
              </div>

              <div className="rounded-2xl bg-black/20 border border-white/10 p-3.5 text-xs text-emerald-100/90 leading-relaxed">
                <strong className="text-emerald-300">Prep tip:</strong>{" "}
                {card.tip}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
