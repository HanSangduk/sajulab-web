// P301·P302 — 생일 → 태어난 날의 동물(/today). 인스타 프로필 링크와 공유 링크가 여기로 온다.
// 계산은 이 화면 안에서만 한다. 생일을 서버로 보내지 않는다.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/constants";
import { ANIMALS, nickname, pillarName } from "@/lib/todayFortune";
import { MyBirth } from "./client";

const TITLE = "태어난 날의 동물과 2027년 연애운 — 두근사주";
const DESC = "띠는 태어난 해의 동물, 이건 태어난 날의 동물. 생일만 넣으면 60가지 가운데 내 동물과 성격, 오늘의 연애운, 2027년 연애운, 궁합이 무료로 나와요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE}/today` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/today`, images: ["/og-default.png"] },
  twitter: { card: "summary_large_image", title: TITLE },
};

export default function TodayPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1E1428] to-[#0C0912] text-white">
      <main className="mx-auto flex max-w-md flex-col gap-6 break-keep px-6 py-12">
        <header className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- 미리 줄여 둔 그림(15KB)이라 이미지 변환 한도를 쓰지 않는다 */}
          <img src="/today-cat.jpg" alt="" width={220} height={120} className="mx-auto mb-5 rounded-2xl" />
          <h1 className="font-serif text-3xl leading-snug">
            태어난 날에도
            <br />
            <span className="text-[#F0D49A]">동물</span>이 있어요
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#C7BBD4]">
            띠는 태어난 해의 동물이에요. 태어난 날의 동물은 60가지고, 성격과 연애운은 이걸로 봐요.
          </p>
        </header>
        <div className="rounded-2xl border border-[#D9B36A]/25 bg-[#17111F] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
          <MyBirth />
        </div>
        <p className="text-center text-xs leading-relaxed text-[#A99CB8]">
          재미로 보는 운세예요. 생일은 이 화면에서만 계산하고 보내지 않아요.
        </p>
        <details className="text-sm text-[#C7BBD4]">
          <summary className="min-h-[44px] cursor-pointer py-3 text-center">60가지 동물 모두 보기</summary>
          <ul className="mt-2 grid gap-5">
            {ANIMALS.map((animal, d) => (
              <li key={animal}>
                <h2 className="font-semibold text-[#F0D49A]">{animal}</h2>
                <ul className="mt-1 flex flex-wrap gap-x-4">
                  {Array.from({ length: 60 }, (_, n) => n)
                    .filter((n) => n % 12 === d)
                    .sort((a, b) => (a % 10) - (b % 10))
                    .map((n) => (
                      <li key={n}>
                        <Link href={`/today/${n}`} prefetch={false} className="inline-block py-2 underline-offset-4 hover:underline">
                          {nickname(n)} <span className="text-[#A99CB8]">{pillarName(n)}</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        </details>
      </main>
    </div>
  );
}
