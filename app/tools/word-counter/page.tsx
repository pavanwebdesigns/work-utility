import { ToolShell } from "@/components/tool-shell/ToolShell";
import ToolClient from "./ToolClient";

export default function Page() {
  return (
    <ToolShell
      slug="word-counter"
      h1={"Word Count Checker — Free Online Word Counter"}
      subtitle={"Check word count, characters, sentences and reading time as you type. Free word count checker — no signup, private in your browser."}
    >
      <ToolClient />
    </ToolShell>
  );
}
