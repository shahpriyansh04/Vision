import Link from "next/link";
import Logo from "@/components/logo";
import Spine from "@/components/spine";

// Footer links whose pages have not been written yet
const PAGES = {
  pricing: "Pricing",
  status: "Status",
  docs: "Documentation",
  blog: "Blog",
  webinars: "Webinars",
  api: "API",
  about: "About",
  careers: "Careers",
  contact: "Contact",
  privacy: "Privacy",
};

const LINK =
  "font-medium text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((page) => ({ page }));

export default async function PlaceholderPage({ params }) {
  const { page } = await params;
  return (
    <main className="mx-auto min-h-screen max-w-[1280px] px-5 sm:px-10 lg:px-20">
      <div className="py-6">
        <Logo className="text-[27px]" />
      </div>
      <Spine title={PAGES[page]} reached={false}>
        <p className="mt-2 text-lg text-muted-foreground">
          {page === "docs" ? (
            <a href="https://github.com/shahpriyansh04/Vision#readme" className={LINK}>
              Read the documentation on GitHub
            </a>
          ) : (
            "This page is not available yet."
          )}
        </p>
        <Link href="/" className={`mt-8 inline-block ${LINK}`}>
          Back to home
        </Link>
      </Spine>
    </main>
  );
}
