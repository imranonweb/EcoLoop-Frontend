import { cn } from "@/lib/utils";
import { ShiningEcoLeaf } from "@/components/shared/BrandLogo";

interface BrandLoaderProps {
  label?: string;
  fullScreen?: boolean;
  className?: string;
}

export function BrandLoader({
  label = "Loading",
  fullScreen = false,
  className,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn(
        "flex items-center justify-center overflow-hidden px-4",
        fullScreen ? "min-h-screen bg-[#F6F8F7]" : "min-h-[65vh] bg-[#F6F8F7]",
        className
      )}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* 3 staggered symmetric concentric raindrop water ripples */}
        <span
          aria-hidden="true"
          className="animate-raindrop-wave pointer-events-none absolute inset-0 rounded-full border-2 border-[#16A34A]/65 bg-[#34D399]/10"
          style={{ animationDelay: "0s" }}
        />
        <span
          aria-hidden="true"
          className="animate-raindrop-wave pointer-events-none absolute inset-0 rounded-full border-2 border-[#22C55E]/55"
          style={{ animationDelay: "0.75s" }}
        />
        <span
          aria-hidden="true"
          className="animate-raindrop-wave pointer-events-none absolute inset-0 rounded-full border border-[#4ADE80]/50"
          style={{ animationDelay: "1.5s" }}
        />

        {/* Center raindrop emblem (no text) */}
        <span className="animate-droplet-bob relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-[#124834] shadow-[0_10px_28px_rgba(18,72,52,0.28)] ring-4 ring-white/85">
          <ShiningEcoLeaf className="h-9 w-9" />
        </span>
      </div>
    </div>
  );
}
