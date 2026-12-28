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
    md: "h-9.5 w-9.5",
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
          "relative flex items-center justify-center rounded-lg overflow-hidden shrink-0 transition-transform duration-200 group-hover:scale-105",
          iconSizes[size],
          variant === "light" && "ring-1 ring-[#F5F1E8]/20"
        )}
      >
        {/* Standard crisp PNG logo mark */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ecoloop-logo.png"
          alt="EcoLoop logo"
          width={192}
          height={192}
          className="h-full w-full object-cover"
        />
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading font-semibold tracking-tight",
            textSizes[size],
            variant === "dark" ? "text-[#102A22]" : "text-[#F5F1E8]"
          )}
        >
          Eco
          <span
            className={cn(
              "italic font-normal",
              variant === "dark" ? "text-[#1E7E4C]" : "text-[#86EFAC]"
            )}
          >
            Loop
          </span>
        </span>
        <span
          className={cn(
            "font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] mt-0.5",
            variant === "dark" ? "text-[#4C5E56]" : "text-[#F5F1E8]/80"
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
