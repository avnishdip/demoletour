"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { apiGet } from "@/lib/api";
import { Card } from "@/components/ui/card";

type Booking = any;

export default function OperatorBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:4000";

  useEffect(() => {
    apiGet("/bookings").then(setBookings);
  }, []);

  const socket = useMemo(() => {
    const orgId = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("ltm_dev_profile") ?? "{}")?.orgId : null;
    return io(wsUrl, { path: "/ws", auth: { orgId } });
  }, [wsUrl]);

  useEffect(() => {
    socket.on("booking.updated", () => apiGet("/bookings").then(setBookings));
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Operator — Bookings</h1>
        <Link className="text-sm underline" href="/operator/new">
          New booking
        </Link>
      </div>

      <div className="grid gap-3">
        {bookings.map((b) => (
          <Card key={b.id} title={`${b.status} • ${new Date(b.pickupAt).toLocaleString()}`}>
            <div className="text-sm text-zinc-700">
              {b.pickupLocation?.label} → {b.dropoffLocation?.label} • {b.passengers} pax • {b.vehicleTypeRequested}
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

