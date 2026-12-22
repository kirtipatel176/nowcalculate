export function clock(ms: number, hundredths = false) {
  const total = Math.max(0, hundredths ? Math.floor(ms / 1000) : Math.ceil(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map(pad).join(":") +
    (hundredths ? "." + pad(Math.max(0, Math.floor(ms / 10)) % 100) : "")
  );
}
export type Stage = { label: string; ms: number };
export function phaseAt(stages: Stage[], elapsed: number, repeat: boolean) {
  const cycle = stages.reduce((sum, s) => sum + s.ms, 0);
  if (!cycle || (!repeat && elapsed >= cycle))
    return { label: "Finished", remaining: 0, progress: 0, step: -1 };
  let offset = elapsed % cycle;
  for (const [i, stage] of stages.entries()) {
    if (offset < stage.ms)
      return {
        label: stage.label,
        remaining: stage.ms - offset,
        progress: (stage.ms - offset) / stage.ms,
        step: Math.floor(elapsed / cycle) * stages.length + i,
      };
    offset -= stage.ms;
  }
  throw new Error("Invalid timer schedule");
}
export function lapStats(times: number[]) {
  const laps = times.map((t, i) => t - (times[i - 1] ?? 0));
  return {
    laps,
    fastest: laps.reduce((a, b) => Math.min(a, b), laps[0] ?? 0),
    slowest: laps.reduce((a, b) => Math.max(a, b), 0),
    average: times.length ? times[times.length - 1] / times.length : 0,
  };
}
