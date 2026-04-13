import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voice Depth Analyzer",
  description:
    "A privacy-friendly browser app that estimates voice depth from live microphone pitch analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
