import { cn } from "@/lib/utils";
import { EcoLoopMark } from "@/components/shared/BrandLogo";

interface BrandLoaderProps {
  label?: string;
  fullScreen?: boolean;
  className?: string;
}

export function BrandLoader({
  label = "Preparing EcoLoop...",
  fullScreen = false,
  className,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-5 px-4",
        fullScreen ? "min-h-screen bg-[#F6F8F7]" : "min-h-[65vh] bg-[#F6F8F7]",
        className
      )}
    >
      <span className="relative flex h-16 w-16 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#10B981]/20 animate-ping"
        />
        <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#15803D]/25 bg-[#ECFDF5] shadow-sm">
          <EcoLoopMark className="h-9 w-9 text-[#15803D]" />
        </span>
      </span>

      <div className="text-center space-y-1">
        <p className="inline-flex items-center font-heading text-xl font-semibold tracking-tight text-[#0B261E] leading-none">
          <span>EcoL</span>
          <EcoLoopMark className="h-[0.95em] w-[0.95em] mx-[0.04em] translate-y-[0.04em] text-[#15803D]" />
          <span>p</span>
        </p>
        <p className="text-xs font-medium text-[#4B6358]">{label}</p>
      </div>
    </div>
  );
}
