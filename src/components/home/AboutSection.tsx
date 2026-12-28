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
      className="scroll-mt-20 py-16 sm:py-22 bg-white border-b border-[#E2EAE5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Visual Photo Frame */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-[#E2EAE5] bg-[#F6F8F7] p-2 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=80"
              alt="Smiling community recycling volunteers working together outdoors"
              loading="lazy"
              decoding="async"
              className="h-64 sm:h-76 w-full rounded-2xl object-cover"
            />
          </div>
        </div>

        {/* Concise Visual-First About Bento */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              <Leaf className="h-3.5 w-3.5" />
              About Us
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E] leading-tight">
              Three roles, one{" "}
              <span className="italic font-normal text-[#15803D]">
                accountable loop
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#4B6358] max-w-xl">
              EcoLoop connects households, field operators, and recycling hubs
              with verified weights and honest recovery tracking.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            {ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bento-card rounded-2xl border border-[#E2EAE5] bg-[#F6F8F7] p-4 space-y-2.5"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2EAE5] text-[#15803D]">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <p className="font-heading text-lg font-medium text-[#0B261E]">
                      {item.label}
                    </p>
                    <p className="text-xs text-[#4B6358]">{item.note}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button asChild variant="outline" size="sm" className="rounded-full px-5">
              <Link href="/about">
                Read Our Mission
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <div className="flex items-center gap-4 text-xs font-medium text-[#4B6358]">
              <span>
                <strong className="text-[#0B261E]">6+</strong> Streams
              </span>
              <span className="h-1 w-1 rounded-full bg-[#D2DFD8]" />
              <span>
                <strong className="text-[#0B261E]">100%</strong> Weight Verified
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
