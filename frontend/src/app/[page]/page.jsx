import Link from "next/link";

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

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((page) => ({ page }));

export default async function PlaceholderPage({ params }) {
  const { page } = await params;
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-3xl font-bold">{PAGES[page]}</h1>
      <p className="mt-4 text-muted-foreground">
        {page === "docs" ? (
          <a href="https://github.com/shahpriyansh04/Vision#readme" className="text-blue-600 underline">
            Read the documentation on GitHub
          </a>
        ) : (
          "This page is not available yet."
        )}
      </p>
      <Link href="/" className="mt-6 inline-block text-blue-600 underline">
        Back to home
      </Link>
    </main>
  );
}
