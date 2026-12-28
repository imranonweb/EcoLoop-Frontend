"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Leaf } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/utils";
import type { UserRole } from "@/types";
import { Button } from "@/components/ui/button";

const GREENERY_POSTER_URL =
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=85";

// Optional direct MP4/WebM greenery video URL via NEXT_PUBLIC_HERO_VIDEO_URL
const HERO_VIDEO_URL = process.env.NEXT_PUBLIC_HERO_VIDEO_URL?.trim() || "";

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
    <section className="relative min-h-[92vh] sm:min-h-[96vh] flex items-center overflow-hidden bg-[#091B15] text-[#F5F1E8] border-b border-[#D8D2C5]/25">
      {/* Full-bleed Greenery Video / Animated Canopy Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {HERO_VIDEO_URL ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster={GREENERY_POSTER_URL}
            className="h-full w-full object-cover"
          >
            <source src={HERO_VIDEO_URL} type="video/mp4" />
          </video>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={GREENERY_POSTER_URL}
            alt="Sunlight filtering through lush green forest canopy"
            className="h-full w-full object-cover animate-greenery-motion"
          />
        )}

        {/* Rich editorial dark-forest veil for razor-sharp Navbar + Hero contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#091B15]/90 via-[#102A22]/68 to-[#091B15]/48"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#091B15]/72 via-transparent to-[#091B15]/88"
        />
      </div>

      {/* Foreground Editorial Cover Content (cleared below fixed merged Navbar + ticker) */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-[128px] sm:pt-[140px] pb-16 sm:pb-24">
        {/* Top Masthead Metadata Line */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-10 border-b border-[#F5F1E8]/25 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F5F1E8]/85">
          <span className="inline-flex items-center gap-2 text-[#F5F1E8]">
            <span className="h-2 w-2 rounded-full bg-[#C25934]" />
            EcoLoop Circular Co. — Vol. 01
          </span>
          <span className="hidden sm:inline">
            Smart Waste Collection &amp; Certified Material Recovery
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#86EFAC]">
            <Leaf className="h-3.5 w-3.5" />
            Active Service
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          {/* Left Typographic Hero */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-7"
          >
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[64px] font-medium text-[#F5F1E8] leading-[1.04] tracking-[-0.03em]">
              Cleaner streets start with{" "}
              <span className="italic font-normal text-[#86EFAC]">
                verified, honest
              </span>{" "}
              doorstep pickup.
            </h1>

            <p className="text-base sm:text-lg text-[#F5F1E8]/90 leading-relaxed max-w-xl">
              Schedule multi-category pickups in minutes, have your Operator
              weigh every stream on-site, pay strictly for actual kilograms, and
              follow your waste all the way through sorting and recycling.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Button
                asChild
                size="lg"
                variant="emerald"
                className="h-12.5 px-7 shadow-[0_12px_30px_rgba(30,126,76,0.35)]"
              >
                <Link href={pickupHref}>
                  Request Waste Pickup
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12.5 px-7 bg-[#F5F1E8]/12 text-[#F5F1E8] border-[#F5F1E8]/45 backdrop-blur-sm hover:bg-[#F5F1E8]/22 hover:text-white"
              >
                <Link href="/services">
                  Explore Services
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </motion.div>

          {/* Right Minimal Editorial Ledger Snapshot */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="lg:col-span-5"
          >
            <div className="border border-[#F5F1E8]/25 bg-[#091B15]/60 backdrop-blur-md p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#F5F1E8]/80">
                <span>Collection Standard</span>
                <span className="text-[#86EFAC]">01 — 03</span>
              </div>

              <div className="divide-y divide-[#F5F1E8]/18 border-t border-[#F5F1E8]/18">
                {[
                  {
                    value: "100%",
                    label: "Verified On-Site Weight Billing",
                  },
                  {
                    value: "5 Steps",
                    label: "Doorstep to Certified Recovery Hub",
                  },
                  {
                    value: "Zero",
                    label: "Hidden Fees or Arbitrary Markups",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="py-3.5 flex items-baseline justify-between gap-4"
                  >
                    <span className="font-heading text-2xl font-medium text-[#F5F1E8]">
                      {item.value}
                    </span>
                    <span className="text-xs text-[#F5F1E8]/85 text-right">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
