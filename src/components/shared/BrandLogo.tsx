import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "dark" | "light";
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandLogo({
  variant = "dark",
  href = "/",
  size = "md",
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
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex items-center justify-center rounded-xl shadow-sm transition-transform duration-200 group-hover:scale-105",
          iconSizes[size],
          variant === "dark"
            ? "bg-[#0F3D2E] text-[#DCFCE7]"
            : "bg-[#16A34A] text-white"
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
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M16 27C21.5 27 26 22.5 26 17C26 14.2 24.9 11.7 23 9.9"
            stroke="#4ADE80"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M13 5L16.5 3L16 7.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M19 27L15.5 29L16 24.5"
            stroke="#4ADE80"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 11C13.5 13 12.8 16.5 14.8 18.8C16.8 20.5 19.5 18.8 19.8 15.5C20 13.5 18.2 11.8 16 11Z"
            fill="#4ADE80"
            fillOpacity="0.9"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading font-bold tracking-tight",
            textSizes[size],
            variant === "dark" ? "text-[#0F3D2E]" : "text-white"
          )}
        >
          Eco<span className="text-[#16A34A]">Loop</span>
        </span>
        <span
          className={cn(
            "text-[10px] font-medium uppercase tracking-[0.16em]",
            variant === "dark" ? "text-muted-foreground" : "text-emerald-200/80"
          )}
        >
          Smart Recycling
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
