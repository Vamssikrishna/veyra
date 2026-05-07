import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AmbientBikeRide } from "@/components/ambient-bike-ride";
import { Providers } from "@/components/providers";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Veyra | AI-Powered Vehicle Rental and Delivery",
  description:
    "Peer-to-peer bike and car rentals with AI operations, secure payments, delivery riders, and enterprise-grade controls.",
  keywords: [
    "vehicle rental",
    "bike rental",
    "car rental",
    "peer to peer rental",
    "AI mobility",
    "vehicle delivery",
    "Veyra",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Providers>
          <>
            <AmbientBikeRide />
            <div className="relative z-10 flex min-h-full flex-1 flex-col">{children}</div>
          </>
        </Providers>
      </body>
    </html>
  );
}
