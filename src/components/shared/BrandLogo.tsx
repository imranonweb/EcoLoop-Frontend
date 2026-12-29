import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "dark" | "light";
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Circular infinity-loop emblem representing the "oo" in EcoL⟳p.
 * Gently rotates (`slow-spin`) and respects prefers-reduced-motion.
 */
export function EcoLoopMark({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("slow-spin shrink-0", className)}
    >
      {/* Top clockwise arc with arrowhead */}
      <path
        d="M6.8 14.2A9.5 9.5 0 0 1 23.4 9.5"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <path
        d="M20.2 5.4L24.5 9.9L18.4 11"
        stroke="currentColor"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottom counter-arc with arrowhead forming a closed loop */}
      <path
        d="M25.2 17.8A9.5 9.5 0 0 1 8.6 22.5"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <path
        d="M11.8 26.6L7.5 22.1L13.6 21"
        stroke="currentColor"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center leaf-seed core dot */}
      <circle cx="16" cy="16" r="2.6" fill="currentColor" />
    </svg>
  );
}

export function BrandLogo({
  variant = "dark",
  href = "/",
  size = "md",
  className,
}: BrandLogoProps) {
  const wordmarkSizes = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-3xl",
  };

  const markSizes = {
    sm: "h-[0.95em] w-[0.95em]",
    md: "h-[0.98em] w-[0.98em]",
    lg: "h-[1.02em] w-[1.02em]",
  };

  const content = (
    <span
      className={cn(
        "inline-flex items-center select-none font-heading font-semibold tracking-[-0.03em] leading-none",
        wordmarkSizes[size],
        variant === "dark" ? "text-[#0B261E]" : "text-white",
        className
      )}
      aria-label="EcoLoop"
    >
      <span>EcoL</span>
      <EcoLoopMark
        className={cn(
          markSizes[size],
          "mx-[0.04em] translate-y-[0.04em] transition-transform duration-300",
          variant === "dark" ? "text-[#15803D]" : "text-[#34D399]"
        )}
      />
      <span>p</span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      aria-label="EcoLoop home"
      className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-lg"
    >
      {content}
    </Link>
  );
}
