import { describe, expect, it } from "vitest";
import { chunkSegmentsToShortCues, wordsToShortCues } from "@/lib/captions/chunk";

describe("Short 2-3 word caption cue chunking", () => {
  it("groups word-level timestamps into <= 3 word cues", () => {
    const words = [
      { word: "Welcome", start: 0.0, end: 0.3 },
      { word: "to", start: 0.31, end: 0.45 },
      { word: "Caption", start: 0.46, end: 0.8 },
      { word: "Studio", start: 0.81, end: 1.2 },
      { word: "today!", start: 1.21, end: 1.7 },
    ];
    const cues = wordsToShortCues(words, 3);
    expect(cues).toEqual([
      { id: 0, start: 0.0, end: 0.8, text: "Welcome to Caption" },
      { id: 1, start: 0.81, end: 1.7, text: "Studio today!" },
    ]);
  });

  it("splits long segments proportionally into <= 3 word cues", () => {
    const cues = chunkSegmentsToShortCues(
      [
        {
          id: 0,
          start: 0,
          end: 6,
          text: "This is a much longer spoken sentence for testing",
        },
      ],
      3
    );
    expect(cues.length).toBe(3);
    expect(cues.every((c) => c.text.split(/\s+/).length <= 3)).toBe(true);
    expect(cues[0].start).toBe(0);
    expect(cues[cues.length - 1].end).toBe(6);
  });
});
