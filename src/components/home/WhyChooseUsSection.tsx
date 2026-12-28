"use client";

import {
  Bot,
  CalendarClock,
  Layers,
  Recycle,
  Scale,
  ShieldCheck,
} from "lucide-react";

const BENTO_FEATURES = [
  {
    icon: Scale,
    badge: "Honest Billing",
    title: "Pay strictly for verified on-site weight.",
    description:
      "Estimates only help us dispatch the right vehicle. Your Operator weighs each stream at pickup and our server locks the final fee using published per-kg rates.",
    span: "lg:col-span-7",
    accent: "dark" as const,
  },
  {
    icon: Layers,
    badge: "Single Booking",
    title: "Combine plastics, glass, paper, metals & e-waste.",
    description:
      "Select multiple active material streams in one guided booking with itemized tracking from doorstep to recovery hub.",
    span: "lg:col-span-5",
    accent: "light" as const,
  },
  {
    icon: Recycle,
    badge: "Proof of Recovery",
    title: "Audited recyclable vs. non-recyclable yields.",
    description:
      "After verified payment, Operators log exact sorted weights and the destination recycling center directly on your timeline.",
    span: "lg:col-span-4",
    accent: "light" as const,
  },
  {
    icon: CalendarClock,
    badge: "Flexible Control",
    title: "Cancel freely anytime before collection.",
    description:
      "Plans change. Cancel directly from your dashboard while your pickup is Requested, Approved, or Scheduled.",
    span: "lg:col-span-4",
    accent: "light" as const,
  },
  {
    icon: ShieldCheck,
    badge: "Verified Checkout",
    title: "Server-verified Stripe payments & receipts.",
    description:
      "Every payment is independently verified against Stripe on our backend with duplicate-payment protection.",
    span: "lg:col-span-4",
    accent: "sage" as const,
  },
  {
    icon: Bot,
    badge: "Guided Sorting",
    title: "24/7 recycling answers from EcoBot.",
    description:
      "Signed-in members can ask EcoBot anytime for clean-sorting prep tips, recycling processes, and live category rates.",
    span: "lg:col-span-12",
    accent: "strip" as const,
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="py-20 sm:py-24 bg-white border-b border-[#E2EAE5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              Why EcoLoop
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#0B261E] leading-[1.08]">
              Built against the{" "}
              <span className="italic font-normal text-[#15803D]">
                black box
              </span>{" "}
              of traditional waste haulers.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-[#4B6358] leading-relaxed">
            Most curbside programs leave you guessing what happened after the
            truck drives away. EcoLoop makes every kilogram transparent and
            auditable.
          </p>
        </div>

        {/* 12-Column Industry-Grade Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
          {BENTO_FEATURES.map((item) => {
            const Icon = item.icon;
            if (item.accent === "dark") {
              return (
                <div
                  key={item.title}
                  className={`bento-card group rounded-3xl bg-[#0B261E] text-white p-7 sm:p-8 flex flex-col justify-between gap-6 ${item.span}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#86EFAC] transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#DCFCE7]">
                      {item.badge}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    <h3 className="font-heading text-2xl sm:text-3xl font-medium leading-snug text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            }

            if (item.accent === "strip") {
              return (
                <div
                  key={item.title}
                  className={`bento-card group rounded-3xl border border-[#BBF7D0] bg-gradient-to-r from-[#ECFDF5] via-white to-[#F0FDF4] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${item.span}`}
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0B261E] text-[#86EFAC] transition-transform duration-300 group-hover:rotate-6">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                        {item.badge}
                      </span>
                      <h3 className="font-heading text-xl sm:text-2xl font-medium text-[#0B261E]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#4B6358] max-w-2xl">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 self-start sm:self-center rounded-full bg-white border border-[#BBF7D0] px-4 py-2 text-xs font-semibold text-[#15803D] shadow-2xs">
                    <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                    Available for Signed-In Members
                  </span>
                </div>
              );
            }

            return (
              <div
                key={item.title}
                className={`bento-card group rounded-3xl border p-7 flex flex-col justify-between gap-6 ${
                  item.accent === "sage"
                    ? "border-[#BBF7D0] bg-[#F0FDF4]"
                    : "border-[#E2EAE5] bg-[#F6F8F7]"
                } ${item.span}`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white border border-[#E2EAE5] text-[#15803D] shadow-2xs transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-white border border-[#E2EAE5] px-3 py-1 text-xs font-medium text-[#4B6358]">
                    {item.badge}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="font-heading text-xl sm:text-2xl font-medium text-[#0B261E] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4B6358] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
