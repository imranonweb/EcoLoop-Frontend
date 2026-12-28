"use client";

import { motion } from "framer-motion";

const MANIFESTO_POINTS = [
  {
    num: "01",
    tag: "Honest Billing",
    title: "Pay strictly for verified on-site weight.",
    description:
      "Estimates only help us send the right vehicle. Your assigned Operator weighs each material stream at collection, and our backend locks the final fee using published per-kilogram rates.",
  },
  {
    num: "02",
    tag: "One Booking",
    title: "Combine plastics, glass, paper, metals & e-waste.",
    description:
      "No juggling separate haulers. Select multiple active categories in a single multi-step booking with itemized tracking from doorstep to recovery hub.",
  },
  {
    num: "03",
    tag: "Proof of Recovery",
    title: "See exact recyclable vs. non-recyclable yields.",
    description:
      "After verified payment, Operators log the sorted weight split and destination recycling facility directly on your request timeline.",
  },
  {
    num: "04",
    tag: "Flexible Control",
    title: "Cancel freely anytime before collection starts.",
    description:
      "Life shifts. Choose your neighborhood window and cancel directly from your Customer dashboard while your request is Requested, Approved, or Scheduled.",
  },
  {
    num: "05",
    tag: "Verified Checkout",
    title: "Server-verified Stripe payments with instant receipts.",
    description:
      "Every transaction is independently confirmed against Stripe on our backend with strict duplicate-payment guards and downloadable receipt details.",
  },
  {
    num: "06",
    tag: "Guided Sorting",
    title: "24/7 recycling answers from EcoBot.",
    description:
      "Not sure if an item belongs in plastics or e-waste? Ask EcoBot anytime for clean-prep advice, recycling processes, and live category rates.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="py-20 sm:py-26 bg-[#F5F1E8] border-b border-[#D8D2C5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              Section 02 — Why Choose EcoLoop
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#102A22] leading-[1.08]">
              Built against the{" "}
              <span className="italic font-normal text-[#1E7E4C]">
                black box
              </span>{" "}
              of traditional waste haulers.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-[#4C5E56] leading-relaxed">
            Most curbside programs leave you guessing what happened after the
            truck drives away. EcoLoop makes every kilogram auditable.
          </p>
        </div>

        {/* Architectural Hairline Editorial Grid (no boxed AI cards) */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D8D2C5] bg-[#FDFBF7]">
          {MANIFESTO_POINTS.map((item, idx) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="border-r border-b border-[#D8D2C5] p-7 sm:p-8 flex flex-col justify-between space-y-5 hover:bg-[#F5F1E8]/60 transition-colors"
            >
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
                <span className="text-[#C25934] font-semibold">{item.num}</span>
                <span className="text-[#4C5E56]">{item.tag}</span>
              </div>
              <div className="space-y-3">
                <h3 className="font-heading text-xl sm:text-2xl font-medium text-[#102A22] leading-snug">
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
