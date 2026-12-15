import { CORE_POSTS, CORE_TOOLS, isIndexable } from "@/lib/index-policy";

/**
 * Closest core tool for common non-core related targets.
 * Used so indexable pages never point related links at noindex tools.
 */
export const NON_CORE_TOOL_TO_CORE: Record<string, string> = {
  "salary-hike-calculator": "ctc-calculator",
  "self-employment-tax": "w2-vs-1099-calculator",
  "freelancer-tax-calculator": "income-tax-calculator",
  "word-to-jpg": "word-to-pdf",
  "morse-code": "word-counter",
  "hash-generator": "password-generator",
  "random-number": "uuid-generator",
  "compound-interest": "sip-calculator",
  "days-between-dates": "age-calculator",
  "timezone-converter": "unit-converter",
  "cron-generator": "json-formatter",
  "jwt-decoder": "json-formatter",
  "html-entity": "json-formatter",
  base64: "json-formatter",
  "bmi-calculator": "age-calculator",
  stopwatch: "pomodoro-timer",
  "text-case-converter": "word-counter",
  "lorem-ipsum": "character-counter",
  "lta-calculator": "hra-calculator",
  "notice-period-calculator": "ctc-calculator",
  "professional-tax-calculator": "ctc-calculator",
  "advance-tax-calculator": "income-tax-calculator",
  "capital-gains-calculator": "income-tax-calculator",
  "nps-calculator": "ppf-calculator",
  "rd-calculator": "fd-calculator",
  "swp-calculator": "sip-calculator",
  "401k-vs-roth-ira": "401k-calculator",
  "leave-encashment-calculator": "gratuity-calculator",
  "bonus-calculator": "ctc-calculator",
  "esi-calculator": "epf-calculator",
  "pay-stub-generator": "paycheck-calculator",
  "hsa-calculator": "401k-calculator",
  "loan-eligibility": "emi-calculator",
  "discount-calculator": "percentage-calculator",
  "tip-calculator": "percentage-calculator",
  "inflation-calculator": "sip-calculator",
  "cagr-calculator": "sip-calculator",
  "ssy-calculator": "ppf-calculator",
  "hourly-to-salary": "paycheck-calculator",
  "gpa-calculator": "cgpa-to-percentage",
  "markdown-to-html": "json-formatter",
  "csv-to-json": "json-formatter",
  "json-to-csv": "json-formatter",
  "xml-formatter": "json-formatter",
  "regex-tester": "json-formatter",
  "url-encoder": "json-formatter",
  "color-picker": "image-converter",
  "favicon-generator": "image-converter",
  "pdf-rotate": "pdf-split",
  "pdf-page-numbers": "pdf-merge",
  "pdf-watermark": "pdf-compress",
  "excel-to-pdf": "word-to-pdf",
  "ppt-to-pdf": "word-to-pdf",
  "currency-converter": "unit-converter",
  "crypto-tracker": "unit-converter",
  "dns-lookup": "uuid-generator",
  "ip-lookup": "uuid-generator",
  "device-info": "uuid-generator",
  "leap-year-checker": "age-calculator",
  "keyword-density": "word-counter",
  "number-to-words": "percentage-calculator",
  "binary-converter": "uuid-generator",
  "color-contrast": "image-converter",
  "aspect-ratio": "photo-resizer",
  "labour-code-calculator": "ctc-calculator",
  "gst-threshold-checker": "gst-calculator",
  "dividend-yield-calculator": "sip-calculator",
  "box-breathing": "pomodoro-timer",
  "audio-recorder": "text-to-speech",
  "svg-to-png": "image-converter",
  "svg-previewer": "image-converter",
  "subnet-calculator": "uuid-generator",
  "http-status-codes": "json-formatter",
  "json-schema-validator": "json-formatter",
  "markdown-table": "json-formatter",
  "robots-txt-generator": "json-formatter",
  "htaccess-generator": "json-formatter",
  "glassmorphism-generator": "json-formatter",
  "box-shadow-generator": "json-formatter",
  "css-gradient": "image-converter",
  "color-palette-extractor": "image-converter",
  "color-palette-generator": "image-converter",
  "calorie-deficit-calculator": "age-calculator",
  "sql-formatter": "json-formatter",
  "roman-numeral-converter": "percentage-calculator",
  "text-diff": "word-counter",
};

/** Map a tool slug to a core tool, or null if none. */
export function toCoreToolSlug(slug: string): string | null {
  if (CORE_TOOLS.has(slug)) return slug;
  const mapped = NON_CORE_TOOL_TO_CORE[slug];
  return mapped && CORE_TOOLS.has(mapped) ? mapped : null;
}

/**
 * For an indexable tool page, resolve related tool slugs to core-only targets.
 * Dedupes and drops self.
 */
export function resolveIndexableRelatedToolSlugs(
  currentSlug: string,
  related: readonly string[],
): string[] {
  if (!CORE_TOOLS.has(currentSlug)) {
    return [...related];
  }

  const out: string[] = [];
  for (const slug of related) {
    const core = toCoreToolSlug(slug);
    if (!core || core === currentSlug || out.includes(core)) continue;
    out.push(core);
  }
  return out;
}

/** Keep a blog guide only when it points at a core post (or a non-blog href). */
export function resolveIndexableBlogGuide(
  guide: { href: string; title: string } | null | undefined,
): { href: string; title: string } | null {
  if (!guide) return null;
  if (!guide.href.startsWith("/blog/")) return guide;
  const slug = guide.href.slice("/blog/".length).replace(/\/$/, "");
  return CORE_POSTS.has(slug) ? guide : null;
}

export function isIndexableHref(href: string): boolean {
  try {
    if (href.startsWith("http://") || href.startsWith("https://")) {
      const url = new URL(href);
      if (!url.hostname.includes("workutilities.com")) return true;
      return isIndexable(url.pathname);
    }
  } catch {
    return true;
  }
  if (!href.startsWith("/")) return true;
  if (!href.startsWith("/tools/") && !href.startsWith("/blog/")) return true;
  return isIndexable(href.split("?")[0] ?? href);
}
