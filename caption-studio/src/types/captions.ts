export type CaptionSegment = {
  id: number;
  start: number; // seconds
  end: number; // seconds
  text: string;
};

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
  outline: true,
};

export type TranscriptionResponse = {
  text: string;
  language?: string;
  duration?: number;
  segments: CaptionSegment[];
};
