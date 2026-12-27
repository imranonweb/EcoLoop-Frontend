"use client";

import { motion } from "framer-motion";
import {
  ClipboardCheck,
  CreditCard,
  FilePlus2,
  Recycle,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const STEPS = [
  {
    step: "01",
    title: "Submit a Collection Request",
    description:
      "Select active waste categories, enter estimated kg, attach optional photos, and choose your neighborhood & pickup window.",
    icon: FilePlus2,
    accent: "bg-emerald-50 text-[#16A34A] border-emerald-200",
  },
  {
    step: "02",
    title: "Admin Approves & Assigns",
    description:
      "Our dispatch Admin reviews your request, verifies service coverage, and assigns an active field Operator to your pickup.",
    icon: ClipboardCheck,
    accent: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    step: "03",
    title: "Operator Collects the Waste",
    description:
      "Your Operator confirms the exact pickup slot, collects your sorted waste, and records the verified actual weight per category.",
    icon: Truck,
    accent: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    step: "04",
    title: "Customer Pays the Collection Fee",
    description:
      "The system computes the final fee from actual collected weight and locked unit rates. Complete secure Stripe checkout in one click.",
    icon: CreditCard,
    accent: "bg-violet-50 text-violet-700 border-violet-200",
  },
  {
    step: "05",
    title: "Waste Is Sorted & Recycled",
    description:
      "The Operator logs recyclable vs. non-recyclable quantities at a recovery facility and publishes your final recycling summary.",
    icon: Recycle,
    accent: "bg-emerald-100 text-[#0F3D2E] border-emerald-300",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-18 sm:py-24 bg-white border-b border-border overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <Badge variant="emerald">Transparent 5-Step Process</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F3D2E]">
            How EcoLoop Works
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Every collection follows a clear, auditable five-stage lifecycle
            connecting Customers, Admins, and field Operators seamlessly.
          </p>
        </div>

        {/* 5-step visual rail */}
        <div className="relative">
          {/* Desktop horizontal progress rail */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-11 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-emerald-200 via-[#16A34A]/40 to-[#0F3D2E]"
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="relative flex flex-col items-center lg:items-start text-center lg:text-left rounded-3xl border border-border bg-[#F7F8F5]/70 p-6 h-full"
              >
                <div className="relative z-10 flex items-center gap-3 mb-5">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-xs ${item.accent}`}
                  >
                    <item.icon className="h-5.5 w-5.5" />
                  </span>
                  <span className="font-heading text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                    Step {item.step}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#0F3D2E] mb-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
