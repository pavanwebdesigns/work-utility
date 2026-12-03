"use client";

import { useCallback, useRef, useState } from "react";
import {
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Upload,
  UploadCloud,
  X,
} from "lucide-react";
import {
  convertToWord,
  formatFileSize,
  type PdfToWordMode,
} from "@/lib/pdf-api";

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const howItWorksSteps = [
  {
    step: "01",
    icon: Upload,
    title: "Upload",
    description: "Select your PDF file",
  },
  {
    step: "02",
    icon: RefreshCw,
    title: "Convert",
    description: "We extract text and structure",
  },
  {
    step: "03",
    icon: Download,
    title: "Download",
    description: "Get your editable .docx file",
  },
];

function isPdfFile(file: File) {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export default function PdfToWordPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<PdfToWordMode>("layout");
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [conversionNote, setConversionNote] = useState<string | null>(null);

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
    setSuccess(false);
    setError(null);
    setConversionNote(null);
  }, []);

  const handleClear = () => {
    setFile(null);
    setSuccess(false);
    setError(null);
    setConversionNote(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleConvert = async () => {
    if (!file) return;

    setIsProcessing(true);
    setSuccess(false);
    setError(null);
    setConversionNote(null);

    try {
      const result = await convertToWord(file, mode);
      setSuccess(true);
      if (result.scanned) {
        setConversionNote(
          "This looks like a scanned PDF. Text can't be edited without OCR — images are kept."
        );
      } else if (result.method === "fallback" || result.method === "text") {
        setConversionNote(
          result.method === "text"
            ? null
            : "Complex layout — converted as plain text."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Conversion failed. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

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
                      ? "border-brand-blue"
                      : "border-brand-blue/30 hover:border-brand-blue"
                  }`}
                >
                  <UploadCloud className="mb-4 h-10 w-10 text-content-muted" />
                  <p className="font-medium text-content-primary">
                    Drop your PDF here
                  </p>
                  <p className="mt-1 text-sm text-content-secondary">
                    or click to browse — max 50MB
                  </p>
                </button>
              )}

              {file && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-xl border border-surface-border bg-surface-card p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-blue/10">
                      <FileText className="h-5 w-5 text-brand-blue" />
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
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-brand-blue transition-colors hover:bg-brand-blue/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-content-primary">
                      Conversion mode
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setMode("layout")}
                        className={`rounded-xl border px-3 py-3 text-left transition-colors ${
                          mode === "layout"
                            ? "border-brand-blue bg-brand-blue/10 text-brand-blue"
                            : "border-surface-border bg-surface-card text-content-secondary hover:border-brand-blue/40"
                        }`}
                      >
                        <span className="block text-sm font-semibold">
                          Keep layout (recommended)
                        </span>
                        <span className="mt-1 block text-xs opacity-80">
                          Closest visual match
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("text")}
                        className={`rounded-xl border px-3 py-3 text-left transition-colors ${
                          mode === "text"
                            ? "border-brand-blue bg-brand-blue/10 text-brand-blue"
                            : "border-surface-border bg-surface-card text-content-secondary hover:border-brand-blue/40"
                        }`}
                      >
                        <span className="block text-sm font-semibold">
                          Editable text only
                        </span>
                        <span className="mt-1 block text-xs opacity-80">
                          Plain paragraphs
                        </span>
                      </button>
                    </div>
                  </div>

                  <p className="text-center text-xs text-content-muted">
                    Large files may take longer
                  </p>

                  <button
                    type="button"
                    onClick={handleConvert}
                    disabled={isProcessing}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-4 text-base font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-70"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Converting... please wait
                      </>
                    ) : (
                      "Convert to Word"
                    )}
                  </button>
                </div>
              )}

              {success && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-tool-convert/30 bg-tool-convert/5 px-4 py-3 text-center text-sm text-tool-convert">
                    ✅ Conversion complete! Downloading...
                  </div>
                  {conversionNote && (
                    <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/5 px-4 py-3 text-center text-sm text-content-secondary">
                      {conversionNote}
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
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-blue/10">
                    <step.icon className="h-5 w-5 text-brand-blue" />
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

