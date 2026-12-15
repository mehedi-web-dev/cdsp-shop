import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PwaRegister } from "@/components/PwaRegister";
import { StorefrontShell } from "@/components/StorefrontShell";
import { AuthProvider } from "@/context/AuthContext";
import { ShopProvider } from "@/context/ShopContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CDSP Shop — Modern Everyday Essentials",
  description:
    "Curated audio, workspace gear, apparel, and home essentials at CDSP Shop.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CDSP Shop",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F1E3D",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PwaRegister />
        <AuthProvider>
          <ShopProvider>
            <StorefrontShell>{children}</StorefrontShell>
          </ShopProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
