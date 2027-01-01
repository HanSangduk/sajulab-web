// P-web — 연애 오행 테스트 랜딩(/ohang). 카톡 답장 5문항 → 오행 5유형. 콘텐츠(쇼츠/스레드) → 바이오 링크 진입점.
// /love(생일+12문항 심층)와 역할 분리: /ohang = 무입력 30초 초경량 미끼.
import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import OhangFlow from "./OhangFlow";

export const metadata: Metadata = {
  title: "카톡 답장으로 보는 내 연애 오행 — 두근사주",
  description:
    "답장 5개만 고르면 나오는 나의 연애 결. 직진 불꽃·스며드는 물결·먼저 물주는 새싹·늦게 녹는 서리·끝까지 품는 능선 — 너는 어느 결이야?",
  openGraph: {
    title: "카톡 답장으로 보는 내 연애 오행",
    description: "답장 5개 = 내 연애 유형. 30초 무설치 테스트 — 두근사주",
    url: `${SITE}/ohang`,
    images: ["/og-default.png"],
  },
  twitter: { card: "summary_large_image", title: "카톡 답장으로 보는 내 연애 오행" },
};

export default function OhangLandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1E1428] to-[#0C0912] text-white">
      <main className="mx-auto flex max-w-md flex-col gap-6 px-6 py-14">
        <header className="text-center">
          <p className="mb-3 inline-block rounded-full border border-[#D9B36A]/40 px-3.5 py-1 text-xs tracking-[0.25em] text-[#F0D49A]">
            두근사주 · 연애 오행
          </p>
          <h1 className="font-serif text-3xl leading-snug">
            카톡 답장으로 보는
            <br />내 <span className="text-[#F0D49A]">연애 오행</span>
          </h1>
          <p className="mt-3 text-sm text-[#A99CB8]">
            불꽃 · 물결 · 새싹 · 서리 · 능선, 너는 어느 결이야?
          </p>
        </header>
        <OhangFlow />
        <p className="text-center text-[11px] leading-relaxed text-[#6E6280]">
          오행 유형은 재미·참고용이에요 · 답변은 이 화면 안에서만 계산돼요
        </p>
      </main>
    </div>
  );
}
