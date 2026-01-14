"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format, startOfDay, endOfDay } from "date-fns";
import { apiGet } from "@/lib/api";
import { PageHeader, StatsCard, Card, DatePicker, StatusBadge, Button, Select } from "@/components/ui";
import { Plane, Upload, Clock, CheckCircle } from "lucide-react";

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

type Stats = {
  arrivals: number;
  departures: number;
  pending: number;
  completed: number;
};

const TRANSPORT_OPTIONS = [
  { value: "", label: "Select type..." },
  { value: "SIC", label: "SIC (Shared)" },
  { value: "PRIVATE", label: "Private" },
  { value: "MINIBUS", label: "Minibus" },
  { value: "VAN", label: "Van" },
  { value: "BUS", label: "Bus" },
];

export default function AdminDashboardPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<Stats>({ arrivals: 0, departures: 0, pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/bookings");

      // Filter by selected date
      const dayStart = startOfDay(selectedDate);
      const dayEnd = endOfDay(selectedDate);
      const filtered = data.filter((b: Booking) => {
        const pickupDate = new Date(b.pickupAt);
        return pickupDate >= dayStart && pickupDate <= dayEnd;
      });

      setBookings(filtered);

      // Calculate stats
      setStats({
        arrivals: filtered.filter((b: Booking) => b.tripType === "ARRIVAL").length,
        departures: filtered.filter((b: Booking) => b.tripType === "DEPARTURE").length,
        pending: filtered.filter((b: Booking) => !b.transportType && b.status !== "COMPLETED" && b.status !== "CANCELED").length,
        completed: filtered.filter((b: Booking) => b.status === "COMPLETED").length,
      });
    } catch (error) {
      console.error("Failed to load bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const unassigned = bookings.filter(
    (b) => !b.transportType && b.status !== "COMPLETED" && b.status !== "CANCELED"
  );

  return (
    <div className="p-6">
      <PageHeader
        title="Dashboard"
        description="Manage today's transfers and imports"
        actions={
          <div className="flex items-center gap-3">
            <DatePicker value={selectedDate} onChange={setSelectedDate} />
            <Link href="/admin/imports">
              <Button>
                <Upload size={16} className="mr-2" />
                Import
              </Button>
            </Link>
          </div>
        }
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatsCard
          label="Arrivals"
          value={stats.arrivals}
          className="border-l-4 border-l-blue-500"
        />
        <StatsCard
          label="Departures"
          value={stats.departures}
          className="border-l-4 border-l-orange-500"
        />
        <StatsCard
          label="Pending Assignment"
          value={stats.pending}
          className="border-l-4 border-l-amber-500"
        />
        <StatsCard
          label="Completed"
          value={stats.completed}
          className="border-l-4 border-l-emerald-500"
        />
      </div>

      {/* Unassigned Bookings */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900">
            Unassigned ({unassigned.length})
          </h2>
          {unassigned.length > 0 && (
            <Button variant="secondary" size="sm">
              Assign All
            </Button>
          )}
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
        ) : unassigned.length === 0 ? (
          <div className="py-8 text-center text-sm text-zinc-500">
            <CheckCircle size={32} className="mx-auto mb-2 text-emerald-500" />
            All bookings assigned for {format(selectedDate, "d MMM yyyy")}
          </div>
        ) : (
          <div className="space-y-2">
            {unassigned.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center gap-4 rounded-lg border bg-zinc-50 p-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white">
                  <Plane
                    size={20}
                    className={
                      booking.tripType === "ARRIVAL"
                        ? "rotate-45 text-blue-600"
                        : "-rotate-45 text-orange-600"
                    }
                  />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-900">
                      {booking.flightNumber || "No flight"}
                    </span>
                    <span className="text-zinc-400">•</span>
                    <span className="text-sm text-zinc-600">
                      {format(new Date(booking.pickupAt), "HH:mm")}
                    </span>
                    <span className="text-zinc-400">•</span>
                    <span className="text-sm text-zinc-600">
                      {booking.passengers} pax
                    </span>
                  </div>
                  <div className="text-sm text-zinc-500">
                    {booking.pickupLocation?.label} → {booking.dropoffLocation?.label}
                  </div>
                  {booking.passengerName && (
                    <div className="text-xs text-zinc-400">{booking.passengerName}</div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Select
                    value={booking.transportType || ""}
                    onChange={(value) => {
                      // TODO: Update transport type
                      console.log("Set transport type:", value, "for", booking.id);
                    }}
                    options={TRANSPORT_OPTIONS}
                    className="w-36"
                  />
                  <StatusBadge status={booking.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* All Bookings for the day */}
      {bookings.length > unassigned.length && (
        <Card className="mt-6">
          <h2 className="mb-4 font-semibold text-zinc-900">
            All Transfers ({bookings.length})
          </h2>
          <div className="space-y-2">
            {bookings
              .filter((b) => b.transportType)
              .map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center gap-4 rounded-lg border p-3"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100">
                    <Clock size={20} className="text-zinc-600" />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-zinc-900">
                        {format(new Date(booking.pickupAt), "HH:mm")}
                      </span>
                      <span className="text-zinc-400">•</span>
                      <span className="text-sm text-zinc-600">
                        {booking.flightNumber || "Transfer"}
                      </span>
                    </div>
                    <div className="text-sm text-zinc-500">
                      {booking.pickupLocation?.label} → {booking.dropoffLocation?.label}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {booking.transportType && (
                      <StatusBadge status={booking.transportType} />
                    )}
                    <StatusBadge status={booking.status} />
                  </div>
                </div>
              ))}
          </div>
        </Card>
      )}
    </div>
  );
}
