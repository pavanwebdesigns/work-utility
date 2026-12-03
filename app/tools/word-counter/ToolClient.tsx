"use client";

import { useMemo, useState } from "react";
import { AlignLeft, Clock, Copy, Eraser, Hash, Mic, Type } from "lucide-react";
import { analyzeText } from "@/lib/word-counter";

const howItWorksSteps = [
  {
    step: "01",
    icon: AlignLeft,
    title: "Paste",
    description: "Type or paste your text into the editor",
  },
  {
    step: "02",
    icon: Hash,
    title: "Count",
    description: "See words, characters, reading time, and more update live",
  },
  {
    step: "03",
    icon: Copy,
    title: "Use",
    description: "Check platform limits, keyword density, and copy when ready",
  },
];

function formatCount(value: number): string {
  return value.toLocaleString("en-IN");
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-surface-border py-2.5 last:border-b-0">
      <span className="text-sm text-content-secondary">{label}</span>
      <span className="text-sm font-semibold text-content-primary">{value}</span>
    </div>
  );
}

export default function WordCounterPage() {
  const [text, setText] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  const stats = useMemo(() => analyzeText(text), [text]);

  const handleClear = () => {
    setText("");
    setCopyStatus("idle");
  };

  const handleCopy = async () => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("copied");
      setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("error");
      setTimeout(() => setCopyStatus("idle"), 2000);
    }
  };

  return (
    <>
<div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start">
            <div className="space-y-4">
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Start typing or paste your text here..."
                aria-label="Text to count words and characters"
                className="min-h-[320px] w-full resize-y rounded-xl border border-surface-border bg-surface-card px-4 py-4 text-sm leading-relaxed text-content-primary outline-none transition-colors focus:border-brand-blue sm:min-h-[420px] lg:min-h-[560px]"
              />

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear text"
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-elevated px-5 py-3 text-sm font-medium text-content-primary transition-colors hover:border-brand-blue/40"
                >
                  <Eraser className="h-4 w-4" />
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!text}
                  aria-label="Copy text to clipboard"
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-blue/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Copy className="h-4 w-4" />
                  {copyStatus === "copied"
                    ? "Copied!"
                    : copyStatus === "error"
                      ? "Copy failed"
                      : "Copy Text"}
                </button>
              </div>
            </div>

            <div className="space-y-4 lg:sticky lg:top-6">
              <section className="rounded-xl border border-surface-border bg-surface-card p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-content-primary">
                  <Hash className="h-4 w-4 text-brand-blue" />
                  Core counts
                </h2>
                <StatRow label="Words" value={formatCount(stats.words)} />
                <StatRow
                  label="Characters (with spaces)"
                  value={formatCount(stats.charactersWithSpaces)}
                />
                <StatRow
                  label="Characters (no spaces)"
                  value={formatCount(stats.charactersWithoutSpaces)}
                />
                <StatRow label="Sentences" value={formatCount(stats.sentences)} />
                <StatRow
                  label="Paragraphs"
                  value={formatCount(stats.paragraphs)}
                />
                <StatRow label="Lines" value={formatCount(stats.lines)} />
              </section>

              <section className="rounded-xl border border-surface-border bg-surface-card p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-content-primary">
                  <Clock className="h-4 w-4 text-brand-blue" />
                  Reading &amp; speaking time
                </h2>
                <StatRow
                  label="Reading time (200 wpm)"
                  value={stats.readingTime}
                />
                <StatRow
                  label="Speaking time (130 wpm)"
                  value={stats.speakingTime}
                />
              </section>

              <section className="rounded-xl border border-surface-border bg-surface-card p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-content-primary">
                  <Type className="h-4 w-4 text-brand-blue" />
                  Keyword density
                </h2>
                {stats.topKeywords.length === 0 ? (
                  <p className="text-sm text-content-muted">
                    Top keywords appear here once you add text.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-content-secondary">
                          <th className="pb-2 pr-3 font-medium">Word</th>
                          <th className="pb-2 pr-3 font-medium">Count</th>
                          <th className="pb-2 font-medium">%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.topKeywords.map((item) => (
                          <tr
                            key={item.word}
                            className="border-t border-surface-border"
                          >
                            <td className="py-2 pr-3 font-medium text-content-primary">
                              {item.word}
                            </td>
                            <td className="py-2 pr-3 text-content-secondary">
                              {item.count}
                            </td>
                            <td className="py-2 text-content-secondary">
                              {item.percent.toFixed(1)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-surface-border bg-surface-card p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-content-primary">
                  <Mic className="h-4 w-4 text-brand-blue" />
                  Platform limits
                </h2>
                <div className="space-y-3">
                  {stats.platformLimits.map((platform) => (
                    <div key={platform.name}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                        <span className="font-medium text-content-primary">
                          {platform.name}
                        </span>
                        <span
                          className={
                            platform.over
                              ? "font-semibold text-red-600"
                              : "text-content-secondary"
                          }
                        >
                          {formatCount(platform.current)}/
                          {formatCount(platform.limit)}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-surface-border">
                        <div
                          className={`h-full rounded-full transition-all ${
                            platform.over ? "bg-red-500" : "bg-emerald-500"
                          }`}
                          style={{ width: `${platform.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <div className="mt-16 space-y-12">
            <section>
              <h2 className="mb-4 text-lg font-semibold text-content-primary">
                How to check word count
              </h2>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-content-secondary sm:text-base">
                <li>Open this free word count checker in your browser.</li>
                <li>Paste your draft from Word, Google Docs, Notes, or email — or type directly in the box.</li>
                <li>Read the live word count, character counts (with and without spaces), and sentence count.</li>
                <li>Check reading time and speaking time if you are preparing a talk or video script.</li>
                <li>Compare against common limits below (tweet, Instagram, meta description, essay lengths).</li>
              </ol>
            </section>

            <section>
              <h2 className="mb-4 text-lg font-semibold text-content-primary">
                Common word and character limits
              </h2>
              <p className="mb-4 text-sm text-content-secondary">
                Useful reference targets for everyday writing. These are platform
                or assignment conventions — not exam rules.
              </p>
              <div className="overflow-x-auto rounded-xl border border-surface-border">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-surface-border bg-surface-elevated text-content-muted">
                      <th className="px-4 py-3 font-medium">Use</th>
                      <th className="px-4 py-3 font-medium">Typical limit</th>
                    </tr>
                  </thead>
                  <tbody className="text-content-secondary">
                    <tr className="border-b border-surface-border/60">
                      <td className="px-4 py-3 text-content-primary">Tweet / X post</td>
                      <td className="px-4 py-3">280 characters</td>
                    </tr>
                    <tr className="border-b border-surface-border/60">
                      <td className="px-4 py-3 text-content-primary">Instagram caption</td>
                      <td className="px-4 py-3">2,200 characters</td>
                    </tr>
                    <tr className="border-b border-surface-border/60">
                      <td className="px-4 py-3 text-content-primary">Meta description (SEO)</td>
                      <td className="px-4 py-3">~155 characters</td>
                    </tr>
                    <tr className="border-b border-surface-border/60">
                      <td className="px-4 py-3 text-content-primary">Short essay / answer</td>
                      <td className="px-4 py-3">~250 words</td>
                    </tr>
                    <tr className="border-b border-surface-border/60">
                      <td className="px-4 py-3 text-content-primary">Medium essay</td>
                      <td className="px-4 py-3">~500 words</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-content-primary">Long essay / article draft</td>
                      <td className="px-4 py-3">~1,000 words</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <div>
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
                      <step.icon
                        className="h-5 w-5 text-brand-blue"
                        strokeWidth={1.75}
                      />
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
          </div>
    </>
  );
}

