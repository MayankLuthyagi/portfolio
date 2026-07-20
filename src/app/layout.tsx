import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import 'leaflet/dist/leaflet.css';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mayank Luthyagi – Full Stack Developer",
  description:
    "Full-stack software developer building high-performance web applications and sharing insights through practical articles.",
  openGraph: {
    title: "Mayank Luthyagi",
    description: "I build fast, scalable, and SEO-optimized web applications using modern technologies.",
    url: "https://mayankluthyagi.com",
    siteName: "Mayank Luthyagi",
    images: [
      {
        url: "https://mayankluthyagi.com/assets/mayank.webp",
        width: 1200,
        height: 630,
        alt: "Mayank Luthyagi",
      },
    ],
    type: "website",
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
