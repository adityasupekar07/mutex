export type CaptionFontFamily =
  | "sans"
  | "serif"
  | "mono"
  | "display"
  | "modern"
  | "hand"
  | "anton"
  | "oswald"
  | "montserrat"
  | "poppins"
  | "cinzel"
  | "lora"
  | "jetbrains"
  | "bangers";

export type CaptionWordStyle = {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  uppercase?: boolean;
  highlightColor?: string;
  textColor?: string;
  fontFamily?: CaptionFontFamily;
  fontSize?: number;
};

export type CaptionSegment = {
  id: number;
  start: number; // seconds
  end: number; // seconds
  text: string;
  wordStyles?: Record<string, CaptionWordStyle>;
  horizontalOffset?: number;
  verticalOffset?: number;
};

export type VideoFrameRatio = "original" | "9:16" | "16:9" | "1:1" | "4:5";

export type CaptionStyle = {
  fontFamily: CaptionFontFamily;
  fontSize: number;
  fontWeight: "normal" | "bold" | "extrabold";
  italic: boolean;
  uppercase: boolean;
  letterSpacing: number; // px
  textAlign: "left" | "center" | "right";
  textColor: string;
  backgroundColor: string;
  backgroundOpacity: number; // 0 to 1
  position: "top" | "center" | "bottom";
  verticalOffset: number; // % from top (5 to 90)
  horizontalOffset?: number; // % from left (8 to 92)
  frameRatio?: VideoFrameRatio;
  outline: boolean;
};

export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
  fontFamily: "sans",
  fontSize: 24,
  fontWeight: "bold",
  italic: false,
  uppercase: false,
  letterSpacing: 0,
  textAlign: "center",
  textColor: "#FFFFFF",
  backgroundColor: "#000000",
  backgroundOpacity: 0.75,
  position: "bottom",
  verticalOffset: 84,
  horizontalOffset: 50,
  frameRatio: "original",
  outline: true,
};

export type TranscriptionResponse = {
  text: string;
  language?: string;
  duration?: number;
  segments: CaptionSegment[];
};
