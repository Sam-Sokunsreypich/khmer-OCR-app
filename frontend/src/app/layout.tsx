import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Khmer OCR — Text Scanner",
  description: "Upload an image and extract Khmer text using AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="km">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Hanuman:wght@400;700&family=Kantumruy+Pro:wght@300;400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
