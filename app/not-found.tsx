import Link from "next/link";
import { SearchForm } from "@/components/search-form";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-xl px-5 pt-24 pb-16 text-center sm:px-8">
      <p className="label">404</p>
      <h1 className="mt-4 text-[26px] leading-tight font-medium tracking-[-0.03em]">
        There&apos;s nothing here.
      </h1>
      <p className="mt-3 text-[15px] text-ink-2">
        Search a domain instead, or head back{" "}
        <Link href="/" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
          home
        </Link>
        .
      </p>
      <div className="mt-8 text-left">
        <SearchForm />
      </div>
    </main>
  );
}
