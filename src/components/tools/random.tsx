"use client";

import { useState } from "react";
import { drawNumbers, flipCoins, integer } from "@/calculators/utilities/random";
import { ToolColumns, Workspace, Field, CopyButton, download, useChime } from "./controls";
export function RandomNumbers() {
  const [min, setMin] = useState("1"),
    [max, setMax] = useState("100"),
    [qty, setQty] = useState("1");
  const [duplicates, setDuplicates] = useState(true),
    [order, setOrder] = useState("Random");
  const [history, setHistory] = useState<number[][]>([]);
  const a = integer(min),
    b = integer(max),
    n = integer(qty);
  const bounds = a !== null && b !== null && a > b;
  const error =
    !n || n < 1 || n > 1000
      ? "Choose 1 to 1,000 whole numbers."
      : !duplicates && a !== null && b !== null && !bounds && b - a + 1 < n
        ? "Choose fewer numbers or allow duplicates."
        : undefined;
  const values = history[0] ?? [];
  function generate() {
    if (a === null || b === null || !n || bounds || error) return;
    const draw = drawNumbers(a, b, n, !duplicates);
    if (order !== "Random") draw.sort((x, y) => (order === "Ascending" ? x - y : y - x));
    setHistory((h) => [draw, ...h].slice(0, 20));
  }
  return (
    <Workspace>
      <ToolColumns>
        <div className="stack">
          <div className="pair">
            <Field
              id="min"
              label="Minimum"
              value={min}
              set={setMin}
              signed
              error={a === null ? "Enter a safe integer." : undefined}
            />
            <Field
              id="max"
              label="Maximum"
              value={max}
              set={setMax}
              signed
              error={
                b === null
                  ? "Enter a safe integer."
                  : bounds
                    ? "Maximum must be at least the minimum."
                    : undefined
              }
            />
          </div>
          <div className="actions">
            {[6, 10, 100, 1000].map((v) => (
              <button
                key={v}
                onClick={() => {
                  setMin("1");
                  setMax(String(v));
                }}
              >
                1–{v.toLocaleString("en-US")}
              </button>
            ))}
          </div>
          <Field id="qty" label="How many numbers?" value={qty} set={setQty} error={error} />
          <label className="check">
            <input
              type="checkbox"
              checked={duplicates}
              onChange={(e) => setDuplicates(e.target.checked)}
            />{" "}
            Allow duplicates
          </label>
          <label>
            Order
            <select value={order} onChange={(e) => setOrder(e.target.value)}>
              {["Random", "Ascending", "Descending"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button
            className="primary"
            disabled={a === null || b === null || bounds || !!error}
            onClick={generate}
          >
            Generate
          </button>
        </div>
        <div className="stack">
          <div className="readout">
            <span role="status">
              {values.length ? values.length + " drawn" : "Ready to draw"}
              {values.length <= 6 && <span className="sr-only">{values.join(", ")}</span>}
            </span>
            <strong
              tabIndex={values.length > 6 ? 0 : undefined}
              className={values.length > 6 ? "small-list" : "calc-primary-result"}
            >
              {values.join(", ") || "—"}
            </strong>
          </div>
          <div className="actions">
            <CopyButton text={values.join(", ")} />
            <button
              disabled={!values.length}
              onClick={() => download("numbers.csv", "Number\n" + values.join("\n"))}
            >
              Export CSV
            </button>
          </div>
          <details>
            <summary>Last 20 draws ({history.length})</summary>
            <div className="scroll-list" tabIndex={0}>
              {history.map((row, i) => (
                <p key={i}>{row.join(", ")}</p>
              ))}
            </div>
          </details>
          <button disabled={!history.length} onClick={() => setHistory([])}>
            Clear history
          </button>
        </div>
      </ToolColumns>
    </Workspace>
  );
}
export function CoinFlip() {
  const [amount, setAmount] = useState("1"),
    [heads, setHeads] = useState("Heads"),
    [tails, setTails] = useState("Tails");
  const [sound, setSound] = useState(false),
    audio = useChime();
  const [stats, setStats] = useState({ heads: 0, total: 0, history: [] as boolean[] });
  const error = !heads.trim() || !tails.trim() || heads.trim() === tails.trim();
  const face = stats.history[0];
  const name = (v: boolean) => (v ? heads : tails);
  function toss() {
    const flips = flipCoins(Number(amount));
    if (sound) {
      audio.unlock();
      audio.play(35);
    }
    setStats((s) => ({
      heads: s.heads + flips.filter(Boolean).length,
      total: s.total + flips.length,
      history: [...flips.slice().reverse(), ...s.history].slice(0, 1000),
    }));
  }
  return (
    <Workspace>
      <ToolColumns>
        <div className="stack text-center">
          <svg
            key={stats.total}
            className={stats.total ? "coin tossed" : "coin"}
            viewBox="0 0 160 160"
            aria-hidden="true"
          >
            <circle cx="80" cy="80" r="75" fill="#fbbf24" stroke="#92400e" strokeWidth="4" />
            <circle
              cx="80"
              cy="80"
              r="66"
              fill="#fef3c7"
              stroke="#b45309"
              strokeWidth="4"
              strokeDasharray="2 5"
            />
            <circle cx="80" cy="80" r="57" fill="#fcd34d" stroke="#b45309" strokeWidth="2" />
            <text x="80" y="100" textAnchor="middle" fill="#78350f" fontSize="60" fontWeight="700">
              {face === undefined ? "?" : face ? "H" : "T"}
            </text>
          </svg>
          <div className="readout" role="status">
            {face === undefined
              ? "Choose a batch size"
              : "Latest flip · " + (face ? "Heads" : "Tails")}
            <strong className="calc-primary-result">
              {face === undefined ? "Ready" : name(face)}
            </strong>
          </div>
          <button className="primary" onClick={toss} disabled={error}>
            Flip coin
          </button>
        </div>
        <div className="stack">
          <label>
            Flips per turn
            <select value={amount} onChange={(e) => setAmount(e.target.value)}>
              {[1, 10, 50, 100, 500, 1000].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <div className="pair">
            <label>
              Heads label
              <input
                aria-invalid={error}
                aria-describedby={error ? "label-error" : undefined}
                value={heads}
                maxLength={32}
                onChange={(e) => setHeads(e.target.value)}
              />
            </label>
            <label>
              Tails label
              <input
                aria-invalid={error}
                aria-describedby={error ? "label-error" : undefined}
                value={tails}
                maxLength={32}
                onChange={(e) => setTails(e.target.value)}
              />
            </label>
          </div>
          {error && (
            <p id="label-error" role="alert">
              Use two different, nonempty labels.
            </p>
          )}
          <label className="check">
            <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />{" "}
            Sound
          </label>
          <h2 className="calc-section-heading">{stats.total} flips</h2>
          {[true, false].map((v) => {
            const count = v ? stats.heads : stats.total - stats.heads;
            return (
              <div key={String(v)}>
                <b>{name(v)}</b> · {count} (
                {stats.total ? ((count * 100) / stats.total).toFixed(1) : 0}%)
                <progress aria-label={name(v)} value={count} max={stats.total || 1} />
              </div>
            );
          })}
          <details>
            <summary>Latest 1,000 flips, newest first</summary>
            <p className="scroll-list" tabIndex={0}>
              {stats.history.map(name).join(" · ") || "No flips yet"}
            </p>
          </details>
          <button onClick={() => setStats({ total: 0, heads: 0, history: [] })}>
            Reset history
          </button>
        </div>
      </ToolColumns>
    </Workspace>
  );
}
