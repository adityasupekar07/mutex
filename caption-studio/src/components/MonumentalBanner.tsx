export default function MonumentalBanner() {
  return (
    <section
      aria-label="Caption Studio Showcase Banner"
      className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-[#8E8E8A] px-4 py-20 sm:min-h-[520px] md:py-28"
    >
      {/* Massive edge-to-edge white typography behind the centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-0 flex w-full select-none items-center justify-center"
      >
        <p className="w-full text-center text-[10.2vw] font-black leading-none tracking-[0.04em] text-white uppercase whitespace-nowrap">
          CAPTION STUDIO
        </p>
      </div>

      {/* Centered Monochrome Sculptural Bust with Studio Headphones */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <svg
          viewBox="0 0 360 440"
          fill="none"
          role="img"
          aria-label="Monochrome stone bust with studio headphones"
          className="h-[340px] w-auto drop-shadow-[0_28px_40px_rgba(0,0,0,0.42)] sm:h-[430px]"
        >
          <defs>
            <linearGradient id="stoneLight" x1="80" y1="40" x2="280" y2="410" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E4E4E0" />
              <stop offset="38%" stopColor="#B8B8B2" />
              <stop offset="72%" stopColor="#6E6E6A" />
              <stop offset="100%" stopColor="#353532" />
            </linearGradient>
            <linearGradient id="stoneShadow" x1="120" y1="60" x2="250" y2="380" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9A9A94" />
              <stop offset="55%" stopColor="#4F4F4B" />
              <stop offset="100%" stopColor="#262624" />
            </linearGradient>
            <linearGradient id="headphoneMetal" x1="110" y1="70" x2="260" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F2F2EE" />
              <stop offset="50%" stopColor="#8A8A84" />
              <stop offset="100%" stopColor="#2A2A28" />
            </linearGradient>
          </defs>

          {/* Pedestal Torso / Shoulders */}
          <path
            d="M94 422L108 326C113 302 136 286 156 278L162 246H212L218 280C240 288 260 306 266 330L278 422H94Z"
            fill="url(#stoneLight)"
          />
          {/* Classical Drapery Fold */}
          <path
            d="M104 344C138 358 176 382 214 422H94L104 344Z"
            fill="url(#stoneShadow)"
            opacity="0.78"
          />
          <path
            d="M258 324C236 346 218 380 206 422H278L258 324Z"
            fill="#2E2E2B"
            opacity="0.65"
          />
          {/* Collar Clasp */}
          <circle cx="242" cy="308" r="14" fill="url(#stoneLight)" stroke="#484844" strokeWidth="2.5" />
          <circle cx="242" cy="308" r="6" fill="#5A5A55" />

          {/* Neck & Jaw */}
          <path
            d="M150 205C148 232 152 256 158 276C174 284 198 284 214 274C220 250 222 224 220 198L150 205Z"
            fill="url(#stoneShadow)"
          />

          {/* Profile Face & Brow */}
          <path
            d="M136 122C134 106 146 90 168 86C202 80 232 104 236 142C238 172 224 204 202 220C180 234 150 232 138 214C132 204 134 192 130 184C125 175 114 172 114 164C114 156 126 144 132 134C135 129 136 126 136 122Z"
            fill="url(#stoneLight)"
          />
          {/* Eye socket & brow shadow */}
          <path
            d="M135 138C146 134 158 136 164 142C156 146 144 148 136 144Z"
            fill="#474743"
          />
          {/* Sculpted Beard & Curls */}
          <path
            d="M132 192C140 188 152 192 158 202C168 194 182 196 188 208C196 202 208 208 208 220C202 238 178 250 156 246C136 242 126 222 132 192Z"
            fill="url(#stoneShadow)"
          />
          <circle cx="146" cy="218" r="10" fill="#5D5D58" />
          <circle cx="164" cy="226" r="11" fill="#4E4E4A" />
          <circle cx="182" cy="220" r="10" fill="#3F3F3B" />

          {/* Studio Headphone Band (arching over crown) */}
          <path
            d="M132 126C134 62 246 58 248 134"
            stroke="url(#headphoneMetal)"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M136 124C140 68 242 64 244 132"
            stroke="#ECECE8"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Sculpted Earcup */}
          <rect
            x="174"
            y="128"
            width="42"
            height="62"
            rx="21"
            fill="url(#headphoneMetal)"
            stroke="#2E2E2B"
            strokeWidth="3"
          />
          <rect
            x="184"
            y="140"
            width="22"
            height="38"
            rx="11"
            fill="#464642"
          />
          {/* Studio Boom Mic Arm */}
          <path
            d="M188 184C172 198 148 198 124 186"
            stroke="#2C2C29"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <ellipse cx="121" cy="185" rx="7" ry="5" fill="#1F1F1D" />
        </svg>
      </div>
    </section>
  );
}
