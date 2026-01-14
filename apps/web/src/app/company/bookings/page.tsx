"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { apiGet, apiPost } from "@/lib/api";
import { PageHeader, Card, Button, StatusBadge, Select, EmptyState } from "@/components/ui";
import { ClipboardList, Truck, MapPin, Users, Check, X, Navigation } from "lucide-react";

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

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending Response" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export default function CompanyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    loadBookings();
  }, []);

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

  const filteredBookings = bookings.filter((b) => {
    if (!filter) return true;
    if (filter === "pending") {
      return (
        b.status === "ALLOCATED" &&
        b.assignments?.some((a) => a.companyResponse === "PENDING")
      );
    }
    if (filter === "active") {
      return ["ACCEPTED", "EN_ROUTE", "PICKED_UP"].includes(b.status);
    }
    if (filter === "completed") {
      return b.status === "COMPLETED";
    }
    return true;
  });

  const getActions = (booking: Booking) => {
    if (
      booking.status === "ALLOCATED" &&
      booking.assignments?.some((a) => a.companyResponse === "PENDING")
    ) {
      return (
        <>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleRespond(booking.id, "DECLINE")}
          >
            <X size={14} />
          </Button>
          <Button size="sm" onClick={() => handleRespond(booking.id, "ACCEPT")}>
            <Check size={14} className="mr-1" />
            Accept
          </Button>
        </>
      );
    }

    if (booking.status === "ACCEPTED") {
      return (
        <Button size="sm" onClick={() => handleStatus(booking.id, "EN_ROUTE")}>
          <Navigation size={14} className="mr-1" />
          En Route
        </Button>
      );
    }

    if (booking.status === "EN_ROUTE") {
      return (
        <Button size="sm" onClick={() => handleStatus(booking.id, "PICKED_UP")}>
          <Users size={14} className="mr-1" />
          Picked Up
        </Button>
      );
    }

    if (booking.status === "PICKED_UP") {
      return (
        <Button size="sm" onClick={() => handleStatus(booking.id, "COMPLETED")}>
          <Check size={14} className="mr-1" />
          Complete
        </Button>
      );
    }

    return null;
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Assignments"
        description="Manage all bookings assigned to your company"
        actions={
          <Select
            value={filter}
            onChange={setFilter}
            options={STATUS_FILTERS}
            className="w-40"
          />
        }
      />

      <Card>
        {loading ? (
          <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            icon={<ClipboardList size={24} />}
            title="No assignments found"
            description={filter ? "Try changing the filter" : "Bookings will appear here"}
          />
        ) : (
          <div className="space-y-3">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center gap-4 rounded-lg border p-4"
              >
                {/* Icon */}
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg ${
                    booking.status === "COMPLETED"
                      ? "bg-emerald-100"
                      : booking.status === "EN_ROUTE"
                      ? "bg-blue-100"
                      : booking.status === "PICKED_UP"
                      ? "bg-violet-100"
                      : "bg-zinc-100"
                  }`}
                >
                  <Truck
                    size={24}
                    className={
                      booking.status === "COMPLETED"
                        ? "text-emerald-600"
                        : booking.status === "EN_ROUTE"
                        ? "text-blue-600"
                        : booking.status === "PICKED_UP"
                        ? "text-violet-600"
                        : "text-zinc-600"
                    }
                  />
                </div>

                {/* Main Info */}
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
                    {booking.passengerName && <span>{booking.passengerName}</span>}
                  </div>
                </div>

                {/* Badges */}
                <div className="flex items-center gap-2">
                  {booking.transportType && (
                    <StatusBadge status={booking.transportType} size="sm" />
                  )}
                  <StatusBadge status={booking.status} />
                </div>

                {/* Actions */}
                <div className="flex gap-2">{getActions(booking)}</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
