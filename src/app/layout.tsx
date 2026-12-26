import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { PersistentChat } from "@/components/shared/persistent-chat";
import { Intro } from "@/components/site/intro";
import { PageTransition } from "@/components/site/page-transition";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { PixelCursor } from "@/components/pixel/cursor";
import "./globals.css";

const body = Host_Grotesk({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.hikistark.com"),
  title: {
    default: "Hikmat Imanov, Applied AI engineer in Munich",
    template: "%s | Hikmat Imanov",
  },
  description:
    "Hikmat (Hiki) Imanov builds AI agents end to end. See experience, projects and current work.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${body.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col bg-canvas">
        <Intro />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <PersistentChat />
        <PixelCursor />
        <PageTransition />
        <Analytics />
      </body>
    </html>
  );
}
