"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import { format } from "date-fns";
import { apiGet } from "@/lib/api";
import { PageHeader, Card, Button, StatusBadge, Select, EmptyState } from "@/components/ui";
import { Plus, Clock, Plane, MapPin, Users, RefreshCw } from "lucide-react";

type Booking = {
  id: string;
  status: string;
  pickupAt: string;
  passengers: number;
  passengerName?: string;
  flightNumber?: string;
  transportType?: string;
  tripType?: string;
  vehicleTypeRequested: string;
  pickupLocation?: { label: string };
  dropoffLocation?: { label: string };
};

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "canceled", label: "Canceled" },
];

export default function OperatorBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:4000";

  useEffect(() => {
    loadBookings();
  }, []);

  // WebSocket for real-time updates
  const socket = useMemo(() => {
    const orgId =
      typeof window !== "undefined"
        ? JSON.parse(localStorage.getItem("ltm_dev_profile") ?? "{}")?.orgId
        : null;
    return io(wsUrl, { path: "/ws", auth: { orgId } });
  }, [wsUrl]);

  useEffect(() => {
    socket.on("booking.updated", () => loadBookings());
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/bookings");
      setBookings(data);
    } catch (error) {
      console.error("Failed to load bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (!filter) return true;
    if (filter === "active") {
      return !["COMPLETED", "CANCELED"].includes(b.status);
    }
    if (filter === "completed") return b.status === "COMPLETED";
    if (filter === "canceled") return b.status === "CANCELED";
    return true;
  });

  return (
    <div className="p-6">
      <PageHeader
        title="My Bookings"
        description="Track all your booking requests"
        actions={
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={loadBookings}>
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </Button>
            <Select
              value={filter}
              onChange={setFilter}
              options={STATUS_FILTERS}
              className="w-32"
            />
            <Link href="/operator/new">
              <Button>
                <Plus size={16} className="mr-2" />
                New
              </Button>
            </Link>
          </div>
        }
      />

      <Card>
        {loading && bookings.length === 0 ? (
          <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            icon={<Clock size={24} />}
            title="No bookings found"
            description={filter ? "Try changing the filter" : "Create your first booking"}
            action={
              !filter && (
                <Link href="/operator/new">
                  <Button>Create Booking</Button>
                </Link>
              )
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-zinc-50"
              >
                {/* Time block */}
                <div className="w-20 text-center">
                  <div className="text-xs text-zinc-500">
                    {format(new Date(booking.pickupAt), "d MMM")}
                  </div>
                  <div className="text-lg font-semibold text-zinc-900">
                    {format(new Date(booking.pickupAt), "HH:mm")}
                  </div>
                </div>

                {/* Trip type indicator */}
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    booking.tripType === "ARRIVAL"
                      ? "bg-blue-100"
                      : booking.tripType === "DEPARTURE"
                      ? "bg-orange-100"
                      : "bg-zinc-100"
                  }`}
                >
                  <Plane
                    size={20}
                    className={
                      booking.tripType === "ARRIVAL"
                        ? "rotate-45 text-blue-600"
                        : booking.tripType === "DEPARTURE"
                        ? "-rotate-45 text-orange-600"
                        : "text-zinc-500"
                    }
                  />
                </div>

                {/* Main info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {booking.flightNumber && (
                      <span className="font-medium text-zinc-900">
                        {booking.flightNumber}
                      </span>
                    )}
                    {!booking.flightNumber && (
                      <span className="text-zinc-500">Transfer</span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-sm text-zinc-500">
                    <MapPin size={12} />
                    {booking.pickupLocation?.label} → {booking.dropoffLocation?.label}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Users size={12} />
                      {booking.passengers} passengers
                    </span>
                    <span>{booking.vehicleTypeRequested}</span>
                    {booking.passengerName && (
                      <span>{booking.passengerName}</span>
                    )}
                  </div>
                </div>

                {/* Status badges */}
                <div className="flex items-center gap-2">
                  {booking.transportType && (
                    <StatusBadge status={booking.transportType} size="sm" />
                  )}
                  <StatusBadge status={booking.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
