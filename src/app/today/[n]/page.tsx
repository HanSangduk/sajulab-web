// P302 — 태어난 날의 동물 한 마리마다 한 장(/today/0 … /today/59). 60장을 배포할 때 미리 만들어 두어 볼 때마다 드는 비용이 없다.
// DM 의 «자세히 보고 공유하기», 친구가 보낸 링크, «경술일주 2027년» 같은 검색이 모두 여기로 온다.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/constants";
import { josa, mateOf } from "@/lib/pair";
import { SAJU } from "@/lib/saju60";
import { ANIMALS, months, nickname, pillarName } from "@/lib/todayFortune";
import { Action, PairBox, TodayCard } from "../client";

export const dynamicParams = false;
export const generateStaticParams = () => SAJU.map((_, n) => ({ n: String(n) }));

type Props = { params: Promise<{ n: string }> };

const COLOR = ["#7CC08F", "#F0776D", "#E0B95A", "#C9D3DD", "#74BEDC"]; // 목 화 토 금 수
const STEM = ["큰 나무", "풀과 꽃", "한낮의 해", "촛불", "큰 산", "너른 밭", "바위와 쇠", "보석", "바다", "비와 이슬"];
const HANJA = (p: number) => "甲乙丙丁戊己庚辛壬癸"[p % 10] + "子丑寅卯辰巳午未申酉戌亥"[p % 12];
// 내가 볼 때 2027년의 정(丁)이 어떤 기운인가(십신)
const GOD_2027 = ["말과 재능이 드러나는 기운(상관)", "편안하고 즐거운 기운(식신)", "함께 겨루는 기운(겁재)", "나와 닮은 기운(비견)", "나를 챙겨 주는 기운(정인)", "생각이 깊어지는 기운(편인)", "믿음과 책임의 기운(정관)", "강하게 끌어당기는 기운(편관)", "꾸준히 마음이 묶이는 기운(정재)", "뜻밖의 만남이 오는 기운(편재)"];
const TIE: Record<number, string> = { 12: "짝이 되는", 8: "한 팀이 되는", 4: "나와 같은", [-8]: "서로 서운해지기 쉬운", [-14]: "서로 부딪치며 변하는" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = +(await params).n;
  const title = `${pillarName(n)}일주 2027년 정미년 연애운과 성격 · ${nickname(n)}`;
  const description = `“${SAJU[n].hook}” ${pillarName(n)}일에 태어난 ${nickname(n)}의 성격, 연애할 때 모습, 2027년 연애운과 좋은 달, 궁합을 무료로 봐요.`;
  const url = `${SITE}/today/${n}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${nickname(n)}: ${SAJU[n].hook}`,
      description: "태어난 날의 동물은 60가지. 생일만 넣으면 내 동물과 연애운이 나와요.",
      url,
      images: [{ url: `/card/${String(n).padStart(2, "0")}.jpg`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

const CARD = "rounded-2xl border border-[#D9B36A]/25 bg-[#17111F] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)]";

export default async function AnimalPage({ params }: Props) {
  const n = +(await params).n;
  const s = SAJU[n];
  const name = nickname(n);
  const color = COLOR[(n % 10) >> 1];
  const mate = mateOf(n);
  const year = months(n);
  const list = (score: (v: number) => boolean) => year.flatMap((v, i) => (score(v) ? [`${i + 1}월`] : [])).join(" · ");

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1E1428] to-[#0C0912] text-white">
      <main className="mx-auto flex max-w-md flex-col gap-6 break-keep px-6 py-12">
        <header className="text-center">
          <p
            aria-hidden
            className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border font-serif text-6xl"
            style={{ color, borderColor: `${color}66`, background: `radial-gradient(circle, ${color}33, transparent 72%)` }}
          >
            {HANJA(n)[1]}
          </p>
          <h1 className="mt-5 font-serif text-4xl" style={{ color }}>
            {name}
          </h1>
          <p className="mt-2 text-sm text-[#C7BBD4]">
            {pillarName(n)}일에 태어난 사람 · {pillarName(n)}일주({HANJA(n)})
          </p>
          <p className="mt-5 text-xl font-semibold leading-relaxed">“{s.hook}”</p>
          <div className="mt-6">
            <Action n={n} hook={s.hook} />
          </div>
        </header>

        <section className={CARD}>
          <TodayCard n={n} />
        </section>

        <section className={`${CARD} grid gap-6`}>
          {(
            [
              ["타고난 성격", s.self],
              ["연애할 때", s.love],
              ["조심할 점", s.weak],
              ["일할 때", s.work],
            ] as const
          ).map(([h, text]) => (
            <div key={h}>
              <h2 className="font-semibold text-[#F0D49A]">{h}</h2>
              <p className="mt-2 leading-relaxed text-[#E9E1F2]">{text}</p>
            </div>
          ))}
        </section>

        <section className={CARD}>
          <h2 className="font-semibold text-[#F0D49A]">{name}의 2027년 연애운</h2>
          <p className="mt-2 leading-relaxed text-[#E9E1F2]">{s.y2027}</p>
          <div aria-hidden className="mt-6 grid h-24 grid-cols-12 items-end gap-1">
            {year.map((v, i) => (
              <div key={i} className="flex h-full flex-col justify-end text-center text-[11px] text-[#A99CB8]">
                <span
                  className="mb-1 rounded-sm"
                  style={{ height: `${28 + (v + 14) * 2}%`, background: v >= 8 ? "#86C48F" : v === -14 ? "#E0AF68" : "#ffffff2e" }}
                />
                {i + 1}
              </div>
            ))}
          </div>
          <dl className="mt-5 grid gap-2 text-sm">
            <div className="flex gap-3">
              <dt className="w-32 flex-none text-[#86C48F]">가까워지기 좋은 달</dt>
              <dd>{list((v) => v >= 8)}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-32 flex-none text-[#E0AF68]">말을 아낄 달</dt>
              <dd>{list((v) => v === -14)}</dd>
            </div>
          </dl>
        </section>

        <section className={CARD}>
          <h2 className="font-semibold text-[#F0D49A]">{name}의 궁합</h2>
          <p className="mb-6 mt-2 leading-relaxed text-[#E9E1F2]">
            가장 잘 맞는 동물은{" "}
            <Link href={`/today/${mate}`} className="font-semibold underline underline-offset-4">
              {nickname(mate)}
            </Link>
            . 좋아하는 사람 생일을 넣으면 두 사람 궁합이 나와요.
          </p>
          <PairBox n={n} />
        </section>

        <Action n={n} hook={s.hook} bottom />

        <details className="text-sm leading-relaxed text-[#C7BBD4]">
          <summary className="min-h-[44px] cursor-pointer py-3 text-center">왜 이렇게 봤나요</summary>
          <p>
            사주에서는 태어난 날을 두 글자로 적고 일주라고 불러요. {josa(pillarName(n)[0], `(${HANJA(n)[0]})은`, `(${HANJA(n)[0]})는`)}{" "}
            {STEM[n % 10]}, {josa(pillarName(n)[1], `(${HANJA(n)[1]})은`, `(${HANJA(n)[1]})는`)}{" "}
            {josa(ANIMALS[n % 12], "이에요", "예요")}. 그래서 {josa(name, "이라고", "라고")} 불러요. 2027년은 정미년(丁未年)이에요. {name}에게는{" "}
            {GOD_2027[n % 10]}이 오고, 그해의 동물인 양은 {n % 12 === 10 ? "규칙을 두고 가끔 부딪치는" : (TIE[year[6]] ?? "크게 얽히지 않는")} 동물이에요. 달마다의 흐름도 그 달의 동물과 맺는
            사이로 봤어요.
          </p>
        </details>

        <nav aria-label="다른 동물" className="text-center text-sm text-[#C7BBD4]">
          {[12, 24, 36, 48].map((k) => (
            <Link key={k} href={`/today/${(n + k) % 60}`} prefetch={false} className="inline-block px-2 py-2 underline underline-offset-4">
              {nickname((n + k) % 60)}
            </Link>
          ))}
        </nav>
        <p className="text-center text-xs leading-relaxed text-[#A99CB8]">
          재미로 보는 운세예요. 생일은 이 화면에서만 계산하고 보내지 않아요.
        </p>
      </main>
    </div>
  );
}
