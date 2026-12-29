"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { cn, getDashboardPathForRole } from "@/lib/utils";
import type { UserRole } from "@/types";
import { Button } from "@/components/ui/button";

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  headlineStart: string;
  headlineAccent: string;
  headlineEnd?: string;
  subtext: string;
  objectPosition?: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "doorstep-pickup",
    image: "/images/hero-ecoloop.jpg",
    alt: "Smiling homeowner handing a sorted green recycling crate to an EcoLoop operator in morning sunlight",
    headlineStart: "Waste out. ",
    headlineAccent: "Clean city in.",
    subtext:
      "Weighed at your door. Paid fairly per kilogram. Recycled with full transparency.",
    objectPosition: "object-center sm:object-[center_30%]",
  },
  {
    id: "sorted-streams",
    image:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1600&q=80",
    alt: "Color-coded yellow, blue, red, and green recycling collection bins lined neatly against a concrete wall",
    headlineStart: "Every kilo ",
    headlineAccent: "counted & recycled.",
    subtext:
      "Clear per-kg rates across plastic, paper, glass, metal, e-waste, and organic streams.",
    objectPosition: "object-center",
  },
  {
    id: "verified-recovery",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
    alt: "Golden sunlight filtering through a lush green forest canopy",
    headlineStart: "Turn daily waste into ",
    headlineAccent: "verified recovery.",
    subtext:
      "Track every pickup, Stripe receipt, and recyclable vs. non-recyclable split live.",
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
      className="relative h-[85vh] min-h-[540px] max-h-[860px] w-full overflow-hidden bg-[#061812] text-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#34D399]"
    >
      {/* Full-bleed Slide Stack */}
      {HERO_SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} of ${slideCount}`}
            aria-hidden={!isActive}
            className={cn(
              "absolute inset-0 transition-opacity ease-out",
              reducedMotion ? "duration-0" : "duration-700",
              isActive
                ? "opacity-100 z-10 pointer-events-auto"
                : "opacity-0 z-0 pointer-events-none"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={slide.alt}
              fetchPriority={idx === 0 ? "high" : "auto"}
              loading={idx === 0 ? "eager" : "lazy"}
              decoding="async"
              className={cn(
                "h-full w-full object-cover transition-transform ease-out",
                slide.objectPosition || "object-center",
                reducedMotion
                  ? "scale-100 duration-0"
                  : isActive
                    ? "scale-[1.03] duration-[6500ms]"
                    : "scale-100 duration-700"
              )}
            />

            {/* SpotLight-inspired dark scrim for razor-sharp headline legibility */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#061812]/88 via-[#061812]/48 to-[#061812]/40"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#061812]/72 via-[#061812]/28 to-transparent"
            />

            {/* Mobile bottom-anchored / Desktop vertically centered editorial text */}
            <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end sm:items-center px-4 sm:px-6 lg:px-8 pb-20 sm:pb-0 pt-20">
              <div className="max-w-2xl space-y-4 sm:space-y-5">
                <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] tracking-[-0.03em] text-white drop-shadow-sm">
                  {slide.headlineStart}
                  <span className="text-[#86EFAC]">{slide.headlineAccent}</span>
                  {slide.headlineEnd || ""}
                </h1>

                <p className="max-w-xl text-sm sm:text-base lg:text-lg text-white/88 leading-relaxed">
                  {slide.subtext}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Button
                    asChild
                    size="lg"
                    variant="emerald"
                    className="group h-11 rounded-full px-6 text-sm font-semibold shadow-[0_12px_28px_rgba(16,185,129,0.34)]"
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
                    className="h-11 rounded-full border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm hover:border-[#86EFAC]/70 hover:bg-white/20 hover:text-[#86EFAC]"
                  >
                    <Link href="#estimator">
                      <Calculator className="h-4 w-4" />
                      Fee Calculator
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Desktop circular glass arrows */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous slide"
        className="absolute top-1/2 left-4 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition-colors duration-200 hover:border-[#86EFAC]/70 hover:text-[#86EFAC] lg:inline-flex cursor-pointer"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Next slide"
        className="absolute top-1/2 right-4 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition-colors duration-200 hover:border-[#86EFAC]/70 hover:text-[#86EFAC] lg:inline-flex cursor-pointer"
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
                  : "w-2 bg-white/50 hover:bg-white/85"
              )}
            />
          );
        })}
      </div>
    </section>
  );
}
