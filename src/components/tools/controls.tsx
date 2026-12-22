"use client";

import { useEffect, useState, useRef, type ReactNode } from "react";
import { Maximize2, Minimize2, Copy } from "lucide-react";
import { workspaceFrame, workspaceGrid } from "@/components/calculators/calculator-workspace";
import { useHydrated } from "@/hooks/use-hydrated";
import { NumericInput } from "@/components/shared/numeric-input";

export function ToolColumns({ children }: { children: ReactNode }) {
  return <div className={`split ${workspaceGrid}`}>{children}</div>;
}
export function Field({
  label,
  value,
  set,
  error,
  id,
  signed = false,
}: {
  label: string;
  value: string;
  set: (s: string) => void;
  error?: string;
  id: string;
  signed?: boolean;
}) {
  return (
    <NumericInput
      id={id}
      label={label}
      value={value}
      allowDecimal={false}
      inputMode={signed ? "text" : "numeric"}
      onChange={(e) => set(e.target.value)}
      error={error}
    />
  );
}
export function Workspace({ children, full = false }: { children: ReactNode; full?: boolean }) {
  const hydrated = useHydrated();
  const ref = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const panel = ref.current;
    const native = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement) void document.exitFullscreen();
        setExpanded(false);
      }
    };
    document.addEventListener("fullscreenchange", native);
    document.addEventListener("keydown", escape);
    const siblings: HTMLElement[] = [];
    for (
      let node = panel;
      node?.parentElement && node !== document.body;
      node = node.parentElement
    ) {
      for (const other of node.parentElement.children)
        if (other !== node && other instanceof HTMLElement && !other.inert) {
          siblings.push(other);
          other.inert = true;
        }
    }
    return () => {
      siblings.forEach((s) => (s.inert = false));
      document.removeEventListener("fullscreenchange", native);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);
  return (
    <section
      aria-label="Calculator workspace"
      ref={ref}
      className={workspaceFrame + " calc-body workbench " + (expanded ? "expanded" : "")}
    >
      <fieldset disabled={!hydrated} className="contents">
        {full && (
          <button
            className="expand"
            aria-label={expanded ? "Exit full screen" : "Full screen"}
            title={expanded ? "Exit full screen" : "Full screen"}
            onClick={() => {
              if (expanded) {
                if (document.fullscreenElement) void document.exitFullscreen();
                setExpanded(false);
              } else {
                setExpanded(true);
                void ref.current?.requestFullscreen?.().catch(() => {});
              }
            }}
          >
            {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        )}
        {children}
      </fieldset>
    </section>
  );
}
export function CopyButton({
  text,
  label = "Copy",
}: {
  text: string | (() => string);
  label?: string;
}) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const id = setTimeout(() => setStatus(""), 2200);
    return () => clearTimeout(id);
  }, [status]);
  return (
    <>
      <button
        disabled={!text}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(typeof text === "string" ? text : text());
            setStatus("Copied");
          } catch {
            setStatus("Clipboard blocked. Select and copy manually.");
          }
        }}
      >
        <Copy size={16} />
        {label}
      </button>
      <span role="status">{status}</span>
    </>
  );
}
export function download(filename: string, data: Blob | string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = URL.createObjectURL(
    typeof data === "string"
      ? new Blob([data], { type: filename.endsWith("csv") ? "text/csv" : "text/plain" })
      : data
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function useChime() {
  const audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    []
  );
  function unlock() {
    if (!window.AudioContext) return;
    try {
      audio.current ??= new AudioContext();
      void audio.current.resume().catch(() => {});
    } catch {
      // A restricted audio device must not block the timer or the coin toss.
      audio.current = null;
    }
  }
  function play(volume: number) {
    const ctx = audio.current;
    if (!ctx || !volume) return;
    const tone = ctx.createOscillator(),
      gain = ctx.createGain();
    tone.frequency.value = 880;
    gain.gain.setValueAtTime(volume * 0.002, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
    tone.connect(gain).connect(ctx.destination);
    tone.start();
    tone.stop(ctx.currentTime + 0.81);
  }
  return { unlock, play };
}
