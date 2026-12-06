import type { ReactNode } from "react";

export default function PageHero({
  eyebrow,
  title,
  subtitle,
  meta,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  meta?: string;
  children?: ReactNode;
}) {
  return (
    <section className="w-full border-b border-[#c9c7bd] bg-[#ecebe5] px-5 pb-16 pt-32 text-[#171714] sm:px-8 sm:pb-20 sm:pt-36">
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2457f5]">
          {eyebrow}
        </p>
        <h1 className="mx-auto mt-4 max-w-4xl text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-[#626159] sm:text-lg">
          {subtitle}
        </p>
        {meta && (
          <p className="mt-6 text-sm font-medium text-[#77766f]">
            {meta}
          </p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
