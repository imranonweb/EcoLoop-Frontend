"use client";

import {
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Recycle,
  Truck,
} from "lucide-react";

const STEPS = [
  { icon: ClipboardCheck, role: "Customer", title: "Request pickup", progress: 20 },
  { icon: CheckCircle2, role: "Admin", title: "Assign operator", progress: 40 },
  { icon: Truck, role: "Operator", title: "Collect & weigh", progress: 60 },
  { icon: CreditCard, role: "Customer", title: "Pay verified fee", progress: 80 },
  { icon: Recycle, role: "Hub", title: "Sort & recycle", progress: 100 },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-22 bg-[#F6F8F7] border-b border-[#E2EAE5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              How It Works
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E]">
              Curb to circular in 5 steps
            </h2>
          </div>
          <span className="text-xs font-medium text-[#4B6358]">
            Live status updates at every stage
          </span>
        </div>

        {/* Visual Progress Bar + 5 Compact Icon Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bento-card group rounded-3xl border border-[#E2EAE5] bg-white p-5 flex flex-col justify-between gap-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#15803D] transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#F6F8F7] border border-[#E2EAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B6358]">
                    {item.role}
                  </span>
                </div>

                <div className="space-y-3">
                  <h3 className="font-heading text-lg font-medium text-[#0B261E]">
                    {item.title}
                  </h3>
                  <div className="h-1.5 w-full rounded-full bg-[#EAF0EC] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#15803D] to-[#34D399] transition-all duration-500"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
