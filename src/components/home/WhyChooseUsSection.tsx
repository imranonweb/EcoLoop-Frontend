"use client";

import Link from "next/link";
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
    metric: "100%",
    title: "Actual-weight billing",
    tagline: "Weighed at pickup. Zero estimates charged.",
    span: "lg:col-span-6",
    accent: "dark" as const,
  },
  {
    icon: Layers,
    metric: "6+",
    title: "Multi-stream booking",
    tagline: "Plastic, paper, glass, metal & e-waste together.",
    span: "lg:col-span-6",
    accent: "light" as const,
  },
  {
    icon: Recycle,
    metric: "Audited",
    title: "Proof of recycling",
    tagline: "Exact recycled vs. residue split.",
    span: "lg:col-span-4",
    accent: "light" as const,
  },
  {
    icon: CalendarClock,
    metric: "Flexible",
    title: "Free cancellation",
    tagline: "Cancel anytime before collection.",
    span: "lg:col-span-4",
    accent: "light" as const,
  },
  {
    icon: ShieldCheck,
    metric: "Verified",
    title: "Stripe checkout",
    tagline: "Instant server-verified receipts.",
    span: "col-span-2 lg:col-span-4",
    accent: "sage" as const,
  },
  {
    icon: Bot,
    metric: "24/7",
    title: "EcoBot AI helper",
    tagline: "Ask about sorting, rates & pickups anytime.",
    span: "lg:col-span-12",
    accent: "strip" as const,
  },
];

export function WhyChooseUsSection() {
  return (
    <section id="services" className="scroll-mt-20 overflow-x-hidden py-10 sm:py-22 bg-white border-b border-[#E2EAE5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-1.5 sm:space-y-2.5 max-w-xl">
            <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#15803D]">
              Services
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-medium text-[#0B261E]">
              Built for honest recycling
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 shrink-0 rounded-full border border-[#E2EAE5] bg-white px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-semibold text-[#0B261E] hover:border-[#15803D]/40 hover:text-[#15803D] transition-colors"
          >
            All →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-4">
          {BENTO_FEATURES.map((item) => {
            const Icon = item.icon;
            if (item.accent === "dark") {
              return (
                <div
                  key={item.title}
                  className={`bento-card min-w-0 group rounded-2xl sm:rounded-3xl bg-[#0B261E] text-white p-4 sm:p-7 flex flex-col justify-between gap-3.5 sm:gap-6 ${item.span}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl bg-white/10 text-[#86EFAC] transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                    <span className="font-heading text-lg sm:text-3xl font-medium text-[#86EFAC]">
                      {item.metric}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-heading text-sm sm:text-2xl font-medium text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="hidden sm:block text-sm text-white/75 mt-1">
                      {item.tagline}
                    </p>
                  </div>
                </div>
              );
            }

            if (item.accent === "strip") {
              return (
                <div
                  key={item.title}
                  className={`bento-card min-w-0 group col-span-2 rounded-2xl sm:rounded-3xl border border-[#BBF7D0] bg-gradient-to-r from-[#ECFDF5] via-white to-[#F0FDF4] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 ${item.span}`}
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#0B261E] text-[#86EFAC] transition-transform duration-300 group-hover:rotate-6">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-heading text-base sm:text-xl font-medium text-[#0B261E]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4B6358] line-clamp-1 sm:line-clamp-none">
                        {item.tagline}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 self-start sm:self-center rounded-full bg-white border border-[#BBF7D0] px-3 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-[#15803D]">
                    <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#10B981] animate-pulse" />
                    Members · {item.metric}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={item.title}
                className={`bento-card min-w-0 group rounded-2xl sm:rounded-3xl border p-3.5 sm:p-6 flex flex-col justify-between gap-3 sm:gap-5 ${
                  item.accent === "sage"
                    ? "border-[#BBF7D0] bg-[#F0FDF4]"
                    : "border-[#E2EAE5] bg-[#F6F8F7]"
                } ${item.span}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl bg-white border border-[#E2EAE5] text-[#15803D] transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <span className="font-heading text-sm sm:text-xl font-medium text-[#0B261E]">
                    {item.metric}
                  </span>
                </div>
                <div>
                  <h3 className="font-heading text-sm sm:text-xl font-medium text-[#0B261E] leading-snug">
                    {item.title}
                  </h3>
                  <p className="hidden sm:block text-sm text-[#4B6358] mt-1">
                    {item.tagline}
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
