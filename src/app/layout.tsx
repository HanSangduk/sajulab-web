import type { Metadata } from "next";
import "./globals.css";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "사주랩 - 태어난 날의 동물, 오늘의 연애운·궁합",
  description:
    "그 사람, 나를 좋아하는 걸까? 생일 여덟 자리면 태어난 날의 동물과 오늘의 연애운, 두 사람 궁합까지 무료로 봐요.",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: {
    title: "사주랩 - 태어난 날의 동물, 오늘의 연애운·궁합",
    description:
      "생일 여덟 자리면 냥도사가 답해준다냥 — 태어난 날의 동물과 오늘의 연애운, 두 사람 궁합까지.",
    url: SITE,
    siteName: "사주랩",
    locale: "ko_KR",
    type: "website",
    images: ["/og-referral-default.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "사주랩 - 태어난 날의 동물, 오늘의 연애운·궁합",
    description:
      "생일 여덟 자리면 냥도사가 답해준다냥 — 태어난 날의 동물과 오늘의 연애운, 두 사람 궁합까지.",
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
