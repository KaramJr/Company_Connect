import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        neutral: "bg-muted text-muted-foreground",
        accent: "bg-accent text-accent-foreground",
        success: "bg-[#E3F5EE] text-[#0E9F6E] dark:bg-[#10261E] dark:text-[#31C48D]",
        warning: "bg-[#FDF3E2] text-[#C27803] dark:bg-[#2A2008] dark:text-[#E3A008]",
        info: "bg-[#E8F0FE] text-[#1C64F2] dark:bg-[#0E1C33] dark:text-[#76A9FA]",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
