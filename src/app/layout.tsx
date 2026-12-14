import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <ShopProvider>
            <StorefrontShell>{children}</StorefrontShell>
          </ShopProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
