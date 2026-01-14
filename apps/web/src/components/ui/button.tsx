"use client";

import { forwardRef, type ReactNode, type ButtonHTMLAttributes } from "react";
import clsx from "clsx";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, variant = "primary", size = "md", className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center rounded-md font-medium transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          // Variants
          variant === "primary" && "bg-zinc-900 text-white hover:bg-zinc-800",
          variant === "secondary" && "border bg-white text-zinc-900 hover:bg-zinc-50",
          variant === "ghost" && "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
          variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
          // Sizes
          size === "sm" && "h-8 px-3 text-xs",
          size === "md" && "h-9 px-4 text-sm",
          size === "lg" && "h-10 px-6 text-base",
          className
        )}
        type="button"
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
