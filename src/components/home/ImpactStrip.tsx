"use client";

import { Leaf, MapPin, Scale, ShieldCheck } from "lucide-react";

interface ImpactStripProps {
  categoriesCount: number;
  areasCount: number;
}

export function ImpactStrip({ categoriesCount, areasCount }: ImpactStripProps) {
  const stats = [
    {
      icon: Leaf,
      value: `${categoriesCount > 0 ? categoriesCount : 6}+`,
      label: "Active Waste Streams",
    },
    {
      icon: MapPin,
      value: `${areasCount > 0 ? areasCount : 4}`,
      label: "Service Zones",
    },
    {
      icon: Scale,
      value: "100%",
      label: "Actual-Weight Verified",
    },
    {
      icon: ShieldCheck,
      value: "$0",
      label: "Hidden Pickup Fees",
    },
  ];

  return (
    <section
      aria-label="Platform highlights"
      className="bg-white border-b border-[#E2EAE5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-6 lg:divide-x lg:divide-[#E2EAE5]">
          {stats.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`flex items-center gap-3.5 ${idx > 0 ? "lg:pl-6" : ""}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D]">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="font-heading text-xl sm:text-2xl font-semibold text-[#0B261E] tabular-nums">
                    {item.value}
                  </p>
                  <p className="text-xs text-[#4B6358] truncate">
                    {item.label}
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
