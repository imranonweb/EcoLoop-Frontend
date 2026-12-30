"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  MapPin,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { cn, getDashboardPathForRole } from "@/lib/utils";
import type { UserRole } from "@/types";

interface HeroSlide {
  id: string;
  image: string;
  mobileImage?: string;
  alt: string;
  line1Prefix: string;
  line1Accent?: string;
  line2Accent?: string;
  line2Suffix: string;
  subtext: string;
  objectPosition?: string;
  mobileZoomOut?: boolean;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "ewaste-doorstep",
    image: "/images/hero-slide-1.jpg",
    mobileImage: "/images/hero-slide-1-mobile.jpg",
    alt: "Smiling EcoLoop collector receiving a woven cottage tote bag of broken electronic devices from a smiling homeowner in sunlit greenery",
    line1Prefix: "Broken Tech, ",
    line1Accent: "Safe",
    line2Accent: "Doorstep",
    line2Suffix: " Recovery",
    subtext:
      "Hand over old laptops, headphones, and unused electronics in minutes — safely dismantled and responsibly recycled.",
    objectPosition: "object-[center_24%] lg:object-[46%_24%]",
    mobileZoomOut: true,
  },
  {
    id: "smart-sorting",
    image: "/images/hero-slide-2.jpg",
    alt: "Smiling homeowner on a sunlit green patio sorting clean plastic bottles and folded cardboard into a recycling crate",
    line1Prefix: "Sort Once, ",
    line1Accent: "Recycle",
    line2Accent: "Every",
    line2Suffix: " Stream",
    subtext:
      "Combine plastic, paper, glass, metal, e-waste, and compostable organics in one clean, transparent pickup.",
    objectPosition: "object-[66%_18%] sm:object-[64%_20%] lg:object-[center_22%]",
  },
  {
    id: "metals-aluminum",
    image: "/images/hero-slide-3.jpg",
    mobileImage: "/images/hero-slide-3-mobile.jpg",
    alt: "Smiling man and woman outdoors in greenery holding a recycling crate filled with crushed aluminum cans and dented scrap metal cookware",
    line1Prefix: "Scrap Metals, ",
    line1Accent: "Real",
    line2Accent: "Circular",
    line2Suffix: " Value",
    subtext:
      "Turn crushed cans, dented cookware, and household scrap metal into verified closed-loop recovery weighed at your door.",
    objectPosition: "object-[center_20%] lg:object-[46%_20%]",
    mobileZoomOut: true,
  },
  {
    id: "managed-operations",
    image: "/images/hero-slide-4.jpg",
    alt: "Smiling EcoLoop operations manager with a tablet overseeing organized cardboard, plastic, glass, metal, and e-waste recycling hubs in greenery",
    line1Prefix: "One Platform, ",
    line1Accent: "Every",
    line2Accent: "Kilo",
    line2Suffix: " Verified",
    subtext:
      "From pickup scheduling to facility sorting and Stripe receipts — every step is tracked live from curb to recovery.",
    objectPosition: "object-[64%_16%] sm:object-[63%_18%] lg:object-[center_20%]",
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

interface HeroSectionProps {
  categoriesCount?: number;
  areasCount?: number;
}

export function HeroSection({
  categoriesCount = 6,
  areasCount = 4,
}: HeroSectionProps) {
  const pickupHref = usePickupCtaHref();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeAxisRef = useRef<"x" | "y" | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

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
    if (isPaused || isDragging || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTOPLAY_DELAY_MS);
    return () => window.clearInterval(id);
  }, [isPaused, isDragging, reducedMotion, slideCount]);

  const finishSwipe = useCallback(
    (deltaX: number) => {
      const threshold = 40;
      if (Math.abs(deltaX) >= threshold) {
        if (deltaX < 0) goNext();
        else goPrev();
      }
      swipeStartRef.current = null;
      swipeAxisRef.current = null;
      activePointerIdRef.current = null;
      setIsDragging(false);
      setDragOffsetPx(0);
    },
    [goNext, goPrev]
  );

  // Native Touch Handlers (rock-solid on iOS Safari & Android Chrome)
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    const touch = e.touches[0];
    if (!touch) return;
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY };
    swipeAxisRef.current = null;
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (!swipeStartRef.current) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - swipeStartRef.current.x;
    const dy = touch.clientY - swipeStartRef.current.y;

    // Lock gesture axis once the finger moves 8px so vertical scrolling stays smooth
    if (!swipeAxisRef.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      swipeAxisRef.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (swipeAxisRef.current === "x") {
      // Soft edge resistance on first/last slide while dragging
      const isEdgePull =
        (activeIndex === 0 && dx > 0) ||
        (activeIndex === slideCount - 1 && dx < 0);
      setDragOffsetPx(isEdgePull ? dx * 0.35 : dx);
    } else if (swipeAxisRef.current === "y") {
      // User is scrolling vertically — cancel horizontal drag immediately
      setDragOffsetPx(0);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!swipeStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch ? touch.clientX - swipeStartRef.current.x : 0;
    if (swipeAxisRef.current === "x") {
      finishSwipe(dx);
    } else {
      finishSwipe(0);
    }
  };

  const handleTouchCancel = () => {
    finishSwipe(0);
  };

  // Mouse / Trackpad Pointer Handlers (desktop drag support, skips touch to avoid double-fire)
  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    activePointerIdRef.current = e.pointerId;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    swipeAxisRef.current = null;
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    if (!swipeStartRef.current || activePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - swipeStartRef.current.x;
    setDragOffsetPx(dx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    if (!swipeStartRef.current || activePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - swipeStartRef.current.x;
    finishSwipe(dx);
  };

  const handlePointerCancel = () => {
    finishSwipe(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") goNext();
    if (e.key === "ArrowLeft") goPrev();
  };

  const heroStats = [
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
      id="ecoloop-hero"
      aria-roledescription="carousel"
      aria-label="Featured EcoLoop recycling services"
      tabIndex={0}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-zinc-950 text-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#34D399] select-none touch-pan-y cursor-grab active:cursor-grabbing"
    >
      {/* Horizontal 4-Slide Track */}
      <div
        className={cn(
          "flex h-full w-full ease-out",
          reducedMotion || isDragging
            ? "transition-none"
            : "transition-transform duration-700"
        )}
        style={{
          transform: `translate3d(calc(-${activeIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
        }}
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
              {/* Full-height soft-blurred ambient extension on mobile so tall phones NEVER show a solid black gap */}
              {slide.mobileImage && (
                <div className="sm:hidden absolute inset-0 overflow-hidden bg-zinc-950">
                  <Image
                    src={slide.mobileImage}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="100vw"
                    quality={40}
                    draggable={false}
                    className="object-cover object-bottom scale-110 blur-2xl opacity-75 brightness-[0.58]"
                  />
                </div>
              )}

              {/* Dedicated 1:1 balanced crop on mobile with seamless bottom feather mask (zero hard line, zero blank gap at any height) */}
              {slide.mobileImage && (
                <div
                  className="sm:hidden absolute inset-x-0 top-0 h-[72%] overflow-hidden"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 64%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, black 64%, transparent 100%)",
                  }}
                >
                  <Image
                    src={slide.mobileImage}
                    alt={slide.alt}
                    fill
                    sizes="100vw"
                    quality={82}
                    priority={idx === 0}
                    loading={idx === 0 ? undefined : "lazy"}
                    draggable={false}
                    className="object-cover object-top"
                  />
                </div>
              )}

              {/* Full-bleed 16:9 photo for desktop/tablet (and single-subject slides on mobile) */}
              <div
                className={cn(
                  "absolute inset-0 h-full overflow-hidden",
                  slide.mobileImage && "hidden sm:block"
                )}
              >
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  sizes="100vw"
                  quality={78}
                  priority={idx === 0 && !slide.mobileImage}
                  loading={idx === 0 && !slide.mobileImage ? undefined : "lazy"}
                  draggable={false}
                  className={cn(
                    "object-cover",
                    slide.objectPosition || "object-center"
                  )}
                />
              </div>

              {/* Mobile-tuned & desktop cinematic scrim (keeps faces bright in upper half on mobile) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/45 to-black/22 sm:from-black/85 sm:via-black/46 sm:to-black/30"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 hidden sm:block bg-gradient-to-r from-black/75 via-black/30 to-transparent"
              />

              {/* Foreground Headline + CTAs: bottom-anchored on mobile so faces stay clear above; centered on tablet/desktop */}
              <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-5 pt-20 pb-40 sm:items-center sm:px-10 sm:pt-16 sm:pb-28 lg:px-16">
                <div className="max-w-2xl">
                  <h1 className="font-sans text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-6xl lg:text-[66px]">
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

                  <div className="mt-5 sm:mt-8 flex flex-wrap gap-2.5 sm:gap-3.5">
                    <Link
                      href={pickupHref}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#34D399] px-4 text-xs font-semibold text-zinc-950 shadow-[0_10px_24px_rgba(52,211,153,0.28)] transition-colors duration-200 hover:bg-[#10B981] sm:h-12 sm:gap-2.5 sm:px-7 sm:text-sm"
                    >
                      Request Pickup
                      <ArrowRight className="size-3.5 sm:size-4" />
                    </Link>
                    <Link
                      href="#estimator"
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/30 bg-black/30 px-4 text-xs font-semibold text-white backdrop-blur-md transition-colors duration-200 hover:border-[#34D399]/70 hover:bg-black/45 hover:text-[#34D399] sm:h-12 sm:gap-2.5 sm:px-7 sm:text-sm"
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
        className="absolute top-[44%] left-3 z-20 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur transition-colors duration-200 hover:border-[#34D399]/70 hover:text-[#34D399] lg:inline-flex cursor-pointer"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Next slide"
        className="absolute top-[44%] right-3 z-20 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur transition-colors duration-200 hover:border-[#34D399]/70 hover:text-[#34D399] lg:inline-flex cursor-pointer"
      >
        <ChevronRight className="size-5" />
      </button>

      {/* Bottom Overlay: Pagination Dots + Merged Transparent Stats Strip */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        {/* Expanding Pill Pagination Dots */}
        <div className="mb-3.5 flex items-center justify-center gap-2">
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

        {/* Transparent Stats Bar Merged Directly Into Hero (no white strip!) */}
        <div className="border-t border-white/15 bg-black/25 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-3 gap-x-4 sm:gap-x-6 lg:divide-x lg:divide-white/15">
              {heroStats.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={cn(
                      "flex items-center gap-2.5 sm:gap-3",
                      idx > 0 && "lg:pl-6"
                    )}
                  >
                    <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-[#34D399]/35 bg-[#34D399]/15 text-[#86EFAC]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="font-sans text-base sm:text-xl font-bold text-white tabular-nums">
                        {item.value}
                      </p>
                      <p className="text-[11px] sm:text-xs text-white/75 truncate">
                        {item.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
