import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8F5F0] px-6 text-center">
      <p className="text-xs font-medium tracking-[0.3em] text-[#C99B9B] uppercase">
        Page Not Found
      </p>
      <h1 className="mt-4 font-serif text-5xl font-light text-[#542E36] sm:text-6xl">
        This page hasn&apos;t been written yet
      </h1>
      <p className="mt-4 max-w-md text-sm text-[#6E6562]">
        The chapter or memory you&apos;re looking for might be private or moved.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-[#542E36] px-7 py-3 text-xs font-medium tracking-[0.22em] text-[#F8F5F0] uppercase transition hover:bg-[#3D1F26]"
      >
        Return to Our Story
      </Link>
    </main>
  );
}
