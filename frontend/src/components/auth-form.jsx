import Link from "next/link";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import Logo from "./logo";
import Spine from "./spine";

// The shell of the login and sign up pages: the form on the timeline, a lecture slide beside it.
export default function AuthForm({ title, fields, onSubmit, loading, error, other, Slide }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-[1280px] flex-col px-5 sm:px-10 lg:px-20">
      <div className="py-6">
        <Logo className="text-[27px]" />
      </div>
      <div className="grid flex-1 items-center gap-x-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <Spine title={title} className="w-full max-w-[460px] self-start sm:self-center">
          <form onSubmit={onSubmit} className="mt-6">
            <div className="space-y-3">
              {fields.map(({ label, type, value, onChange, autoComplete }) => (
                <Input
                  key={label}
                  type={type}
                  required
                  placeholder={label}
                  aria-label={label}
                  autoComplete={autoComplete}
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className="h-12 px-4 text-base md:text-base"
                />
              ))}
            </div>
            <Button type="submit" disabled={loading} className="mt-5 h-12 w-full text-base">
              {loading ? "Please wait..." : title}
            </Button>
            {error && (
              <p role="alert" className="mt-4 text-[15px] font-medium text-destructive">
                {error}
              </p>
            )}
            <p className="mt-5 text-[15px] text-muted-foreground">
              {other.text}{" "}
              <Link
                href={other.href}
                className="font-medium text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground"
              >
                {other.label}
              </Link>
            </p>
          </form>
        </Spine>
        <Slide className="hidden h-auto w-full lg:block" />
      </div>
      <div className="h-16" />
    </main>
  );
}
