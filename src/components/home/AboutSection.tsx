"use client";

import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const ROLES = [
  { icon: Users, label: "Customer", note: "Book & track pickups" },
  { icon: Truck, label: "Operator", note: "Weigh & sort on-site" },
  { icon: ShieldCheck, label: "Admin", note: "Verify rates & hubs" },
];

export function AboutSection() {
  return (
    <section
      id="about-us"
      className="scroll-mt-20 overflow-x-hidden py-10 sm:py-22 bg-white border-b border-[#E2EAE5]"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-10 items-center">
        {/* Visual Photo Frame */}
        <div className="min-w-0 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-[#F6F8F7] p-1.5 sm:p-2 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=80"
              alt="Community recycling team stacking boxes together outdoors"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-76 w-full rounded-xl sm:rounded-2xl object-cover"
            />
          </div>
        </div>

        {/* Concise Visual-First About Bento */}
        <div className="min-w-0 lg:col-span-7 space-y-4 sm:space-y-6">
          <div className="space-y-1.5 sm:space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#15803D]">
              <Leaf className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              About Us
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-medium text-[#0B261E] leading-tight">
              Three roles, one{" "}
              <span className="italic font-normal text-[#15803D]">
                accountable loop
              </span>
            </h2>
            <p className="text-xs sm:text-base text-[#4B6358] max-w-xl">
              EcoLoop connects households, field operators, and recycling hubs
              with verified weights and honest recovery tracking.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
            {ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bento-card min-w-0 rounded-xl sm:rounded-2xl border border-[#E2EAE5] bg-[#F6F8F7] p-2.5 sm:p-4 space-y-1.5 sm:space-y-2.5"
                >
                  <span className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-white border border-[#E2EAE5] text-[#15803D]">
                    <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                  </span>
                  <div>
                    <p className="font-heading text-sm sm:text-lg font-medium text-[#0B261E]">
                      {item.label}
                    </p>
                    <p className="text-[10px] sm:text-xs text-[#4B6358] leading-tight">
                      {item.note}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
            <Button asChild variant="outline" size="sm" className="h-8 sm:h-9 rounded-full px-4 sm:px-5 text-xs">
              <Link href="/about">
                Read Our Mission
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <div className="flex items-center gap-3 sm:gap-4 text-[11px] sm:text-xs font-medium text-[#4B6358]">
              <span>
                <strong className="text-[#0B261E]">6+</strong> Streams
              </span>
              <span className="h-1 w-1 rounded-full bg-[#D2DFD8]" />
              <span>
                <strong className="text-[#0B261E]">100%</strong> Verified
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
