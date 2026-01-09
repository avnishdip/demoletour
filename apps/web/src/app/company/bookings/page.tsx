"use client";

import { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Booking = any;

export default function CompanyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const refresh = () => apiGet("/bookings").then(setBookings);

  useEffect(() => {
    refresh();
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-xl font-semibold">Vehicle Company — Bookings</h1>
      <div className="grid gap-3">
        {bookings.map((b) => (
          <Card key={b.id} title={`${b.status} • ${new Date(b.pickupAt).toLocaleString()}`}>
            <div className="mb-3 text-sm text-zinc-700">
              {b.pickupLocation?.label} → {b.dropoffLocation?.label} • {b.passengers} pax • {b.vehicleTypeRequested}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={async () => {
                  await apiPost(`/bookings/${b.id}/respond`, { response: "ACCEPT" });
                  refresh();
                }}
              >
                Accept
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  await apiPost(`/bookings/${b.id}/respond`, { response: "DECLINE", reason: "Unavailable" });
                  refresh();
                }}
              >
                Decline
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  await apiPost(`/bookings/${b.id}/status`, { status: "EN_ROUTE" });
                  refresh();
                }}
              >
                En route
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  await apiPost(`/bookings/${b.id}/status`, { status: "PICKED_UP" });
                  refresh();
                }}
              >
                Picked up
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  await apiPost(`/bookings/${b.id}/status`, { status: "COMPLETED" });
                  refresh();
                }}
              >
                Completed
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

