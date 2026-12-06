import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-[#d8d6cd] bg-[#ecebe5] px-5 py-8 sm:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 text-sm text-[#626159] sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; 2026 SnapText. Built for quick device-to-device transfers.</p>

        <div className="flex flex-wrap items-center gap-8">
          <Link href="/about" className="transition hover:text-[#171714]">
            About
          </Link>
          <Link
            href="/privacy-policy"
            className="transition hover:text-[#171714]"
          >
            Privacy Policy
          </Link>
          <Link href="/contact" className="transition hover:text-[#171714]">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
