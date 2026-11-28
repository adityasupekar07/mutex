import type { ReactNode } from "react";
import type { Metadata } from "next";
import {
  Anton,
  Bangers,
  Bebas_Neue,
  Caveat,
  Cinzel,
  Geist,
  Geist_Mono,
  JetBrains_Mono,
  Lora,
  Montserrat,
  Oswald,
  Playfair_Display,
  Poppins,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-display",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-modern",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-editorial-serif",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-hand",
  subsets: ["latin"],
});

const anton = Anton({
  weight: "400",
  variable: "--font-anton",
  subsets: ["latin"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const poppins = Poppins({
  weight: ["400", "600", "700", "800"],
  variable: "--font-poppins",
  subsets: ["latin"],
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const bangers = Bangers({
  weight: "400",
  variable: "--font-bangers",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Caption Studio — AI Video Captioning SaaS",
  description:
    "Upload videos, generate frame-synchronized AI subtitles, customize typography and placement, and export for YouTube and Instagram.",
  icons: {
    icon: [
      {
        url: "/brand/logo-mark.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/brand/logo-mark-light.png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: "/brand/logo-mark.png",
  },
};

export default function RootLayout({
  children,
  auth,
}: {
  children: ReactNode;
  auth: ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bebasNeue.variable} ${spaceGrotesk.variable} ${playfairDisplay.variable} ${caveat.variable} ${anton.variable} ${oswald.variable} ${montserrat.variable} ${poppins.variable} ${cinzel.variable} ${lora.variable} ${jetbrainsMono.variable} ${bangers.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#111111]">
        {children}
        {auth}
      </body>
    </html>
  );
}
