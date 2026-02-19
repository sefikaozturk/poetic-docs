import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inkwell — Write beautifully",
  description: "A poetic writing space for thoughts that deserve more than a blank page.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🪶</text></svg>",
  },
  openGraph: {
    title: "Inkwell — Write beautifully",
    description: "A poetic writing space for thoughts that deserve more than a blank page.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Inkwell — Write beautifully",
    description: "A poetic writing space for thoughts that deserve more than a blank page.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
