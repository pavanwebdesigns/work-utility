"use client";

import { sendGAEvent } from "@next/third-parties/google";

type ToolEvent =
  | "tool_start"
  | "tool_success"
  | "download"
  | "tool_error";

function emit(event: ToolEvent, toolSlug: string) {
  if (!toolSlug) return;
  try {
    sendGAEvent("event", event, { tool_slug: toolSlug });
  } catch {
    // Analytics must never break the tool.
  }
}

const successOnce = new Set<string>();

export function trackToolStart(toolSlug: string) {
  emit("tool_start", toolSlug);
}

export function trackToolSuccess(toolSlug: string) {
  emit("tool_success", toolSlug);
}

/** Fire tool_success at most once per slug per page session (calculators). */
export function trackToolSuccessOnce(toolSlug: string) {
  if (!toolSlug || successOnce.has(toolSlug)) return;
  successOnce.add(toolSlug);
  trackToolSuccess(toolSlug);
}

export function trackToolDownload(toolSlug: string) {
  emit("download", toolSlug);
}

export function trackToolError(toolSlug: string) {
  emit("tool_error", toolSlug);
}
