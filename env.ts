import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground",
        "placeholder:text-[--muted-2] transition-colors",
        "focus-visible:outline-none focus-visible:border-[--ring] focus-visible:ring-2 focus-visible:ring-[--ring]/40",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted",
        "aria-[invalid=true]:border-destructive",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input };
