"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/toaster";
import { toast } from "@/components/ui/use-toast";
import { useApiKeys } from "@/hooks/use-api-keys";

const STATUS_STYLES = {
  own: "border-green-300 bg-green-100 text-green-800",
  server: "border-blue-300 bg-blue-100 text-blue-800",
  incomplete: "border-red-300 bg-red-100 text-red-800",
  demo: "border-amber-300 bg-amber-100 text-amber-800",
};

export default function SettingsPage() {
  const keys = useApiKeys();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/test" className="mb-6 inline-flex items-center gap-1 text-sm text-purple-700 hover:underline">
        <ArrowLeft className="h-4 w-4" />
        Back to the lecture
      </Link>
      <h1 className="text-2xl font-bold">API keys</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Vision works without keys and labels simulated answers as demo. Add your own keys for real
        answers. They are stored only in this browser and sent with each request to the Vision
        server, which passes them on and does not store them.
      </p>
      {keys.serverUnreachable && (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          A Vision server did not respond, so server keys may not be shown below.
        </p>
      )}

      <div className="mt-6 space-y-4">
        {keys.providers.map((provider) => {
          const status = keys.status(provider);
          return (
            <Card key={provider.id} role="group" aria-label={provider.name}>
              <CardContent>
                <form
                  autoComplete="off"
                  onSubmit={(e) => {
                    e.preventDefault();
                    keys.save(provider);
                    toast(`${provider.name} saved in this browser`);
                  }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-semibold">{provider.name}</h2>
                    <Badge variant="outline" className={STATUS_STYLES[status.kind]}>
                      {status.label}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {provider.use}.{" "}
                    <a href={provider.link} target="_blank" rel="noopener noreferrer" className="text-purple-700 underline">
                      Get a key
                    </a>
                  </p>
                  {provider.fields.map((field) => (
                    <div key={field.id} className="mt-4">
                      <Label htmlFor={field.id}>{field.label}</Label>
                      <Input
                        id={field.id}
                        type="password"
                        autoComplete="off"
                        className="mt-1"
                        placeholder={keys.preview(field.id) || field.placeholder}
                        value={keys.draft[field.id] || ""}
                        onChange={(e) => keys.setField(field.id, e.target.value)}
                      />
                    </div>
                  ))}
                  <div className="mt-4 flex gap-2">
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
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Toaster />
    </main>
  );
}
