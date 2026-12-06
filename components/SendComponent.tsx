"use client";

import {
  ArrowRight,
  Clock3,
  Download,
  FileText,
  PenLine,
} from "lucide-react";
import {
  useEffect,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import CodeSlots from "@/components/CodeSlots";
import GradientASCII from "@/components/GradientASCII";
import {
  SHARE_EXPIRY_SECONDS,
  SHARE_TEXT_MAX_CHARACTERS,
  type ShareDeliveryStatus,
  type StoredSharePayload,
} from "@/lib/share";

type Mode = "send" | "receive";
type CopyTarget = "access-code" | "received-content" | null;
type CodeStatus = "idle" | "success" | "error";

interface SentShareState {
  code: string;
  expiresAt: number;
  burnAfterReading: boolean;
}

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
      className={`group flex items-center gap-2 border-b px-4 py-4 text-sm font-bold transition ${
        active ? "border-white text-white" : "border-transparent text-white/48 hover:text-white"
      }`}
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-md ${active ? "bg-white text-black" : "bg-white/8 text-white/45"}`}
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
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white/8 text-white">
        {icon}
      </span>
      <span>
        <span className="block text-xl font-bold leading-none text-white">
          {value}
        </span>
        <span className="mt-1 block text-xs text-white/42">{label}</span>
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
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white/8 text-white">
        {icon}
      </span>
      <span>
        <span className="block text-[15px] font-bold leading-none text-white">
          {value}
        </span>
        <span className="mt-1 block text-xs text-white/42">{label}</span>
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
            ? "bg-white text-black hover:bg-white/88"
            : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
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
  const [codeStatus, setCodeStatus] = useState<CodeStatus>("idle");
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

  const handleFetch = async (codeOverride?: string) => {
    const codeToOpen = (codeOverride ?? inputCode).trim();
    if (codeToOpen.length !== 6) {
      return;
    }

    setLoading(true);
    setError("");
    setCodeStatus("idle");

    try {
      const res = await fetch(`/api/fetch/${codeToOpen}`);
      const data = (await res.json()) as StoredSharePayload & { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch share");
      }

      setReceivedCode(codeToOpen);
      setReceivedShare(data);
      setInputCode(codeToOpen);
      setCodeStatus("success");
      toast.success("Share opened");
    } catch (fetchError) {
      console.error(fetchError);
      setReceivedCode("");
      setReceivedShare(null);
      setCodeStatus("error");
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

  const countdownLabel =
    sentDeliveryStatus === "received"
      ? "Opened"
      : sentDeliveryStatus === "expired"
        ? "Expired"
        : formatCountdown(secondsLeft);

  return (
    <section className="relative min-h-screen overflow-hidden bg-black px-5 pb-8 pt-24 text-white sm:px-8 sm:pt-28">
      <div className="absolute inset-0">
        <GradientASCII
          colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={18}
          density={0.8}
          glyphOpacity={0.85}
          glow={0.2}
          depthOfField={0}
          flicker={0.2}
          softness={0.5}
          scale={1}
          flow={0.5}
          speed={1}
          gradientOpacity={0.9}
          grain={0.08}
          variation={0}
          mouseInteraction
          scrambleRadius={0.1}
          clickEffect="wave"
          intro
          lightMode={false}
        />
      </div>
      <div className="relative mx-auto grid w-full max-w-[1800px] items-start gap-10 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-20 2xl:gap-28">
        <div className="lg:pb-8">
          <h1 className="text-[clamp(1.45rem,4.7vw,5.4rem)] font-extrabold leading-[0.94] tracking-[-0.055em] text-white">
            <span className="block whitespace-nowrap">Ephemeral Cross-Device</span>
            <span className="block whitespace-nowrap">Information Sharing</span>
          </h1>
          <p className="mt-8 max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8 xl:text-xl xl:leading-9">
            Enter text on one device. Use the six-digit code on the other.
            Unopened shares expire after five minutes.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-white/60 sm:text-sm xl:text-base">
            <span>No account</span><span aria-hidden="true">/</span>
            <span>One-time retrieval</span><span aria-hidden="true">/</span>
            <span>Five-minute expiry</span>
          </div>
          <a href="/ocr" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-white underline decoration-white/40 underline-offset-4 transition hover:decoration-white xl:text-base">
            Extract text from an image <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div id="share-workspace" className="scroll-mt-24 overflow-hidden rounded-[24px] border border-white/16 bg-[#09090b]/94 shadow-[0_30px_100px_-42px_rgba(0,0,0,0.9)]">
          <div className="flex border-b border-white/10 px-3 sm:px-5">
            <SidebarCard
              active={mode === "send"}
              label="Send"
              onClick={() => {
                setMode("send");
                setError("");
              }}
              icon={<PenLine className="h-4 w-4" strokeWidth={2} />}
            />
            <SidebarCard
              active={mode === "receive"}
              label="Receive"
              onClick={() => {
                setMode("receive");
                setError("");
                setCodeStatus("idle");
              }}
              icon={<Download className="h-4 w-4" strokeWidth={2} />}
            />
          </div>

          <div className="min-h-[500px] p-5 sm:p-8 lg:p-10 2xl:min-h-[540px] 2xl:p-12">
            {error && (
              <div role="alert" className="mb-5 rounded-xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-100">
                {error}
              </div>
            )}

            {mode === "send" && !sentShare && (
              <>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-white xl:text-2xl">Send text</h2>
                    <p className="mt-1 text-sm text-white/42">Enter sends. Shift + Enter adds a line.</p>
                  </div>
                  <span className="shrink-0 text-xs text-white/38">
                    {draft.length.toLocaleString()} / {SHARE_TEXT_MAX_CHARACTERS.toLocaleString()}
                  </span>
                </div>

                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value.slice(0, SHARE_TEXT_MAX_CHARACTERS))}
                  onKeyDown={handleComposerKeyDown}
                  placeholder="Paste text..."
                  spellCheck
                  maxLength={SHARE_TEXT_MAX_CHARACTERS}
                  className="mt-6 h-[250px] w-full resize-none rounded-xl border border-white/12 bg-white/[0.045] px-5 py-5 text-base leading-7 text-white outline-none transition placeholder:text-white/25 focus:border-white/35 focus:bg-white/[0.06] 2xl:h-[280px] 2xl:text-lg"
                />

                <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-5">
                    <InlineStat icon={<FileText className="h-4 w-4" />} value={draft.length.toString()} label="characters" />
                    <InlineStat icon={<Clock3 className="h-4 w-4" />} value="5 min" label="expiry" />
                  </div>
                  <GlowButton onClick={handleSend} disabled={loading || !draft.trim()}>
                    <span className="inline-flex items-center gap-2">
                      {loading ? "Creating..." : "Create code"}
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
                    <h2 className="text-xl font-bold text-white">Use this code on the other device</h2>
                    <p className="mt-1 text-sm text-white/42">It works once and expires automatically.</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-white/60">{countdownLabel}</span>
                </div>

                <div className="mt-8 flex flex-wrap gap-2 sm:gap-3">
                  {shareCode.split("").map((digit, index) => (
                    <span key={`${digit}-${index}`} className="grid h-14 w-11 place-items-center rounded-xl bg-white font-mono text-xl font-bold text-black sm:h-16 sm:w-12 sm:text-2xl">
                      {digit}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <StatCard icon={<Clock3 className="h-4 w-4" />} value={formatCountdown(secondsLeft)} label="remaining" />
                  <div className="flex gap-3">
                    <GlowButton variant="secondary" onClick={() => handleCopy(shareCode, "access-code")}>
                      {copiedTarget === "access-code" ? "Copied" : "Copy code"}
                    </GlowButton>
                    <GlowButton onClick={resetShareState}>New share</GlowButton>
                  </div>
                </div>
              </div>
            )}

            {mode === "receive" && (
              <>
                <div>
                  <h2 className="text-xl font-bold text-white">Enter the six-digit code</h2>
                  <p className="mt-1 text-sm text-white/42">Type or paste it. The share opens when the sixth digit lands.</p>
                </div>

                <div className="mt-8 overflow-visible">
                  <CodeSlots
                    length={6}
                    value={inputCode}
                    status={codeStatus}
                    onChange={(code: string) => {
                      setInputCode(code);
                      if (codeStatus === "error" && code.length > 0) setCodeStatus("idle");
                    }}
                    onComplete={(code: string) => void handleFetch(code)}
                    accentColor="#f5f5f5"
                    inkColor="#f5f5f5"
                    slotColor="#27272a"
                    digitColor="#18181b"
                    dangerColor="#ff3b30"
                    slotSize={48}
                    gap={8}
                    radius={12}
                    bounce={0.2}
                    settle={0.3}
                    rise={8}
                    cascade={20}
                    mask={false}
                    caret
                    disabled={loading}
                    autoFocus
                  />
                  {loading && <p className="mt-4 text-sm text-white/45">Opening share...</p>}
                </div>

                {!receivedShare && !loading && (
                  <p className="mt-8 border-t border-white/10 pt-5 text-sm text-white/34">
                    The received text will appear below the code.
                  </p>
                )}

                {receivedShare && (
                  <div className="mt-7 border-t border-white/10 pt-6">
                    <div className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-white/[0.05] p-4 text-base leading-7 text-white/78">
                      {receivedShare.text}
                    </div>
                    <div className="mt-5 flex flex-wrap justify-end gap-3">
                      <GlowButton variant="secondary" onClick={() => handleCopy(receivedShare.text, "received-content")}>
                        {copiedTarget === "received-content" ? "Copied" : "Copy and remove"}
                      </GlowButton>
                      <GlowButton onClick={() => {
                        setReceivedCode("");
                        setReceivedShare(null);
                        setInputCode("");
                        setCodeStatus("idle");
                        setError("");
                      }}>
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
    </section>
  );
}
