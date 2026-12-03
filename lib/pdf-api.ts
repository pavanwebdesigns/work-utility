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
  URL.revokeObjectURL(url);
  if (toolSlug) {
    trackToolDownload(toolSlug);
  }
}

export async function convertToWord(file: File): Promise<void> {
  const toolSlug = "pdf-to-word";
  trackToolStart(toolSlug);
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${getPdfApiBaseUrl()}/to-word`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Conversion failed");
    }

    const blob = await response.blob();
    trackToolSuccess(toolSlug);
    downloadBlob(blob, file.name.replace(".pdf", ".docx"), toolSlug);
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
      throw new Error("Conversion failed");
    }

    const blob = await response.blob();
    trackToolSuccess(toolSlug);
    downloadBlob(blob, file.name.replace(".pdf", "_pages.zip"), toolSlug);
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

    if (response.status === 400) {
      throw new Error("Incorrect password");
    }

    if (!response.ok) {
      throw new Error("Unlock failed");
    }

    const blob = await response.blob();
    trackToolSuccess(toolSlug);
    downloadBlob(blob, file.name.replace(".pdf", "_unlocked.pdf"), toolSlug);
  } catch (error) {
    trackToolError(toolSlug);
    throw error;
  }
}

export async function compressPDF(
  file: File,
  quality: number
): Promise<{ originalSize: number; compressedSize: number }> {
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
      let detail = "Compression failed";
      try {
        const error = await response.json();
        if (Array.isArray(error.detail)) {
          detail =
            error.detail
              .map((d: { msg?: string }) => d.msg)
              .filter(Boolean)
              .join("; ") || detail;
        } else if (typeof error.detail === "string") {
          detail = error.detail;
        }
      } catch {
        // ignore JSON parse errors
      }
      throw new Error(`${detail} (HTTP ${response.status})`);
    }

    const originalSize = parseInt(
      response.headers.get("X-Original-Size") || "0",
      10
    );
    const compressedSize = parseInt(
      response.headers.get("X-Compressed-Size") || "0",
      10
    );

    const blob = await response.blob();
    trackToolSuccess(toolSlug);
    downloadBlob(blob, file.name.replace(".pdf", "_compressed.pdf"), toolSlug);

    return { originalSize, compressedSize };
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
    let message = "Background removal failed — try a different image";
    try {
      const error = await response.json();
      if (typeof error.detail === "string") {
        message = error.detail;
      }
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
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
