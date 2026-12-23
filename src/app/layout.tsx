import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Geist, Instrument_Serif, Source_Serif_4, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { AuthProvider } from "@/lib/auth/context";
import { WorkspaceShell } from "@/components/workspace-shell";
import { LivingLibrary } from "@/components/living-library";
import "./globals.css";
import "./studio.css";
import "./publication.css";
import "./living-library.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const editorial = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--editorial-font" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--metadata-font", preload: false });
const lora = Source_Serif_4({
  variable: "--font-lora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://documind.example.com"),
  title: {
    default: "DocuMind | Read less, know more",
    template: "%s | DocuMind",
  },
  description:
    "DocuMind turns the PDFs piling up in your downloads folder into summaries, notes, and flashcards you'll actually use.",
  keywords: [
    "DocuMind",
    "document summarizer",
    "PDF summarizer",
    "study notes",
    "flashcards",
  ],
  openGraph: {
    title: "DocuMind | Read less, know more",
    description:
      "DocuMind turns the PDFs piling up in your downloads folder into summaries, notes, and flashcards you'll actually use.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DocuMind | Read less, know more",
    description:
      "DocuMind turns the PDFs piling up in your downloads folder into summaries, notes, and flashcards you'll actually use.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(()=>{let p;try{p=localStorage.getItem("dm-theme")}catch{}const d=p==="dark"||(p!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light"})()` }} />
      </head>
      <body className={`${geistSans.variable} ${lora.variable} ${editorial.variable} ${mono.variable} antialiased`}>
        <Suspense fallback={null}><LivingLibrary /></Suspense>
        <AuthProvider>
          <ToastProvider>
            <WorkspaceShell>{children}</WorkspaceShell>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
