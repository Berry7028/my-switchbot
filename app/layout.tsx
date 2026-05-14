import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My SwitchBot",
  description: "SwitchBot API を使ったデバイス管理アプリの土台",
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
