"use client";

import {
  ArrowRight,
  Clock3,
  Download,
  FileText,
  Link2,
  PenLine,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  useEffect,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import {
  SHARE_EXPIRY_SECONDS,
  SHARE_TEXT_MAX_CHARACTERS,
  type ShareDeliveryStatus,
  type StoredSharePayload,
} from "@/lib/share";

type Mode = "send" | "receive";
type CopyTarget = "access-code" | "received-content" | null;

interface SentShareState {
  code: string;
  expiresAt: number;
  burnAfterReading: boolean;
}

const featureCards = [
  {
    title: "No account needed",
    description: "Open the site, paste your text and move on.",
    icon: (
      <ShieldCheck className="h-5 w-5" strokeWidth={1.8} />
    ),
  },
  {
    title: "Gone in five minutes",
    description: "Unopened shares expire automatically from Redis.",
    icon: (
      <Zap className="h-5 w-5" strokeWidth={1.8} />
    ),
  },
  {
    title: "Read once",
    description: "Copy the text and the share becomes unavailable.",
    icon: (
      <Link2 className="h-5 w-5" strokeWidth={1.8} />
    ),
  },
];

function formatCountdown(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

function SidebarCard({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex items-center gap-2 border-b-2 px-4 py-4 text-sm font-bold transition ${
        active ? "border-[#2457f5] text-[#171714]" : "border-transparent text-[#6a6962] hover:text-[#171714]"
      }`}
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-md ${active ? "bg-[#e5ebff] text-[#2457f5]" : "bg-[#ecebe5] text-[#77766f]"}`}
      >
        {icon}
      </span>
      <span>{label}</span>
    </button>
  );
}

function StatCard({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-[#d8d6cd] bg-[#faf9f5] px-4 py-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#e5ebff] text-[#2457f5]">
        {icon}
      </span>
      <span>
        <span className="block text-xl font-bold leading-none text-[#171714]">
          {value}
        </span>
        <span className="mt-1 block text-xs text-[#6a6962]">{label}</span>
      </span>
    </div>
  );
}

function InlineStat({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#e5ebff] text-[#2457f5]">
        {icon}
      </span>
      <span>
        <span className="block text-[15px] font-bold leading-none text-[#171714]">
          {value}
        </span>
        <span className="mt-1 block text-xs text-[#6a6962]">{label}</span>
      </span>
    </div>
  );
}

function GlowButton({
  children,
  onClick,
  disabled,
  variant = "primary",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}) {
  const primary = variant === "primary";

  return (
    <div className="inline-flex">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`inline-flex h-12 items-center justify-center rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
          primary
            ? "bg-[#2457f5] text-white hover:bg-[#1747dc]"
            : "border border-[#c9c7bd] bg-white text-[#171714] hover:bg-[#f0efe9]"
        }`}
      >
        {children}
      </button>
    </div>
  );
}

export default function SnapText() {
  const [mode, setMode] = useState<Mode>("send");
  const [draft, setDraft] = useState("");
  const [shareCode, setShareCode] = useState("");
  const [sentShare, setSentShare] = useState<SentShareState | null>(null);
  const [sentDeliveryStatus, setSentDeliveryStatus] =
    useState<ShareDeliveryStatus>("pending");
  const [inputCode, setInputCode] = useState("");
  const [receivedCode, setReceivedCode] = useState("");
  const [receivedShare, setReceivedShare] = useState<StoredSharePayload | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedTarget, setCopiedTarget] = useState<CopyTarget>(null);
  const [countdownNow, setCountdownNow] = useState(() => Date.now());

  useEffect(() => {
    if (!sentShare) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setCountdownNow(Date.now());
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [sentShare]);

  useEffect(() => {
    if (!sentShare) {
      return;
    }

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/status/${sentShare.code}`, {
          cache: "no-store",
        });

        if (!res.ok) {
          return;
        }

        const data = (await res.json()) as { status: ShareDeliveryStatus };
        setSentDeliveryStatus(data.status);
      } catch (statusError) {
        console.error(statusError);
      }
    };

    void checkStatus();
    const intervalId = window.setInterval(() => void checkStatus(), 2000);
    return () => window.clearInterval(intervalId);
  }, [sentShare]);

  useEffect(() => {
    if (sentDeliveryStatus !== "received" && sentDeliveryStatus !== "expired") {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setShareCode("");
      setSentShare(null);
      setSentDeliveryStatus("pending");
    }, 1800);

    return () => window.clearTimeout(timeoutId);
  }, [sentDeliveryStatus]);

  const secondsLeft = sentShare
    ? Math.max(0, Math.ceil((sentShare.expiresAt - countdownNow) / 1000))
    : SHARE_EXPIRY_SECONDS;

  const handleSend = async () => {
    if (!draft.trim()) {
      return;
    }

    setLoading(true);
    setError("");
    setReceivedShare(null);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: draft,
        }),
      });

      const data = (await res.json()) as {
        code?: string;
        expiresAt?: number;
        burnAfterReading?: boolean;
        error?: string;
      };

      if (!res.ok || !data.code || typeof data.expiresAt !== "number") {
        throw new Error(data.error || "Unable to create share code");
      }

      setCountdownNow(Date.now());
      setShareCode(data.code);
      setSentDeliveryStatus("pending");
      setSentShare({
        code: data.code,
        expiresAt: data.expiresAt,
        burnAfterReading: data.burnAfterReading ?? true,
      });
      setDraft("");
      toast.success("Share code created");
    } catch (sendError) {
      console.error(sendError);
      const message =
        sendError instanceof Error
          ? sendError.message
          : "Unable to create share code";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleFetch = async () => {
    if (!inputCode.trim()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/fetch/${inputCode.trim()}`);
      const data = (await res.json()) as StoredSharePayload & { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch share");
      }

      setReceivedCode(inputCode.trim());
      setReceivedShare(data);
      setInputCode("");
      toast.success("Share opened");
    } catch (fetchError) {
      console.error(fetchError);
      setReceivedCode("");
      setReceivedShare(null);
      const message =
        fetchError instanceof Error
          ? fetchError.message
          : "Unable to fetch share";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (value: string, target: Exclude<CopyTarget, null>) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(
        target === "access-code" ? "Access code copied" : "Text copied"
      );

      if (target === "received-content" && receivedCode) {
        const res = await fetch(`/api/receive/${receivedCode}`, {
          method: "POST",
        });

        if (!res.ok) {
          throw new Error("Unable to mark share as received");
        }

        setReceivedCode("");
        setReceivedShare(null);
      }

      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 1500);
    } catch (copyError) {
      console.error(copyError);
      setError("Unable to finish copy right now.");
      toast.error("Unable to copy right now");
    }
  };

  const resetShareState = () => {
    setShareCode("");
    setSentShare(null);
    setSentDeliveryStatus("pending");
    setError("");
    setCopiedTarget(null);
  };

  const handleComposerKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (loading) {
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  const handleReceiveInputKeyDown = (
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter" && !loading) {
      event.preventDefault();
      void handleFetch();
    }
  };

  const countdownLabel =
    sentDeliveryStatus === "received"
      ? "Opened"
      : sentDeliveryStatus === "expired"
        ? "Expired"
        : formatCountdown(secondsLeft);

  return (
    <section className="min-h-screen bg-[#f5f4ef] px-5 pb-20 pt-32 sm:px-8 sm:pt-36">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-start gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div className="lg:sticky lg:top-32">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2457f5]">
              Text transfer without the login
            </p>
            <h1 className="mt-5 max-w-xl text-5xl font-extrabold leading-[0.98] tracking-[-0.055em] text-[#171714] sm:text-6xl lg:text-7xl">
              Move text.<br />Not accounts.
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-[#5f5e57]">
              Paste on one device, enter a six-digit code on another, and copy.
              No signup, inbox or permanent message history.
            </p>

            <div className="mt-9 grid max-w-md grid-cols-3 border-y border-[#c9c7bd] py-4 text-sm">
              <div>
                <strong className="block text-[#171714]">5 min</strong>
                <span className="text-[#77766f]">expiry</span>
              </div>
              <div className="border-l border-[#c9c7bd] pl-5">
                <strong className="block text-[#171714]">6 digit</strong>
                <span className="text-[#77766f]">access code</span>
              </div>
              <div className="border-l border-[#c9c7bd] pl-5">
                <strong className="block text-[#171714]">1 time</strong>
                <span className="text-[#77766f]">retrieval</span>
              </div>
            </div>

            <a href="/ocr" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#2457f5] hover:underline">
              Need text from an image? Use OCR
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div id="share-workspace" className="scroll-mt-28 overflow-hidden rounded-2xl border border-[#c9c7bd] bg-white shadow-[0_18px_50px_-34px_rgba(23,23,20,0.32)]">
            <div className="flex border-b border-[#d8d6cd] bg-[#faf9f5] px-3">
              <SidebarCard
                active={mode === "send"}
                label="Send text"
                onClick={() => {
                  setMode("send");
                  setError("");
                }}
                icon={<PenLine className="h-4 w-4" strokeWidth={2} />}
              />
              <SidebarCard
                active={mode === "receive"}
                label="Receive text"
                onClick={() => {
                  setMode("receive");
                  setError("");
                }}
                icon={<Download className="h-4 w-4" strokeWidth={2} />}
              />
            </div>

            <div className="min-h-[470px] p-5 sm:p-8">
              {error && (
                <div role="alert" className="mb-5 rounded-lg border border-[#d88484] bg-[#fff1f1] px-4 py-3 text-sm font-medium text-[#8b2525]">
                  {error}
                </div>
              )}

              {mode === "send" && !sentShare && (
                <>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-extrabold tracking-tight text-[#171714]">What do you need to move?</h2>
                      <p className="mt-1 text-sm text-[#77766f]">Enter sends. Shift + Enter adds a new line.</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#77766f]">
                      {draft.length.toLocaleString()} / {SHARE_TEXT_MAX_CHARACTERS.toLocaleString()}
                    </span>
                  </div>

                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value.slice(0, SHARE_TEXT_MAX_CHARACTERS))}
                    onKeyDown={handleComposerKeyDown}
                    placeholder="Paste a URL, command, address, note..."
                    spellCheck
                    maxLength={SHARE_TEXT_MAX_CHARACTERS}
                    className="mt-6 h-[235px] w-full resize-none rounded-xl border border-[#c9c7bd] bg-[#faf9f5] px-4 py-4 text-base leading-7 text-[#171714] outline-none transition placeholder:text-[#a09f98] focus:border-[#2457f5] focus:bg-white"
                  />

                  <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <InlineStat icon={<FileText className="h-4 w-4" />} value={draft.length.toString()} label="characters" />
                      <InlineStat icon={<Clock3 className="h-4 w-4" />} value="5 min" label="auto-expiry" />
                    </div>
                    <GlowButton onClick={handleSend} disabled={loading || !draft.trim()}>
                      <span className="inline-flex items-center gap-2">
                        {loading ? "Creating code..." : "Create access code"}
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </GlowButton>
                  </div>
                </>
              )}

              {mode === "send" && sentShare && (
                <div>
                  <div className="flex items-start justify-between gap-5">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#2457f5]">Ready to receive</p>
                      <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Use this code on the other device</h2>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#5f5e57]">{countdownLabel}</span>
                  </div>

                  <div className="mt-7 rounded-xl border border-[#c9c7bd] bg-[#f0efe9] px-5 py-10 text-center">
                    <div className="font-mono text-4xl font-bold tracking-[0.28em] text-[#171714] sm:text-5xl">{shareCode}</div>
                    <p className="mt-4 text-sm text-[#696860]">The code expires in five minutes and works once.</p>
                  </div>

                  <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <StatCard icon={<Clock3 className="h-4 w-4" />} value={formatCountdown(secondsLeft)} label="remaining" />
                    <div className="flex gap-3">
                      <GlowButton variant="secondary" onClick={() => handleCopy(shareCode, "access-code")}>
                        {copiedTarget === "access-code" ? "Copied" : "Copy code"}
                      </GlowButton>
                      <GlowButton onClick={resetShareState}>Start over</GlowButton>
                    </div>
                  </div>
                </div>
              )}

              {mode === "receive" && (
                <>
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-[#171714]">Enter the code from the sending device</h2>
                    <p className="mt-1 text-sm text-[#77766f]">The text is removed after you copy it.</p>
                  </div>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <input
                      value={inputCode}
                      onChange={(event) => setInputCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                      onKeyDown={handleReceiveInputKeyDown}
                      placeholder="000000"
                      inputMode="numeric"
                      aria-label="Six-digit access code"
                      className="h-14 w-full rounded-lg border border-[#c9c7bd] bg-[#faf9f5] px-5 text-center font-mono text-2xl font-bold tracking-[0.28em] text-[#171714] outline-none transition placeholder:text-[#bbb9b0] focus:border-[#2457f5] focus:bg-white"
                    />
                    <GlowButton onClick={handleFetch} disabled={loading || inputCode.trim().length !== 6}>
                      {loading ? "Opening..." : "Open share"}
                    </GlowButton>
                  </div>

                  {!receivedShare && (
                    <div className="mt-7 flex min-h-[230px] items-center justify-center rounded-xl border border-dashed border-[#c9c7bd] bg-[#faf9f5] px-6 text-center text-sm text-[#77766f]">
                      Your received text will appear here.
                    </div>
                  )}

                  {receivedShare && (
                    <div className="mt-7">
                      <div className="rounded-xl border border-[#c9c7bd] bg-[#faf9f5] p-4">
                        <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-[#2457f5]">One-time share</p>
                        <div className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-[#d8d6cd] bg-white p-4 text-base leading-7 text-[#282824]">{receivedShare.text}</div>
                      </div>
                      <div className="mt-5 flex flex-wrap justify-end gap-3">
                        <GlowButton variant="secondary" onClick={() => handleCopy(receivedShare.text, "received-content")}>
                          {copiedTarget === "received-content" ? "Copied" : "Copy and remove"}
                        </GlowButton>
                        <GlowButton onClick={() => { setReceivedCode(""); setReceivedShare(null); setError(""); }}>
                          Close
                        </GlowButton>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-20 grid border-y border-[#c9c7bd] md:grid-cols-3">
          {featureCards.map((feature, index) => (
            <div key={feature.title} className={`flex gap-4 px-2 py-8 md:px-7 ${index < featureCards.length - 1 ? "md:border-r md:border-[#c9c7bd]" : ""}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e5ebff] text-[#2457f5]">{feature.icon}</span>
              <div>
                <h3 className="font-extrabold tracking-tight text-[#171714]">{feature.title}</h3>
                <p className="mt-1 text-sm leading-6 text-[#696860]">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
