import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Schibsted_Grotesk } from "next/font/google";

import { AppFrame } from "@/features/users/components/app-frame";

import { Providers } from "./providers";
import "./globals.css";

const body = Hanken_Grotesk({ variable: "--font-body", subsets: ["latin"] });
const display = Schibsted_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "EAIIT", template: "%s | EAIIT" },
  description:
    "Turn approved documents into reviewed courses, and see who has completed them.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // next-themes sets the theme attribute before React loads.
      suppressHydrationWarning
      className={`${body.variable} ${display.variable} antialiased`}
    >
      <body>
        <Providers>
          <AppFrame>{children}</AppFrame>
        </Providers>
      </body>
    </html>
  );
}
