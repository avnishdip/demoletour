"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { apiGet, apiPost } from "@/lib/api";
import { PageHeader, Card, Button, Select, StatusBadge, Input } from "@/components/ui";
import { ArrowLeft, ArrowRight, Check, AlertCircle } from "lucide-react";

type Import = {
  id: string;
  filename: string;
  originalName: string;
  status: string;
  totalRows: number;
  processedRows: number;
  columnMapping: Record<string, string> | null;
  entries: Entry[];
  tourOperatorOrg?: { name: string };
};

type Entry = {
  id: string;
  rowNumber: number;
  flightNumber?: string;
  scheduledTime?: string;
  passengerName?: string;
  passengerCount: number;
  destination?: string;
  tripType?: string;
  isProcessed: boolean;
  errorMessage?: string;
};

type ColumnMapping = {
  flightNumber?: string;
  scheduledTime?: string;
  passengerName?: string;
  passengerCount?: string;
  destination?: string;
  tripType?: string;
  date?: string;
};

const FIELD_OPTIONS = [
  { value: "", label: "-- Skip --" },
  { value: "flightNumber", label: "Flight Number" },
  { value: "scheduledTime", label: "Time" },
  { value: "date", label: "Date" },
  { value: "passengerName", label: "Passenger Name" },
  { value: "passengerCount", label: "Pax Count" },
  { value: "destination", label: "Destination" },
  { value: "tripType", label: "Trip Type (Arr/Dep)" },
];

const TRIP_TYPE_OPTIONS = [
  { value: "", label: "Auto-detect" },
  { value: "ARRIVAL", label: "All Arrivals" },
  { value: "DEPARTURE", label: "All Departures" },
];

