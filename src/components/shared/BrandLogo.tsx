import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "dark" | "light";
  href?: string;
  size?: "sm" | "md" | "lg";
  showLivingReel?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "dark",
  href = "/",
  size = "md",
  showLivingReel = false,
  className,
}: BrandLogoProps) {
  const iconSizes = {
    sm: "h-8 w-8",
    md: "h-9 w-9",
    lg: "h-11 w-11",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  const content = (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      {showLivingReel ? (
        <span
          className={cn(
            "relative overflow-hidden rounded-full border shrink-0 transition-transform duration-300 group-hover:scale-[1.03]",
            "h-[30px] w-[52px] sm:h-[34px] sm:w-[60px]",
            variant === "dark"
              ? "border-[#102A22]/25 bg-[#102A22] shadow-[0_2px_10px_rgba(16,42,34,0.14)]"
              : "border-[#F5F1E8]/30 bg-[#091B15]"
          )}
          title="EcoLoop Living Collection Reel"
        >
          {/* Animated self-hosted looping GIF (hidden under prefers-reduced-motion) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/ecoloop-reel.gif"
            alt=""
            width={136}
            height={78}
            className="gif-motion-only h-full w-full object-cover"
          />
          {/* Static crisp poster shown only when prefers-reduced-motion is active */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/ecoloop-reel-poster.jpg"
            alt=""
            width={136}
            height={78}
            className="gif-static-fallback hidden h-full w-full object-cover"
          />
          {/* Live terracotta indicator dot */}
          <span
            aria-hidden="true"
            className="absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full bg-[#C25934] ring-2 ring-[#F5F1E8]/80"
          />
        </span>
      ) : (
        <span
          className={cn(
            "relative flex items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105",
            iconSizes[size],
            variant === "dark"
              ? "bg-[#102A22] text-[#F5F1E8]"
              : "bg-[#1E7E4C] text-[#FDFBF7]"
          )}
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path
              d="M16 5C10.5 5 6 9.5 6 15C6 17.8 7.1 20.3 9 22.1"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M16 27C21.5 27 26 22.5 26 17C26 14.2 24.9 11.7 23 9.9"
              stroke="#4ADE80"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M13 5L16.5 3L16 7.5"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M19 27L15.5 29L16 24.5"
              stroke="#4ADE80"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16 11C13.5 13 12.8 16.5 14.8 18.8C16.8 20.5 19.5 18.8 19.8 15.5C20 13.5 18.2 11.8 16 11Z"
              fill="#4ADE80"
            />
          </svg>
        </span>
      )}

      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading font-semibold tracking-tight",
            textSizes[size],
            variant === "dark" ? "text-[#102A22]" : "text-[#F5F1E8]"
          )}
        >
          Eco<span className="italic font-normal text-[#1E7E4C]">Loop</span>
        </span>
        <span
          className={cn(
            "font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] mt-0.5",
            variant === "dark" ? "text-[#4C5E56]" : "text-[#F5F1E8]/65"
          )}
        >
          Circular Co.
        </span>
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="group inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
