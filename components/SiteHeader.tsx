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
  const isHome = pathname === "/";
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
      <header
        className={`fixed inset-x-0 top-0 z-40 px-4 sm:px-8 ${
          isHome
            ? "bg-transparent pt-4"
            : "border-b border-[#d8d6cd] bg-[#f5f4ef]/95 backdrop-blur-sm"
        }`}
      >
        <div
          className={`mx-auto flex w-full max-w-[1800px] items-center justify-between gap-8 ${
            isHome
              ? "h-14 rounded-full border border-white/15 bg-black/45 px-3 shadow-[0_12px_40px_rgba(0,0,0,0.2)] backdrop-blur-xl sm:px-4"
              : "h-[72px]"
          }`}
        >
          <BrandMark
            className="shrink-0"
            labelClassName={isHome ? "!text-white" : ""}
          />

          <nav className="hidden h-full items-center gap-7 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex h-full items-center border-b-2 pt-0.5 text-sm font-semibold transition ${
                  isHome
                    ? isActive(item.href)
                      ? "border-white text-white"
                      : "border-transparent text-white/58 hover:text-white"
                    : isActive(item.href)
                      ? "border-[#111111] text-[#171714]"
                      : "border-transparent text-[#6a6962] hover:text-[#171714]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/#share-workspace"
            className={`hidden h-10 items-center justify-center rounded-lg px-5 text-sm font-bold transition md:inline-flex ${
              isHome
                ? "h-9 rounded-full bg-white px-4 text-black hover:bg-white/88"
                : "bg-[#111111] text-white hover:bg-[#000000]"
            }`}
          >
            Open SnapText
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open menu"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border md:hidden ${
              isHome
                ? "h-9 w-9 rounded-full border-white/20 bg-white/10 text-white"
                : "border-[#c9c7bd] bg-white text-[#171714]"
            }`}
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
                    isActive(item.href) ? "text-[#111111]" : "text-[#171714]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <Link
              href="/#share-workspace"
              onClick={() => setIsOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-lg bg-[#111111] px-6 text-sm font-bold text-white"
            >
              Open SnapText
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