export default function ImportDetailPage() {
  const params = useParams();
  const router = useRouter();
  const importId = params.id as string;

  const [importData, setImportData] = useState<Import | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<"mapping" | "preview" | "confirm">("mapping");

  // Mapping state
  const [availableColumns, setAvailableColumns] = useState<string[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [defaultTripType, setDefaultTripType] = useState("");

  // Preview state
  const [previewData, setPreviewData] = useState<Entry[]>([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadImport();
  }, [importId]);

  const loadImport = async () => {
    setLoading(true);
    try {
      const data = await apiGet(`/imports/${importId}`);
      setImportData(data);

      if (data.status === "CONFIRMED") {
        setStep("confirm");
      } else if (data.entries?.length > 0) {
        setPreviewData(data.entries);
        setStep("preview");
      } else if (data.columnMapping) {
        setMapping(data.columnMapping);
        setStep("preview");
      }

      // Extract columns from first entry's raw data if available
      if (data.entries?.[0]?.rawData) {
        setAvailableColumns(Object.keys(data.entries[0].rawData));
      }
    } catch (error) {
      console.error("Failed to load import:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMappingChange = (field: string, column: string) => {
    setMapping((prev) => ({
      ...prev,
      [field]: column || undefined,
    }));
  };

  const handleSaveMapping = async () => {
    setProcessing(true);
    try {
      await apiPost(`/imports/${importId}/mapping`, {
        mapping,
        defaultTripType: defaultTripType || undefined,
      });

      // Need to re-upload file for processing
      // For now, just move to preview with entries
      await loadImport();
      setStep("preview");
    } catch (error) {
      console.error("Failed to save mapping:", error);
      alert("Failed to save column mapping");
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirm = async () => {
    setProcessing(true);
    try {
      const result = await apiPost(`/imports/${importId}/confirm`, {});
      alert(`Created ${result.createdBookings} bookings`);
      router.push("/admin");
    } catch (error) {
      console.error("Failed to confirm import:", error);
      alert("Failed to create bookings");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="text-sm text-zinc-500">Loading...</div>
      </div>
    );
  }

  if (!importData) {
    return (
      <div className="p-6">
        <div className="text-center text-zinc-500">Import not found</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <PageHeader
        title={importData.originalName}
        description={`${importData.totalRows} rows • Status: ${importData.status}`}
        actions={
          <Link href="/admin/imports">
            <Button variant="ghost">
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>
          </Link>
        }
      />

      {/* Steps indicator */}
      <div className="mb-6 flex items-center gap-4">
        <div
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
            step === "mapping" ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600"
          }`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">1</span>
          Map Columns
        </div>
        <ArrowRight size={16} className="text-zinc-300" />
        <div
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
            step === "preview" ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600"
          }`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">2</span>
          Preview
        </div>
        <ArrowRight size={16} className="text-zinc-300" />
        <div
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
            step === "confirm" ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600"
          }`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">3</span>
          Confirm
        </div>
      </div>

      {/* Step Content */}
      {step === "mapping" && (
        <Card>
          <h3 className="mb-4 font-semibold text-zinc-900">Column Mapping</h3>
          <p className="mb-6 text-sm text-zinc-500">
            Map your file columns to the system fields. You can skip columns that don&apos;t apply.
          </p>

          {availableColumns.length === 0 ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <AlertCircle size={16} className="mr-2 inline" />
              No columns detected. Please re-upload the file.
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {availableColumns.map((col) => (
                  <div key={col} className="flex items-center gap-3">
                    <div className="w-32 truncate text-sm font-medium text-zinc-700">
                      {col}
                    </div>
                    <ArrowRight size={16} className="text-zinc-300" />
                    <Select
                      value={
                        Object.entries(mapping).find(([, v]) => v === col)?.[0] || ""
                      }
                      onChange={(field) => {
                        // Clear previous mapping for this field
                        const newMapping = { ...mapping };
                        Object.keys(newMapping).forEach((key) => {
                          if (newMapping[key as keyof ColumnMapping] === col) {
                            delete newMapping[key as keyof ColumnMapping];
                          }
                        });
                        if (field) {
                          newMapping[field as keyof ColumnMapping] = col;
                        }
                        setMapping(newMapping);
                      }}
                      options={FIELD_OPTIONS}
                      className="flex-1"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t pt-6">
                <h4 className="mb-3 text-sm font-medium text-zinc-700">Default Trip Type</h4>
                <Select
                  value={defaultTripType}
                  onChange={setDefaultTripType}
                  options={TRIP_TYPE_OPTIONS}
                  className="w-48"
                />
                <p className="mt-2 text-xs text-zinc-500">
                  Use this if your file doesn&apos;t have a trip type column
                </p>
              </div>

              <div className="mt-6 flex justify-end">
                <Button onClick={handleSaveMapping} disabled={processing}>
                  {processing ? "Saving..." : "Save & Preview"}
                </Button>
              </div>
            </>
          )}
        </Card>
      )}

      {step === "preview" && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">
              Preview ({previewData.length} entries)
            </h3>
            <Button variant="secondary" onClick={() => setStep("mapping")}>
              Edit Mapping
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium text-zinc-500">#</th>
                  <th className="pb-3 font-medium text-zinc-500">Flight</th>
                  <th className="pb-3 font-medium text-zinc-500">Time</th>
                  <th className="pb-3 font-medium text-zinc-500">Passenger</th>
                  <th className="pb-3 font-medium text-zinc-500">Pax</th>
                  <th className="pb-3 font-medium text-zinc-500">Destination</th>
                  <th className="pb-3 font-medium text-zinc-500">Type</th>
                </tr>
              </thead>
              <tbody>
                {previewData.slice(0, 20).map((entry) => (
                  <tr key={entry.id} className="border-b">
                    <td className="py-2 text-zinc-400">{entry.rowNumber}</td>
                    <td className="py-2">{entry.flightNumber || "-"}</td>
                    <td className="py-2">
                      {entry.scheduledTime
                        ? format(new Date(entry.scheduledTime), "d MMM HH:mm")
                        : "-"}
                    </td>
                    <td className="py-2">{entry.passengerName || "-"}</td>
                    <td className="py-2">{entry.passengerCount}</td>
                    <td className="py-2">{entry.destination || "-"}</td>
                    <td className="py-2">
                      {entry.tripType && <StatusBadge status={entry.tripType} size="sm" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {previewData.length > 20 && (
            <p className="mt-4 text-center text-sm text-zinc-500">
              Showing first 20 of {previewData.length} entries
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => router.push("/admin/imports")}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={processing}>
              {processing ? "Creating..." : "Create Bookings"}
            </Button>
          </div>
        </Card>
      )}

      {step === "confirm" && (
        <Card>
          <div className="py-8 text-center">
            <Check size={48} className="mx-auto mb-4 text-emerald-500" />
            <h3 className="text-lg font-semibold text-zinc-900">Import Complete</h3>
            <p className="mt-2 text-sm text-zinc-500">
              {importData.processedRows} bookings have been created from this import.
            </p>
            <div className="mt-6">
              <Link href="/admin">
                <Button>Go to Dashboard</Button>
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
