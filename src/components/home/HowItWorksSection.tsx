"use client";

import {
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Recycle,
  Truck,
} from "lucide-react";

const STEPS = [
  {
    icon: ClipboardCheck,
    actor: "Customer",
    title: "Submit pickup request",
    description:
      "Select active waste categories, enter estimated weights, add optional photos, and choose your preferred slot.",
  },
  {
    icon: CheckCircle2,
    actor: "Admin",
    title: "Approve & assign operator",
    description:
      "Dispatch reviews your service area coverage and assigns an active certified field Operator.",
  },
  {
    icon: Truck,
    actor: "Operator",
    title: "Collect & weigh on-site",
    description:
      "Your Operator confirms the window, collects the sorted waste, and records verified actual kilograms.",
  },
  {
    icon: CreditCard,
    actor: "Customer",
    title: "Pay verified fee",
    description:
      "Our server computes the final fee from actual weights × locked rates. Complete secure Stripe Checkout.",
  },
  {
    icon: Recycle,
    actor: "Recovery Hub",
    title: "Sort & recycle cleanly",
    description:
      "Operators record recyclable vs. non-recyclable yields at a partner facility and publish your summary.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-20 sm:py-24 bg-[#F6F8F7] border-b border-[#E2EAE5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              How It Works
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl font-medium text-[#0B261E] leading-[1.08]">
              From doorstep request to{" "}
              <span className="italic font-normal text-[#15803D]">
                verified recovery
              </span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#4B6358] max-w-sm md:text-right">
            Every step updates your live request timeline and sends instant
            in-app notifications.
          </p>
        </div>

        {/* 5-Card Interactive Bento Flow */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bento-card group rounded-3xl border border-[#E2EAE5] bg-white p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#15803D] transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#F6F8F7] border border-[#E2EAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B6358]">
                      {item.actor}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-medium text-[#0B261E] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4B6358] leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <div className="h-1 w-10 rounded-full bg-[#E2EAE5] transition-all duration-300 group-hover:w-full group-hover:bg-[#10B981]" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
