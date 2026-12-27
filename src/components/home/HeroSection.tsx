"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Leaf,
  Recycle,
  Scale,
  Sparkles,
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
      {/* Subtle botanical ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-96 w-96 rounded-full bg-emerald-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 h-80 w-80 rounded-full bg-amber-100/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-[#0F3D2E] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#16A34A]" />
              Smart Waste Collection &amp; Certified Material Recovery
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#0F3D2E] leading-[1.07] tracking-tight">
              Doorstep waste pickup that closes the{" "}
              <span className="text-[#16A34A] relative inline-block">
                recycling loop
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
              EcoLoop helps households and businesses schedule multi-category
              waste pickups in minutes, verify exact collected weights on-site,
              and track how every kilogram is sorted and recycled.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Button asChild size="lg" variant="emerald" className="h-12.5 px-7">
                <Link href={pickupHref}>
                  Request Waste Pickup
                  <ArrowRight className="h-4.5 w-4.5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12.5 px-7">
                <Link href="/services">Explore Services</Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-border/80 max-w-lg">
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

          {/* Right Visual Banner Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative overflow-hidden rounded-[28px] border border-[#0F3D2E]/12 bg-[#0F3D2E] shadow-[0_24px_60px_rgba(15,61,46,0.16)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1400&q=85"
                alt="Sorted recyclable materials ready for smart collection"
                className="h-[360px] sm:h-[440px] w-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09261D]/85 via-[#09261D]/20 to-transparent" />

              {/* Bottom Banner Info Bar */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 rounded-2xl bg-white/95 backdrop-blur-md p-4 shadow-lg border border-white/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F3D2E] text-emerald-300">
                      <Recycle className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0F3D2E]">
                        Traceable Material Recovery
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Every pickup logs actual kg, recyclable yield &amp; center
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 self-start sm:self-center">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Eco-Certified
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Top-Right Verification Pill */}
            <div className="hidden sm:flex items-center gap-2.5 absolute -top-4 -right-3 rounded-2xl bg-white border border-border px-4 py-3 shadow-lg">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
                <Scale className="h-4.5 w-4.5" />
              </span>
              <div className="leading-tight">
                <p className="text-xs font-bold text-[#0F3D2E]">
                  Pay Only Actual Weight
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Operator-verified on pickup
                </p>
              </div>
            </div>

            {/* Floating Mid-Left Eco Badge */}
            <div className="hidden xl:flex items-center gap-2.5 absolute top-16 -left-7 rounded-2xl bg-[#0F3D2E] text-white px-4 py-3 shadow-xl border border-white/10">
              <Leaf className="h-4.5 w-4.5 text-emerald-400" />
              <span className="text-xs font-semibold">
                Multi-Stream Doorstep Sorting
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
