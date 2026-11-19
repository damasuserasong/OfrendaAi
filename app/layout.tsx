import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OfrendaAI",
  description:
    "A local-first digital altar. Record a relative's story and keep it on an ofrenda that never leaves your machine.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
