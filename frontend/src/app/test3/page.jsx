"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SearchPage } from "@/components/search-page";

// The Discover search on its own: /test3?keywords=hash function,collision
function Search() {
  return (
    <main className="px-5 py-10 sm:px-10">
      <SearchPage query={useSearchParams().get("keywords") || ""} />
    </main>
  );
}

export default function SearchRoute() {
  return (
    <Suspense>
      <Search />
    </Suspense>
  );
}
