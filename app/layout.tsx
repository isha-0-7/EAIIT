import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";

import { AppFrame } from "@/features/users/components/app-frame";
import { COLOR_SCRIPT } from "@/lib/constants/themes";

import { Providers } from "./providers";
import "./globals.css";

const font = Onest({ variable: "--font-body", subsets: ["latin"] });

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
      // The theme and color are set on this element before React loads.
      suppressHydrationWarning
      className={`${font.variable} antialiased`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCRIPT }} />
        <Providers>
          <AppFrame>{children}</AppFrame>
        </Providers>
      </body>
    </html>
  );
}
