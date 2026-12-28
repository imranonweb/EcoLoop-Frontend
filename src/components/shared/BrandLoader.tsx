import { cn } from "@/lib/utils";

interface BrandLoaderProps {
  label?: string;
  fullScreen?: boolean;
  className?: string;
}

export function BrandLoader({
  label = "Loading EcoLoop...",
  fullScreen = false,
  className,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 p-6",
        fullScreen ? "min-h-screen bg-[#F6F8F7]" : "min-h-[60vh]",
        className
      )}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Soft outer aura */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#10B981]/15 blur-md animate-pulse"
        />
        {/* Rotating emerald loop ring */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-[3px] border-[#E2EAE5] border-t-[#15803D] border-r-[#34D399] animate-spin"
        />
        {/* Meaningful EcoLoop emblem */}
        <span className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl shadow-lg animate-pulse">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ecoloop-logo.png"
            alt="EcoLoop logo"
            width={128}
            height={128}
            className="h-full w-full object-cover"
          />
        </span>
      </div>

      <div className="text-center space-y-1">
        <p className="font-heading text-xl font-semibold tracking-tight text-[#0B261E]">
          Eco<span className="italic font-normal text-[#15803D]">Loop</span>
        </p>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#4B6358]">
          {label}
        </p>
      </div>
    </div>
  );
}
