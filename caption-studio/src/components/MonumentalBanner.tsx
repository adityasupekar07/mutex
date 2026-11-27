import Image from "next/image";

export default function MonumentalBanner() {
  return (
    <section
      aria-label="Caption Studio Showcase Banner"
      className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-[#8E8E8A] px-4 py-14 sm:min-h-[540px] md:py-28"
    >
      {/* Massive edge-to-edge white typography behind the sculpture */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-0 flex w-full select-none items-center justify-center"
      >
        <p className="w-full text-center text-[10.2vw] font-black leading-none tracking-[0.04em] text-white uppercase whitespace-nowrap">
          CAPTION STUDIO
        </p>
      </div>

      {/* Centered Transparent Marble Sculpture in front of the letters */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <Image
          src="/showcase/sculpture.png"
          alt="Fractured classical marble sculpture"
          width={576}
          height={676}
          priority={false}
          className="h-[220px] w-auto object-contain drop-shadow-[0_28px_40px_rgba(0,0,0,0.45)] sm:h-[440px]"
        />
      </div>
    </section>
  );
}
