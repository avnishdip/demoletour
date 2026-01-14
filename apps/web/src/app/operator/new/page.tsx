"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiPost } from "@/lib/api";
import { PageHeader, Card, Button, Input, Select } from "@/components/ui";
import { ArrowLeft, Plane } from "lucide-react";

const VEHICLE_OPTIONS = [
  { value: "SEDAN", label: "Sedan (4 pax)" },
  { value: "SUV", label: "SUV (6 pax)" },
  { value: "VAN", label: "Van (8 pax)" },
  { value: "MINIBUS", label: "Minibus (12 pax)" },
  { value: "BUS", label: "Bus (20+ pax)" },
];

const TRIP_TYPE_OPTIONS = [
  { value: "ARRIVAL", label: "Arrival (Airport → Hotel)" },
  { value: "DEPARTURE", label: "Departure (Hotel → Airport)" },
  { value: "TRANSFER", label: "Transfer (Hotel → Hotel)" },
];

type FormData = {
  tripType: string;
  flightNumber: string;
  pickupDate: string;
  pickupTime: string;
  pickupLocation: string;
  dropoffLocation: string;
  passengers: string;
  vehicleType: string;
  passengerName: string;
  passengerContact: string;
  notes: string;
};

export default function NewBookingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormData>({
    tripType: "ARRIVAL",
    flightNumber: "",
    pickupDate: new Date().toISOString().split("T")[0],
    pickupTime: "09:00",
    pickupLocation: "SSR Airport",
    dropoffLocation: "",
    passengers: "2",
    vehicleType: "SEDAN",
    passengerName: "",
    passengerContact: "",
    notes: "",
  });

  const handleChange = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    // Auto-set pickup location based on trip type
    if (field === "tripType") {
      if (value === "ARRIVAL") {
        setForm((prev) => ({ ...prev, [field]: value, pickupLocation: "SSR Airport" }));
      } else if (value === "DEPARTURE") {
        setForm((prev) => ({ ...prev, [field]: value, dropoffLocation: "SSR Airport" }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const pickupAt = new Date(`${form.pickupDate}T${form.pickupTime}`).toISOString();

      await apiPost("/bookings", {
        pickupLocation: form.pickupLocation,
        dropoffLocation: form.dropoffLocation,
        pickupAt,
        passengers: parseInt(form.passengers, 10),
        vehicleTypeRequested: form.vehicleType,
        flightNumber: form.flightNumber || undefined,
        passengerName: form.passengerName || undefined,
        passengerContact: form.passengerContact || undefined,
        notes: form.notes || undefined,
      });

      router.push("/operator/bookings");
    } catch (error) {
      console.error("Failed to create booking:", error);
      alert("Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="New Booking"
        description="Create a new transfer request"
        actions={
          <Link href="/operator">
            <Button variant="ghost">
              <ArrowLeft size={16} className="mr-2" />
              Cancel
            </Button>
          </Link>
        }
      />

      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Trip Type */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Trip Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {TRIP_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleChange("tripType", opt.value)}
                  className={`flex flex-col items-center rounded-lg border p-4 transition-colors ${
                    form.tripType === opt.value
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                  }`}
                >
                  <Plane
                    size={24}
                    className={
                      opt.value === "ARRIVAL"
                        ? "rotate-45"
                        : opt.value === "DEPARTURE"
                        ? "-rotate-45"
                        : ""
                    }
                  />
                  <span className="mt-2 text-sm font-medium">{opt.label.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Flight Number */}
          <Input
            label="Flight Number"
            placeholder="e.g. MK 402"
            value={form.flightNumber}
            onChange={(e) => handleChange("flightNumber", e.target.value)}
          />

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Date"
              type="date"
              value={form.pickupDate}
              onChange={(e) => handleChange("pickupDate", e.target.value)}
            />
            <Input
              label="Time"
              type="time"
              value={form.pickupTime}
              onChange={(e) => handleChange("pickupTime", e.target.value)}
            />
          </div>

          {/* Locations */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Pickup Location"
              placeholder="e.g. SSR Airport"
              value={form.pickupLocation}
              onChange={(e) => handleChange("pickupLocation", e.target.value)}
            />
            <Input
              label="Dropoff Location"
              placeholder="e.g. Hotel Lux"
              value={form.dropoffLocation}
              onChange={(e) => handleChange("dropoffLocation", e.target.value)}
            />
          </div>

          {/* Passengers & Vehicle */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Passengers"
              type="number"
              min="1"
              value={form.passengers}
              onChange={(e) => handleChange("passengers", e.target.value)}
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                Vehicle Type
              </label>
              <Select
                value={form.vehicleType}
                onChange={(v) => handleChange("vehicleType", v)}
                options={VEHICLE_OPTIONS}
              />
            </div>
          </div>

          {/* Passenger Details */}
          <div className="border-t pt-6">
            <h3 className="mb-4 text-sm font-medium text-zinc-700">
              Passenger Details (Optional)
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Name"
                placeholder="Lead passenger name"
                value={form.passengerName}
                onChange={(e) => handleChange("passengerName", e.target.value)}
              />
              <Input
                label="Contact"
                placeholder="Phone or email"
                value={form.passengerContact}
                onChange={(e) => handleChange("passengerContact", e.target.value)}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700">
              Notes
            </label>
            <textarea
              className="flex w-full rounded-md border bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400"
              rows={3}
              placeholder="Special requests, luggage info, etc."
              value={form.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 border-t pt-6">
            <Link href="/operator">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Booking"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
