import BrandMark from "@/components/BrandMark";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-white/15 bg-black px-5 py-5 sm:px-8">
      <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-4 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <BrandMark
            variant="white"
            imageClassName="!h-5"
            className="opacity-90 transition hover:opacity-100"
          />
          <p>&copy; 2026. Built for quick device-to-device transfers.</p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link href="/about" className="transition hover:text-white">
            About
          </Link>
          <Link
            href="/privacy-policy"
            className="transition hover:text-white"
          >
            Privacy Policy
          </Link>
          <Link href="/contact" className="transition hover:text-white">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
