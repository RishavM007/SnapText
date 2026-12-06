"use client";

import toast from "react-hot-toast";
import type { OcrHistoryItem } from "@/lib/ocr-types";

function formatHistoryTime(timestamp: number) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export default function OcrHistory({
  history,
  onSelect,
}: {
  history: OcrHistoryItem[];
  onSelect: (text: string) => void;
}) {
  const copyHistoryItem = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success("OCR text copied");
  };

  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#2457f5]">
          Image Text History
        </h2>
        <span className="text-xs font-medium text-[#77766f]">
          {history.length} saved
        </span>
      </div>

      {history.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#c9c7bd] bg-[#faf9f5] px-4 py-6 text-center text-sm text-[#77766f]">
          Extracted text will appear here after your first scan.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {history.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#d8d6cd] bg-[#faf9f5] p-4"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#171714]">
                    {item.fileName}
                  </p>
                  <p className="mt-1 text-xs text-[#77766f]">
                    {formatHistoryTime(item.createdAt)}
                    {item.confidence !== null ? ` · ${item.confidence}%` : ""}
                  </p>
                </div>
              </div>

              <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-[#55544e]">
                {item.text}
              </p>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(item.text)}
                  className="rounded-md bg-[#2457f5] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1747dc]"
                >
                  View
                </button>
                <button
                  type="button"
                  onClick={() => void copyHistoryItem(item.text)}
                  className="rounded-md border border-[#c9c7bd] bg-white px-3 py-2 text-xs font-bold text-[#171714] transition hover:bg-[#f0efe9]"
                >
                  Copy
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
