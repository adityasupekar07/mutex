export type CaptionSegment = {
  id: number;
  start: number; // seconds
  end: number; // seconds
  text: string;
};

export type CaptionStyle = {
  fontFamily: "sans" | "serif" | "mono";
  fontSize: number;
  textColor: string;
  backgroundColor: string;
  backgroundOpacity: number; // 0 to 1
  position: "top" | "center" | "bottom";
  outline: boolean;
};

export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
  fontFamily: "sans",
  fontSize: 24,
  textColor: "#FFFFFF",
  backgroundColor: "#000000",
  backgroundOpacity: 0.75,
  position: "bottom",
  outline: true,
};

export type TranscriptionResponse = {
  text: string;
  language?: string;
  duration?: number;
  segments: CaptionSegment[];
};
