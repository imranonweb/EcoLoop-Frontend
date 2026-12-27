"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Recycle,
  Scale,
  Sparkles,
  Star,
} from "lucide-react";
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
    <section className="relative overflow-hidden bg-eco-grid border-b border-border">
      {/* Warm sunlit & botanical ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-emerald-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 h-80 w-80 rounded-full bg-amber-200/35 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-18 lg:py-22">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/95 px-4 py-1.5 text-xs font-semibold text-[#0F3D2E] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#16A34A]" />
              People-Powered Smart Waste Collection &amp; Recycling
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold text-[#0F3D2E] leading-[1.08] tracking-tight">
              Friendly doorstep pickup that closes the{" "}
              <span className="text-[#16A34A] relative inline-block">
                recycling loop
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
              Join neighbors and local businesses making recycling effortless.
              Book multi-category pickups online, greet your verified EcoLoop
              Operator at the door, pay only for actual weighed materials, and
              see your real recycling impact.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Button
                asChild
                size="lg"
                variant="emerald"
                className="h-12.5 px-7 shadow-[0_8px_22px_rgba(22,163,74,0.25)]"
              >
                <Link href={pickupHref}>
                  Request Waste Pickup
                  <ArrowRight className="h-4.5 w-4.5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12.5 px-7 bg-white/90"
              >
                <Link href="/services">Explore Services</Link>
              </Button>
            </div>

            {/* Warm Human Community Trust Strip */}
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <div className="flex -space-x-2.5">
                {[
                  { initials: "NK", bg: "bg-[#0F3D2E] text-emerald-200" },
                  { initials: "DB", bg: "bg-[#16A34A] text-white" },
                  { initials: "PN", bg: "bg-amber-600 text-white" },
                  { initials: "MR", bg: "bg-emerald-800 text-emerald-100" },
                ].map((av) => (
                  <span
                    key={av.initials}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F7F8F5] text-xs font-bold shadow-xs ${av.bg}`}
                  >
                    {av.initials}
                  </span>
                ))}
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                  <span className="ml-1 text-xs font-bold text-[#0F3D2E]">
                    4.9/5 Neighbor Rating
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Trusted by eco-conscious households &amp; local cafes
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/80 max-w-lg">
              {[
                { value: "100%", label: "Weight Verified" },
                { value: "5-Step", label: "Tracked Lifecycle" },
                { value: "Zero", label: "Hidden Fees" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-heading text-xl sm:text-2xl font-extrabold text-[#0F3D2E]">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Smiling Human Lifestyle Banner Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative overflow-hidden rounded-[28px] border-4 border-white bg-white shadow-[0_24px_60px_rgba(15,61,46,0.15)]">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-ecoloop.jpg"
                  alt="Smiling homeowner handing a crate of clean sorted recyclables to a friendly EcoLoop collection specialist"
                  className="h-[320px] sm:h-[400px] lg:h-[430px] w-full object-cover object-top"
                />
                {/* Very gentle bottom vignette so the photo & smiles remain bright and vibrant */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" />
              </div>

              {/* Clean Below-Photo Highlight Bar (never covers faces or smiles!) */}
              <div className="bg-white px-5 py-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F3D2E] text-emerald-300">
                    <Recycle className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0F3D2E]">
                      Verified Doorstep Handoff
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Weighed on-site &amp; tracked to certified recovery hubs
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 self-start sm:self-center shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Eco-Certified
                </div>
              </div>
            </div>

            {/* Floating Top-Right Verification Pill */}
            <div className="hidden sm:flex items-center gap-2.5 absolute -top-4 -right-3 rounded-2xl bg-white border border-border px-4 py-2.5 shadow-lg">
              <span className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
                <Scale className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-xs font-bold text-[#0F3D2E]">
                  Pay Only Actual Weight
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Zero guesswork billing
                </p>
              </div>
            </div>

            {/* Floating Bottom-Left Human Care Badge */}
            <div className="hidden xl:flex items-center gap-2.5 absolute bottom-22 -left-6 rounded-2xl bg-[#0F3D2E] text-white px-4 py-2.5 shadow-xl border border-white/15">
              <HeartHandshake className="h-4 w-4 text-emerald-300" />
              <span className="text-xs font-semibold">
                Friendly Trained Operators
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
