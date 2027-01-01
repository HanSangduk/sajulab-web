import type { Metadata } from "next";
import "./globals.css";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "사주랩 - 두근사주, 오늘의 운세·궁합·관상",
  description:
    "그 사람, 나를 좋아하는 걸까? 카톡 캡처 한 장이면 호감도 분석·답장 추천까지. AI 사주·관상·궁합 올인원, 사주랩.",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: {
    title: "사주랩 - 두근사주, 오늘의 운세·궁합·관상",
    description:
      "카톡 한 장이면 냥도사가 답해준다냥 — 호감도 분석·답장 추천·연애 사주. AI 사주·관상·궁합 올인원.",
    url: SITE,
    siteName: "사주랩",
    locale: "ko_KR",
    type: "website",
    images: ["/og-referral-default.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "사주랩 - 두근사주, 오늘의 운세·궁합·관상",
    description:
      "카톡 한 장이면 냥도사가 답해준다냥 — 호감도 분석·답장 추천·연애 사주.",
    images: ["/og-referral-default.png"],
  },
  robots: { index: true, follow: true },
  // 네이버 서치어드바이저 · 구글 서치콘솔이 주는 확인 코드(비밀 아님). Vercel 에 넣고 다시 배포하면 붙는다
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.NAVER_SITE_VERIFICATION && { other: { "naver-site-verification": process.env.NAVER_SITE_VERIFICATION } }),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="font-sans">{children}</body>
    </html>
  );
}
