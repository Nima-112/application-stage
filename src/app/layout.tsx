import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

// Using CSS variables directly instead of Next.js font loading
const geistSans = {
  variable: "--font-geist-sans"
};

const geistMono = {
  variable: "--font-geist-mono"
};

export const metadata: Metadata = {
  title: "RecruitPro",
  description: "RecruitPro est une plateforme de recrutement en ligne qui simplifie le processus de recherche d'emploi pour les candidats et les entreprises.",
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
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
