"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

function Switch({
  className,
  ...props
}) {
  return (
    (<SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-5 w-[34px] shrink-0 items-center rounded-full border-[1.5px] border-muted-foreground px-[3px] transition-colors data-[state=checked]:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}>
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "bg-muted-foreground pointer-events-none block size-[11px] rounded-full transition-transform data-[state=checked]:translate-x-[14px] data-[state=checked]:bg-primary data-[state=unchecked]:translate-x-0"
        )} />
    </SwitchPrimitive.Root>)
  );
}

export { Switch }
