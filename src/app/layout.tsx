import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

const reading = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
});

export const metadata: Metadata = {
  title: "Gloss",
  description:
    "Highlight a passage and get a margin note that explains it. Try it on the page, or install the extension for any site.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-gloss-app="1"
      className={`${sans.variable} ${mono.variable} ${display.variable} ${reading.variable} h-full antialiased`}
    >
      <body className="gloss-on-site min-h-full flex flex-col">{children}</body>
    </html>
  );
}
