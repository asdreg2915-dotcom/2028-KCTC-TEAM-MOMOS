import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import Splash, { splashGate } from "@/components/Splash";
import SyncAgent from "@/components/SyncAgent";
import PortraitOnly from "@/components/PortraitOnly";
import ZoomLock from "@/components/ZoomLock";

const barlow = Barlow({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-barlow", display: "swap" });
const condensed = Barlow_Condensed({ weight: ["600", "700", "800"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-barlow-condensed", display: "swap" });
const noto = Noto_Sans_KR({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-noto-kr", display: "swap" });

export const metadata: Metadata = {
  title: "MOMOS 트라이앵귤레이션",
  description: "컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석",
  appleWebApp: { capable: true, title: "MOMOS", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // 커핑 테이블에서 손이 닿아도 화면이 커지거나 흔들리지 않게: 확대 금지
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#f4f4f4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" suppressHydrationWarning className={`${barlow.variable} ${condensed.variable} ${noto.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: splashGate }} />
        <PortraitOnly />
        {/* 평소엔 없는 상자(display: contents), 가로로 돌렸을 때만 세로 화면의 스크롤 상자 (globals.css) */}
        <div className="app-frame">
          <Splash />
          <SyncAgent />
          <ZoomLock />
          {children}
        </div>
      </body>
    </html>
  );
}
