export function integer(text: string) {
  return /^[+-]?\d+$/.test(text.trim()) && Number.isSafeInteger(Number(text)) ? Number(text) : null;
}
// Map a uniform 64-bit draw into equal-sized buckets, retrying the incomplete tail.
function below(size: bigint) {
  const space = BigInt(1) << BigInt(64),
    limit = space - (space % size);
  const buffer = new BigUint64Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % size;
}
export function drawNumbers(min: number, max: number, count: number, unique: boolean) {
  if (![min, max, count].every(Number.isSafeInteger) || min > max || count < 1 || count > 1000)
    throw new RangeError("Check range and quantity.");
  const low = BigInt(min),
    size = BigInt(max) - low + BigInt(1);
  if (unique && size < BigInt(count)) throw new RangeError("Too few distinct numbers.");
  // Sparse partial Fisher-Yates shuffle uses space proportional to the request.
  const swaps = new Map<bigint, bigint>();
  return Array.from({ length: count }, (_, i) => {
    const remaining = unique ? size - BigInt(i) : size;
    const index = below(remaining),
      value = swaps.get(index) ?? index;
    const last = remaining - BigInt(1);
    if (unique) swaps.set(index, swaps.get(last) ?? last);
    return Number(low + value);
  });
}
export function flipCoins(count: number) {
  if (!Number.isInteger(count) || count < 1 || count > 1000)
    throw new RangeError("Choose 1 to 1,000 flips.");
  return Array.from(crypto.getRandomValues(new Uint8Array(count)), (v) => v % 2 === 0);
}
