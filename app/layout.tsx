import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Newsreader } from "next/font/google";
import "./globals.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const serif = Newsreader({ subsets: ["latin"], variable: "--font-serif", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Askora AI: Your documents. Your knowledge. One conversation.",
  description: "Upload your PDFs and turn your documents into an intelligent knowledge assistant, with answers backed by your sources.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0B2447" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
