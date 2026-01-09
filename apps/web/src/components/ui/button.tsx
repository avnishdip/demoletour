"use client";

import type { ReactNode } from "react";
import clsx from "clsx";

export function Button({
  children,
  onClick,
  variant = "primary"
}: {
  children: ReactNode;
  onClick?: () => void | Promise<void>;
  variant?: "primary" | "secondary";
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium",
        "transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400",
        variant === "primary" && "bg-zinc-900 text-white hover:bg-zinc-800",
        variant === "secondary" && "border bg-white text-zinc-900 hover:bg-zinc-50"
      )}
      type="button"
    >
      {children}
    </button>
  );
}
