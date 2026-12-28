import Link from "next/link";
import { cn } from "@/lib/utils";

// Marks simulated output. Leads to the settings screen, where a key switches to real answers.
export default function DemoBadge({ children = "Demo answer", className }) {
  return (
    <Link
      href="/settings"
      title="Simulated, because no API key is set. Click to add your own key."
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 hover:bg-amber-200 dark:border-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
        className
      )}
    >
      {children}
    </Link>
  );
}
