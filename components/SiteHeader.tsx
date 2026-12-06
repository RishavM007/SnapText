"use client";

import BrandMark from "@/components/BrandMark";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/", label: "Share text" },
  { href: "/ocr", label: "Image to text" },
  { href: "/about", label: "How it works" },
  { href: "/privacy-policy", label: "Privacy" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === href : pathname.startsWith(href);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#d8d6cd] bg-[#f5f4ef]/95 px-5 backdrop-blur-sm sm:px-8">
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-8">
          <BrandMark className="shrink-0" />

          <nav className="hidden h-full items-center gap-8 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex h-full items-center border-b-2 pt-0.5 text-sm font-semibold transition ${
                  isActive(item.href)
                    ? "border-[#2457f5] text-[#171714]"
                    : "border-transparent text-[#6a6962] hover:text-[#171714]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/#share-workspace"
            className="hidden h-10 items-center justify-center rounded-lg bg-[#2457f5] px-5 text-sm font-bold text-white transition hover:bg-[#1747dc] md:inline-flex"
          >
            Open SnapText
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#c9c7bd] bg-white text-[#171714] md:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-[#f5f4ef] px-5 py-5 md:hidden">
          <div className="mx-auto flex h-full max-w-lg flex-col">
            <div className="flex items-center justify-between border-b border-[#d8d6cd] pb-5">
              <BrandMark onClick={() => setIsOpen(false)} />
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#c9c7bd] bg-white text-[#171714]"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M4.5 4.5 13.5 13.5M13.5 4.5l-9 9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <nav className="mt-8 flex flex-1 flex-col">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`border-b border-[#d8d6cd] px-1 py-5 text-2xl font-bold tracking-tight ${
                    isActive(item.href) ? "text-[#2457f5]" : "text-[#171714]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <Link
              href="/#share-workspace"
              onClick={() => setIsOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-lg bg-[#2457f5] px-6 text-sm font-bold text-white"
            >
              Open SnapText
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
