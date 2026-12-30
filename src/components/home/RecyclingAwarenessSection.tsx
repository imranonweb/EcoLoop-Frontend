"use client";

import { useState } from "react";
import { Cpu, FileText, Leaf, Package, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const AWARENESS_NOTES = [
  {
    id: "plastics",
    icon: Package,
    material: "Plastics",
    stat: "70%",
    statLabel: "Energy Saved",
    pct: 70,
    prep: "Rinse & keep caps on",
  },
  {
    id: "paper",
    icon: FileText,
    material: "Paper & Cardboard",
    stat: "17",
    statLabel: "Trees Saved / Ton",
    pct: 80,
    prep: "Flatten & keep dry",
  },
  {
    id: "metals",
    icon: Sparkles,
    material: "Aluminum & Metal",
    stat: "95%",
    statLabel: "Energy Saved",
    pct: 95,
    prep: "Empty cans & trays",
  },
  {
    id: "glass-ewaste",
    icon: Cpu,
    material: "Glass & E-Waste",
    stat: "100%",
    statLabel: "Safe Recovery",
    pct: 100,
    prep: "Keep dry & separate",
  },
];

export function RecyclingAwarenessSection() {
  const [activeId, setActiveId] = useState<string>(AWARENESS_NOTES[0].id);

  return (
    <section id="impact" className="scroll-mt-20 overflow-x-hidden py-10 sm:py-22 bg-[#0B261E] text-white border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-1.5 sm:space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#86EFAC]">
              <Leaf className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              Sorting Impact
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-medium text-white">
              Clean prep saves real resources
            </h2>
          </div>
          <span className="hidden sm:inline text-xs text-white/65">
            Tap a stream to highlight
          </span>
        </div>

        {/* Compact 2-column grid on mobile, 4-column on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {AWARENESS_NOTES.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <article
                key={item.id}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "min-w-0 rounded-2xl sm:rounded-3xl border p-3.5 sm:p-6 flex flex-col justify-between gap-3 sm:gap-5 transition-all duration-250 cursor-pointer",
                  isActive
                    ? "border-[#34D399]/60 bg-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.22)] -translate-y-0.5 sm:-translate-y-1"
                    : "border-white/12 bg-white/[0.04] hover:bg-white/[0.08]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl transition-colors",
                      isActive
                        ? "bg-[#10B981] text-[#061812]"
                        : "bg-white/10 text-[#86EFAC]"
                    )}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <span className="font-heading text-xl sm:text-3xl font-medium text-[#86EFAC]">
                    {item.stat}
                  </span>
                </div>

                <div className="space-y-2 sm:space-y-3">
                  <div>
                    <h3 className="font-heading text-sm sm:text-xl font-medium text-white leading-snug">
                      {item.material}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-white/65">
                      {item.statLabel}
                    </p>
                  </div>

                  <div className="h-1.5 sm:h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#86EFAC] transition-all duration-500"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>

                <span className="inline-flex w-fit rounded-full bg-[#061812]/60 border border-white/12 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-medium text-[#DCFCE7]">
                  {item.prep}
                </span>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
