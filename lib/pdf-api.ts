"use client";

import {
  trackToolDownload,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from "@/lib/tool-analytics";

function getPdfApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_PDF_API_URL;
  if (!baseUrl) {
    throw new Error("PDF API is not configured");
  }
  return baseUrl.replace(/\/$/, "");
}

/** Replace a trailing .pdf (any case), or append if the name has no .pdf ending. */
export function replacePdfExtension(name: string, replacement: string): string {
  if (/\.pdf$/i.test(name)) {
    return name.replace(/\.pdf$/i, replacement);
  }
  return `${name}${replacement}`;
}

function looksLikeTraceback(detail: string): boolean {
  return (
    /traceback \(most recent call last\)/i.test(detail) ||
    /\n\s*File "/.test(detail) ||
    detail.includes("| Traceback") ||
    detail.length > 400
  );
}

/** Map API failures to short, user-facing copy. Never surface tracebacks. */
export async function friendlyPdfApiError(
  response: Response,
  fallback: string
): Promise<string> {
  let detail = "";
  try {
    const error = await response.json();
    if (typeof error.detail === "string") {
      detail = error.detail;
    } else if (Array.isArray(error.detail)) {
      detail = error.detail
        .map((d: { msg?: string }) => d.msg)
        .filter(Boolean)
        .join("; ");
    }
  } catch {
    // ignore JSON parse errors
  }

  if (detail && looksLikeTraceback(detail)) {
    detail = "";
  }

  if (response.status === 413) {
    return "This file is too large. Try a smaller PDF.";
  }

  if (response.status === 400) {
    if (/password-protected/i.test(detail)) {
      return detail;
    }
    if (/incorrect password/i.test(detail)) {
      return "Incorrect password. Please try again.";
    }
    if (/only pdf|not a pdf|doesn't look like a pdf|accepted/i.test(detail)) {
      return "This file doesn't look like a PDF. Please upload a .pdf file.";
    }
    if (detail) return detail;
  }

  if (response.status >= 500) {
    return "Something went wrong on our server. Please try again in a moment.";
  }

  return detail || fallback;
}

export function downloadBlob(
  blob: Blob,
  filename: string,
  toolSlug?: string
) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  // Delay revoke so the browser can finish starting the download
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (toolSlug) {
    trackToolDownload(toolSlug);
  }
}

export type PdfToWordMode = "layout" | "text";

export async function convertToWord(
  file: File,
  mode: PdfToWordMode = "layout"
): Promise<{ method: string; scanned: boolean }> {
  const toolSlug = "pdf-to-word";
  trackToolStart(toolSlug);
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("mode", mode);

    const response = await fetch(`${getPdfApiBaseUrl()}/to-word`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(
        await friendlyPdfApiError(response, "Conversion failed. Please try again.")
      );
    }

    const method = response.headers.get("X-Conversion-Method") || "pdf2docx";
    const scanned = response.headers.get("X-Scanned-Pdf") === "1";
    const blob = await response.blob();
    trackToolSuccess(toolSlug);
    downloadBlob(blob, replacePdfExtension(file.name, ".docx"), toolSlug);
    return { method, scanned };
  } catch (error) {
    trackToolError(toolSlug);
    throw error;
  }
}

export async function convertToJPG(file: File, allPages: boolean): Promise<void> {
  const toolSlug = "pdf-to-jpg";
  trackToolStart(toolSlug);
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("page", allPages ? "-1" : "0");
    formData.append("dpi", "150");

    const response = await fetch(`${getPdfApiBaseUrl()}/to-jpg`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(
        await friendlyPdfApiError(response, "Conversion failed. Please try again.")
      );
    }

    const blob = await response.blob();
    trackToolSuccess(toolSlug);
    downloadBlob(blob, replacePdfExtension(file.name, "_pages.zip"), toolSlug);
  } catch (error) {
    trackToolError(toolSlug);
    throw error;
  }
}

export async function unlockPDF(file: File, password: string): Promise<void> {
  const toolSlug = "pdf-unlock";
  trackToolStart(toolSlug);
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("password", password);

    const response = await fetch(`${getPdfApiBaseUrl()}/unlock`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(
        await friendlyPdfApiError(response, "Unlock failed. Please try again.")
      );
    }

    const blob = await response.blob();
    trackToolSuccess(toolSlug);
    downloadBlob(
      blob,
      replacePdfExtension(file.name, "_unlocked.pdf"),
      toolSlug
    );
  } catch (error) {
    trackToolError(toolSlug);
    throw error;
  }
}

function compressPresetLabel(preset: string | null): string {
  if (preset === "/ebook") return "Recommended";
  if (preset === "/screen" || preset === "/screen-extra") return "Strong";
  return "Light";
}

export async function compressPDF(
  file: File,
  quality: number
): Promise<{
  originalSize: number;
  compressedSize: number;
  alreadyOptimized: boolean;
  presetUsed: string;
  presetLabel: string;
  blob: Blob;
  downloadName: string;
}> {
  const toolSlug = "pdf-compress";
  trackToolStart(toolSlug);
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("quality", quality.toString());

    const response = await fetch(`${getPdfApiBaseUrl()}/compress`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(
        await friendlyPdfApiError(response, "Compression failed. Please try again.")
      );
    }

    const originalSize = parseInt(
      response.headers.get("X-Original-Size") || "0",
      10
    );
    const compressedSize = parseInt(
      response.headers.get("X-Compressed-Size") || "0",
      10
    );
    const alreadyOptimized =
      response.headers.get("X-Already-Optimized") === "1";
    const presetUsed =
      response.headers.get("X-Compress-Preset-Used") || "/ebook";
    const presetLabel = compressPresetLabel(presetUsed);
    const downloadName = replacePdfExtension(file.name, "_compressed.pdf");

    const blob = await response.blob();
    trackToolSuccess(toolSlug);

    // Do not auto-download when already optimized — UI offers "Download anyway"
    if (!alreadyOptimized) {
      downloadBlob(blob, downloadName, toolSlug);
    }

    return {
      originalSize,
      compressedSize,
      alreadyOptimized,
      presetUsed,
      presetLabel,
      blob,
      downloadName,
    };
  } catch (error) {
    trackToolError(toolSlug);
    throw error;
  }
}

export async function removeBackground(file: File): Promise<Blob> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${getPdfApiBaseUrl()}/api/bg-remove`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(
      await friendlyPdfApiError(
        response,
        "Background removal failed — try a different image"
      )
    );
  }

  return response.blob();
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export function calcSavingsPercent(
  originalSize: number,
  compressedSize: number
): number {
  if (originalSize <= 0) return 0;
  return Math.round(((originalSize - compressedSize) / originalSize) * 100);
}
