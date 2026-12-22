const wordPattern =
  /[\p{L}\p{N}][\p{L}\p{M}\p{N}\u200c\u200d]*(?:['’\-‐‑][\p{L}\p{N}][\p{L}\p{M}\p{N}\u200c\u200d]*)*/gu;
export function writingStats(text: string, segmented = typeof Intl.Segmenter === "function") {
  const words: string[] = [];
  let characters = 0,
    compact = 0,
    sentences = 0;
  if (segmented) {
    const segmenter = (granularity: "word" | "grapheme" | "sentence") =>
      new Intl.Segmenter("en", { granularity }).segment(text);
    let end = -1;
    for (const part of segmenter("word")) {
      if (!part.isWordLike) continue;
      const join = end >= 0 && part.index === end + 1 && /['’\-‐‑]/.test(text[end]);
      if (join) words[words.length - 1] += text[end] + part.segment;
      else words.push(part.segment);
      end = part.index + part.segment.length;
    }
    for (const part of segmenter("grapheme")) {
      characters++;
      if (/\S/u.test(part.segment)) compact++;
    }
    for (const part of segmenter("sentence")) if (/[\p{L}\p{N}]/u.test(part.segment)) sentences++;
  } else {
    words.push(...(text.match(wordPattern) ?? []));
    characters = Array.from(text).length;
    compact = Array.from(text.replace(/\s/g, "")).length;
    sentences = text.split(/[.!?。！？।\n]+/u).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
  }
  const counts = new Map<string, number>();
  for (const word of words) {
    const key = word.normalize().toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return {
    words: words.length,
    characters,
    compact,
    sentences,
    paragraphs: text.trim() ? text.trim().split(/\r?\n(?:[ \t]*\r?\n)+/).length : 0,
    lines: text ? text.split(/\r\n?|\n/).length : 0,
    frequency: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 15),
  };
}
export function estimateTime(words: number, wpm: number) {
  const seconds = Math.ceil((words * 60) / wpm);
  return Math.floor(seconds / 60) + "m " + (seconds % 60) + "s";
}
