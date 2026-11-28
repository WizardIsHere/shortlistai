import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

// Archivo's width axis gives the wide, badge-like headings (see .display in globals.css).
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "ShortlistAI",
  description: "Find your perfect car in 3 minutes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
