import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AskWidget } from "@/components/AskWidget";
import { CookieBanner } from "@/components/CookieBanner";
import { HideLinkPreview } from "@/components/HideLinkPreview";
import { RegisterMwa } from "@/components/wallet/RegisterMwa";
import { WalletProvider } from "@/components/wallet/WalletProvider";

const inter = localFont({
  src: [
    { path: "./fonts/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/inter-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: [
    { path: "./fonts/space-grotesk-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/space-grotesk-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-space-grotesk",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Gumshoe: check any Solana token in 5 seconds", template: "%s · Gumshoe" },
  description:
    "Paste a Solana token and get a plain-English risk check: who holds it, can you sell, what the creator can still do.",
  openGraph: { siteName: "Gumshoe", type: "website", images: [{ url: "/api/card", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", images: ["/api/card"] },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <RegisterMwa />
        <WalletProvider>
          {children}
          <AskWidget />
          <HideLinkPreview />
          <CookieBanner />
        </WalletProvider>
      </body>
    </html>
  );
}
