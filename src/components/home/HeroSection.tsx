"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/utils";
import type { UserRole } from "@/types";
import { Button } from "@/components/ui/button";

export function usePickupCtaHref(): string {
  const { data: session } = useSession();
  const user = session?.user as { role?: UserRole } | undefined;

  if (!user) {
    return "/login?callbackUrl=%2Fdashboard%2Frequest-pickup";
  }
  if (user.role === "customer" || !user.role) {
    return "/dashboard/request-pickup";
  }
  return getDashboardPathForRole(user.role);
}

export function HeroSection() {
  const pickupHref = usePickupCtaHref();

  return (
    <section className="relative bg-[#F5F1E8] border-b border-[#D8D2C5] overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24">
        {/* Editorial Magazine Masthead Metadata Line */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 sm:mb-12 border-b border-[#D8D2C5] font-mono text-[11px] uppercase tracking-[0.18em] text-[#4C5E56]">
          <span className="inline-flex items-center gap-2 text-[#102A22] font-semibold">
            <span className="h-2 w-2 rounded-full bg-[#C25934]" />
            Vol. 01 — Smart Doorstep Collection
          </span>
          <span className="hidden sm:inline">
            Households &amp; Local Businesses · Verified Actual Weights
          </span>
          <span className="text-[#1E7E4C] font-semibold">Active Service</span>
        </div>

        {/* Asymmetric Editorial Cover Spread */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Typographic Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 flex flex-col justify-between space-y-8"
          >
            <div className="space-y-6">
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[62px] font-medium text-[#102A22] leading-[1.04] tracking-[-0.03em]">
                Neighborly waste pickup that{" "}
                <span className="italic font-normal text-[#1E7E4C]">
                  actually closes
                </span>{" "}
                the recycling loop.
              </h1>

              <p className="text-base sm:text-lg text-[#4C5E56] leading-relaxed max-w-xl">
                Book multi-category waste pickups online in under two minutes,
                meet your verified EcoLoop Operator at the door, pay strictly
                for weighed materials, and read your audited recycling report.
              </p>
            </div>

            {/* Clean Editorial Action Pair */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Button asChild size="lg" variant="default" className="h-12.5 px-7">
                <Link href={pickupHref}>
                  Request Waste Pickup
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12.5 px-7"
              >
                <Link href="/services">
                  Explore Services
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* Hairline Editorial Ledger Strip */}
            <div className="grid grid-cols-3 border-t border-b border-[#D8D2C5] divide-x divide-[#D8D2C5] pt-0">
              {[
                {
                  code: "01",
                  value: "100%",
                  label: "On-site weighed",
                },
                {
                  code: "02",
                  value: "5 Steps",
                  label: "Audited journey",
                },
                {
                  code: "03",
                  value: "$0",
                  label: "Hidden markups",
                },
              ].map((stat) => (
                <div key={stat.code} className="py-4 px-3 first:pl-0 last:pr-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C25934]">
                    {stat.code}
                  </p>
                  <p className="font-heading text-xl sm:text-2xl font-semibold text-[#102A22] mt-1">
                    {stat.value}
                  </p>
                  <p className="text-xs text-[#4C5E56] mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Framed Print-Spread Photograph */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-6 space-y-3"
          >
            <figure className="border border-[#102A22]/15 bg-[#FDFBF7] p-2.5 sm:p-3 shadow-[0_18px_45px_rgba(16,42,34,0.08)]">
              <div className="relative overflow-hidden bg-[#102A22]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-ecoloop.jpg"
                  alt="Smiling homeowner handing a mint-green crate of sorted recyclables to a friendly EcoLoop collection specialist"
                  className="h-[310px] sm:h-[410px] lg:h-[440px] w-full object-cover object-top"
                />
              </div>

              {/* Clean Print Caption Bar — zero overlap over faces */}
              <figcaption className="pt-3 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#D8D2C5] mt-3">
                <div className="space-y-0.5">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#C25934]">
                    Fig. 01 — Morning Doorstep Handoff
                  </p>
                  <p className="text-xs text-[#4C5E56]">
                    Sorted plastics, cardboard &amp; aluminum weighed on-site by
                    trained EcoLoop specialists.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#102A22] shrink-0">
                  <Check className="h-3.5 w-3.5 text-[#1E7E4C]" />
                  Eco-Verified
                </span>
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
