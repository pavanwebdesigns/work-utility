"use client";

import { useCallback, useRef, useState } from "react";
import {
  Download,
  FileDown,
  Loader2,
  SlidersHorizontal,
  Upload,
  UploadCloud,
  X,
} from "lucide-react";
import {
  calcSavingsPercent,
  compressPDF,
  downloadBlob,
  formatFileSize,
} from "@/lib/pdf-api";

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const PRESETS = {
  light: { label: "Light", desc: "Best quality", quality: 25 },
  recommended: { label: "Recommended", desc: "Balanced", quality: 50 },
  strong: { label: "Strong", desc: "Smaller size", quality: 80 },
} as const;

type PresetKey = keyof typeof PRESETS;

const howItWorksSteps = [
  {
    step: "01",
    icon: Upload,
    title: "Upload",
    description: "Select or drop your PDF file",
  },
  {
    step: "02",
    icon: SlidersHorizontal,
    title: "Choose Compression",
    description: "Pick Light, Recommended, or Strong",
  },
  {
    step: "03",
    icon: Download,
    title: "Download",
    description: "Get your compressed file instantly",
  },
];

function isPdfFile(file: File) {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export default function PdfCompressPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<PresetKey>("recommended");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<{
    originalSize: number;
    compressedSize: number;
    alreadyOptimized: boolean;
    presetLabel: string;
    blob: Blob;
    downloadName: string;
  } | null>(null);

  const handleFile = useCallback((selected: File) => {
    if (!isPdfFile(selected)) {
      setError("Please select a valid PDF file.");
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setError("PDF must be 50MB or smaller.");
      return;
    }

    setFile(selected);
    setResult(null);
    setError(null);
  }, []);

  const handleClear = () => {
    setFile(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleCompress = async () => {
    if (!file) return;

    setIsProcessing(true);
    setResult(null);
    setError(null);

    try {
      const stats = await compressPDF(file, PRESETS[preset].quality);
      setResult(stats);
    } catch (err) {
      console.error("PDF compression failed:", err);
      setError(
        err instanceof Error ? err.message : "Compression failed. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadAnyway = () => {
    if (!result) return;
    downloadBlob(result.blob, result.downloadName, "pdf-compress");
  };

  const savingsPercent = result
    ? calcSavingsPercent(result.originalSize, result.compressedSize)
    : 0;

  return (
    <>
<div className="mx-auto max-w-2xl">
            

            <div className="mt-10 space-y-6">
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                aria-label="Upload PDF file"
                className="hidden"
                onChange={(e) => {
                  const selected = e.target.files?.[0];
                  if (selected) handleFile(selected);
                  e.target.value = "";
                }}
              />

              {!file && (
                <button
                  type="button"
                  aria-label="File upload area"
                  onClick={() => inputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) handleFile(dropped);
                  }}
                  className={`flex min-h-[160px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-surface-card p-12 transition-colors sm:min-h-[200px] ${
                    isDragging
                      ? "border-tool-pdf"
                      : "border-tool-pdf/30 hover:border-tool-pdf"
                  }`}
                >
                  <UploadCloud className="mb-4 h-10 w-10 text-content-muted" />
                  <p className="font-medium text-content-primary">Drop your PDF here</p>
                  <p className="mt-1 text-sm text-content-secondary">
                    or click to browse — max 50MB
                  </p>
                </button>
              )}

              {file && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-xl border border-surface-border bg-surface-card p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tool-pdf/10">
                      <FileDown className="h-5 w-5 text-tool-pdf" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-content-primary">
                        {file.name}
                      </p>
                      <p className="text-xs text-content-secondary">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-tool-pdf transition-colors hover:bg-tool-pdf/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <p className="mb-3 text-sm font-medium text-content-primary">
                      Compression level
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {(Object.keys(PRESETS) as PresetKey[]).map((key) => {
                        const option = PRESETS[key];
                        const isSelected = preset === key;

                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setPreset(key)}
                            className={`rounded-xl border px-3 py-3 text-center transition-colors ${
                              isSelected
                                ? "border-tool-pdf bg-tool-pdf/10 text-tool-pdf"
                                : "border-surface-border bg-surface-card text-content-secondary hover:border-tool-pdf/40"
                            }`}
                          >
                            <span className="block text-sm font-semibold">
                              {option.label}
                              {isSelected ? " ✓" : ""}
                            </span>
                            <span className="mt-1 block text-xs opacity-80">
                              {option.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCompress}
                    disabled={isProcessing}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-tool-pdf px-4 py-4 text-base font-semibold text-white transition-colors hover:bg-[#DC2626] disabled:opacity-70"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Compressing... please wait
                      </>
                    ) : (
                      "Compress PDF"
                    )}
                  </button>
                </div>
              )}

              {result && (
                <div className="space-y-4">
                  {result.alreadyOptimized ? (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                      <p className="text-center text-sm font-medium text-amber-700">
                        Already well optimized
                      </p>
                      <p className="mt-3 text-center text-sm leading-relaxed text-content-secondary">
                        Your PDF is already well optimized — compressing further
                        would reduce quality without saving space.
                      </p>
                      <button
                        type="button"
                        onClick={handleDownloadAnyway}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-tool-pdf bg-surface-card px-4 py-3 text-sm font-semibold text-tool-pdf transition-colors hover:bg-tool-pdf/5"
                      >
                        <Download className="h-4 w-4" />
                        Download anyway
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-tool-convert/30 bg-tool-convert/5 p-4">
                      <p className="text-center text-sm font-medium text-tool-convert">
                        ✅ Compression complete!
                      </p>
                      <p className="mt-2 text-center text-sm text-content-secondary">
                        Compressed with {result.presetLabel} settings
                      </p>
                      <div className="mt-3 space-y-1 text-center text-sm text-content-secondary">
                        <p>
                          Original:{" "}
                          <span className="font-medium text-content-primary">
                            {formatFileSize(result.originalSize)}
                          </span>
                        </p>
                        <p>
                          Compressed:{" "}
                          <span className="font-medium text-content-primary">
                            {formatFileSize(result.compressedSize)}
                          </span>
                        </p>
                        <p>
                          You saved:{" "}
                          <span className="font-medium text-tool-convert">
                            {savingsPercent}%
                          </span>
                        </p>
                      </div>
                    </div>
                  )}

                  {!result.alreadyOptimized &&
                    savingsPercent > 85 &&
                    result.presetLabel === "Strong" && (
                    <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/5 px-4 py-3 text-sm leading-relaxed text-content-secondary">
                      <p className="font-medium text-brand-blue">
                        💡 Strong compression applied.
                      </p>
                      <p className="mt-2">
                        Image-heavy PDFs compress more aggressively. Please open
                        the downloaded file to check readability.
                      </p>
                    </div>
                  )}

                  {!result.alreadyOptimized &&
                    result.compressedSize < 100 * 1024 && (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm leading-relaxed text-content-secondary">
                      <p className="font-medium text-amber-400">
                        ⚠️ High compression applied.
                      </p>
                      <p className="mt-2">
                        Please open the downloaded file to verify readability
                        before using for official submissions.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-tool-pdf bg-tool-pdf/5 px-4 py-3 text-center text-sm text-tool-pdf">
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="mt-16">
            <h2 className="mb-6 text-center text-lg font-semibold text-content-primary">
              How It Works
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {howItWorksSteps.map((step) => (
                <div
                  key={step.title}
                  className="rounded-xl border border-surface-border bg-surface-card p-5"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-tool-pdf/10">
                    <step.icon className="h-5 w-5 text-tool-pdf" />
                  </div>
                  <p className="text-2xl font-bold text-content-muted/40">
                    {step.step}
                  </p>
                  <p className="mt-1 font-semibold text-content-primary">
                    {step.title}
                  </p>
                  <p className="mt-1 text-sm text-content-secondary">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
    </>
  );
}

