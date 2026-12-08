import type { Metadata, Viewport } from "next";
import { DM_Mono, IBM_Plex_Sans_KR, Inter_Tight, Nanum_Gothic_Coding, Nanum_Pen_Script } from "next/font/google";
import "./globals.css";

const inter = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });
const plex = IBM_Plex_Sans_KR({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-plex", display: "swap" });
const dmMono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-dm-mono", display: "swap" });
const coding = Nanum_Gothic_Coding({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-coding", display: "swap" });
const pen = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], variable: "--font-nanum-pen", display: "swap" });

export const metadata: Metadata = {
  title: "MOMOS 트라이앵귤레이션",
  description: "컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${inter.variable} ${plex.variable} ${dmMono.variable} ${coding.variable} ${pen.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
