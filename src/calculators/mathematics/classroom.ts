export function classroomNumber(text: string, allowZero = false) {
  const raw = text.trim();
  if (!/^-?\d+$/.test(raw)) return "Enter a whole number without decimals.";
  const value = Number(raw);
  if (value < 0) return "Negative numbers are outside the positive number domain.";
  if (value > 1000000) return "Enter a number up to 1,000,000.";
  if (!allowZero && value === 0) return "Zero has infinitely many nonzero integer divisors.";
  return value;
}
export function divisors(n: number) {
  if (!Number.isInteger(n) || n < 0 || n > 1000000)
    throw new RangeError("Outside the classroom range.");
  const pairs: number[][] = [],
    primes: number[] = [];
  for (let i = 1; i * i <= n; i++) if (n % i === 0) pairs.push([i, n / i]);
  let rest = n;
  for (let i = 2; i * i <= rest; i++)
    while (rest % i === 0) {
      primes.push(i);
      rest /= i;
    }
  if (rest > 1) primes.push(rest);
  const factors = [...new Set(pairs.flat())].sort((a, b) => a - b);
  return {
    pairs,
    factors,
    primes,
    sum: factors.reduce((a, b) => a + b, 0),
    kind:
      n < 2
        ? "Neither prime nor composite"
        : primes.length === 1
          ? "Prime number"
          : "Composite number",
  };
}
export function commonNumbers(raw: string) {
  const tokens = raw.trim().split(/(?:\s*,\s*|\s+)/);
  if (
    tokens.length < 2 ||
    tokens.length > 12 ||
    tokens.some((t) => !/^[-+]?\d+$/.test(t) || !Number.isSafeInteger(Number(t)))
  )
    return "Enter 2 to 12 safe integers separated by commas or spaces.";
  const inputs = tokens.map((t) => BigInt(t));
  const zero = BigInt(0);
  const absolute = inputs.map((n) => (n < zero ? -n : n));
  const euclid: string[] = [],
    products: string[] = [];
  function gcd(a: bigint, b: bigint, log = false) {
    while (b !== zero) {
      const remainder = a % b;
      if (log) euclid.push(a + " = " + a / b + " × " + b + " + " + remainder);
      a = b;
      b = remainder;
    }
    return a;
  }
  const gcf = absolute.reduce((a, b) => gcd(a, b, true));
  const lcm = absolute.reduce((a, b) => {
    if (!a || !b) {
      products.push("An input is zero, so the LCM is 0.");
      return zero;
    }
    const divisor = gcd(a, b),
      result = (a / divisor) * b;
    products.push("(" + a + " ÷ " + divisor + ") × " + b + " = " + result);
    return result;
  });
  return { inputs, absolute, euclid, products, gcf, lcm };
}
