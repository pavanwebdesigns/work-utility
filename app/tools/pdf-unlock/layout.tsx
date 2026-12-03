import type { Metadata } from "next";
import { buildOpenGraph, withRobots } from "@/lib/seo";

const TITLE = "Remove Password from PDF — Free Online | WorkUtilities";
const DESCRIPTION =
  "Remove the password from a PDF you can open. Enter the password once, download an unlocked copy. Processed on our server and deleted as soon as it's done.";

export const metadata: Metadata = withRobots("https://workutilities.com/tools/pdf-unlock", {
  title: {
    absolute: TITLE,
  },
  description: DESCRIPTION,
  openGraph: buildOpenGraph({
    title: TITLE,
    description: DESCRIPTION,
    url: "https://workutilities.com/tools/pdf-unlock",
    type: "website",
  }),
  alternates: {
    canonical: "https://workutilities.com/tools/pdf-unlock",
  },
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
