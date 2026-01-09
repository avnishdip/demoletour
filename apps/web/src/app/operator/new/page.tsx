"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiPost } from "@/lib/api";

export default function OperatorNewBookingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    pickupLabel: "SSR Airport",
    dropoffLabel: "Hotel (North)",
    pickupAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    passengers: 2,
    vehicleTypeRequested: "SEDAN"
  });

  return (
    <main className="mx-auto max-w-xl p-6">
      <Card title="New booking request">
        <div className="grid gap-3 text-sm">
          <label className="grid gap-1">
            <span className="text-zinc-600">Pickup</span>
            <input
              className="rounded-md border bg-white px-3 py-2"
              value={form.pickupLabel}
              onChange={(e) => setForm((f) => ({ ...f, pickupLabel: e.target.value }))}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-zinc-600">Dropoff</span>
            <input
              className="rounded-md border bg-white px-3 py-2"
              value={form.dropoffLabel}
              onChange={(e) => setForm((f) => ({ ...f, dropoffLabel: e.target.value }))}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-zinc-600">Pickup time (ISO)</span>
            <input
              className="rounded-md border bg-white px-3 py-2"
              value={form.pickupAt}
              onChange={(e) => setForm((f) => ({ ...f, pickupAt: e.target.value }))}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-zinc-600">Passengers</span>
            <input
              type="number"
              className="rounded-md border bg-white px-3 py-2"
              value={form.passengers}
              onChange={(e) => setForm((f) => ({ ...f, passengers: Number(e.target.value) }))}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-zinc-600">Vehicle type</span>
            <select
              className="rounded-md border bg-white px-3 py-2"
              value={form.vehicleTypeRequested}
              onChange={(e) => setForm((f) => ({ ...f, vehicleTypeRequested: e.target.value }))}
            >
              {["SEDAN", "SUV", "VAN", "MINIBUS", "BUS"].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <div className="pt-2">
            <Button
              onClick={async () => {
                await apiPost("/bookings", form);
                router.push("/operator/bookings");
              }}
            >
              Submit request
            </Button>
          </div>
        </div>
      </Card>
    </main>
  );
}

