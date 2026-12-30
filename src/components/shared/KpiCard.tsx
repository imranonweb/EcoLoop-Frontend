import Link from "next/link";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "pine" | "emerald" | "amber" | "blue" | "purple";
  onClick?: () => void;
  active?: boolean;
  href?: string;
  hint?: string;
}

const TONE_STYLES = {
  pine: "bg-[#0B261E] text-[#86EFAC]",
  emerald: "bg-[#ECFDF5] text-[#15803D]",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-sky-50 text-sky-700",
  purple: "bg-violet-50 text-violet-700",
};

export function KpiCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = "emerald",
  onClick,
  active = false,
  href,
  hint,
}: KpiCardProps) {
  const isInteractive = Boolean(onClick || href);

  const cardInner = (
    <Card
      className={cn(
        "h-full rounded-2xl border-[#E2EAE5] bg-white transition-all duration-200",
        isInteractive && "bento-card cursor-pointer",
        active
          ? "border-[#15803D] ring-2 ring-[#15803D]/20 bg-[#F0FDF4]/60 shadow-sm"
          : isInteractive && "hover:border-[#15803D]/40"
      )}
    >
      <CardContent className="p-3.5 sm:p-5 flex items-start justify-between gap-2 sm:gap-3 h-full min-w-0">
        <div className="space-y-1 sm:space-y-1.5 min-w-0 flex-1">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#4B6358] truncate">
            {label}
          </p>
          <div className="font-heading text-xl sm:text-3xl font-bold text-[#0B261E] tabular-nums truncate">
            {value}
          </div>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-[#4B6358] truncate">{subtitle}</p>
          )}
          {hint && (
            <p className="text-[10px] sm:text-[11px] font-medium text-[#15803D] pt-0.5 truncate">
              {hint}
            </p>
          )}
        </div>
        <span
          className={cn(
            "flex h-8 w-8 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl transition-transform duration-200",
            isInteractive && "group-hover:scale-105",
            TONE_STYLES[tone]
          )}
        >
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </span>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="group block h-full focus:outline-none">
        {cardInner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className="group block h-full w-full text-left focus:outline-none"
      >
        {cardInner}
      </button>
    );
  }

  return cardInner;
}
