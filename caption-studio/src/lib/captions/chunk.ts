import type { CaptionSegment } from "@/types/captions";

export type WhisperWord = {
  word?: string;
  start?: number;
  end?: number;
};

/**
 * Groups word-level timestamps into tight 2–3 word cues synced to spoken frames.
 */
export function wordsToShortCues(
  words: WhisperWord[],
  maxWords = 3
): CaptionSegment[] {
  const cleanWords = words
    .map((w) => ({
      text: (w.word ?? "").trim(),
      start: typeof w.start === "number" ? w.start : 0,
      end: typeof w.end === "number" ? w.end : 0,
    }))
    .filter((w) => w.text.length > 0);

  if (cleanWords.length === 0) return [];

  const cues: CaptionSegment[] = [];
  let bucket: typeof cleanWords = [];

  const flush = () => {
    if (bucket.length === 0) return;
    const text = bucket.map((w) => w.text).join(" ");
    const start = bucket[0].start;
    const end = Math.max(bucket[bucket.length - 1].end, start + 0.15);
    cues.push({ id: cues.length, start, end, text });
    bucket = [];
  };

  for (let i = 0; i < cleanWords.length; i++) {
    const word = cleanWords[i];
    bucket.push(word);

    const endsSentence = /[.!?]$/.test(word.text);
    const hasPauseAfter =
      i + 1 < cleanWords.length && cleanWords[i + 1].start - word.end > 0.35;

    if (bucket.length >= maxWords || (bucket.length >= 2 && (endsSentence || hasPauseAfter))) {
      flush();
    }
  }
  flush();

  return cues;
}

/**
 * Splits longer caption segments into 2–3 word cues with proportional timestamps
 * when word-level timestamps are unavailable.
 */
export function chunkSegmentsToShortCues(
  segments: CaptionSegment[],
  maxWords = 3
): CaptionSegment[] {
  const cues: CaptionSegment[] = [];

  for (const seg of segments) {
    const words = seg.text.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    if (words.length <= maxWords) {
      cues.push({
        id: cues.length,
        start: seg.start,
        end: Math.max(seg.end, seg.start + 0.15),
        text: words.join(" "),
      });
      continue;
    }

    const totalDuration = Math.max(0.2, seg.end - seg.start);
    const totalChars = Math.max(1, words.join("").length);
    let cursorTime = seg.start;

    for (let i = 0; i < words.length; i += maxWords) {
      const chunkWords = words.slice(i, i + maxWords);
      const chunkChars = chunkWords.join("").length;
      const chunkDuration = totalDuration * (chunkChars / totalChars);
      const start = cursorTime;
      const end =
        i + maxWords >= words.length
          ? Math.max(seg.end, start + 0.15)
          : Math.min(seg.end, start + Math.max(0.15, chunkDuration));
      cursorTime = end;

      cues.push({
        id: cues.length,
        start: Number(start.toFixed(3)),
        end: Number(end.toFixed(3)),
        text: chunkWords.join(" "),
      });
    }
  }

  return cues;
}
