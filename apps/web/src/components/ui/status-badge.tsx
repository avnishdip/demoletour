import clsx from "clsx";

type StatusBadgeProps = {
  status: string;
  size?: "sm" | "md";
};

const statusColors: Record<string, string> = {
  // Booking statuses
  REQUESTED: "bg-amber-50 text-amber-700 border-amber-200",
  APPROVED: "bg-blue-50 text-blue-700 border-blue-200",
  NEEDS_ALLOCATION: "bg-orange-50 text-orange-700 border-orange-200",
  ALLOCATED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  ACCEPTED: "bg-cyan-50 text-cyan-700 border-cyan-200",
  EN_ROUTE: "bg-violet-50 text-violet-700 border-violet-200",
  PICKED_UP: "bg-purple-50 text-purple-700 border-purple-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELED: "bg-zinc-100 text-zinc-500 border-zinc-200",

  // Transport types
  SIC: "bg-sky-50 text-sky-700 border-sky-200",
  PRIVATE: "bg-slate-50 text-slate-700 border-slate-200",
  MINIBUS: "bg-teal-50 text-teal-700 border-teal-200",
  VAN: "bg-lime-50 text-lime-700 border-lime-200",
  BUS: "bg-green-50 text-green-700 border-green-200",

  // Vehicle statuses
  AVAILABLE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ON_TRIP: "bg-blue-50 text-blue-700 border-blue-200",
  MAINTENANCE: "bg-amber-50 text-amber-700 border-amber-200",

  // Default
  DEFAULT: "bg-zinc-50 text-zinc-600 border-zinc-200",
};

const formatStatus = (status: string): string => {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const colorClass = statusColors[status] || statusColors.DEFAULT;

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border font-medium",
        colorClass,
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-sm"
      )}
    >
      {formatStatus(status)}
    </span>
  );
}
