"use client";

import { useSyncExternalStore, useEffect, useMemo, useState, useRef } from "react";
import { writingStats, estimateTime } from "@/calculators/education/writing";
import { Field, CopyButton, Workspace, download } from "./controls";

function subscribe(callback: () => void) {
  const media = matchMedia("(min-width: 850px)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const limit = 50000;
const workerThreshold = 4000;
type Stats = ReturnType<typeof writingStats>;
const empty = writingStats("");

function useWritingStats(text: string) {
  const long = text.length > workerThreshold;
  const shortStats = useMemo(() => (long ? null : writingStats(text)), [text, long]);
  const [result, setResult] = useState<Stats | null>(null);
  useEffect(() => {
    if (!long) return;
    let worker: Worker | undefined;
    let active = true;
    const finish = (stats: Stats) => {
      worker?.terminate();
      if (active) setResult(stats);
    };
    // Avoid re-segmenting an entire essay on the main thread for each keystroke.
    const delay = setTimeout(() => {
      try {
        worker = new Worker(new URL("./writing.worker.ts", import.meta.url));
        worker.onmessage = (event: MessageEvent<Stats>) => finish(event.data);
        worker.onerror = () => {
          if (active) finish(writingStats(text));
        };
        worker.postMessage(text);
      } catch {
        finish(writingStats(text));
      }
    }, 100);
    return () => {
      active = false;
      clearTimeout(delay);
      worker?.terminate();
    };
  }, [text, long]);
  return {
    stats: shortStats ?? result ?? empty,
    pending: long && !result,
    invalidate: () => setResult(null),
  };
}
function positive(raw: string) {
  return /^\d+$/.test(raw) && Number(raw) > 0 && Number(raw) <= 1000000 ? Number(raw) : null;
}
export function Writing() {
  const [text, set] = useState(""),
    [undo, setUndo] = useState(""),
    [message, notify] = useState("");
  const [goal, target] = useState("250"),
    [read, setRead] = useState("200"),
    [speak, setSpeak] = useState("130");
  const desktop = useSyncExternalStore(
    subscribe,
    () => matchMedia("(min-width: 850px)").matches,
    () => false
  );
  const editor = useRef<HTMLTextAreaElement>(null);
  const { stats, pending, invalidate } = useWritingStats(text);
  const g = positive(goal),
    r = positive(read),
    s = positive(speak);
  function change(value: string, stash = false) {
    if (value.length > limit) {
      notify("This editor accepts up to 50,000 UTF-16 units. Please use a shorter passage.");
      return;
    }
    if (value !== text) invalidate();
    setUndo(stash ? text : "");
    set(value);
    notify("");
  }
  function insertText(clipboard: string) {
    const area = editor.current;
    if (!area || !clipboard) return;
    const value = clipboard.replace(/\r\n?/g, "\n");
    const cursor = area.selectionStart + value.length;
    const draft =
      area.value.slice(0, area.selectionStart) + value + area.value.slice(area.selectionEnd);
    change(draft, true);
    if (draft.length <= limit)
      requestAnimationFrame(() => {
        if (area.value === draft) area.setSelectionRange(cursor, cursor);
      });
  }
  async function paste() {
    try {
      insertText(await navigator.clipboard.readText());
    } catch {
      notify("Clipboard access is blocked. Paste directly into the editor.");
    }
    editor.current?.focus();
  }
  const error = "Enter a whole number from 1 to 1,000,000.";
  return (
    <Workspace full>
      <div className="writing">
        <div role="status" aria-busy={pending} className="totals">
          <div>
            <strong className="calc-primary-result">{pending ? "…" : stats.words}</strong> words
          </div>
          <div>
            <strong className="calc-primary-result">{pending ? "…" : stats.characters}</strong>{" "}
            characters
          </div>
        </div>
        <div className="stack editor">
          <label htmlFor="writing">Your text</label>
          <textarea
            id="writing"
            ref={editor}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            placeholder="Paste an assignment or start writing…"
            value={text}
            onPaste={(event) => {
              const clipboard = event.clipboardData.getData("text/plain");
              if (clipboard.length > workerThreshold) {
                event.preventDefault();
                insertText(clipboard);
              }
            }}
            onChange={(e) => change(e.target.value)}
          />
          {message && <p role="alert">{message}</p>}
          <div className="actions">
            <button onClick={paste}>Paste</button>
            <CopyButton text={text} label="Copy text" />
            <button disabled={!text} onClick={() => change("", true)}>
              Clear
            </button>
            {undo && <button onClick={() => change(undo)}>Undo</button>}
            <button disabled={!text} onClick={() => download("writing.txt", text)}>
              Download TXT
            </button>
          </div>
          <details>
            <summary>Change case</summary>
            <div className="actions">
              <button onClick={() => change(text.toUpperCase(), true)}>UPPERCASE</button>
              <button onClick={() => change(text.toLowerCase(), true)}>lowercase</button>
            </div>
          </details>
          <p>Text stays in this tab. Download a copy before leaving.</p>
        </div>
        <div className="stack">
          <div className="pair">
            <label>
              Essay preset
              <select
                value={
                  ["100", "150", "200", "250", "300", "500", "1000"].includes(goal) ? goal : ""
                }
                onChange={(e) => target(e.target.value)}
              >
                <option value="">Custom</option>
                {[100, 150, 200, 250, 300, 500, 1000].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <Field
              id="word-target"
              label="Word target"
              value={goal}
              set={target}
              error={!g ? error : undefined}
            />
          </div>
          {pending && <p role="status">Counting words…</p>}
          {!pending && g && (
            <div>
              <progress
                aria-label="Word target progress"
                max={g}
                value={Math.min(stats.words, g)}
              />
              {stats.words >= g
                ? "Target reached · " + (stats.words - g) + " over"
                : g - stats.words + " words remaining"}
            </div>
          )}
          <details key={String(desktop)} open={desktop} className="stats-detail">
            <summary>More statistics</summary>
            <dl hidden={pending}>
              {Object.entries({
                "Characters excluding spaces": stats.compact,
                Sentences: stats.sentences,
                Paragraphs: stats.paragraphs,
                Lines: stats.lines,
                "Estimated reading": r ? estimateTime(stats.words, r) : "—",
                "Estimated speaking": s ? estimateTime(stats.words, s) : "—",
              }).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="pair">
              <Field
                id="reading"
                label="Reading WPM"
                value={read}
                set={setRead}
                error={!r ? error : undefined}
              />
              <Field
                id="speaking"
                label="Speaking WPM"
                value={speak}
                set={setSpeak}
                error={!s ? error : undefined}
              />
            </div>
          </details>
          <details>
            <summary>Keyword frequency · top 15</summary>
            <dl hidden={pending}>
              {stats.frequency.map(([word, count]) => (
                <div key={word}>
                  <dt>{word}</dt>
                  <dd>{count}</dd>
                </div>
              ))}
            </dl>
            {!pending && !stats.words && "Write a few words to see their frequency."}
          </details>
        </div>
      </div>
    </Workspace>
  );
}
