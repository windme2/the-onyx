"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[70svh] max-w-7xl flex-col justify-center px-5 py-20 sm:py-28 lg:px-8">
      <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase">Something went wrong</p>
      <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[1.05] text-balance sm:text-6xl">
        We dropped a plate
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-pearl/85">
        This page didn&rsquo;t load properly. Try again, and if it keeps happening, head back to the homepage.
      </p>
      <div className="mt-8 grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-champagne px-7 py-3 text-sm font-medium text-night transition-colors hover:bg-champagne-2"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-pearl/25 px-6 py-3 text-sm text-pearl transition-colors hover:border-pearl"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
