"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { apiGet, apiPost } from "@/lib/api";
import { PageHeader, Card, Button, FileUpload, StatusBadge, EmptyState } from "@/components/ui";
import { FileSpreadsheet, ArrowLeft, Trash2, Eye } from "lucide-react";

type Import = {
  id: string;
  filename: string;
  originalName: string;
  status: string;
  totalRows: number;
  processedRows: number;
  createdAt: string;
  tourOperatorOrg?: { name: string };
  _count?: { entries: number };
};

export default function ImportsPage() {
  const router = useRouter();
  const [imports, setImports] = useState<Import[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    loadImports();
  }, []);

  const loadImports = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/imports");
      setImports(data);
    } catch (error) {
      console.error("Failed to load imports:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const profile = JSON.parse(localStorage.getItem("ltm_dev_profile") || "{}");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000"}/imports/upload`,
        {
          method: "POST",
          headers: {
            "x-dev-user-id": profile.userId || "",
            "x-dev-org-id": profile.orgId || "",
            "x-dev-org-type": profile.orgType || "",
            "x-dev-roles": profile.roles?.join(",") || "",
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      router.push(`/admin/imports/${data.importId}`);
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Flight Log Imports"
        description="Upload and manage flight logs from tour operators"
        actions={
          <Link href="/admin">
            <Button variant="ghost">
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>
          </Link>
        }
      />

      {/* Upload Card */}
      <Card className="mb-6">
        <h3 className="mb-4 font-semibold text-zinc-900">Upload New File</h3>
        <FileUpload
          onFileSelect={handleFileSelect}
          selectedFile={selectedFile}
          onClear={() => setSelectedFile(null)}
        />
        {selectedFile && (
          <div className="mt-4 flex justify-end">
            <Button onClick={handleUpload} disabled={uploading}>
              {uploading ? "Uploading..." : "Continue to Mapping"}
            </Button>
          </div>
        )}
      </Card>

      {/* Import History */}
      <Card>
        <h3 className="mb-4 font-semibold text-zinc-900">Import History</h3>

        {loading ? (
          <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
        ) : imports.length === 0 ? (
          <EmptyState
            icon={<FileSpreadsheet size={24} />}
            title="No imports yet"
            description="Upload a flight log file to get started"
          />
        ) : (
          <div className="space-y-2">
            {imports.map((imp) => (
              <div
                key={imp.id}
                className="flex items-center gap-4 rounded-lg border p-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100">
                  <FileSpreadsheet size={20} className="text-zinc-600" />
                </div>

                <div className="flex-1">
                  <div className="font-medium text-zinc-900">{imp.originalName}</div>
                  <div className="text-sm text-zinc-500">
                    {imp.totalRows} rows • {format(new Date(imp.createdAt), "d MMM yyyy, HH:mm")}
                    {imp.tourOperatorOrg && ` • ${imp.tourOperatorOrg.name}`}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge status={imp.status} />
                  <Link href={`/admin/imports/${imp.id}`}>
                    <Button variant="ghost" size="sm">
                      <Eye size={16} />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
