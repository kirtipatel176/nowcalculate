"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { compileGraph, sampleGraph } from "@/calculators/mathematics/graph";
import { Workspace, download } from "./controls";

const initial = { x: 0, y: 0, span: 16 };
const palette = ["#2563eb", "#db2777", "#0f766e", "#9333ea", "#b45309", "#dc2626"];
const format = (n: number) => (Number.isFinite(n) ? String(Number(n.toPrecision(6))) : "undefined");
function row(id: number, text = "") {
  return { id, text, color: palette[id % palette.length], enabled: true };
}
export function Graph() {
  const [rows, setRows] = useState([row(0, "x²"), row(1, "2x + 3")]);
  const next = useRef(2);
  const [active, select] = useState(0),
    [grid, setGrid] = useState(true),
    [deg, degrees] = useState(false);
  const [view, setView] = useState(initial),
    [coordinate, setCoordinate] = useState("0");
  const point = coordinate.trim() ? Number(coordinate) : NaN;
  const valid = Number.isFinite(point);
  const inspect = (x: number) => setCoordinate(String(x));
  const canvas = useRef<HTMLCanvasElement>(null),
    drag = useRef<{ x: number; y: number } | null>(null);
  const expressions = useMemo(
    () =>
      rows.map((r) => {
        if (!r.text.trim()) return { ...r, fn: null, error: "" };
        try {
          return { ...r, fn: compileGraph(r.text, deg), error: "" };
        } catch (e) {
          return { ...r, fn: null, error: e instanceof Error ? e.message : "Check expression." };
        }
      }),
    [rows, deg]
  );
  const plotted = expressions.filter((r) => r.enabled && r.fn);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const draw = () => {
      const style = getComputedStyle(el);
      const w = el.clientWidth,
        h = el.clientHeight,
        dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.scale(dpr, dpr);
      const scale = w / view.span;
      const ox = w / 2 - view.x * scale,
        oy = h / 2 + view.y * scale;
      const unit = 10 ** Math.floor(Math.log10(60 / scale));
      const tick = unit * ([1, 2, 5, 10].find((x) => x * unit * scale >= 45) ?? 10);
      ctx.fillStyle = style.getPropertyValue("--color-surface");
      ctx.fillRect(0, 0, w, h);
      ctx.font = "12px system-ui";
      ctx.fillStyle = style.getPropertyValue("--color-text-primary");
      const line = (x: number, y: number, endX: number, endY: number, color: string) => {
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      };
      for (let i = 0; i < w / 45 + 2; i++) {
        const k = Math.ceil(-ox / (scale * tick)) + i,
          px = ox + k * tick * scale;
        if (grid) line(px, 0, px, h, style.getPropertyValue("--color-border"));
        if (k) ctx.fillText(format(k * tick), px + 3, Math.max(14, Math.min(h - 5, oy + 16)));
      }
      for (let i = 0; i < h / 45 + 2; i++) {
        const k = Math.floor(oy / (scale * tick)) - i,
          py = oy - k * tick * scale;
        if (grid) line(0, py, w, py, style.getPropertyValue("--color-border"));
        if (k) ctx.fillText(format(k * tick), Math.max(4, Math.min(w - 40, ox + 5)), py - 4);
      }
      line(0, oy, w, oy, style.getPropertyValue("--color-text-secondary"));
      line(ox, 0, ox, h, style.getPropertyValue("--color-text-secondary"));
      ctx.fillText("x", w - 14, Math.max(15, Math.min(h - 8, oy - 7)));
      ctx.fillText("y", Math.max(6, Math.min(w - 16, ox - 13)), 15);
      ctx.lineWidth = 2;
      for (const { fn, color, enabled } of expressions) {
        if (!fn || !enabled) continue;
        ctx.strokeStyle = color;
        ctx.beginPath();
        let gap = true;
        for (const [x, y] of sampleGraph(
          fn,
          -ox / scale,
          (w - ox) / scale,
          Math.min(1500, w),
          scale
        )) {
          const px = ox + x * scale,
            py = oy - y * scale;
          if (!Number.isFinite(py) || Math.abs(py) > 1e6) {
            gap = true;
            continue;
          }
          if (gap) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          gap = false;
        }
        ctx.stroke();
        const py = oy - fn(point) * scale;
        if (py >= 0 && py <= h) {
          ctx.beginPath();
          ctx.fillStyle = ctx.strokeStyle;
          ctx.arc(ox + point * scale, py, 4, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    };
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    draw();
    return () => {
      observer.disconnect();
    };
  }, [expressions, grid, view, point]);
  function update(id: number, patch: Partial<ReturnType<typeof row>>) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function zoom(f: number) {
    setView((v) => ({ ...v, span: Math.min(100000, Math.max(0.0001, v.span * f)) }));
  }
  function pan(dx: number, dy: number) {
    setView((v) => ({ ...v, x: v.x - dx * v.span, y: v.y + dy * v.span }));
  }
  function controls(r: (typeof expressions)[number], i: number) {
    return (
      <div key={r.id}>
        <div className="equation">
          <label className="check justify-center">
            <input
              aria-label={"Show equation " + (i + 1)}
              type="checkbox"
              checked={r.enabled}
              onChange={(e) => update(r.id, { enabled: e.target.checked })}
            />
          </label>
          <input
            aria-label={"Color " + (i + 1)}
            type="color"
            value={r.color}
            onChange={(e) => update(r.id, { color: e.target.value })}
          />
          <input
            id={"eq-" + r.id}
            aria-label={"Equation " + (i + 1)}
            placeholder="y = sin(x)"
            value={r.text}
            spellCheck={false}
            onFocus={() => select(r.id)}
            aria-invalid={!!r.error}
            aria-describedby={r.error ? "err-" + r.id : undefined}
            onChange={(e) => update(r.id, { text: e.target.value })}
          />
          <button
            aria-label={"Remove equation " + (i + 1)}
            onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
          >
            ×
          </button>
        </div>
        {r.error && (
          <p id={"err-" + r.id} role="alert">
            {r.error}
          </p>
        )}
      </div>
    );
  }
  function add() {
    const id = next.current++;
    setRows((rs) => [...rs, row(id)]);
    select(id);
    requestAnimationFrame(() => {
      const input = document.getElementById("eq-" + id);
      const panel = input?.closest("details");
      if (panel) panel.open = true;
      input?.focus();
    });
  }
  const target = rows.find((r) => r.id === active) ?? rows[0];
  return (
    <Workspace full>
      <div className="plot-layout">
        <div className="stack">
          <h2 className="calc-section-heading">Equations</h2>
          {expressions[0] && controls(expressions[0], 0)}
        </div>
        <div className="stack plot-settings">
          {rows.length > 1 && (
            <details open>
              <summary>More expressions ({rows.length - 1})</summary>
              {expressions.slice(1).map((r, i) => controls(r, i + 1))}
            </details>
          )}
          <div className="actions">
            <button disabled={rows.length >= 6} onClick={add}>
              + Add equation
            </button>
            <button
              onClick={() => {
                setRows([row(next.current++)]);
                inspect(0);
              }}
            >
              Clear all
            </button>
          </div>
          <details>
            <summary>Math keyboard</summary>
            <div className="actions">
              {[
                "x",
                "²",
                "^",
                "(",
                ")",
                "π",
                "sin(",
                "cos(",
                "tan(",
                "sqrt(",
                "abs(",
                "ln(",
                "log(",
                "exp(",
                "+",
                "-",
                "*",
                "/",
                "⌫",
              ].map((key) => (
                <button
                  key={key}
                  disabled={!target}
                  onClick={() => {
                    const el = document.getElementById(
                      "eq-" + target.id
                    ) as HTMLInputElement | null;
                    if (!el) return;
                    const from = el.selectionStart ?? target.text.length,
                      to = el.selectionEnd ?? from;
                    const start = key === "⌫" && from === to ? Math.max(0, from - 1) : from;
                    const token = key === "⌫" ? "" : key;
                    update(target.id, {
                      text: target.text.slice(0, start) + token + target.text.slice(to),
                    });
                    requestAnimationFrame(() => {
                      el.focus();
                      el.setSelectionRange(start + token.length, start + token.length);
                    });
                  }}
                >
                  {key}
                </button>
              ))}
            </div>
          </details>
          <div className="actions">
            <button aria-pressed={!deg} onClick={() => degrees(false)}>
              Radians
            </button>
            <button aria-pressed={deg} onClick={() => degrees(true)}>
              Degrees
            </button>
          </div>
          <p>
            Use x, powers or functions like sin(x). Drag to pan. Move over the graph to inspect
            values.
          </p>
        </div>
        <div className="stack plot-results">
          <div className="actions">
            <button aria-label="Zoom in" onClick={() => zoom(0.5)}>
              +
            </button>
            <button aria-label="Zoom out" onClick={() => zoom(2)}>
              −
            </button>
            <button
              onClick={() => {
                setView(initial);
                inspect(0);
              }}
            >
              Reset graph
            </button>
            <button aria-pressed={grid} onClick={() => setGrid(!grid)}>
              Grid
            </button>
            <button
              disabled={!plotted.length}
              onClick={() =>
                canvas.current?.toBlob((blob) => {
                  if (blob) download("graph.png", blob);
                })
              }
            >
              Export PNG
            </button>
          </div>
          <canvas
            className="plot"
            aria-label="Function graph. Arrow keys pan. Plus and minus zoom. Use the table below for values."
            ref={canvas}
            tabIndex={0}
            onKeyDown={(e) => {
              const key = e.key;
              if (key.startsWith("Arrow")) {
                e.preventDefault();
                pan(
                  key === "ArrowLeft" ? 0.1 : key === "ArrowRight" ? -0.1 : 0,
                  key === "ArrowUp" ? 0.1 : key === "ArrowDown" ? -0.1 : 0
                );
              }
              if (key === "+") zoom(0.5);
              if (key === "-") zoom(2);
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY };
              inspect(
                view.x + (e.nativeEvent.offsetX / e.currentTarget.clientWidth - 0.5) * view.span
              );
            }}
            onLostPointerCapture={() => (drag.current = null)}
            onPointerMove={(e) => {
              const w = e.currentTarget.clientWidth;
              if (drag.current) {
                pan((e.clientX - drag.current.x) / w, (e.clientY - drag.current.y) / w);
                drag.current = { x: e.clientX, y: e.clientY };
              } else inspect(view.x + (e.nativeEvent.offsetX / w - 0.5) * view.span);
            }}
          />
          <p aria-live="off">
            Approximate values · x = {format(point)}{" "}
            {plotted.map((r) => (
              <span key={r.id}>
                {" "}
                · {r.text.replace(/^y\s*=/i, "")} ≈ {format(r.fn!(point))}
              </span>
            ))}
          </p>
          <details>
            <summary>Table of values</summary>
            <label>
              Inspect x
              <input
                type="number"
                step="any"
                aria-invalid={!valid}
                aria-describedby={!valid ? "coordinate-error" : undefined}
                value={coordinate}
                onChange={(e) => setCoordinate(e.target.value)}
              />
            </label>
            {!valid ? (
              <p role="alert" id="coordinate-error">
                Enter a finite x value.
              </p>
            ) : (
              <div className="scroll-list" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th>x</th>
                      {plotted.map((r) => (
                        <th key={r.id}>{r.text}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[-2, -1, 0, 1, 2].map((i) => {
                      const x = point + i;
                      return (
                        <tr key={i}>
                          <td>{format(x)}</td>
                          {plotted.map((r) => (
                            <td key={r.id}>{format(r.fn!(x))}</td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </details>
        </div>
      </div>
    </Workspace>
  );
}
