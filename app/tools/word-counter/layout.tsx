import type { Metadata } from "next";
import { buildOpenGraph, withRobots } from "@/lib/seo";

const TITLE = "Word Count Checker — Free Online Word Counter | WorkUtilities";
const DESCRIPTION =
  "Check word count, characters, sentences and reading time instantly. Paste or type — free word count checker, no signup, works offline in your browser.";

export const metadata: Metadata = withRobots("https://workutilities.com/tools/word-counter", {
  title: {
    absolute: TITLE,
  },
  description: DESCRIPTION,
  openGraph: buildOpenGraph({
    title: TITLE,
    description: DESCRIPTION,
    url: "https://workutilities.com/tools/word-counter",
    type: "website",
  }),
  alternates: {
    canonical: "https://workutilities.com/tools/word-counter",
  },
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
