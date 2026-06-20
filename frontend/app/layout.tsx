import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WebXR Equipment Manager",
  description: "3D lab equipment management dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
