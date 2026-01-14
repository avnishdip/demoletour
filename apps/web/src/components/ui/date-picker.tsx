"use client";

import { useState } from "react";
import { format, addDays, subDays, isToday, isTomorrow, isYesterday } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import clsx from "clsx";

type DatePickerProps = {
  value: Date;
  onChange: (date: Date) => void;
  className?: string;
};

export function DatePicker({ value, onChange, className }: DatePickerProps) {
  const [showCalendar, setShowCalendar] = useState(false);

  const getDateLabel = (date: Date): string => {
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "EEE, d MMM");
  };

  return (
    <div className={clsx("flex items-center gap-1", className)}>
      <button
        onClick={() => onChange(subDays(value, 1))}
        className="rounded p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
        title="Previous day"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        onClick={() => setShowCalendar(!showCalendar)}
        className="flex items-center gap-2 rounded-md border bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
      >
        <Calendar size={16} className="text-zinc-500" />
        <span>{getDateLabel(value)}</span>
        <span className="text-zinc-400">{format(value, "d MMM yyyy")}</span>
      </button>

      <button
        onClick={() => onChange(addDays(value, 1))}
        className="rounded p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
        title="Next day"
      >
        <ChevronRight size={20} />
      </button>

      {!isToday(value) && (
        <button
          onClick={() => onChange(new Date())}
          className="ml-2 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
        >
          Today
        </button>
      )}
    </div>
  );
}
