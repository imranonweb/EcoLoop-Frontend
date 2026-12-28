"use client";

import { useState } from "react";
import { Cpu, FileText, Leaf, Package, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const AWARENESS_NOTES = [
  {
    id: "plastics",
    icon: Package,
    material: "Plastics (PET & HDPE)",
    impactStat: "70% Less Energy",
    fact: "Recycling one metric ton of clean household plastic saves ~5,774 kWh of electricity and keeps persistent polymers out of urban waterways.",
    tip: "Rinse bottles briefly and leave caps secured so optical sorters capture small resin pieces cleanly.",
  },
  {
    id: "paper",
    icon: FileText,
    material: "Paper & Cardboard",
    impactStat: "17 Trees / Ton",
    fact: "Recycled paper pulp consumes 40% less energy and half the water required for virgin wood-pulp production.",
    tip: "Flatten shipping cartons and keep paper dry — cooking oil and grease shorten recoverable cellulose fibers.",
  },
  {
    id: "metals",
    icon: Sparkles,
    material: "Metals & Aluminum",
    impactStat: "95% Energy Saved",
    fact: "Aluminum can be recycled infinitely without structural loss, using just 5% of the energy of mining raw bauxite.",
    tip: "Empty drink cans and clean foil trays before storing in your EcoLoop collection crate.",
  },
  {
    id: "glass-ewaste",
    icon: Cpu,
    material: "Glass & E-Waste",
    impactStat: "Zero Toxic Leach",
    fact: "Crushed glass cullet melts at lower furnace temperatures while dedicated e-waste recovery rescues gold and copper safely.",
    tip: "Keep chargers, batteries, and small devices dry and strictly separate from household kitchen waste.",
  },
];

export function RecyclingAwarenessSection() {
  const [activeId, setActiveId] = useState<string>(AWARENESS_NOTES[0].id);

  return (
    <section className="py-20 sm:py-24 bg-[#0B261E] text-white border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#86EFAC]">
              <Leaf className="h-3.5 w-3.5" />
              Clean Sorting Guide
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl font-medium text-white leading-[1.08]">
              Cleaner habits at home multiply what recovery plants{" "}
              <span className="italic font-normal text-[#86EFAC]">
                can rescue
              </span>
              .
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-white/75 leading-relaxed">
            Contamination is the top reason recyclable batches get diverted to
            landfills. Click any stream below to highlight its prep guideline.
          </p>
        </div>

        {/* Interactive Dark-Glass Bento Material Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {AWARENESS_NOTES.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <article
                key={item.id}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "group rounded-3xl border p-6 flex flex-col justify-between gap-6 transition-all duration-250 cursor-pointer",
                  isActive
                    ? "border-[#34D399]/60 bg-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.22)] -translate-y-1"
                    : "border-white/12 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/25"
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex h-10 w-10 items-center justify-center rounded-2xl transition-colors",
                        isActive
                          ? "bg-[#10B981] text-[#061812]"
                          : "bg-white/10 text-[#86EFAC]"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#10B981]/20 border border-[#34D399]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#86EFAC]">
                      {item.impactStat}
                    </span>
                  </div>
                  <h3 className="font-heading text-xl font-medium text-white">
                    {item.material}
                  </h3>
                  <p className="text-sm text-white/75 leading-relaxed">
                    {item.fact}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-[#061812]/55 p-3.5 text-xs text-white/85 leading-relaxed">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#86EFAC] block mb-1">
                    Prep Tip
                  </span>
                  {item.tip}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
