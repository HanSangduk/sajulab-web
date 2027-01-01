// P-web — 연애 오행 결과(/ohang/[type]). 5유형 정적 생성. 동적 OG = share-image (카톡/인스타 미리보기).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE, PLAY_URL } from "@/lib/constants";
import { DECOVA_APPSTORE_URL } from "@/lib/decova";
import { OHANG, OHANG_ORDER, isElement } from "@/lib/ohang";
import ShareBar from "../../t/ShareBar";
import OhangResultTracker from "./OhangResultTracker";

type Props = { params: Promise<{ type: string }> };

export function generateStaticParams() {
  return OHANG_ORDER.map((type) => ({ type }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  if (!isElement(type)) return { title: "연애 오행 — 두근사주" };
  const T = OHANG[type];
  const title = `나는 ${T.name}(${T.hanja}) — 연애 오행`;
  const desc = `${T.def}. 카톡 답장 5개로 보는 내 연애의 결 — 두근사주`;
  const img = `${SITE}/ohang/${type}/share-image`;
  return {
    title,
    description: desc,
    openGraph: { title, description: desc, url: `${SITE}/ohang/${type}`, images: [img] },
    twitter: { card: "summary_large_image", title, description: desc, images: [img] },
  };
}

export default async function OhangResultPage({ params }: Props) {
  const { type } = await params;
  if (!isElement(type)) notFound();
  const T = OHANG[type];
  const good = OHANG[T.good];
  const warn = OHANG[T.warn];
  const shareUrl = `${SITE}/ohang/${type}`;
  const caption = `[내 연애 오행] ${T.name}(${T.hanja}) — ${T.def}\n너는 어느 결이야? 답장 5개면 나옴, 30초 → ${SITE}/ohang`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1E1428] to-[#0C0912] text-white">
      <OhangResultTracker type={type} />
      <main className="mx-auto flex max-w-md flex-col gap-5 px-6 py-12">
        <header className="text-center">
          <p className="inline-block rounded-full border border-[#D9B36A]/40 px-3.5 py-1 text-xs tracking-[0.25em] text-[#F0D49A]">
            두근사주 · 연애 오행 판독
          </p>
          <p className="mt-6 font-serif text-7xl" style={{ color: T.accent }}>
            {T.hanja}
          </p>
          <h1 className="mt-3 text-[27px] font-bold">
            나는 <span style={{ color: T.accent }}>{T.name}</span>
          </h1>
          <p className="mt-2 text-sm font-medium text-[#C7BBD4]">— {T.def} —</p>
        </header>

        {/* 설렘 발화점 */}
        <section className="mx-auto w-full max-w-xs">
          <div className="flex items-end justify-between text-xs font-semibold tracking-widest text-[#A99CB8]">
            <span>설렘 발화점</span>
            <span className="text-base text-[#F0D49A]">{T.gauge}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full"
              style={{ width: `${T.gauge}%`, background: `linear-gradient(90deg, #D9B36A, ${T.accent})` }}
            />
          </div>
        </section>

        {/* 카톡 습관 */}
        <section className="rounded-2xl border border-white/10 bg-[#17111F] p-5">
          <h2 className="text-xs font-bold tracking-[0.25em] text-[#D9B36A]">카톡에서 이런 사람</h2>
          <ul className="mt-3 space-y-2.5">
            {T.habits.map((h) => (
              <li key={h} className="flex gap-2.5 text-sm leading-relaxed text-[#E9E1F2]">
                <span className="mt-2 h-1.5 w-1.5 flex-none rotate-45" style={{ background: T.accent }} />
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-2 border-t border-white/10 pt-4 text-[13px] leading-relaxed">
            <p>
              <span className="font-semibold text-[#F0D49A]">이 결의 힘</span>{" "}
              <span className="text-[#C7BBD4]">{T.power}</span>
            </p>
            <p>
              <span className="font-semibold text-[#F0D49A]">챙길 것</span>{" "}
              <span className="text-[#C7BBD4]">{T.care}</span>
            </p>
          </div>
        </section>

        {/* 궁합 */}
        <section className="grid grid-cols-2 gap-3">
          <Link
            href={`/ohang/${good.key}`}
            className="rounded-2xl border border-emerald-200/20 bg-emerald-200/5 p-4 text-center transition-colors hover:border-emerald-200/45"
          >
            <p className="text-[11px] font-semibold tracking-widest text-emerald-200/80">잘 맞는 결</p>
            <p className="mt-1.5 text-[15px] font-bold text-emerald-100">
              {good.hanja} {good.name}
            </p>
          </Link>
          <Link
            href={`/ohang/${warn.key}`}
            className="rounded-2xl border border-rose-200/20 bg-rose-200/5 p-4 text-center transition-colors hover:border-rose-200/45"
          >
            <p className="text-[11px] font-semibold tracking-widest text-rose-200/80">조심할 결</p>
            <p className="mt-1.5 text-[15px] font-bold text-rose-100">
              {warn.hanja} {warn.name}
            </p>
          </Link>
        </section>

        {/* 냥도사 한마디 */}
        <section className="rounded-2xl border-l-2 bg-[#17111F] p-5" style={{ borderColor: T.accent }}>
          <h2 className="text-xs font-bold tracking-[0.25em] text-[#D9B36A]">냥도사의 한마디</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#EFE7F5]">{T.nyang}</p>
        </section>

        {/* 공유 */}
        <ShareBar
          url={shareUrl}
          caption={caption}
          imageUrl={`/ohang/${type}/share-image`}
          code={`ohang-${type}`}
          primaryClass="bg-[#D9B36A] text-[#241603] hover:bg-[#C5A055]"
          outlineClass="border-[#D9B36A]/50 text-[#F0D49A] hover:border-[#D9B36A]"
        />

        {/* 앱 CTA */}
        <section className="rounded-2xl border border-[#D9B36A]/30 bg-gradient-to-br from-[#241226] to-[#140B1C] p-6 text-center">
          <p className="text-[17px] font-bold leading-snug">
            이 결이 <span className="text-[#F0D49A]">그 사람</span>이랑 맞는지는
            <br />
            궁합으로 이어보라냥
          </p>
          <Link
            href="/today"
            className="mt-5 block rounded-full bg-[#D9B36A] px-5 py-3.5 text-sm font-semibold text-[#241603] transition-colors hover:bg-[#C5A055]"
          >
            생일로 궁합 보기
          </Link>
          <p className="mt-6 text-xs text-[#A99CB8]">
            카톡 캡처 한 장이면 호감도·다음 답장까지 — 두근사주
          </p>
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <a
              href={DECOVA_APPSTORE_URL}
              className="flex-1 rounded-full border border-[#D9B36A]/50 px-5 py-3.5 text-sm font-semibold text-[#F0D49A] transition-colors hover:border-[#D9B36A]"
            >
              App Store에서 받기
            </a>
            <a
              href={PLAY_URL}
              className="flex-1 rounded-full border border-[#D9B36A]/50 px-5 py-3.5 text-sm font-semibold text-[#F0D49A] transition-colors hover:border-[#D9B36A]"
            >
              Google Play에서 받기
            </a>
          </div>
        </section>

        {/* 다른 결 보기 · 다시하기 */}
        <nav className="flex items-center justify-center gap-5">
          {OHANG_ORDER.map((k) => (
            <Link
              key={k}
              href={`/ohang/${k}`}
              aria-label={OHANG[k].name}
              className={`font-serif text-xl transition-opacity ${k === type ? "opacity-100" : "opacity-35 hover:opacity-80"}`}
              style={{ color: OHANG[k].accent }}
            >
              {OHANG[k].hanja}
            </Link>
          ))}
        </nav>
        <Link
          href="/ohang"
          className="text-center text-sm font-medium text-[#A99CB8] underline-offset-4 transition-colors hover:text-[#F0D49A] hover:underline"
        >
          테스트 다시 하기 · 친구 유형 맞혀보기
        </Link>

        <p className="text-center text-[11px] leading-relaxed text-[#6E6280]">
          오행 유형·설렘 발화점은 재미·참고용이에요 · 두근사주 by Decova
        </p>
      </main>
    </div>
  );
}
