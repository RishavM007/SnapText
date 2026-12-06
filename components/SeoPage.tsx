import Link from "next/link";

interface SeoContentProps {
  title: string;
  description: string;
  keywords: string;
  h1: string;
  content: string;
  relatedLinks?: { href: string; text: string }[];
}

export default function SeoContent({
  description,
  h1,
  content,
  relatedLinks = [],
}: SeoContentProps) {
  return (
    <div className="px-5 py-12 text-[#171714] sm:px-8 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <article className="rounded-2xl border border-[#c9c7bd] bg-white px-5 py-7 shadow-[0_18px_50px_-36px_rgba(23,23,20,0.3)] sm:px-9 sm:py-10">
          <header className="mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#111111]">
              SNAPTEXT GUIDE
            </p>
            <h1 className="mb-3 mt-3 text-3xl font-extrabold tracking-tight text-[#171714] sm:text-4xl">
              {h1}
            </h1>
            <p className="text-[#696860]">{description}</p>
          </header>

          <div
            className="max-w-none space-y-4 text-[15px] leading-8 text-[#55544e] [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:tracking-tight [&_h2]:text-[#171714] [&_h3]:mt-7 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#282824] [&_li]:text-[#55544e] [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_p]:text-[#55544e] [&_strong]:font-bold [&_strong]:text-[#171714] [&_table]:mt-6 [&_table]:w-full [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:border [&_table]:border-[#d8d6cd] [&_td]:border [&_td]:border-[#d8d6cd] [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-[#d8d6cd] [&_th]:bg-[#f0efe9] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-[#171714] [&_tr]:align-top [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: content }}
          />

          {relatedLinks.length > 0 && (
            <nav className="mt-12 border-t border-[#d8d6cd] pt-8">
              <h2 className="mb-4 text-lg font-extrabold text-[#171714]">
                Related Tools
              </h2>
              <ul className="space-y-2">
                {relatedLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="font-semibold text-[#111111] underline transition hover:text-[#000000]"
                    >
                      {link.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </article>

        <div className="mt-12 rounded-2xl border border-[#c9c7bd] bg-[#ecebe5] p-6">
          <h2 className="mb-3 text-xl font-extrabold text-[#171714]">
            Try SnapText Now
          </h2>
          <p className="mb-5 text-[#626159]">
            Experience the fastest way to share text and convert images to text.
            No signup required.
          </p>
          <Link
            href="/"
            className="inline-block rounded-lg bg-[#111111] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#000000]"
          >
            Start Using SnapText
          </Link>
        </div>
      </div>
    </div>
  );
}
