"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    step: "01",
    actor: "Customer",
    title: "Submit a collection request",
    description:
      "Choose active waste categories, enter estimated kg, add optional photos, and pick your service area & slot.",
  },
  {
    step: "02",
    actor: "Admin",
    title: "Admin approves & assigns",
    description:
      "Dispatch reviews your request, confirms area coverage, and assigns an active field Operator.",
  },
  {
    step: "03",
    actor: "Operator",
    title: "Operator collects & weighs",
    description:
      "Your Operator confirms the exact pickup window, collects the sorted waste, and records actual kilograms.",
  },
  {
    step: "04",
    actor: "Customer",
    title: "Pay verified collection fee",
    description:
      "The backend computes the final fee from actual weights × locked rates. Pay securely via Stripe Checkout.",
  },
  {
    step: "05",
    actor: "Recovery Hub",
    title: "Sorted & recycled cleanly",
    description:
      "Operators record recyclable vs. non-recyclable yields at a partner facility and publish your final summary.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-20 sm:py-26 bg-[#FDFBF7] border-b border-[#D8D2C5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              Section 03 — The 5-Step Protocol
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#102A22] leading-[1.08]">
              How a pickup travels from{" "}
              <span className="italic font-normal text-[#1E7E4C]">
                curb to circular
              </span>
            </h2>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#4C5E56]">
            REQUESTED → APPROVED → SCHEDULED → COLLECTED → PAID → COMPLETED
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 border-t border-[#102A22]/25">
          {STEPS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="relative pt-7 pb-6 lg:pr-6 border-b lg:border-b-0 lg:border-r last:border-r-0 border-[#D8D2C5] lg:pl-6 lg:first:pl-0 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-4xl font-light text-[#102A22]/85">
                    {item.step}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C25934] border border-[#C25934]/30 px-2 py-0.5 rounded-sm">
                    {item.actor}
                  </span>
                </div>
                <h3 className="font-heading text-xl font-medium text-[#102A22] leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-[#4C5E56] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
