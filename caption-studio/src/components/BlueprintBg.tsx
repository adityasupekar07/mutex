type BlueprintBgProps = {
  positioning?: "fixed" | "absolute";
};

export default function BlueprintBg({
  positioning = "fixed",
}: BlueprintBgProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${positioning} inset-0 z-0 select-none overflow-hidden opacity-45`}
    >
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full text-neutral-500"
      >
        {/* Top-left CAD Notes Block */}
        <g fontFamily="monospace" fontSize="8" fill="currentColor">
          <text x="36" y="42" fontWeight="700">
            NOTES (VIDEO &amp; CAPTION SPEC):
          </text>
          <text x="36" y="56">
            [1] PRESERVE SOURCE RESOLUTION &amp; FRAME RATE (CRF 14).
          </text>
          <text x="36" y="69">
            [2] EXTRACT 16KHZ MONO MP3 VIA FFMPEG FOR WHISPER.
          </text>
          <text x="36" y="82">
            [3] SAFE ZONE MARGIN: 12% TOP / 16% BOTTOM OVERLAY.
          </text>
          <text x="36" y="95">
            [4] EXPORT TARGETS: 16:9 YOUTUBE · 9:16 REELS · .SRT.
          </text>
        </g>

        {/* Left 9:16 Vertical Frame Schematic */}
        <g stroke="currentColor" strokeWidth="0.8">
          <rect x="44" y="190" width="160" height="310" rx="18" />
          <rect
            x="56"
            y="206"
            width="136"
            height="278"
            rx="10"
            strokeDasharray="3 3"
          />
          {/* Dimension arrows */}
          <path d="M24 190V500M18 190H34M18 500H34" />
          <path d="M44 170H204M44 164V176M204 164V176" />
          <text
            x="124"
            y="162"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="8"
            fill="currentColor"
            stroke="none"
          >
            1080.00 PX
          </text>
          <text
            x="16"
            y="345"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="8"
            fill="currentColor"
            stroke="none"
            transform="rotate(-90 16 345)"
          >
            1920.00 PX · 9:16
          </text>
          {/* Caption Safe Zone Callout */}
          <rect x="66" y="420" width="116" height="32" rx="4" />
          <path d="M182 436H236" />
          <text
            x="240"
            y="439"
            fontFamily="monospace"
            fontSize="7.5"
            fill="currentColor"
            stroke="none"
          >
            CAPTION SAFE ZONE
          </text>
        </g>

        {/* Bottom-left Detail B Zoom Circle */}
        <g stroke="currentColor" strokeWidth="0.8">
          <circle cx="130" cy="730" r="68" />
          <path d="M62 730H198M130 662V798" strokeDasharray="4 3" />
          <path d="M130 730C130 695 162 678 194 678" strokeWidth="1.2" />
          <text
            x="130"
            y="818"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="8"
            fill="currentColor"
            stroke="none"
          >
            FRAME CORNER · DETAIL B
          </text>
        </g>

        {/* Top-right Detail D Lens / Sensor Schematic */}
        <g stroke="currentColor" strokeWidth="0.8">
          <rect x="1150" y="64" width="230" height="140" rx="22" />
          <circle cx="1215" cy="134" r="36" />
          <circle cx="1215" cy="134" r="22" />
          <circle cx="1310" cy="110" r="18" />
          <circle cx="1310" cy="164" r="18" />
          <path d="M1130 134H1400M1215 44V224" strokeDasharray="3 3" />
          <text
            x="1265"
            y="224"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="8"
            fill="currentColor"
            stroke="none"
          >
            OPTICAL SENSOR · DETAIL D
          </text>
        </g>

        {/* Right Side Isometric Frame Diagram */}
        <g stroke="currentColor" strokeWidth="0.8">
          <polygon points="1220,420 1370,360 1410,415 1260,475" />
          <polygon points="1220,420 1260,475 1260,492 1220,437" />
          <polygon points="1260,475 1410,415 1410,432 1260,492" />
          <path d="M1315 390L1350 340H1415" />
          <text
            x="1354"
            y="335"
            fontFamily="monospace"
            fontSize="7.5"
            fill="currentColor"
            stroke="none"
          >
            TIMELINE LAYER
          </text>
        </g>

        {/* Bottom-right METRIC Title Block */}
        <g stroke="currentColor" strokeWidth="0.8">
          <rect x="1150" y="756" width="254" height="114" />
          <path d="M1150 784H1404M1150 816H1404M1275 756V870" />
          <text
            x="1212"
            y="774"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="9"
            fontWeight="700"
            fill="currentColor"
            stroke="none"
          >
            METRIC
          </text>
          <text
            x="1340"
            y="774"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="7.5"
            fill="currentColor"
            stroke="none"
          >
            CAPTION STUDIO
          </text>
          <text
            x="1212"
            y="804"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="7.5"
            fill="currentColor"
            stroke="none"
          >
            FFMPEG 8.1
          </text>
          <text
            x="1340"
            y="804"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="7.5"
            fill="currentColor"
            stroke="none"
          >
            WHISPER AI
          </text>
          <text
            x="1212"
            y="846"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="8"
            fill="currentColor"
            stroke="none"
          >
            CRF 14
          </text>
          <text
            x="1340"
            y="846"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="8"
            fill="currentColor"
            stroke="none"
          >
            REV 2.0
          </text>
        </g>
      </svg>
    </div>
  );
}
