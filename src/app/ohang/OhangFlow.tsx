"use client";

// P-web — 연애 오행 테스트 플로우(클라 채점, 5문항). 완료 시 /ohang/[type] 이동 (결과는 공유 가능한 정적 라우트).
import { useState } from "react";
import { useRouter } from "next/navigation";
import { track } from "@/lib/track";
import { OHANG, OHANG_ORDER, OHANG_QUESTIONS, scoreOhang, type Element } from "@/lib/ohang";

export default function OhangFlow() {
  const router = useRouter();
  const [qi, setQi] = useState(-1); // -1 = 인트로
  const [picks, setPicks] = useState<Element[]>([]);

  function start() {
    track("ohang_start");
    setPicks([]);
    setQi(0);
  }

  function pick(e: Element) {
    const next = [...picks, e];
    track("ohang_q_answered", { n: qi + 1 });
    if (qi + 1 >= OHANG_QUESTIONS.length) {
      const result = scoreOhang(next);
      track("ohang_complete", { type: result });
      router.push(`/ohang/${result}`);
      return;
    }
    setPicks(next);
    setQi(qi + 1);
  }

  // ── 인트로 ──
  if (qi < 0) {
    return (
      <div className="rounded-2xl border border-[#D9B36A]/25 bg-[#17111F] p-7 text-center shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-center gap-4">
          {OHANG_ORDER.map((k) => (
            <span
              key={k}
              className="font-serif text-2xl"
              style={{ color: OHANG[k].accent }}
            >
              {OHANG[k].hanja}
            </span>
          ))}
        </div>
        <p className="mt-5 leading-relaxed text-[#C7BBD4]">
          답장 5개만 고르면 냥도사가
          <br />네 연애의 결을 판독한다냥.
        </p>
        <button
          onClick={start}
          className="mt-7 w-full rounded-full bg-[#D9B36A] py-4 font-semibold text-[#241603] transition-colors hover:bg-[#C5A055]"
        >
          30초 만에 판독받기
        </button>
        <p className="mt-4 text-xs tracking-wide text-[#8E819E]">
          무료 · 로그인 없음 · 결과 카드 저장 가능
        </p>
      </div>
    );
  }

  // ── 문항 ──
  const q = OHANG_QUESTIONS[qi];
  return (
    <div className="rounded-2xl border border-[#D9B36A]/25 bg-[#17111F] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-center gap-2.5">
        {OHANG_QUESTIONS.map((_, i) => (
          <span
            key={i}
            className={`h-2 w-2 rotate-45 ${i <= qi ? "bg-[#D9B36A]" : "bg-white/15"}`}
          />
        ))}
      </div>
      <p className="mt-4 text-center text-xs font-semibold tracking-[0.2em] text-[#D9B36A]">
        Q{qi + 1} / {OHANG_QUESTIONS.length}
      </p>
      <p className="mt-3 rounded-xl border border-[#D98A9E]/25 bg-[#D98A9E]/10 px-4 py-2.5 text-center text-[13px] font-medium text-[#F2C7D2]">
        {q.situ}
      </p>
      <div className="mx-auto mt-4 w-fit max-w-[92%] rounded-2xl rounded-bl-sm bg-[#3A2F1B] px-4 py-3">
        <p className="text-[11px] font-semibold tracking-wide text-[#C9B787]">썸 상대</p>
        <p className="mt-0.5 text-[15px] font-medium text-[#FFF3D9]">{q.text}</p>
      </div>
      <div className="mt-5 space-y-2.5">
        {q.opts.map((o, i) => (
          <button
            key={i}
            onClick={() => pick(o.e)}
            className="block w-full rounded-xl border border-white/10 bg-[#100C18] px-4 py-3.5 text-left transition-all hover:border-[#D9B36A]/70 hover:bg-[#1B1428] active:scale-[0.99]"
          >
            <span className="text-[11px] font-semibold tracking-wide text-[#8E819E]">
              {o.label}
            </span>
            <span className="mt-0.5 block text-sm leading-relaxed text-[#E9E1F2]">{o.t}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-[#8E819E]">
        머리 말고 손가락이 가는 걸 고르라냥
      </p>
    </div>
  );
}
