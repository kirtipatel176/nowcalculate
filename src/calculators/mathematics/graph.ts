type Fn = (x: number) => number;
export function compileGraph(source: string, degrees = false): Fn {
  if (source.length > 160) throw Error("Use at most 160 characters.");
  const input = source
    .trim()
    .toLowerCase()
    .replace(/^y\s*=/, "")
    .replaceAll("²", "^2")
    .replaceAll("π", "pi")
    .replaceAll("−", "-")
    .replaceAll("×", "*")
    .replaceAll("÷", "/");
  const tokens = input.match(/\d+(?:\.\d*)?|\.\d+|[a-z]+|[^\s]/g) ?? [];
  if (tokens.length > 80) throw Error("Simplify this expression to 80 tokens or fewer.");
  let index = 0;
  const peek = () => tokens[index] ?? "";
  function take(token: string) {
    if (peek() !== token) return false;
    index++;
    return true;
  }
  function angle(v: number) {
    return degrees ? (v * Math.PI) / 180 : v;
  }
  const funcs = new Map<string, Fn>([
    ["sin", (x) => Math.sin(angle(x))],
    ["cos", (x) => Math.cos(angle(x))],
    ["tan", (x) => (Math.abs(Math.cos(angle(x))) < 1e-12 ? NaN : Math.tan(angle(x)))],
    ["sqrt", Math.sqrt],
    ["abs", Math.abs],
    ["ln", Math.log],
    ["log", Math.log10],
    ["exp", Math.exp],
  ]);
  function group(): Fn {
    if (!take("(")) throw Error("Use parentheses around function arguments.");
    const inner = sum();
    if (!take(")")) throw Error("Close every parenthesis.");
    return inner;
  }
  function atom(): Fn {
    if (peek() === "(") return group();
    const token = tokens[index++];
    if (!token) throw Error("Enter a number, x or a function.");
    if (token === "x") return (x) => x;
    if (token === "pi") return () => Math.PI;
    if (token === "e") return () => Math.E;
    if (/^[\d.]/.test(token) && Number.isFinite(Number(token))) {
      const n = Number(token);
      if (take("°")) return () => (degrees ? n : (n * Math.PI) / 180);
      return () => n;
    }
    const fn = funcs.get(token);
    if (!fn) throw Error("Unsupported symbol or function: " + token);
    const arg = group();
    return (x) => fn(arg(x));
  }
  function unary(): Fn {
    if (take("-")) {
      const f = unary();
      return (x) => -f(x);
    }
    if (take("+")) return unary();
    const left = atom();
    if (!take("^")) return left;
    const right = unary();
    return (x) => {
      const a = left(x),
        b = right(x);
      return Number.isFinite(a) && Number.isFinite(b) ? a ** b : NaN;
    };
  }
  function product(): Fn {
    let f = unary();
    while (peek() === "*" || peek() === "/" || /^[a-z(]/.test(peek())) {
      const divide = take("/");
      if (!divide) take("*");
      const left = f,
        right = unary();
      f = divide
        ? (x) => {
            const b = right(x);
            return b && Number.isFinite(b) ? left(x) / b : NaN;
          }
        : (x) => left(x) * right(x);
    }
    return f;
  }
  function sum(): Fn {
    let f = product();
    while (peek() === "+" || peek() === "-") {
      const sign = take("+") ? 1 : -1;
      if (sign < 0) index++;
      const left = f,
        right = product();
      f = (x) => left(x) + sign * right(x);
    }
    return f;
  }
  const fn = sum();
  if (index !== tokens.length) throw Error("Check operators and parentheses.");
  return (x) => {
    const y = fn(x);
    return Number.isFinite(y) ? y : NaN;
  };
}

// Refine curved intervals, leaving a gap where a steep jump persists at subpixel scale.
export function sampleGraph(fn: Fn, start: number, end: number, steps: number, scale: number) {
  const points: [number, number][] = [];
  let budget = 6000;
  function segment(a: number, b: number, ya: number, yb: number, depth: number) {
    if (!Number.isFinite(ya) || !Number.isFinite(yb)) {
      points.push([b, NaN], [b, yb]);
      return;
    }
    const mid = (a + b) / 2,
      ym = fn(mid);
    const bend = Math.abs(ym - (ya + yb) / 2) * scale;
    if (!Number.isFinite(ym)) {
      points.push([b, NaN], [b, yb]);
      return;
    }
    if (bend > 0.7 && depth < 6 && budget-- > 0) {
      segment(a, mid, ya, ym, depth + 1);
      segment(mid, b, ym, yb, depth + 1);
      return;
    }
    if (bend > 5) points.push([b, NaN]);
    points.push([b, yb]);
  }
  let a = start,
    y = fn(a);
  points.push([a, y]);
  for (let i = 1; i <= steps; i++) {
    const b = start + ((end - start) * i) / steps,
      next = fn(b);
    segment(a, b, y, next, 0);
    a = b;
    y = next;
  }
  return points;
}
