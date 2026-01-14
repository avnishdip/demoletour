import clsx from "clsx";

type StatsCardProps = {
  label: string;
  value: number | string;
  trend?: "up" | "down" | "neutral";
  className?: string;
};

export function StatsCard({ label, value, trend, className }: StatsCardProps) {
  return (
    <div
      className={clsx(
        "rounded-lg border bg-white p-4 shadow-sm",
        className
      )}
    >
      <div className="text-2xl font-semibold text-zinc-900">{value}</div>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-sm text-zinc-500">{label}</span>
        {trend && trend !== "neutral" && (
          <span
            className={clsx(
              "text-xs font-medium",
              trend === "up" && "text-emerald-600",
              trend === "down" && "text-red-600"
            )}
          >
            {trend === "up" ? "+" : "-"}
          </span>
        )}
      </div>
    </div>
  );
}
