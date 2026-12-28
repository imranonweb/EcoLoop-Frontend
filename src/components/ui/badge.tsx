import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#102A22] bg-[#102A22] text-[#F5F1E8]",
        emerald: "border-[#1E7E4C]/30 bg-[#E1ECE4] text-[#102A22]",
        terracotta: "border-[#C25934]/35 bg-[#C25934]/10 text-[#9c4223]",
        amber: "border-amber-700/25 bg-amber-50 text-amber-900",
        blue: "border-sky-800/20 bg-sky-50 text-sky-900",
        purple: "border-violet-800/20 bg-violet-50 text-violet-900",
        destructive: "border-red-700/25 bg-red-50 text-red-800",
        secondary: "border-border bg-[#EBE5D8] text-[#4C5E56]",
        outline: "border-border bg-transparent text-[#102A22]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
