import type { ReactNode } from "react";

export default function InfoPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#c9c7bd] bg-white p-6 text-[#171714] shadow-[0_18px_50px_-36px_rgba(23,23,20,0.3)] sm:p-9">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2457f5]">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171714] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-[#696860] sm:text-base">
          {intro}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-[#55544e] sm:text-base [&_strong]:text-[#171714] [&_a]:font-semibold [&_a]:text-[#2457f5]">
          {children}
        </div>
      </div>
    </div>
  );
}
