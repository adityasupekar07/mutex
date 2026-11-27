type MascotProps = {
  className?: string;
};

function MascotBody({ className = "w-14 h-16" }: MascotProps) {
  return (
    <svg
      viewBox="0 0 80 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Legs */}
      <path
        d="M30 68V88M30 88H24M50 68V88M50 88H56"
        stroke="#111111"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Body */}
      <rect x="14" y="14" width="52" height="56" rx="16" fill="#111111" />
      {/* Eyes */}
      <rect x="29" y="29" width="6" height="14" rx="3" fill="#FFFFFF" />
      <rect x="45" y="29" width="6" height="14" rx="3" fill="#FFFFFF" />
      {/* Smile */}
      <path
        d="M34 50C36.5 54 43.5 54 46 50H34Z"
        fill="#EF4444"
        stroke="#EF4444"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const shareItems = [
  {
    title: "An MP4 video",
    subtitle: "Burned-in captions",
    icon: (
      <svg
        viewBox="0 0 110 96"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-24 w-28"
      >
        {/* Legs */}
        <path
          d="M34 68V88M34 88H28M52 68V88M52 88H58"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Arm holding mini reel */}
        <path
          d="M64 48C72 48 78 46 82 42"
          stroke="#111111"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="74"
          y="26"
          width="24"
          height="18"
          rx="4"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2.5"
        />
        <polygon points="84,31 91,35 84,39" fill="#EF4444" />
        {/* Body */}
        <rect x="18" y="14" width="48" height="54" rx="15" fill="#111111" />
        <rect x="31" y="28" width="5.5" height="13" rx="2.75" fill="#FFFFFF" />
        <rect x="46" y="28" width="5.5" height="13" rx="2.75" fill="#FFFFFF" />
        <path d="M36 49C38.5 53 44.5 53 47 49H36Z" fill="#EF4444" />
      </svg>
    ),
  },
  {
    title: "An SRT file",
    subtitle: "captions.srt",
    icon: (
      <svg
        viewBox="0 0 110 96"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-24 w-28"
      >
        <path
          d="M44 68V88M44 88H38M64 68V88M64 88H70"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <rect x="28" y="14" width="52" height="54" rx="16" fill="#111111" />
        <rect x="42" y="28" width="6" height="13" rx="3" fill="#FFFFFF" />
        <rect x="59" y="28" width="6" height="13" rx="3" fill="#FFFFFF" />
        {/* Document held in front */}
        <rect
          x="37"
          y="46"
          width="34"
          height="36"
          rx="3"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2.5"
        />
        <path
          d="M44 55H64M44 62H64M44 69H58"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="41" y="42" width="6" height="8" rx="1.5" fill="#EF4444" />
      </svg>
    ),
  },
  {
    title: "A style folder",
    subtitle: "Fonts & presets",
    icon: (
      <svg
        viewBox="0 0 110 96"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-24 w-28"
      >
        {/* Folder lifted overhead */}
        <path
          d="M25 22C25 19.8 26.8 18 29 18H45L49 23H81C83.2 23 85 24.8 85 27V44H25V22Z"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2.5"
        />
        <rect x="64" y="15" width="14" height="6" rx="1.5" fill="#EF4444" />
        {/* Arms holding folder */}
        <path
          d="M32 52L28 42M78 52L82 42"
          stroke="#111111"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Legs */}
        <path
          d="M46 76V89M46 89H41M64 76V89M64 89H69"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Smaller body */}
        <rect x="35" y="42" width="40" height="36" rx="12" fill="#111111" />
        <rect x="46" y="52" width="4.5" height="10" rx="2.25" fill="#FFFFFF" />
        <rect x="59" y="52" width="4.5" height="10" rx="2.25" fill="#FFFFFF" />
        <path d="M50 67C52 70 58 70 60 67H50Z" fill="#EF4444" />
      </svg>
    ),
  },
  {
    title: "YouTube Shorts",
    subtitle: "Direct upload",
    icon: (
      <svg
        viewBox="0 0 110 96"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-24 w-28"
      >
        <path
          d="M44 68V88M44 88H38M64 68V88M64 88H70"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <rect x="28" y="14" width="52" height="54" rx="16" fill="#111111" />
        <rect x="42" y="27" width="6" height="13" rx="3" fill="#FFFFFF" />
        <rect x="59" y="27" width="6" height="13" rx="3" fill="#FFFFFF" />
        {/* Player window card */}
        <rect
          x="29"
          y="46"
          width="50"
          height="32"
          rx="4"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2.5"
        />
        <path d="M29 53H79" stroke="#111111" strokeWidth="2" />
        <rect x="36" y="61" width="7" height="12" rx="1" fill="#EF4444" />
        <rect x="47" y="57" width="7" height="16" rx="1" fill="#111111" />
        <rect x="58" y="63" width="7" height="10" rx="1" fill="#F97316" />
      </svg>
    ),
  },
  {
    title: "Instagram Reels",
    subtitle: "Public on the web",
    icon: (
      <svg
        viewBox="0 0 110 96"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-24 w-28"
      >
        {/* Globe balloon */}
        <circle
          cx="76"
          cy="28"
          r="15"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2.2"
        />
        <ellipse
          cx="76"
          cy="28"
          rx="7"
          ry="15"
          stroke="#111111"
          strokeWidth="1.6"
        />
        <path
          d="M61 28H91M64 21H88M64 35H88"
          stroke="#111111"
          strokeWidth="1.5"
        />
        <path
          d="M74 43C72 52 70 58 67 62"
          stroke="#EF4444"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Legs */}
        <path
          d="M42 75V88M42 88H37M56 75V88M56 88H61"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Body */}
        <rect x="29" y="38" width="40" height="39" rx="13" fill="#111111" />
        <rect x="41" y="49" width="4.5" height="10" rx="2.25" fill="#FFFFFF" />
        <rect x="53" y="49" width="4.5" height="10" rx="2.25" fill="#FFFFFF" />
        <path d="M45 64C47 67 52 67 54 64H45Z" fill="#EF4444" />
      </svg>
    ),
  },
  {
    title: "Your workspace",
    subtitle: "Invite your team",
    icon: (
      <svg
        viewBox="0 0 120 96"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-24 w-32"
      >
        {/* Doorway */}
        <rect
          x="64"
          y="22"
          width="36"
          height="58"
          rx="2"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2.5"
        />
        <path d="M88 22V80" stroke="#111111" strokeWidth="2" />
        {/* Red welcome mat */}
        <polygon points="56,82 96,82 102,88 50,88" fill="#EF4444" />
        {/* Small mascot 1 */}
        <path
          d="M22 73V84M32 73V84"
          stroke="#111111"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="15" y="48" width="24" height="26" rx="8" fill="#111111" />
        <rect x="22" y="55" width="3" height="6" rx="1.5" fill="#FFFFFF" />
        <rect x="29" y="55" width="3" height="6" rx="1.5" fill="#FFFFFF" />
        {/* Small mascot 2 */}
        <path
          d="M48 73V84M58 73V84"
          stroke="#111111"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="41" y="48" width="24" height="26" rx="8" fill="#111111" />
        <rect x="48" y="55" width="3" height="6" rx="1.5" fill="#FFFFFF" />
        <rect x="55" y="55" width="3" height="6" rx="1.5" fill="#FFFFFF" />
        {/* Mascot in doorway */}
        <path
          d="M73 67V79M81 67V79"
          stroke="#111111"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="67" y="42" width="20" height="26" rx="7" fill="#111111" />
        <rect x="73" y="49" width="2.8" height="6" rx="1.4" fill="#FFFFFF" />
        <rect x="79" y="49" width="2.8" height="6" rx="1.4" fill="#FFFFFF" />
      </svg>
    ),
  },
];

