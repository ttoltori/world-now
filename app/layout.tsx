import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "세계는 지금 — The world, now",
  description: "아침에 한 화면으로 만나는 오늘의 세계.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "세계는 지금",
    description: "Eight places. One shared moment.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
