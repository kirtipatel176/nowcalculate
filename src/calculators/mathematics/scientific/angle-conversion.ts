export type AngleMode = "deg" | "rad" | "grad";

export function toRadians(value: number, mode: AngleMode): number {
  if (mode === "deg") {
    return (value * Math.PI) / 180;
  }
  if (mode === "grad") {
    return (value * Math.PI) / 200;
  }
  return value;
}

export function fromRadians(radians: number, mode: AngleMode): number {
  if (mode === "deg") {
    return (radians * 180) / Math.PI;
  }
  if (mode === "grad") {
    return (radians * 200) / Math.PI;
  }
  return radians;
}
