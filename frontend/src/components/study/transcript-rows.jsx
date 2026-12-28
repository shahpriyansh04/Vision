import { formatTime } from "@/lib/lecture";
import { cn } from "@/lib/utils";

// A short opening sentence works as the title of its row. Captions without punctuation have none.
const LEAD_LENGTH = 72;
export function splitLead(text) {
  const match = text.trim().match(/^(.+?[.!?])\s+(\S.*)$/s);
  return match && match[1].length <= LEAD_LENGTH ? [match[1], match[2]] : ["", text.trim()];
}

// One line of the lecture schedule: a timestamp that seeks, and what is said there.
// The line being spoken is the only one that gets the marker.
export function TranscriptRow({ piece, current, onOpen }) {
  const [lead, rest] = splitLead(piece.text);

  return (
    <li className={cn("relative -mt-px border-y", current && "z-10 border-foreground")}>
      <button
        type="button"
        onClick={onOpen}
        aria-current={current ? "true" : undefined}
        className={cn(
          "grid w-full grid-cols-[58px_minmax(0,1fr)] items-baseline gap-x-3 px-1 text-left text-[15px] leading-normal transition-colors hover:bg-accent focus-visible:-outline-offset-2 @md:grid-cols-[66px_minmax(0,1fr)]",
          current ? "py-4" : "py-[11px] text-muted-foreground"
        )}
      >
        <span className={cn("font-display", current ? "text-[22px] leading-8" : "text-lg leading-6")}>
          {formatTime(piece.start)}
        </span>
        <span className="min-w-0 break-words [overflow-wrap:anywhere]">
          {lead && (
            <span
              className={
                current ? "mb-1.5 block font-display text-[22px] leading-8" : "text-[15.5px] font-medium text-foreground"
              }
            >
              <span className={current ? "marker" : undefined}>{lead}</span>
            </span>
          )}{" "}
          <span className={current && !lead ? "marker text-[17px] leading-[1.7]" : undefined}>{rest}</span>
        </span>
      </button>
    </li>
  );
}

// A timestamp an answer came from
export function SourceButton({ start, current, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Go to ${formatTime(start)}`}
      aria-current={current ? "true" : undefined}
      className="py-1 font-display text-lg leading-6 underline decoration-input underline-offset-4 transition-colors hover:decoration-foreground"
    >
      <span className={current ? "marker" : undefined}>{formatTime(start)}</span>
    </button>
  );
}
