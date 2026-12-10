import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "INNOVANCE 5.0 — Futuristic Formula 1 Engineering Showcase",
  description:
    "Interactive 3D Formula 1 concept car engineered for INNOVANCE 5.0. Built with Three.js and React Three Fiber.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#050608",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full dark antialiased">
      <body className="h-full w-full overflow-hidden bg-[#050608] text-white selection:bg-red-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
