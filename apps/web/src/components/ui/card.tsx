import type { ReactNode } from "react";
import clsx from "clsx";

type CardProps = {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
};

export function Card({
  title,
  description,
  children,
  className,
  padding = "md",
}: CardProps) {
  return (
    <section
      className={clsx(
        "rounded-lg border bg-white shadow-sm",
        padding === "sm" && "p-3",
        padding === "md" && "p-4",
        padding === "lg" && "p-6",
        className
      )}
    >
      {(title || description) && (
        <div className="mb-3">
          {title && (
            <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
          )}
          {description && (
            <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={clsx("mb-4 flex items-center justify-between", className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-lg font-semibold text-zinc-900">{children}</h2>;
}
