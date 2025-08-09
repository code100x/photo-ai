import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Appbar } from "@/components/Appbar";
import { Providers } from "@/components/providers/Providers";
import { Footer } from "@/components/Footer";
import Script from "next/script";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Photo AI Generator - AI-Powered Photo Enhancement",
  description:
    "Transform your photos with AI-powered enhancement and editing tools. Create stunning professional photos, headshots, and AI-generated images in minutes.",
  keywords: "AI photo generator, photo enhancement, AI headshots, professional photos, AI photography, image generation",
  openGraph: {
    title: "Photo AI Generator - AI-Powered Photo Enhancement",
    description: "Transform your photos with AI-powered enhancement and editing tools. Create stunning professional photos, headshots, and AI-generated images in minutes.",
    url: "https://photoaigenerator.app",
    siteName: "Photo AI Generator",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Photo AI Generator - AI-Powered Photo Enhancement",
    description: "Transform your photos with AI-powered enhancement and editing tools. Create stunning professional photos, headshots, and AI-generated images in minutes.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        <Script
          id="razorpay-checkout"
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="beforeInteractive"
        />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ff6b35" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Photo AI Generator" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background font-sans antialiased`}
        suppressHydrationWarning
      >
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            <Appbar />
            <main className="flex-1 relative">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
