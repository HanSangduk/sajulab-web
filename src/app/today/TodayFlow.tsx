"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SITE } from "@/lib/constants";
import { fortune, parseBirth, trait } from "@/lib/todayFortune";
import { track } from "@/lib/track";

const HANDLE = process.env.NEXT_PUBLIC_IG_HANDLE;
const KEY = "today-pillar"; // 생일이 아니라 일주 번호(0~59)만 이 기기에 남긴다

const WHY = {
  none: "생일을 8자리로 적어 주세요. 예) 19960314",
  unclear: "그런 날짜를 찾지 못했어요. 태어난 해부터 8자리로 적어 주세요. 예) 19960314",
  young: "만 14세부터 볼 수 있어요.",
  idNumber: "주민등록번호 뒷자리는 빼고 생일 8자리만 적어 주세요.",
};

export default function TodayFlow() {
  const [pillar, setPillar] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && /^\d{1,2}$/.test(saved) && +saved < 60) setPillar(+saved);
    } catch {
      /* 저장을 막아 둔 브라우저 */
    }
  }, []);

  function remember(p: number | null) {
    setPillar(p);
    try {
      if (p === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, String(p));
    } catch {
      /* 저장을 막아 둔 브라우저 */
    }
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = (id: string) => (e.currentTarget.elements.namedItem(id) as HTMLInputElement | HTMLSelectElement).value;
    const b = parseBirth(value("calendar") + value("birth"), Date.now());
    if (!b.ok) return setError(WHY[b.why]);
    setError("");
    track("today_submit");
    remember(b.pillar);
  }

  if (pillar === null) {
    // 두 칸에 name 을 두지 않고 준비될 때까지 버튼을 잠근다. 화면만 먼저 뜬 느린 폰에서 누르면
    // 브라우저가 폼을 그대로 보내 생일이 주소창에 남기 때문이다.
    return (
      <form
        onSubmit={submit}
        className="rounded-2xl border border-[#D9B36A]/25 bg-[#17111F] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)]"
      >
        <label htmlFor="birth" className="block font-semibold text-[#F0D49A]">
          생일 8자리
        </label>
        <input
          id="birth"
          inputMode="numeric"
          autoComplete="off"
          placeholder="19960314"
          aria-describedby="birth-error"
          className="mt-3 w-full rounded-xl border border-white/20 bg-[#100C18] px-4 py-4 text-center text-2xl tracking-widest text-white placeholder:text-white/35 focus:border-[#D9B36A] focus:outline-none"
        />
        <select
          id="calendar"
          aria-label="양력·음력"
          className="mt-3 min-h-[44px] w-full rounded-xl border border-white/20 bg-[#100C18] px-4 text-base text-[#E9E1F2] focus:border-[#D9B36A] focus:outline-none"
        >
          <option value="">양력이에요</option>
          <option value="음력 ">음력이에요</option>
          <option value="음력 윤달 ">음력 윤달이에요</option>
        </select>
        <p id="birth-error" role="alert" className="mt-3 text-sm leading-relaxed text-[#F2A9A0]">
          {error}
        </p>
        <button
          disabled={!ready}
          className="mt-4 w-full rounded-full bg-[#D9B36A] py-4 font-semibold text-[#241603] transition-colors hover:bg-[#C5A055] disabled:opacity-60"
        >
          내 동물과 오늘 연애운 보기
        </button>
      </form>
    );
  }

  const f = fortune(pillar, Date.now());
  const today = new Date().toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  async function share() {
    track("today_share");
    const text = `나는 ${f.me}의 날에 태어났대. 너는?`;
    try {
      if (navigator.share) return await navigator.share({ text, url: `${SITE}/today` });
      await navigator.clipboard.writeText(`${text} ${SITE}/today`);
      setCopied(true);
    } catch {
      /* 사용자가 공유 창을 닫음 */
    }
  }

  return (
    <section
      aria-live="polite"
      className="rounded-2xl border border-[#D9B36A]/25 bg-[#17111F] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)]"
    >
      <p className="text-sm text-[#C7BBD4]">나는</p>
      <h2 className="mt-1 font-serif text-3xl text-[#F0D49A]">{f.me}</h2>
      <p className="mt-3 leading-relaxed text-[#E9E1F2]">{trait(pillar)}</p>

      <div className="mt-6 border-t border-white/10 pt-6">
        <p className="text-sm text-[#C7BBD4]">{today} 연애운</p>
        <p className="mt-1 text-5xl font-bold tabular-nums">
          {f.score}
          <span className="ml-1 text-xl font-medium text-[#C7BBD4]">점</span>
        </p>
        <div aria-hidden className="mt-4 h-2 rounded-full bg-white/10">
          <div className="h-2 rounded-full bg-[#D9B36A]" style={{ width: `${f.score}%` }} />
        </div>
        <h3 className="mt-6 text-lg font-semibold">{f.title}</h3>
        <p className="mt-2 leading-relaxed text-[#E9E1F2]">{f.lines[0]}</p>
        <p className="mt-2 leading-relaxed text-[#E9E1F2]">{f.lines[1]}</p>
        <p className="mt-4 text-sm text-[#F0D49A]">연락하기 좋은 시간은 {f.hour}</p>
      </div>

      <div className="mt-7 grid gap-3">
        {HANDLE && (
          <a
            href={`https://ig.me/m/${HANDLE}`}
            onClick={() => track("today_dm")}
            className="rounded-full bg-[#D9B36A] py-4 text-center font-semibold text-[#241603] transition-colors hover:bg-[#C5A055]"
          >
            내일부터 인스타 DM으로 보기
          </a>
        )}
        <button
          onClick={share}
          className="rounded-full border border-[#D9B36A]/60 py-4 font-semibold text-[#F0D49A] transition-colors hover:bg-[#D9B36A]/10"
        >
          {copied ? "주소를 복사했어요" : "친구 동물도 물어보기"}
        </button>
        <button onClick={() => remember(null)} className="min-h-[44px] text-sm text-[#C7BBD4] underline underline-offset-4">
          다른 생일로 보기
        </button>
      </div>
    </section>
  );
}
