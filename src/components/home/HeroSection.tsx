"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Leaf,
  Recycle,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/utils";
import type { UserRole } from "@/types";
import { Button } from "@/components/ui/button";

const GREENERY_POSTER_URL =
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80";

// Optional direct MP4/WebM greenery video URL via NEXT_PUBLIC_HERO_VIDEO_URL
const HERO_VIDEO_URL = process.env.NEXT_PUBLIC_HERO_VIDEO_URL?.trim() || "";

const PICKUP_HIGHLIGHTS = [
  {
    icon: CalendarCheck,
    title: "Book in 60 seconds",
    description: "Select waste categories, estimated kg, and your pickup window.",
  },
  {
    icon: Scale,
    title: "Weighed at your door",
    description: "Your Operator records actual kilograms — pay only for real weight.",
  },
  {
    icon: Recycle,
    title: "Sorted & verified",
    description: "Pay via Stripe and track recyclable vs. non-recyclable outcomes.",
  },
];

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
    <section
      id="ecoloop-hero"
      className="relative min-h-[88vh] sm:min-h-[92vh] flex items-center overflow-hidden bg-[#061812] text-white"
    >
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
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover animate-greenery-motion"
          />
        )}

        {/* Balanced dark-emerald gradient veil for crisp contrast across Navbar & Hero */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061812]/90 via-[#0B261E]/68 to-[#061812]/52"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#061812]/65 via-transparent to-[#061812]/88"
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-[108px] sm:pt-[122px] pb-14 sm:pb-20">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Clean Eco-Tech Value Proposition & Fitts's Law CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-[#DCFCE7]">
              <span className="h-2 w-2 rounded-full bg-[#34D399] animate-pulse" />
              <span>Smart Waste Collection &amp; Certified Material Recovery</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[62px] font-medium text-white leading-[1.05] tracking-[-0.03em]">
              Cleaner streets start with{" "}
              <span className="italic font-normal text-[#86EFAC]">
                verified, honest
              </span>{" "}
              doorstep pickup.
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
              Book multi-category waste pickups in seconds. Your assigned
              Operator weighs every stream on-site, bills strictly by actual
              kilograms, and tracks sorting through certified recovery hubs.
            </p>

            {/* Primary & Secondary CTAs (Fitts's Law: generous touch targets) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Button
                asChild
                size="lg"
                variant="emerald"
                className="group h-13 rounded-full px-7 text-sm font-semibold shadow-[0_12px_32px_rgba(16,185,129,0.35)]"
              >
                <Link href={pickupHref}>
                  Request Waste Pickup
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="group h-13 rounded-full px-7 text-sm font-semibold bg-white/10 text-white border-white/35 backdrop-blur-md hover:bg-white/20 hover:text-white hover:border-white/55"
              >
                <Link href="/services">
                  Explore Services
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </Button>
            </div>

            {/* Clean Trust Signals (Miller's Law: 3 scannable chips) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-xs sm:text-sm text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                Actual On-Site Weighing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#34D399]" />
                Stripe Verified Billing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="h-4 w-4 text-[#34D399]" />
                6+ Active Material Streams
              </span>
            </div>
          </div>

          {/* Right Column: Simple, Informative, Mobile-Friendly Glass Card */}
          <div className="lg:col-span-5 w-full">
            <div className="rounded-3xl border border-white/20 bg-[#061812]/55 backdrop-blur-xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.28)] space-y-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/15">
                <h2 className="font-heading text-lg sm:text-xl font-medium text-white">
                  How a Pickup Works
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/20 border border-[#34D399]/35 px-2.5 py-1 text-[11px] font-semibold text-[#86EFAC] shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                  Doorstep Service
                </span>
              </div>

              <div className="space-y-4">
                {PICKUP_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 transition-colors hover:bg-white/[0.09]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/20 border border-[#34D399]/30 text-[#86EFAC]">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">
                          {item.title}
                        </p>
                        <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3 text-center sm:text-left">
                  <p className="font-heading text-xl sm:text-2xl font-semibold text-[#86EFAC]">
                    100%
                  </p>
                  <p className="text-[11px] text-white/75 mt-0.5">
                    Weight-Verified Billing
                  </p>
                </div>
                <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3 text-center sm:text-left">
                  <p className="font-heading text-xl sm:text-2xl font-semibold text-white">
                    Zero
                  </p>
                  <p className="text-[11px] text-white/75 mt-0.5">
                    Hidden Pickup Fees
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
