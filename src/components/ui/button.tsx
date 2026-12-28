import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.985]",
  {
    variants: {
      variant: {
        default:
          "bg-[#102A22] text-[#F5F1E8] hover:bg-[#193d32] border border-[#102A22]",
        emerald:
          "bg-[#1E7E4C] text-[#FDFBF7] hover:bg-[#17643b] border border-[#1E7E4C]",
        terracotta:
          "bg-[#C25934] text-[#FDFBF7] hover:bg-[#a94a29] border border-[#C25934]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-red-800",
        outline:
          "border border-[#CFC8B8] bg-[#FDFBF7] text-[#102A22] hover:bg-[#EBE5D8] hover:border-[#102A22]/40",
        secondary:
          "bg-[#EBE5D8] text-[#102A22] hover:bg-[#dfd7c6]",
        ghost:
          "hover:bg-[#EBE5D8] hover:text-[#102A22]",
        link:
          "text-[#1E7E4C] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8.5 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-6 text-sm font-semibold",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
