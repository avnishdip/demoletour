"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { apiGet, apiPost } from "@/lib/api";
import { PageHeader, Card, Button, StatusBadge, Select, EmptyState, DatePicker } from "@/components/ui";
import { ClipboardList, Plane, Users, Check, X } from "lucide-react";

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
  operatorOrg?: { name: string };
  assignments?: { companyOrg: { name: string }; companyResponse: string }[];
};

const STATUS_FILTERS = [
  { value: "", label: "All Statuses" },
  { value: "REQUESTED", label: "Requested" },
  { value: "APPROVED", label: "Approved" },
  { value: "ALLOCATED", label: "Allocated" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "EN_ROUTE", label: "En Route" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELED", label: "Canceled" },
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    loadBookings();
  }, [statusFilter]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? `?status=${statusFilter}` : "";
      const data = await apiGet(`/bookings${params}`);
      setBookings(data);
    } catch (error) {
      console.error("Failed to load bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (bookingId: string) => {
    try {
      await apiPost(`/bookings/${bookingId}/approve`, {});
      loadBookings();
    } catch (error) {
      console.error("Failed to approve:", error);
    }
  };

  const handleAssign = async (bookingId: string) => {
    try {
      // TODO: Show company selector modal
      await apiPost(`/bookings/${bookingId}/assign`, {
        companyOrgId: "org_company_demo",
        vehicleId: "veh_demo_1",
      });
      loadBookings();
    } catch (error) {
      console.error("Failed to assign:", error);
    }
  };

  const getStatusActions = (booking: Booking) => {
    switch (booking.status) {
      case "REQUESTED":
        return (
          <Button size="sm" onClick={() => handleApprove(booking.id)}>
            <Check size={14} className="mr-1" />
            Approve
          </Button>
        );
      case "APPROVED":
        return (
          <Button size="sm" onClick={() => handleAssign(booking.id)}>
            <Users size={14} className="mr-1" />
            Assign
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="All Bookings"
        description="Manage and track all booking requests"
        actions={
          <div className="flex items-center gap-3">
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_FILTERS}
              className="w-40"
            />
          </div>
        }
      />

      <Card>
        {loading ? (
          <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<ClipboardList size={24} />}
            title="No bookings found"
            description={statusFilter ? "Try changing the filter" : "Bookings will appear here"}
          />
        ) : (
          <div className="space-y-3">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center gap-4 rounded-lg border p-4"
              >
                {/* Icon */}
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg ${
                    booking.tripType === "ARRIVAL"
                      ? "bg-blue-100"
                      : booking.tripType === "DEPARTURE"
                      ? "bg-orange-100"
                      : "bg-zinc-100"
                  }`}
                >
                  <Plane
                    size={24}
                    className={
                      booking.tripType === "ARRIVAL"
                        ? "rotate-45 text-blue-600"
                        : booking.tripType === "DEPARTURE"
                        ? "-rotate-45 text-orange-600"
                        : "text-zinc-600"
                    }
                  />
                </div>

                {/* Main Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-900">
                      {booking.flightNumber || "No flight"}
                    </span>
                    <span className="text-zinc-400">•</span>
                    <span className="text-sm text-zinc-600">
                      {format(new Date(booking.pickupAt), "d MMM, HH:mm")}
                    </span>
                    <span className="text-zinc-400">•</span>
                    <span className="text-sm text-zinc-600">
                      {booking.passengers} pax
                    </span>
                    {booking.operatorOrg && (
                      <>
                        <span className="text-zinc-400">•</span>
                        <span className="text-xs text-zinc-500">
                          {booking.operatorOrg.name}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="mt-1 text-sm text-zinc-500">
                    {booking.pickupLocation?.label} → {booking.dropoffLocation?.label}
                  </div>

                  {booking.passengerName && (
                    <div className="mt-1 text-xs text-zinc-400">
                      {booking.passengerName}
                    </div>
                  )}

                  {booking.assignments && booking.assignments.length > 0 && (
                    <div className="mt-2 text-xs text-zinc-500">
                      Assigned to: {booking.assignments[0].companyOrg.name}
                      {" - "}
                      <StatusBadge status={booking.assignments[0].companyResponse} size="sm" />
                    </div>
                  )}
                </div>

                {/* Badges */}
                <div className="flex items-center gap-2">
                  {booking.transportType && (
                    <StatusBadge status={booking.transportType} />
                  )}
                  <StatusBadge status={booking.status} />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {getStatusActions(booking)}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
