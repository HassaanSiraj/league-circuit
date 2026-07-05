import type { Metadata } from "next";
import { Chakra_Petch, Geist_Mono, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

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

export const metadata: Metadata = {
  title: {
    default: "LeagueCircuit — tournament management for any game",
    template: "%s · LeagueCircuit",
  },
  description:
    "Open-source esports tournament management — PUBG, CS2, Valorant, Dota 2, and more. Brackets, live scores, scorecards, and stats your spectators can watch without an account.",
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
    title: "LeagueCircuit",
    description: "Host and manage tournaments for any game. Live brackets, scorecards, and stats.",
    siteName: "LeagueCircuit",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${heading.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
