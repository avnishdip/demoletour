"use client";

import { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { PageHeader, Card, Button, StatusBadge, EmptyState, Modal, Input, Select } from "@/components/ui";
import { Truck, Plus, Car, Bus } from "lucide-react";

type Vehicle = {
  id: string;
  type: string;
  seats: number;
  luggageCapacity?: number;
  plateNo?: string;
};

const VEHICLE_TYPE_OPTIONS = [
  { value: "SEDAN", label: "Sedan" },
  { value: "SUV", label: "SUV" },
  { value: "VAN", label: "Van" },
  { value: "MINIBUS", label: "Minibus" },
  { value: "BUS", label: "Bus" },
];

const getVehicleIcon = (type: string) => {
  switch (type) {
    case "BUS":
    case "MINIBUS":
      return <Bus size={24} />;
    case "SEDAN":
    case "SUV":
      return <Car size={24} />;
    default:
      return <Truck size={24} />;
  }
};

export default function CompanyFleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    type: "SEDAN",
    seats: "4",
    luggageCapacity: "2",
    plateNo: "",
  });

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/fleet/vehicles");
      setVehicles(data);
    } catch (error) {
      console.error("Failed to load vehicles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async () => {
    try {
      await apiPost("/fleet/vehicles", {
        type: newVehicle.type,
        seats: parseInt(newVehicle.seats, 10),
        luggageCapacity: parseInt(newVehicle.luggageCapacity, 10),
        plateNo: newVehicle.plateNo || undefined,
      });
      setShowAddModal(false);
      setNewVehicle({ type: "SEDAN", seats: "4", luggageCapacity: "2", plateNo: "" });
      loadVehicles();
    } catch (error) {
      console.error("Failed to add vehicle:", error);
      alert("Failed to add vehicle");
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Fleet"
        description="Manage your vehicles"
        actions={
          <Button onClick={() => setShowAddModal(true)}>
            <Plus size={16} className="mr-2" />
            Add Vehicle
          </Button>
        }
      />

      <Card>
        {loading ? (
          <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
        ) : vehicles.length === 0 ? (
          <EmptyState
            icon={<Truck size={24} />}
            title="No vehicles"
            description="Add your first vehicle to your fleet"
            action={
              <Button onClick={() => setShowAddModal(true)}>
                <Plus size={16} className="mr-2" />
                Add Vehicle
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex items-center gap-4 rounded-lg border p-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600">
                  {getVehicleIcon(vehicle.type)}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-900">
                      {vehicle.plateNo || "No Plate"}
                    </span>
                    <StatusBadge status={vehicle.type} size="sm" />
                  </div>
                  <div className="mt-1 text-sm text-zinc-500">
                    {vehicle.seats} seats
                    {vehicle.luggageCapacity && ` • ${vehicle.luggageCapacity} luggage`}
                  </div>
                </div>

                <StatusBadge status="AVAILABLE" />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add Vehicle Modal */}
      <Modal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        title="Add Vehicle"
        description="Add a new vehicle to your fleet"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700">
              Vehicle Type
            </label>
            <Select
              value={newVehicle.type}
              onChange={(v) => setNewVehicle((prev) => ({ ...prev, type: v }))}
              options={VEHICLE_TYPE_OPTIONS}
            />
          </div>

          <Input
            label="Plate Number"
            placeholder="e.g. ABC-1234"
            value={newVehicle.plateNo}
            onChange={(e) =>
              setNewVehicle((prev) => ({ ...prev, plateNo: e.target.value }))
            }
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Seats"
              type="number"
              min="1"
              value={newVehicle.seats}
              onChange={(e) =>
                setNewVehicle((prev) => ({ ...prev, seats: e.target.value }))
              }
            />
            <Input
              label="Luggage Capacity"
              type="number"
              min="0"
              value={newVehicle.luggageCapacity}
              onChange={(e) =>
                setNewVehicle((prev) => ({
                  ...prev,
                  luggageCapacity: e.target.value,
                }))
              }
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddVehicle}>Add Vehicle</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
