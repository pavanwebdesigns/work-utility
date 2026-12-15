import Link from "next/link";
import {
  getToolMethodology,
  type ToolMethodology,
} from "@/lib/tool-methodology";

type MethodologyProps = {
  slug: string;
  data?: ToolMethodology | null;
};

export function Methodology({ slug, data }: MethodologyProps) {
  const methodology = data ?? getToolMethodology(slug);
  if (!methodology) return null;

  return (
    <section className="mt-12 rounded-2xl border border-surface-border bg-surface-card p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-content-primary sm:text-xl">
        Methodology &amp; sources
      </h2>
      <p className="mt-2 text-sm text-content-secondary">
        How this calculator works. Official rates and limits below are marked{" "}
        <span className="font-mono text-xs">TODO(verify)</span> until confirmed.
      </p>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-content-secondary">
        <div>
          <h3 className="font-semibold text-content-primary">Formula</h3>
          <p className="mt-2">{methodology.formulaPlain}</p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-surface-elevated p-3 font-mono text-xs text-content-primary">
            {methodology.formula}
          </pre>
        </div>

        <div>
          <h3 className="font-semibold text-content-primary">Worked example</h3>
          <p className="mt-2">{methodology.workedExample.setup}</p>
          <p className="mt-2 font-medium text-content-primary">
            {methodology.workedExample.result}
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-content-primary">
            Assumptions &amp; limits
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {methodology.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-content-primary">Sources</h3>
          <ul className="mt-2 space-y-2">
            {methodology.sources.map((source) => (
              <li key={source.href + source.label}>
                <a
                  href={source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand-blue hover:underline"
                >
                  {source.label}
                </a>
                {source.todoVerify ? (
                  <span className="ml-2 font-mono text-xs text-content-muted">
                    TODO(verify)
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-content-muted">
            See also our{" "}
            <Link href="/editorial-policy" className="text-brand-blue hover:underline">
              Editorial &amp; accuracy policy
            </Link>
            .
          </p>
          <p className="mt-2 text-xs font-medium text-content-muted">
            {methodology.verifiedLabel}
          </p>
        </div>
      </div>
    </section>
  );
}
