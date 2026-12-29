"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { cn, getDashboardPathForRole } from "@/lib/utils";
import type { UserRole } from "@/types";

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  line1Prefix: string;
  line1Accent?: string;
  line2Accent?: string;
  line2Suffix: string;
  subtext: string;
  objectPosition?: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "clean-recovery",
    image: "/images/hero-ecoloop.jpg",
    alt: "Smiling homeowner handing a sorted green recycling crate to an EcoLoop operator in warm daylight",
    line1Prefix: "Turn Daily ",
    line1Accent: "Waste",
    line2Accent: "Into Clean",
    line2Suffix: " Cities",
    subtext:
      "Book verified doorstep pickups, pay strictly for actual weighed kilograms, and track every recycled stream live.",
    objectPosition: "object-center sm:object-[center_28%]",
  },
  {
    id: "trusted-teams",
    image:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1600&q=80",
    alt: "EcoLoop operators loading neatly stacked cardboard boxes onto a collection truck",
    line1Prefix: "Scheduled ",
    line1Accent: "Doorstep",
    line2Accent: "Pickup",
    line2Suffix: " Across Zones",
    subtext:
      "Combine plastic, paper, glass, metal, e-waste, and compostable organics in one fast online request.",
    objectPosition: "object-center",
  },
  {
    id: "honest-recycling",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
    alt: "Sunlight streaming through a tall green forest canopy",
    line1Prefix: "Honest ",
    line1Accent: "Weighing &",
    line2Accent: "Verified",
    line2Suffix: " Recovery",
    subtext:
      "Every completed order reports exact recyclable vs. non-recyclable weights, facility details, and Stripe receipts.",
    objectPosition: "object-center",
  },
];

const AUTOPLAY_DELAY_MS = 6500;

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
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pointerStartXRef = useRef<number | null>(null);

  const slideCount = HERO_SLIDES.length;

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % slideCount) + slideCount) % slideCount);
    },
    [slideCount]
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (isPaused || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTOPLAY_DELAY_MS);
    return () => window.clearInterval(id);
  }, [isPaused, reducedMotion, slideCount]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    // Allow button/link clicks without interfering
    if ((e.target as HTMLElement).closest("a, button")) return;
    pointerStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (pointerStartXRef.current === null) return;
    const dx = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(dx) >= 48) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") goNext();
    if (e.key === "ArrowLeft") goPrev();
  };

  return (
    <section
      id="ecoloop-hero"
      aria-roledescription="carousel"
      aria-label="Featured EcoLoop recycling highlights"
      tabIndex={0}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative h-[85vh] min-h-[540px] max-h-[860px] w-full overflow-hidden bg-zinc-950 text-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#34D399] select-none"
    >
      {/* Horizontal 3-Slide Track (SpotLight smooth left/right glide) */}
      <div
        className={cn(
          "flex h-full w-full ease-out",
          reducedMotion ? "transition-none" : "transition-transform duration-700"
        )}
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${slideCount}`}
              aria-hidden={!isActive}
              className="relative h-full w-full shrink-0 overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.image}
                alt={slide.alt}
                fetchPriority={idx === 0 ? "high" : "auto"}
                loading={idx === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className={cn(
                  "h-full w-full object-cover",
                  slide.objectPosition || "object-center"
                )}
              />

              {/* Atmospheric moody gradient overlay matching SpotLight reference */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-black/72 via-black/30 to-transparent"
              />

              {/* Foreground Editorial Block */}
              <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-5 pb-20 sm:items-center sm:px-8 sm:pb-0 lg:px-16">
                <div className="max-w-2xl">
                  <h1 className="font-sans text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                    <span className="block">
                      {slide.line1Prefix}
                      {slide.line1Accent && (
                        <span className="text-[#34D399]">
                          {slide.line1Accent}
                        </span>
                      )}
                    </span>
                    <span className="block">
                      {slide.line2Accent && (
                        <span className="text-[#34D399]">
                          {slide.line2Accent}
                        </span>
                      )}
                      {slide.line2Suffix}
                    </span>
                  </h1>

                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-200 sm:text-base">
                    {slide.subtext}
                  </p>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      href={pickupHref}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#34D399] px-6 text-sm font-semibold text-zinc-950 shadow-[0_10px_28px_rgba(52,211,153,0.28)] transition-colors duration-200 hover:bg-[#10B981]"
                    >
                      Request Pickup
                      <ArrowRight className="size-4" />
                    </Link>
                    <Link
                      href="#estimator"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-200 hover:border-[#34D399]/70 hover:bg-white/20 hover:text-[#34D399]"
                    >
                      Fee Calculator
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edge-anchored circular glass navigation arrows (Desktop) */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous slide"
        className="absolute top-1/2 left-3 z-20 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur transition-colors duration-200 hover:border-[#34D399]/70 hover:text-[#34D399] lg:inline-flex cursor-pointer"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Next slide"
        className="absolute top-1/2 right-3 z-20 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur transition-colors duration-200 hover:border-[#34D399]/70 hover:text-[#34D399] lg:inline-flex cursor-pointer"
      >
        <ChevronRight className="size-5" />
      </button>

      {/* Bottom-center expanding pill pagination dots */}
      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={isCurrent ? "true" : undefined}
              className={cn(
                "h-2 rounded-full transition-all duration-300 cursor-pointer",
                isCurrent
                  ? "w-8 bg-[#34D399]"
                  : "w-2 bg-white/50 hover:bg-white/80"
              )}
            />
          );
        })}
      </div>
    </section>
  );
}
