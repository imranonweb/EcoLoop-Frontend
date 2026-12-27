import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "pine" | "emerald" | "amber" | "blue" | "purple";
}

const TONE_STYLES = {
  pine: "bg-[#0F3D2E] text-emerald-300",
  emerald: "bg-emerald-50 text-[#16A34A]",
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
}: KpiCardProps) {
  return (
    <Card className="h-full transition-shadow hover:shadow-md">
      <CardContent className="p-5 flex items-start justify-between gap-3 h-full">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
            {label}
          </p>
          <p className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F3D2E] tabular-nums truncate">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
          )}
        </div>
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
            TONE_STYLES[tone]
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </CardContent>
    </Card>
  );
}
