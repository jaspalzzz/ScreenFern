import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SITE } from "@/config/site";
import { ClearLeftovers } from "@/features/site/ClearLeftovers";
import { Footer } from "@/features/site/Footer";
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
  title: "ScreenFern: free screen recorder that saves as you go",
  description:
    "Record your screen, microphone and camera in your browser. ScreenFern saves the recording to your computer as you go. No sign-up and no watermark.",
  robots: SITE.launched ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="font-sans">
        <header className="page-width">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b-2 border-ink py-4 max-sm:py-2 short:py-2">
            {/* A full page load, so that it always leads to a start screen. */}
            <p className="text-[22px] leading-tight font-extrabold uppercase [font-stretch:75%]">
              <a href="/" className="flex items-center gap-2">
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
