// Ensure the Toaster component handles toast objects properly
// You may need to adjust this based on your actual implementation
import { Toaster as Sonner } from "sonner";

function Toaster() {
  return (
    <Sonner 
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast !rounded-[2px] !border-input !bg-popover !font-sans !text-popover-foreground !shadow-[0_8px_24px_rgb(46_25_48/0.14)]",
          description: "!text-muted-foreground",
          error: "[&_[data-icon]]:text-destructive",
        },
      }}
    />
  );
}

export { Toaster };