export default function ShareShowcase() {
  return (
    <section className="border-b border-neutral-200 bg-white px-6 py-24 md:px-12">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-4xl font-bold tracking-tight text-[#111111] sm:text-5xl">
          Share it with anyone.
        </h2>

        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-neutral-500">
          Export what your studio creates, or publish straight to YouTube and
          Instagram.
        </p>

        {/* Centerpiece Hand-off Illustration */}
        <div className="mx-auto mt-12 flex max-w-2xl items-center justify-center">
          <svg
            viewBox="0 0 560 190"
            fill="none"
            aria-hidden="true"
            className="h-auto w-full max-w-xl"
          >
            {/* Open Studio Toolkit / Bento Box */}
            <g transform="translate(26, 46)">
              <polygon
                points="10,48 128,34 142,88 22,106"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <polygon
                points="10,48 22,106 22,120 10,62"
                fill="#F5F5F5"
                stroke="#111111"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <polygon
                points="22,106 142,88 142,102 22,120"
                fill="#FAFAFA"
                stroke="#111111"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Open Lid */}
              <polygon
                points="10,48 128,34 114,4 0,18"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Inner compartments */}
              <rect
                x="32"
                y="58"
                width="26"
                height="24"
                rx="4"
                transform="rotate(-7 32 58)"
                fill="#F3F4F6"
                stroke="#111111"
                strokeWidth="1.8"
              />
              <circle
                cx="82"
                cy="64"
                r="11"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="1.8"
              />
              <rect
                x="100"
                y="48"
                width="20"
                height="20"
                rx="3"
                transform="rotate(-7 100 48)"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="1.8"
              />
            </g>

            {/* Left Mascot handing over reel jar */}
            <g transform="translate(185, 36)">
              <path
                d="M36 96V138M36 138H28M62 96V138M62 138H70"
                stroke="#111111"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Left arm */}
              <path
                d="M16 64C2 72 -4 88 -4 98"
                stroke="#111111"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Right arm reaching out */}
              <path
                d="M80 68C98 70 112 72 126 70"
                stroke="#111111"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <rect x="14" y="18" width="70" height="78" rx="22" fill="#111111" />
              <rect x="34" y="38" width="8" height="19" rx="4" fill="#FFFFFF" />
              <rect x="56" y="38" width="8" height="19" rx="4" fill="#FFFFFF" />
              <path d="M40 69C44 75 54 75 58 69H40Z" fill="#EF4444" />
            </g>

            {/* Red dashed handoff arc */}
            <path
              d="M312 36C334 16 364 16 382 32"
              stroke="#EF4444"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            <path
              d="M375 33L384 34L382 25"
              stroke="#EF4444"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Jar labeled "your reel" */}
            <g transform="translate(310, 56)">
              <rect
                x="4"
                y="0"
                width="36"
                height="9"
                rx="3"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="2.2"
              />
              <rect
                x="0"
                y="9"
                width="44"
                height="50"
                rx="10"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="2.2"
              />
              <text
                x="22"
                y="32"
                textAnchor="middle"
                fill="#52525B"
                fontSize="10"
                fontFamily="monospace"
              >
                your
              </text>
              <text
                x="22"
                y="45"
                textAnchor="middle"
                fill="#52525B"
                fontSize="10"
                fontFamily="monospace"
              >
                reel
              </text>
            </g>

            {/* Right Mascot receiving */}
            <g transform="translate(402, 26)">
              <path
                d="M36 98V148M36 148H28M66 98V148M66 148H74"
                stroke="#111111"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Reaching arms */}
              <path
                d="M16 68C-4 68 -24 68 -44 68M16 78C-4 80 -22 80 -42 78"
                stroke="#111111"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <rect x="14" y="14" width="74" height="84" rx="24" fill="#111111" />
              <rect x="35" y="36" width="8.5" height="20" rx="4.25" fill="#FFFFFF" />
              <rect x="58" y="36" width="8.5" height="20" rx="4.25" fill="#FFFFFF" />
              <path d="M42 69C46 76 56 76 60 69H42Z" fill="#EF4444" />
            </g>
          </svg>
        </div>

        {/* 6-Item Shareable Formats Row */}
        <div className="mt-14 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6">
          {shareItems.map((item) => (
            <div key={item.title} className="flex flex-col items-center">
              {item.icon}
              <h3 className="mt-3 text-sm font-semibold text-[#111111]">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-neutral-500">{item.subtitle}</p>
            </div>
          ))}
        </div>

        {/* Keep MascotBody exported/used cleanly if needed */}
        <span className="sr-only">
          <MascotBody className="hidden" />
        </span>
      </div>
    </section>
  );
}
