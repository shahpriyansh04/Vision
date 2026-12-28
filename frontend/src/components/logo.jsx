import { cn } from "@/lib/utils";

export default function Logo({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-display text-2xl leading-none font-medium", className)}>
      <svg
        viewBox="0 0 26 26"
        className="size-[1.08em] shrink-0 text-primary"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <circle cx="13" cy="13" r="11.5" />
        <path d="M1.5 13h23M13 13v11.5" />
      </svg>
      Vision
    </span>
  );
}
