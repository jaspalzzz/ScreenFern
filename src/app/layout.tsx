import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SITE } from "@/config/site";
import { ClearLeftovers } from "@/features/site/ClearLeftovers";
import { Footer } from "@/features/site/Footer";
import { WebsiteJsonLd } from "@/features/site/JsonLd";
import { LogoMark } from "@/features/site/LogoMark";
import { ToolMenu } from "@/features/site/ToolMenu";
import "./globals.css";

const archivo = localFont({
  src: "./fonts/archivo-latin-wdth-normal.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  ...(SITE.url ? { metadataBase: new URL(SITE.url) } : {}),
  title: "ScreenFern: free screen recorder that saves as you go",
  description:
    "Free screen recorder for your browser. Record your screen, voice and camera, then trim and download an MP4. No sign-up and no watermark.",
  robots: SITE.launched
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-video-preview": -1,
          "max-snippet": -1,
        },
      }
    : { index: false, follow: false },
  ...(SITE.adsenseClient ? { other: { "google-adsense-account": SITE.adsenseClient } } : {}),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="font-sans antialiased">
        <WebsiteJsonLd />
        <header className="relative z-30 border-b border-rule bg-canvas">
          <div className="page-width flex items-center justify-between gap-4 py-3 max-sm:py-2.5 short:py-2">
            {/* A full page load, so that it always leads to a start screen. */}
            <p className="shrink-0 text-[20px] leading-tight font-extrabold uppercase [font-stretch:75%]">
              <a href="/" className="flex items-center gap-2.5">
                <LogoMark className="size-7 shrink-0" />
                ScreenFern
              </a>
            </p>
            <ToolMenu />
          </div>
        </header>
        {children}
        <Footer />
        <ClearLeftovers />
      </body>
    </html>
  );
}
