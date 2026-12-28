"use client";

import Link from "next/link";
import { ArrowLeft, Check, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/toaster";
import { toast } from "@/components/ui/use-toast";
import { useApiKeys } from "@/hooks/use-api-keys";
import { cn } from "@/lib/utils";

const STATUS = {
  own: { className: "border-good text-good", Icon: Check },
  server: { className: "border-good text-good", Icon: Check },
  incomplete: { className: "border-destructive text-destructive", Icon: CircleAlert },
  demo: { className: "border-input text-muted-foreground" },
};

function StatusLabel({ status }) {
  const { className, Icon } = STATUS[status.kind];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium", className)}>
      {Icon && <Icon className="size-3.5" aria-hidden="true" />}
      {status.label}
    </span>
  );
}

export default function SettingsPage() {
  const keys = useApiKeys();

  return (
    <main className="mx-auto max-w-[1000px] px-5 pt-8 pb-20 sm:px-10">
      <Link
        href="/test"
        className="inline-flex items-center gap-1.5 py-1 text-[15px] font-medium underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to the lecture
      </Link>
      <h1 className="mt-8 font-display text-[40px] leading-tight tracking-[-0.015em]">API keys</h1>
      <p className="mt-3 max-w-[68ch] leading-relaxed text-muted-foreground">
        Vision works without keys and labels simulated answers as demo. Add your own keys for real
        answers. They are stored only in this browser and sent with each request to the Vision
        server, which passes them on and does not store them.
      </p>
      {keys.serverUnreachable && (
        <p role="status" className="mt-3 text-[15px] font-medium text-partial">
          A Vision server did not respond, so server keys may not be shown below.
        </p>
      )}

      <div className="mt-10 border-t border-foreground">
        {keys.providers.map((provider) => (
          <section
            key={provider.id}
            role="group"
            aria-label={provider.name}
            className="grid gap-x-12 gap-y-5 border-b border-input py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="font-display text-[22px] leading-tight">{provider.name}</h2>
                <StatusLabel status={keys.status(provider)} />
              </div>
              <p className="mt-2 text-[15px] leading-normal text-muted-foreground">
                {provider.use}.{" "}
                <a
                  href={provider.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium whitespace-nowrap text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground"
                >
                  Get a key
                </a>
              </p>
            </div>
            <form
              autoComplete="off"
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                keys.save(provider);
                toast(`${provider.name} saved in this browser`);
              }}
            >
              {provider.fields.map((field) => (
                <div key={field.id}>
                  <Label htmlFor={field.id}>{field.label}</Label>
                  <Input
                    id={field.id}
                    type="password"
                    autoComplete="off"
                    className="mt-1.5"
                    placeholder={keys.preview(field.id) || field.placeholder}
                    value={keys.draft[field.id] || ""}
                    onChange={(e) => keys.setField(field.id, e.target.value)}
                  />
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <Button type="submit" size="sm" disabled={!keys.hasDraft(provider)}>
                  Save
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!keys.hasSaved(provider)}
                  onClick={() => {
                    keys.clear(provider);
                    toast(`${provider.name} removed from this browser`);
                  }}
                >
                  Clear
                </Button>
              </div>
            </form>
          </section>
        ))}
      </div>
      <Toaster />
    </main>
  );
}
