"use client";

import { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Booking = any;

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  const refresh = () => apiGet("/bookings").then(setBookings);

  useEffect(() => {
    refresh();
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-xl font-semibold">Admin — Bookings queue</h1>
      <div className="grid gap-3">
        {bookings.map((b) => (
          <Card key={b.id} title={`${b.status} • ${new Date(b.pickupAt).toLocaleString()}`}>
            <div className="mb-3 text-sm text-zinc-700">
              {b.pickupLocation?.label} → {b.dropoffLocation?.label} • {b.passengers} pax • {b.vehicleTypeRequested}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={async () => {
                  await apiPost(`/bookings/${b.id}/approve`, {});
                  refresh();
                }}
              >
                Approve
              </Button>
              <Button
                onClick={async () => {
                  await apiPost(`/bookings/${b.id}/assign`, { companyOrgId: "org_company_demo", vehicleId: "veh_demo_1" });
                  refresh();
                }}
              >
                Assign demo company
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

