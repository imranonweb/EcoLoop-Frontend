import { useId } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "dark" | "light";
  href?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

/**
 * Crystal-clear animated shining leaf perched above the "p" in "ecoloop".
 * Uses a unique SVG clipPath ID per instance so multiple logos on a page
 * (e.g. Navbar + Footer) render with zero SVG ID collisions.
 */
export function ShiningEcoLeaf({
  className,
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `ecoloop-leaf-grad-${uid}`;
  const shineId = `ecoloop-leaf-shine-${uid}`;
  const clipId = `ecoloop-leaf-clip-${uid}`;

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(
        "animate-leaf-sway shrink-0 drop-shadow-[0_0_8px_rgba(74,222,128,0.55)]",
        className
      )}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="4"
          y1="30"
          x2="32"
          y2="4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="55%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#A7F3D0" />
        </linearGradient>
        <linearGradient
          id={shineId}
          x1="0"
          y1="0"
          x2="18"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d="M7.5 29.5C5.2 19.2 12.2 8.2 30.8 4.6C29.5 21.8 20.6 29.8 10.2 30.2C9 30.25 8.1 30 7.5 29.5Z" />
        </clipPath>
      </defs>

      {/* Main vibrant sculpted leaf */}
      <path
        d="M7.5 29.5C5.2 19.2 12.2 8.2 30.8 4.6C29.5 21.8 20.6 29.8 10.2 30.2C9 30.25 8.1 30 7.5 29.5Z"
        fill={`url(#${gradId})`}
      />

      {/* Crisp white inner leaf vein */}
      <path
        d="M7.2 30.2C11.4 23.4 17.8 16.5 25.8 10.8"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />

      {/* Animated glossy shine sweep clipped strictly inside the leaf */}
      <g clipPath={`url(#${clipId})`}>
        <rect
          x="0"
          y="-4"
          width="14"
          height="44"
          fill={`url(#${shineId})`}
          className="animate-leaf-shine"
        />
      </g>
    </svg>
  );
}

export function BrandLogo({
  variant = "dark",
  href = "/",
  size = "md",
  showTagline = true,
  className,
}: BrandLogoProps) {
  const wordmarkSizes = {
    sm: "text-[22px]",
    md: "text-[26px] sm:text-[28px]",
    lg: "text-[34px] sm:text-[38px]",
  };

  const leafSizes = {
    sm: "h-4 w-4 -top-1.5 -right-3",
    md: "h-5 w-5 -top-2 -right-3.5",
    lg: "h-6 w-6 -top-2.5 -right-4.5",
  };

  const taglineSizes = {
    sm: "text-[6.5px] tracking-[0.19em]",
    md: "text-[7.5px] sm:text-[8px] tracking-[0.21em]",
    lg: "text-[9.5px] sm:text-[10px] tracking-[0.22em]",
  };

  const content = (
    <span
      className={cn(
        "inline-flex flex-col items-start select-none pr-3.5",
        className
      )}
      aria-label="ecoloop — Smart Waste Collection"
    >
      <span className="relative inline-flex items-baseline leading-none">
        <span
          className={cn(
            "font-sans font-bold tracking-[-0.035em] leading-[0.88] antialiased",
            wordmarkSizes[size],
            variant === "dark" ? "text-[#124834]" : "text-white"
          )}
        >
          ecoloop
        </span>
        <ShiningEcoLeaf
          className={cn("absolute pointer-events-none", leafSizes[size])}
        />
      </span>

      {showTagline && (
        <span
          className={cn(
            "mt-1 font-sans font-medium uppercase leading-none whitespace-nowrap",
            taglineSizes[size],
            variant === "dark" ? "text-[#1E3A2F]/85" : "text-white/80"
          )}
        >
          SMART WASTE COLLECTION
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      aria-label="ecoloop home"
      className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-lg"
    >
      {content}
    </Link>
  );
}
