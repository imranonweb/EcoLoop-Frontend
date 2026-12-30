import type { Metadata } from "next";
import { Toaster } from "sonner";
import { EcoBotLoader } from "@/components/chatbot/EcoBotLoader";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "EcoLoop — Smart Waste Collection & Recycling Platform",
    template: "%s | EcoLoop",
  },
  description:
    "Schedule doorstep waste pickups, track verified collection weights, and monitor real recycling impact for households and businesses.",
  icons: {
    icon: [
      { url: "/icon.svg?v=5", type: "image/svg+xml" },
      { url: "/favicon-48x48.png?v=5", sizes: "48x48", type: "image/png" },
      { url: "/favicon-32x32.png?v=5", sizes: "32x32", type: "image/png" },
    ],
    shortcut: ["/favicon-32x32.png?v=5"],
    apple: [{ url: "/apple-icon.png?v=5", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-background text-foreground">
        {children}
        <EcoBotLoader />
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            className: "font-sans",
          }}
        />
      </body>
    </html>
  );
}
