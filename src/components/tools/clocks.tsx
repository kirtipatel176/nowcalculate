"use client";

import { memo, useState, useRef, useEffect, useEffectEvent, useMemo } from "react";
import { clock, phaseAt, lapStats, type Stage } from "@/calculators/utilities/clocks";
import { ToolColumns, Workspace, Field, CopyButton, download, useChime } from "./controls";

export function Timer() {
  const [mode, setMode] = useState("Countdown"),
    [values, set] = useState(["0", "5", "0", "25", "5", "15", "4"]);
  const [sound, setSound] = useState(true),
    [volume, setVolume] = useState(50),
    [repeat, setRepeat] = useState(false);
  const [notify, setNotify] = useState(false),
    [notice, setNotice] = useState("");
  const [running, run] = useState(false),
    [elapsed, update] = useState(0);
  const deadline = useRef(0),
    last = useRef(0),
    audio = useChime();
  const pomo = mode === "Pomodoro",
    focus = mode === "Study" || pomo;
  const labels = [
    "Hours",
    "Minutes",
    "Seconds",
    "Focus minutes",
    "Short break",
    "Long break",
    "Sessions",
  ];
  const max = [99, 59, 59, 180, 60, 90, 12];
  const errors = values.map((v, i) =>
    !/^\d+$/.test(v) || Number(v) < (i < 3 ? 0 : 1) || Number(v) > max[i]
      ? "Use " + (i < 3 ? 0 : 1) + "–" + max[i] + "."
      : undefined
  );
  const [h, m, s, work, short, long, count] = values.map(Number);
  const invalid = focus
    ? errors.slice(3, pomo ? 7 : 4).some(Boolean)
    : errors.slice(0, 3).some(Boolean);
  const stages: Stage[] = invalid
    ? []
    : pomo
      ? Array.from({ length: count }, (_, i) => [
          { label: "Focus " + (i + 1) + " of " + count, ms: work * 60000 },
          {
            label: i === count - 1 ? "Long break" : "Short break",
            ms: (i === count - 1 ? long : short) * 60000,
          },
        ]).flat()
      : [{ label: mode, ms: focus ? work * 60000 : (h * 3600 + m * 60 + s) * 1000 }];
  const cycle = stages.reduce((n, t) => n + t.ms, 0);
  const phase = phaseAt(stages, elapsed, repeat);
  const finished = !!cycle && phase.step === -1;
  const locked = running || (elapsed > 0 && !finished);
  function reset() {
    run(false);
    deadline.current = 0;
    last.current = 0;
    update(0);
  }
  function tick(now: number) {
    if (!deadline.current) return;
    const passed = Math.max(0, cycle + now - deadline.current);
    const current = phaseAt(stages, passed, repeat);
    update(passed);
    if (current.step !== last.current) {
      last.current = current.step;
      if (sound) audio.play(volume);
      if (notify && Notification.permission === "granted") {
        try {
          new Notification("Timer · " + current.label);
        } catch {
          setNotice("This browser cannot display notifications here.");
        }
      }
    }
    if (current.step === -1) {
      run(false);
      deadline.current = 0;
    }
  }
  const onTick = useEffectEvent(tick);
  useEffect(() => {
    if (!running) return;
    const refresh = () => onTick(Date.now());
    const interval = setInterval(refresh, 150);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [running]);
  const display = clock(phase.remaining);
  useEffect(() => {
    if (!running && !finished) return;
    const original = document.title;
    document.title = (finished ? "Finished" : display) + " · " + mode;
    return () => {
      document.title = original;
    };
  }, [display, mode, running, finished]);
  function start() {
    if (!cycle || deadline.current) return;
    if (sound) audio.unlock();
    if (finished) {
      update(0);
      last.current = 0;
    }
    deadline.current = Date.now() + cycle - (finished ? 0 : elapsed);
    run(true);
  }
  function field(i: number) {
    return (
      <Field
        key={i}
        id={"timer-" + i}
        label={labels[i]}
        value={values[i]}
        error={errors[i]}
        set={(v) => {
          reset();
          set(values.map((old, j) => (j === i ? v : old)));
        }}
      />
    );
  }
  return (
    <Workspace full>
      <ToolColumns>
        <div className="stack text-center">
          <div className="dial">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <circle
                cx="100"
                cy="100"
                r="94"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="5"
              />
              <circle
                cx="100"
                cy="100"
                r="94"
                fill="none"
                stroke="var(--color-primary)"
                strokeLinecap="round"
                strokeWidth="5"
                pathLength="1"
                strokeDasharray={phase.progress + " 1"}
                transform="rotate(-90 100 100)"
              />
            </svg>
            <span role="status">
              {cycle ? phase.label : mode}
              {locked && !running ? " · Paused" : ""}
            </span>
            <strong role="timer">{display}</strong>
          </div>
          <div className="actions justify-center">
            {running ? (
              <button
                className="primary"
                onClick={() => {
                  tick(Date.now());
                  deadline.current = 0;
                  run(false);
                }}
              >
                Pause
              </button>
            ) : (
              <button className="primary" disabled={!cycle} onClick={start}>
                {elapsed && !finished ? "Resume" : "Start"}
              </button>
            )}
            <button onClick={reset}>Reset</button>
          </div>
        </div>
        <div className="stack">
          <fieldset disabled={locked} className="stack">
            <div className="actions">
              {["Countdown", "Study", "Pomodoro"].map((v) => (
                <button
                  key={v}
                  aria-pressed={mode === v}
                  onClick={() => {
                    reset();
                    setMode(v);
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
            {focus ? (
              <>
                {field(3)}
                {pomo && (
                  <>
                    <div className="pair">
                      {field(4)}
                      {field(5)}
                    </div>
                    {field(6)}
                    <p>Breaks are in minutes. The final focus session leads into a long break.</p>
                  </>
                )}
              </>
            ) : (
              <>
                <div className="triple">{[0, 1, 2].map(field)}</div>
                {!invalid && !cycle && <p role="alert">Set at least one second.</p>}
                <div className="presets">
                  {[1, 5, 10, 15, 20, 25, 30, 45, 60].map((v) => (
                    <button
                      key={v}
                      onClick={() => {
                        reset();
                        set([String(Math.floor(v / 60)), String(v % 60), "0", ...values.slice(3)]);
                      }}
                    >
                      {v} min
                    </button>
                  ))}
                </div>
              </>
            )}
            <label className="check">
              <input
                type="checkbox"
                checked={repeat}
                onChange={(e) => {
                  reset();
                  setRepeat(e.target.checked);
                }}
              />
              Repeat {pomo ? "cycle" : "timer"}
            </label>
          </fieldset>
          <details>
            <summary>Sound and notifications</summary>
            <label className="check">
              <input
                type="checkbox"
                checked={sound}
                onChange={(e) => {
                  setSound(e.target.checked);
                  if (e.target.checked) audio.unlock();
                }}
              />{" "}
              Alarm sound
            </label>
            <label>
              Volume {volume}%
              <input
                type="range"
                disabled={!sound}
                value={volume}
                onChange={(e) => setVolume(+e.target.value)}
              />
            </label>
            <button
              onClick={async () => {
                if (notify) {
                  setNotify(false);
                  return;
                }
                try {
                  const allowed =
                    "Notification" in window &&
                    (await Notification.requestPermission()) === "granted";
                  setNotify(allowed);
                  setNotice(allowed ? "" : "Notifications unavailable or blocked.");
                } catch {
                  setNotice("Notifications unavailable.");
                }
              }}
            >
              {notify ? "Disable notifications" : "Enable notifications"}
            </button>
            <p role="status">{notice}</p>
          </details>
          <p>
            Keep this tab open. Sleep or background limits may delay alerts. Closing the tab stops
            the timer.
          </p>
        </div>
      </ToolColumns>
    </Workspace>
  );
}

export function Stopwatch() {
  const [elapsed, set] = useState(0),
    [running, run] = useState(false),
    [times, record] = useState<number[]>([]);
  const start = useRef<number | null>(null),
    base = useRef(0);
  function read() {
    return base.current + (start.current === null ? 0 : performance.now() - start.current);
  }
  function toggle() {
    if (start.current === null) {
      start.current = performance.now();
      run(true);
    } else {
      base.current = read();
      set(base.current);
      start.current = null;
      run(false);
    }
  }
  function lap() {
    if (start.current === null) return;
    const time = read();
    record((t) => (t.length >= 1000 || t[t.length - 1] === time ? t : [...t, time]));
  }
  function reset() {
    base.current = 0;
    start.current = null;
    set(0);
    record([]);
    run(false);
  }
  const key = useEffectEvent((e: KeyboardEvent) => {
    if (
      e.repeat ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      (e.target instanceof Element &&
        (e.target.closest("input,textarea,select") ||
          (e.code === "Space" && e.target.closest("button,a,summary"))))
    )
      return;
    if (e.code === "Space") {
      e.preventDefault();
      toggle();
    }
    if (e.code === "KeyL") lap();
    if (e.code === "KeyR") reset();
  });
  useEffect(() => {
    const fn = (e: KeyboardEvent) => key(e);
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  const refresh = useEffectEvent(() => set(read()));
  useEffect(() => {
    if (!running) return;
    const id = setInterval(refresh, 20);
    return () => clearInterval(id);
  }, [running]);
  const { laps, average, fastest, slowest } = useMemo(() => lapStats(times), [times]);
  const format = (ms: number) => clock(ms, true);
  const csv = () =>
    [
      "Lap,Duration,Elapsed",
      ...laps.map((v, i) => [i + 1, format(v), format(times[i])].join(",")),
      "Total,," + format(read()),
    ].join("\n");
  return (
    <Workspace full>
      <div className="stack text-center">
        <span role="status">{running ? "Running" : elapsed ? "Paused" : "Ready"}</span>
        <strong className="stop-time" role="timer">
          {format(elapsed)}
        </strong>
        <div className="actions justify-center">
          <button className="primary" onClick={toggle}>
            {running ? "Pause" : elapsed ? "Resume" : "Start"}
          </button>
          <button disabled={!running || times.length >= 1000} onClick={lap}>
            Lap
          </button>
          <button onClick={reset}>Reset</button>
        </div>
        <p>Space starts or pauses · L records a lap · R resets</p>
      </div>
      <div className="triple readout">
        {Object.entries({ Fastest: fastest, Average: average, Slowest: slowest }).map(([k, v]) => (
          <div key={k}>
            {k}
            <div>
              <b>{times.length ? format(v) : "—"}</b>
            </div>
          </div>
        ))}
      </div>
      <div className="actions">
        <h2 className="calc-section-heading">Laps ({times.length}/1000)</h2>
        <CopyButton label="Copy results" text={() => csv()} />
        <button onClick={() => download("laps.csv", csv())}>Export CSV</button>
      </div>
      <LapTable times={times} />
    </Workspace>
  );
}

const LapTable = memo(function LapTable({ times }: { times: number[] }) {
  const { laps, fastest, slowest } = lapStats(times);
  const format = (ms: number) => clock(ms, true);
  return (
    <div className="scroll-list" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th>Lap</th>
            <th>Duration</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {laps
            .map((v, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td className={v === fastest ? "fast" : v === slowest ? "slow" : ""}>
                  {format(v)}
                </td>
                <td>{format(times[i])}</td>
              </tr>
            ))
            .reverse()}
        </tbody>
      </table>
    </div>
  );
});
