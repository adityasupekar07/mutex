import type { CaptionSegment } from "@/types/captions";

function formatSrtTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = Math.floor(safe % 60);
  const millis = Math.round((safe % 1) * 1000);

  return (
    `${String(hours).padStart(2, "0")}:` +
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")},` +
    `${String(millis).padStart(3, "0")}`
  );
}

/**
 * Converts caption segments into a standard .srt subtitle file string.
 */
export function segmentsToSrt(segments: CaptionSegment[]): string {
  return segments
    .filter((seg) => seg.text.trim().length > 0)
    .map((seg, index) => {
      const start = formatSrtTime(seg.start);
      const end = formatSrtTime(Math.max(seg.end, seg.start + 0.1));
      return `${index + 1}\n${start} --> ${end}\n${seg.text.trim()}`;
    })
    .join("\n\n")
    .concat("\n");
}
