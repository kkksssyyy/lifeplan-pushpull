import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ライフプランシミュレーター",
  description: "収入と支出の「ぷよ」がセンターラインを押し合う！あなたの人生の収支を実感しよう。",
  openGraph: {
    title: "ライフプランシミュレーター",
    description: "収入と支出の「ぷよ」がセンターラインを押し合う！あなたの人生の収支を実感しよう。",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
