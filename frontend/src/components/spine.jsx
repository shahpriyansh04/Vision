import { cn } from "@/lib/utils";

// The lecture timeline as the left edge of a page. The knob marks the heading.
// Without `reached`, the line has not been played yet and the knob is hollow.
export default function Spine({ reached = true, title, children, className }) {
  return (
    <div className={cn("relative pl-9 sm:pl-12", className)}>
      <span
        aria-hidden="true"
        className={cn("absolute top-0 h-[74px]", reached ? "left-[5px] w-[3px] bg-primary" : "left-1.5 w-px bg-input")}
      />
      <span aria-hidden="true" className="absolute top-[74px] bottom-0 left-1.5 w-px bg-input" />
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[67px] left-0 size-[13px] rounded-full",
          reached ? "bg-primary shadow-[0_0_0_4px_var(--marker)]" : "border-[1.5px] border-primary bg-background"
        )}
      />
      <div className="pt-[46px] pb-12">
        <h1 className="font-display text-[44px] leading-[56px] tracking-[-0.018em] text-balance">{title}</h1>
        {children}
      </div>
    </div>
  );
}
