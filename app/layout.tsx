import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";

import { AppFrame } from "@/features/users/components/app-frame";
import { THEME_SCRIPT } from "@/lib/constants/themes";

import { Providers } from "./providers";
import "./globals.css";

const font = Onest({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "EAIIT, Enterprise AI Institute", template: "%s | EAIIT" },
  description:
    "The Enterprise AI Institute by DTskill AI. Take your courses, pass the quiz and earn certificates.",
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
      // The theme is set on this element before React loads.
      suppressHydrationWarning
      className={`${font.variable} antialiased`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <Providers>
          <AppFrame>{children}</AppFrame>
        </Providers>
      </body>
    </html>
  );
}
