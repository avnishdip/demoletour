"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, File, X } from "lucide-react";
import clsx from "clsx";

type FileUploadProps = {
  onFileSelect: (file: File) => void;
  selectedFile?: File | null;
  onClear?: () => void;
  accept?: Record<string, string[]>;
  className?: string;
};

export function FileUpload({
  onFileSelect,
  selectedFile,
  onClear,
  accept = {
    "text/csv": [".csv"],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    "application/vnd.ms-excel": [".xls"],
  },
  className,
}: FileUploadProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple: false,
  });

  if (selectedFile) {
    return (
      <div
        className={clsx(
          "flex items-center justify-between rounded-lg border bg-white p-4",
          className
        )}
      >
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-zinc-100 p-2">
            <File size={24} className="text-zinc-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-900">{selectedFile.name}</p>
            <p className="text-xs text-zinc-500">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
          </div>
        </div>
        {onClear && (
          <button
            onClick={onClear}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X size={20} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={clsx(
        "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors",
        isDragActive
          ? "border-zinc-400 bg-zinc-50"
          : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50",
        className
      )}
    >
      <input {...getInputProps()} />
      <Upload
        size={32}
        className={clsx(
          "mb-3",
          isDragActive ? "text-zinc-600" : "text-zinc-400"
        )}
      />
      <p className="text-sm font-medium text-zinc-900">
        {isDragActive ? "Drop the file here" : "Drop your file here"}
      </p>
      <p className="mt-1 text-xs text-zinc-500">or click to browse</p>
      <p className="mt-3 text-xs text-zinc-400">Supports CSV, XLS, XLSX</p>
    </div>
  );
}
