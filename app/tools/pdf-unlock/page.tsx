import { ToolShell } from "@/components/tool-shell/ToolShell";
import ToolClient from "./ToolClient";

export default function Page() {
  return (
    <ToolShell
      slug="pdf-unlock"
      h1={"Remove Password from PDF"}
      subtitle={"Unlock a PDF you can already open — enter the password once and download a copy without protection."}
    >
      <ToolClient />
    </ToolShell>
  );
}
