import type { MetadataRoute } from "next";

/** 홈 화면에 추가 (아이폰 알림은 홈 화면 앱에서만 온다) */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MOMOS 트라이앵귤레이션",
    short_name: "MOMOS",
    description: "컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f4f4f4",
    theme_color: "#f4f4f4",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
