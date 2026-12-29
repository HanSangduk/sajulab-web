// P301 — 생일 → 태어난 날의 동물 + 오늘의 연애운(/today). 인스타 프로필 링크와 DM 의 «친구 운세 봐 주기»가 여기로 온다.
// 계산은 이 화면 안에서만 한다. 생일을 서버로 보내지 않는다.
import type { Metadata } from "next";
import Image from "next/image";
import { SITE } from "@/lib/constants";
import TodayFlow from "./TodayFlow";

const TITLE = "태어난 날의 동물과 오늘의 연애운 — 두근사주";
const DESC = "띠는 태어난 해의 동물, 이건 태어난 날의 동물. 생일만 넣으면 60가지 가운데 내 동물과 오늘의 연애운이 나와요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/today`, images: ["/og-default.png"] },
  twitter: { card: "summary_large_image", title: TITLE },
};

export default function TodayPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1E1428] to-[#0C0912] text-white">
      <main className="mx-auto flex max-w-md flex-col gap-6 break-keep px-6 py-12">
        <header className="text-center">
          <Image
            src="/nyang_default.png"
            alt=""
            width={220}
            height={120}
            priority
            className="mx-auto mb-5 rounded-2xl"
          />
          <h1 className="font-serif text-3xl leading-snug">
            태어난 날에도
            <br />
            <span className="text-[#F0D49A]">동물</span>이 있어요
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#C7BBD4]">
            띠는 태어난 해의 동물이에요. 태어난 날의 동물은 60가지고, 오늘의 연애운은 이걸로 봐요.
          </p>
        </header>
        <TodayFlow />
        <p className="text-center text-xs leading-relaxed text-[#A99CB8]">
          재미로 보는 운세예요. 생일은 이 화면에서만 계산하고 보내지 않아요.
        </p>
      </main>
    </div>
  );
}
