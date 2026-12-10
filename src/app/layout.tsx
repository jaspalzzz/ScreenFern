import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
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
  // Removed in release week, when the site goes public.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="font-sans">
        <header className="page-width">
          <p className="border-b-2 border-ink py-4 text-[22px] font-extrabold uppercase [font-stretch:75%] short:py-2">
            {/* A full page load, so that it always leads to the start screen. */}
            <a href="/">ScreenFern</a>
          </p>
        </header>
        {children}
      </body>
    </html>
  );
}
