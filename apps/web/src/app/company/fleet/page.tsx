"use client";

import { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Vehicle = any;

export default function CompanyFleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const refresh = () => apiGet("/fleet/vehicles").then(setVehicles);

  useEffect(() => {
    refresh();
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-xl font-semibold">Vehicle Company — Fleet</h1>
      <div className="mb-4">
        <Button
          onClick={async () => {
            await apiPost("/fleet/vehicles", {
              companyOrgId: "org_company_demo",
              type: "VAN",
              seats: 7,
              luggageCapacity: 6,
              plateNo: `DEMO-${Math.floor(Math.random() * 9000 + 1000)}`
            });
            refresh();
          }}
        >
          Add demo vehicle
        </Button>
      </div>
      <div className="grid gap-3">
        {vehicles.map((v) => (
          <Card key={v.id} title={`${v.type} • ${v.seats} seats`}>
            <div className="text-sm text-zinc-700">
              {v.plateNo ?? "No plate"} • luggage {v.luggageCapacity ?? 0}
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

