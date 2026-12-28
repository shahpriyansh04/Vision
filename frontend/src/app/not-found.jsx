import Link from "next/link";
import Logo from "@/components/logo";
import Spine from "@/components/spine";

export default function NotFound() {
  return (
    <main className="mx-auto min-h-screen max-w-[1280px] px-5 sm:px-10 lg:px-20">
      <div className="py-6">
        <Logo className="text-[27px]" />
      </div>
      <Spine title="404" reached={false}>
        <p className="mt-2 text-lg text-muted-foreground">This page could not be found.</p>
        <Link
          href="/"
          className="mt-8 inline-block font-medium underline decoration-input underline-offset-4 hover:decoration-foreground"
        >
          Back to home
        </Link>
      </Spine>
    </main>
  );
}
