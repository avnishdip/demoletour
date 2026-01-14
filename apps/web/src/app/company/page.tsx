"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { apiGet, apiPost } from "@/lib/api";
import { PageHeader, StatsCard, Card, Button, StatusBadge, EmptyState } from "@/components/ui";
import { Truck, Clock, MapPin, Users, Check, X, Navigation, ChevronRight } from "lucide-react";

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
  assignments?: { companyResponse: string }[];
};

export default function CompanyDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ newAssignments: 0, active: 0, completed: 0 });

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/bookings");
      setBookings(data);

      setStats({
        newAssignments: data.filter(
          (b: Booking) =>
            b.status === "ALLOCATED" &&
            b.assignments?.some((a) => a.companyResponse === "PENDING")
        ).length,
        active: data.filter((b: Booking) =>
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

  const handleRespond = async (bookingId: string, response: "ACCEPT" | "DECLINE") => {
    try {
      await apiPost(`/bookings/${bookingId}/respond`, {
        response,
        reason: response === "DECLINE" ? "Unavailable" : undefined,
      });
      loadBookings();
    } catch (error) {
      console.error("Failed to respond:", error);
    }
  };

  const handleStatus = async (bookingId: string, status: string) => {
    try {
      await apiPost(`/bookings/${bookingId}/status`, { status });
      loadBookings();
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const newAssignments = bookings.filter(
    (b) =>
      b.status === "ALLOCATED" &&
      b.assignments?.some((a) => a.companyResponse === "PENDING")
  );

  const activeTrips = bookings.filter((b) =>
    ["ACCEPTED", "EN_ROUTE", "PICKED_UP"].includes(b.status)
  );

  return (
    <div className="p-6">
      <PageHeader
        title="Dashboard"
        description="Manage your assignments and trips"
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <StatsCard
          label="New Assignments"
          value={stats.newAssignments}
          className="border-l-4 border-l-amber-500"
        />
        <StatsCard
          label="Active Trips"
          value={stats.active}
          className="border-l-4 border-l-blue-500"
        />
        <StatsCard
          label="Completed Today"
          value={stats.completed}
          className="border-l-4 border-l-emerald-500"
        />
      </div>

      {/* New Assignments */}
      <Card className="mb-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900">
            New Assignments ({newAssignments.length})
          </h2>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
        ) : newAssignments.length === 0 ? (
          <EmptyState
            icon={<Clock size={24} />}
            title="No new assignments"
            description="New bookings assigned to you will appear here"
          />
        ) : (
          <div className="space-y-3">
            {newAssignments.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center gap-4 rounded-lg border border-amber-200 bg-amber-50 p-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-900">
                      {format(new Date(booking.pickupAt), "d MMM, HH:mm")}
                    </span>
                    {booking.flightNumber && (
                      <>
                        <span className="text-zinc-400">•</span>
                        <span className="text-zinc-600">{booking.flightNumber}</span>
                      </>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-sm text-zinc-500">
                    <MapPin size={12} />
                    {booking.pickupLocation?.label} → {booking.dropoffLocation?.label}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Users size={12} />
                      {booking.passengers} pax
                    </span>
                    {booking.transportType && (
                      <StatusBadge status={booking.transportType} size="sm" />
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleRespond(booking.id, "DECLINE")}
                  >
                    <X size={14} className="mr-1" />
                    Decline
                  </Button>
                  <Button size="sm" onClick={() => handleRespond(booking.id, "ACCEPT")}>
                    <Check size={14} className="mr-1" />
                    Accept
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Active Trips */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900">
            Active Trips ({activeTrips.length})
          </h2>
        </div>

        {activeTrips.length === 0 ? (
          <EmptyState
            icon={<Truck size={24} />}
            title="No active trips"
            description="Accepted bookings in progress will appear here"
          />
        ) : (
          <div className="space-y-3">
            {activeTrips.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center gap-4 rounded-lg border p-4"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg ${
                    booking.status === "EN_ROUTE"
                      ? "bg-blue-100"
                      : booking.status === "PICKED_UP"
                      ? "bg-violet-100"
                      : "bg-zinc-100"
                  }`}
                >
                  <Truck
                    size={24}
                    className={
                      booking.status === "EN_ROUTE"
                        ? "text-blue-600"
                        : booking.status === "PICKED_UP"
                        ? "text-violet-600"
                        : "text-zinc-600"
                    }
                  />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-900">
                      {format(new Date(booking.pickupAt), "HH:mm")}
                    </span>
                    <StatusBadge status={booking.status} />
                  </div>
                  <div className="mt-1 text-sm text-zinc-500">
                    {booking.pickupLocation?.label} → {booking.dropoffLocation?.label}
                  </div>
                  {booking.passengerName && (
                    <div className="mt-1 text-xs text-zinc-400">
                      {booking.passengerName}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {booking.status === "ACCEPTED" && (
                    <Button
                      size="sm"
                      onClick={() => handleStatus(booking.id, "EN_ROUTE")}
                    >
                      <Navigation size={14} className="mr-1" />
                      En Route
                    </Button>
                  )}
                  {booking.status === "EN_ROUTE" && (
                    <Button
                      size="sm"
                      onClick={() => handleStatus(booking.id, "PICKED_UP")}
                    >
                      <Users size={14} className="mr-1" />
                      Picked Up
                    </Button>
                  )}
                  {booking.status === "PICKED_UP" && (
                    <Button
                      size="sm"
                      onClick={() => handleStatus(booking.id, "COMPLETED")}
                    >
                      <Check size={14} className="mr-1" />
                      Complete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* View All Link */}
      <div className="mt-6 text-center">
        <Link
          href="/company/bookings"
          className="inline-flex items-center gap-1 text-sm text-zinc-600 hover:text-zinc-900"
        >
          View all assignments
          <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
}
