"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format, startOfDay, endOfDay, addDays, isSameDay } from "date-fns";
import { apiGet } from "@/lib/api";
import { PageHeader, StatsCard, Card, Button, StatusBadge, EmptyState } from "@/components/ui";
import { Plus, Clock, MapPin, Users, Plane, ChevronRight } from "lucide-react";

type Booking = {
  id: string;
  status: string;
  pickupAt: string;
  passengers: number;
  passengerName?: string;
  flightNumber?: string;
  transportType?: string;
  tripType?: string;
  pickupLocation?: { label: string };
  dropoffLocation?: { label: string };
};

type GroupedBookings = {
  date: Date;
  label: string;
  bookings: Booking[];
};

export default function OperatorDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ pending: 0, inProgress: 0, completed: 0 });

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/bookings");
      setBookings(data);

      // Calculate stats
      setStats({
        pending: data.filter((b: Booking) =>
          ["REQUESTED", "APPROVED", "ALLOCATED"].includes(b.status)
        ).length,
        inProgress: data.filter((b: Booking) =>
          ["ACCEPTED", "EN_ROUTE", "PICKED_UP"].includes(b.status)
        ).length,
        completed: data.filter((b: Booking) => b.status === "COMPLETED").length,
      });
    } catch (error) {
      console.error("Failed to load bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  // Group bookings by day
  const groupedBookings: GroupedBookings[] = (() => {
    const today = startOfDay(new Date());
    const tomorrow = addDays(today, 1);

    const groups: GroupedBookings[] = [];

    // Group by date
    const byDate = new Map<string, Booking[]>();
    bookings.forEach((b) => {
      const date = startOfDay(new Date(b.pickupAt));
      const key = date.toISOString();
      if (!byDate.has(key)) {
        byDate.set(key, []);
      }
      byDate.get(key)!.push(b);
    });

    // Sort dates and create groups
    const sortedDates = Array.from(byDate.keys()).sort();
    sortedDates.forEach((key) => {
      const date = new Date(key);
      let label = format(date, "EEEE, d MMMM");
      if (isSameDay(date, today)) label = "Today";
      else if (isSameDay(date, tomorrow)) label = "Tomorrow";

      groups.push({
        date,
        label,
        bookings: byDate.get(key)!.sort(
          (a, b) => new Date(a.pickupAt).getTime() - new Date(b.pickupAt).getTime()
        ),
      });
    });

    return groups;
  })();

  return (
    <div className="p-6">
      <PageHeader
        title="Dashboard"
        description="Your booking overview"
        actions={
          <Link href="/operator/new">
            <Button>
              <Plus size={16} className="mr-2" />
              New Booking
            </Button>
          </Link>
        }
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <StatsCard
          label="Pending"
          value={stats.pending}
          className="border-l-4 border-l-amber-500"
        />
        <StatsCard
          label="In Progress"
          value={stats.inProgress}
          className="border-l-4 border-l-blue-500"
        />
        <StatsCard
          label="Completed"
          value={stats.completed}
          className="border-l-4 border-l-emerald-500"
        />
      </div>

      {/* Timeline View */}
      {loading ? (
        <Card>
          <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
        </Card>
      ) : groupedBookings.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Clock size={24} />}
            title="No bookings yet"
            description="Create your first booking request"
            action={
              <Link href="/operator/new">
                <Button>Create Booking</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {groupedBookings.map((group) => (
            <div key={group.date.toISOString()}>
              <h2 className="mb-3 text-sm font-semibold text-zinc-900">
                {group.label}
              </h2>
              <Card padding="sm">
                <div className="divide-y">
                  {group.bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      {/* Time */}
                      <div className="w-14 text-center">
                        <div className="text-lg font-semibold text-zinc-900">
                          {format(new Date(booking.pickupAt), "HH:mm")}
                        </div>
                      </div>

                      {/* Route indicator */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`h-3 w-3 rounded-full ${
                            booking.tripType === "ARRIVAL"
                              ? "bg-blue-500"
                              : booking.tripType === "DEPARTURE"
                              ? "bg-orange-500"
                              : "bg-zinc-400"
                          }`}
                        />
                        <div className="h-8 w-0.5 bg-zinc-200" />
                        <div className="h-3 w-3 rounded-full bg-zinc-300" />
                      </div>

                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {booking.flightNumber && (
                            <>
                              <Plane
                                size={14}
                                className={
                                  booking.tripType === "ARRIVAL"
                                    ? "rotate-45 text-blue-600"
                                    : "-rotate-45 text-orange-600"
                                }
                              />
                              <span className="font-medium text-zinc-900">
                                {booking.flightNumber}
                              </span>
                              <span className="text-zinc-400">→</span>
                            </>
                          )}
                          <span className="text-zinc-700">
                            {booking.dropoffLocation?.label}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-sm text-zinc-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={12} />
                            {booking.pickupLocation?.label}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users size={12} />
                            {booking.passengers} pax
                          </span>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="flex items-center gap-2">
                        {booking.transportType && (
                          <StatusBadge status={booking.transportType} size="sm" />
                        )}
                        <StatusBadge status={booking.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* View All Link */}
      {bookings.length > 0 && (
        <div className="mt-6 text-center">
          <Link
            href="/operator/bookings"
            className="inline-flex items-center gap-1 text-sm text-zinc-600 hover:text-zinc-900"
          >
            View all bookings
            <ChevronRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
