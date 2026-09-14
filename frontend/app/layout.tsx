import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthGuard from "@/components/AuthGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LifeOS",
  description: "Your personal productivity operating system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>
        {/* Background Effects */}
        <div className="lifeos-background">
          <div className="lifeos-glow lifeos-glow-1" />
          <div className="lifeos-glow lifeos-glow-2" />
          <div className="lifeos-glow lifeos-glow-3" />
          <div className="lifeos-grid" />
        </div>

        {/* Page Content */}
        <AuthGuard>{children}</AuthGuard>
      </body>
    </html>
  );
}