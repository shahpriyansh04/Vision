import Link from "next/link";
import { cn } from "@/lib/utils";

// Marks simulated output. Leads to the settings screen, where a key switches to real answers.
export default function DemoBadge({ children = "Demo answer", className }) {
  return (
    <Link
      href="/settings"
      title="Simulated, because no API key is set. Click to add your own key."
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-sm border border-input bg-background px-2 py-0.5 font-sans text-xs font-medium text-muted-foreground underline-offset-2 transition-colors hover:border-foreground hover:text-foreground",
        className
      )}
    >
      {children}
    </Link>
  );
}
