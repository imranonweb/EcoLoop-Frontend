"use client";

import { motion } from "framer-motion";

const AWARENESS_NOTES = [
  {
    code: "MAT-01",
    material: "Plastics (PET & HDPE)",
    impactStat: "70% Less Energy",
    fact: "Recycling one metric ton of clean household plastic saves ~5,774 kWh of electricity and keeps persistent polymers out of urban waterways.",
    tip: "Rinse bottles briefly and leave caps secured so optical sorters capture small resin pieces cleanly.",
  },
  {
    code: "MAT-02",
    material: "Paper & Cardboard",
    impactStat: "17 Trees / Ton",
    fact: "Recycled paper pulp consumes 40% less energy and half the water required for virgin wood-pulp production.",
    tip: "Flatten shipping cartons and keep paper dry—cooking oil and grease shorten recoverable cellulose fibers.",
  },
  {
    code: "MAT-03",
    material: "Metals & Aluminum",
    impactStat: "95% Energy Saved",
    fact: "Aluminum can be recycled infinitely without structural loss, using just 5% of the energy of mining raw bauxite.",
    tip: "Empty drink cans and clean foil trays before storing in your EcoLoop collection crate.",
  },
  {
    code: "MAT-04",
    material: "Glass & E-Waste",
    impactStat: "Zero Toxic Leach",
    fact: "Crushed glass cullet melts at lower furnace temperatures while dedicated e-waste recovery rescues gold and copper safely.",
    tip: "Keep chargers, batteries, and small devices dry and strictly separate from household kitchen waste.",
  },
];

export function RecyclingAwarenessSection() {
  return (
    <section className="py-20 sm:py-26 bg-[#102A22] text-[#F5F1E8] border-b border-[#F5F1E8]/12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid lg:grid-cols-12 gap-8 items-end pb-8 border-b border-[#F5F1E8]/15">
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              Section 04 — Field Guide to Clean Sorting
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#F5F1E8] leading-[1.08]">
              Cleaner habits at home multiply what recovery plants{" "}
              <span className="italic font-normal text-[#86EFAC]">
                can rescue
              </span>
              .
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-[#F5F1E8]/75 leading-relaxed">
            Contamination is the leading reason recyclable batches get diverted
            to landfills. Four simple preparation steps keep recovery rates high.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#F5F1E8]/15">
          {AWARENESS_NOTES.map((item, idx) => (
            <motion.article
              key={item.code}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="border-r border-b border-[#F5F1E8]/15 p-6 sm:p-7 flex flex-col justify-between space-y-6 bg-[#102A22] hover:bg-white/[0.03] transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.16em]">
                  <span className="text-[#F5F1E8]/50">{item.code}</span>
                  <span className="text-[#86EFAC]">{item.impactStat}</span>
                </div>
                <h3 className="font-heading text-2xl font-medium text-[#F5F1E8]">
                  {item.material}
                </h3>
                <p className="text-sm text-[#F5F1E8]/75 leading-relaxed">
                  {item.fact}
                </p>
              </div>

              <div className="border-t border-[#F5F1E8]/15 pt-4 text-xs text-[#F5F1E8]/85 leading-relaxed">
                <span className="font-mono uppercase tracking-[0.14em] text-[#C25934] block mb-1">
                  Field Prep Note
                </span>
                {item.tip}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
