import { SkyBackdrop } from "@/components/sky/sky-backdrop";
import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <SkyBackdrop />
      <main className="page-in mx-auto flex min-h-[80dvh] max-w-3xl flex-col items-start justify-center gap-6 px-6 py-16">
        <p className="font-mono-label text-sm text-muted-foreground">404</p>
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          This page drifted off into the clouds.
        </h1>
        <p className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
          The link might be old, or the page never existed. The rest of the site is still right here.
        </p>
        <Link href="/" className="btn btn-primary h-10 px-4 text-sm">
          <ArrowLeftIcon className="size-4" />
          Back to home
        </Link>
      </main>
    </>
  );
}
