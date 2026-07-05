import type { Metadata } from "next";
import { Chakra_Petch, Geist_Mono, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

import { getServerLocale, getDictionary } from "@/lib/i18n";
import { LanguageProvider } from "@/components/language-provider";

// body: Space Grotesk (techy but readable), display: Chakra Petch (esports edge)
const sans = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});

const heading = Chakra_Petch({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://leaguecircuit.com";

const baseKeywords = [
  "esports",
  "e-sports",
  "gaming",
  "tournament manager",
  "bracket maker",
  "tournament bracket",
  "bracket generator",
  "live scores",
  "live brackets",
  "tournament creator",
  "esports tournament",
  "tournament standings",
  "first person",
  "third person",
  "first person shooter",
  "third person shooter",
  "FPS",
  "TPS",
  "FPS games",
  "TPS games",
  "tactical shooter",
  "hero shooter",
  "battle royale",
  "MOBA",
  "online",
  "free",
  "free online games",
  "best free games",
  "online multiplayer",
  "PvP games",
  "5v5 matches",
  "free tournament maker",
  "online bracket maker",
  "free bracket generator",
  "online esports manager",
  "free tournament host",
  "online tournament host",
  "host game tourney",
  "esports league scheduler",
  "game tournament site",
  "PC gaming",
  "console gaming",
  "mobile gaming",
  "spectator mode",
  "bracket builder",
  "scorecards",
  "player stats",
];

const games = [
  "PUBG",
  "PUBG Mobile",
  "PUBG Battlegrounds",
  "PUBGM",
  "CS2",
  "Counter-Strike 2",
  "Counter-Strike",
  "CS:GO",
  "CSGO",
  "Valorant",
  "Dota 2",
  "Dota",
  "League of Legends",
  "LoL",
  "League",
  "Call of Duty",
  "CoD",
  "CoDM",
  "CoD Mobile",
  "Warzone",
  "Modern Warfare",
  "Black Ops",
  "Apex Legends",
  "Overwatch",
  "Rocket League",
  "Fortnite",
  "Rainbow Six Siege",
  "R6",
  "Mobile Legends",
  "MLBB",
  "Free Fire",
  "Brawl Stars",
  "Tekken 8",
  "Street Fighter 6",
  "FIFA",
  "EA FC",
  "Madden",
  "NBA 2K",
];

const patterns = [
  "tournament",
  "free tournament",
  "online tournament",
  "tournament bracket",
  "bracket maker",
  "tournament maker",
  "bracket generator",
  "tournament host",
  "online host",
  "live scores",
  "standings",
  "stats",
  "tournament league",
  "esports tournament",
  "esports league",
];

const generatedKeywords: string[] = [];
for (const g of games) {
  for (const p of patterns) {
    generatedKeywords.push(`${g} ${p}`);
    generatedKeywords.push(`free ${g} ${p}`);
    generatedKeywords.push(`online ${g} ${p}`);
  }
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "LeagueCircuit - tournament management for any game",
    template: "%s · LeagueCircuit",
  },
  description:
    "Open-source esports tournament management - PUBG, CS2, Valorant, Dota 2, and more. Brackets, live scores, scorecards, and stats your spectators can watch without an account.",
  keywords: [...baseKeywords, ...generatedKeywords],
  applicationName: "LeagueCircuit",
  icons: {
    icon: [
      { url: "/favicons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicons/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicons/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicons/favicon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/favicons/favicon-180x180.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicons/favicon-48x48.png",
  },
  openGraph: {
    title: {
      default: "LeagueCircuit - tournament management for any game",
      template: "%s · LeagueCircuit",
    },
    description:
      "Open-source esports tournament management - PUBG, CS2, Valorant, Dota 2, and more. Brackets, live scores, scorecards, and standings.",
    siteName: "LeagueCircuit",
    type: "website",
    url: siteUrl,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "LeagueCircuit - Tournament Management",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: {
      default: "LeagueCircuit - tournament management for any game",
      template: "%s · LeagueCircuit",
    },
    description:
      "Open-source esports tournament management - PUBG, CS2, Valorant, Dota 2, and more. Brackets, live scores, scorecards, and standings.",
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: "./",
  },
};

export const viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();
  const dictionary = getDictionary(locale);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${sans.variable} ${heading.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <LanguageProvider locale={locale} dictionary={dictionary}>
            {children}
          </LanguageProvider>
          <Toaster />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
