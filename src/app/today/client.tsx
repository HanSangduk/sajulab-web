"use client";

// P301·P302 — /today 에서 브라우저가 하는 일: 생일 읽기, 오늘 운세, 궁합, 공유. 생일은 이 안에서만 계산하고 보내지 않는다.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { SITE } from "@/lib/constants";
import { josa, pairOf } from "@/lib/pair";
import { fortune, nickname, parseBirth, type Birth } from "@/lib/todayFortune";
import { track } from "@/lib/track";

const HANDLE = process.env.NEXT_PUBLIC_IG_HANDLE;
const KEY = "today-pillar"; // 생일이 아니라 일주 번호(0~59)만 이 기기에 남긴다. 만 19세 미만이면 뒤에 y 가 붙어 궁합 칸이 닫힌다
const GOLD = "rounded-full border border-transparent bg-[#D9B36A] py-4 text-center font-semibold text-[#241603] transition-colors hover:bg-[#C5A055]";
const LINE = "rounded-full border border-[#D9B36A]/60 py-4 text-center font-semibold text-[#F0D49A] transition-colors hover:bg-[#D9B36A]/10";

const WHY = {
  none: "생일을 8자리로 적어 주세요. 예) 19960314",
  unclear: "그런 날짜를 찾지 못했어요. 태어난 해부터 8자리로 적어 주세요. 예) 19960314",
  young: "만 14세부터 볼 수 있어요.",
  idNumber: "주민등록번호 뒷자리는 빼고 생일 8자리만 적어 주세요.",
};

const isPillar = (s: string | null): s is string => !!s && /^\d{1,2}y?$/.test(s) && parseInt(s) < 60;
function saved(next?: string | null): string | null {
  try {
    if (next === null) localStorage.removeItem(KEY);
    else if (next !== undefined) localStorage.setItem(KEY, next);
    return localStorage.getItem(KEY);
  } catch {
    return null; // 저장을 막아 둔 브라우저
  }
}

function BirthForm({ label, cta, onBirth }: { label: string; cta: string; onBirth: (b: Birth & { ok: true }) => string | void }) {
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = (id: string) => (e.currentTarget.elements.namedItem(id) as HTMLInputElement | HTMLSelectElement).value;
    const b = parseBirth(value("calendar") + value("birth"), Date.now());
    setError(b.ok ? (onBirth(b) ?? "") : WHY[b.why]);
  }

  // 두 칸에 name 을 두지 않고 준비될 때까지 버튼을 잠근다. 화면만 먼저 뜬 느린 폰에서 누르면
  // 브라우저가 폼을 그대로 보내 생일이 주소창에 남기 때문이다.
  return (
    <form onSubmit={submit}>
      <label htmlFor="birth" className="block font-semibold text-[#F0D49A]">
        {label}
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
      <button disabled={!ready} className={`mt-4 w-full disabled:opacity-60 ${GOLD}`}>
        {cta}
      </button>
    </form>
  );
}

/** 내 생일 → 내 동물 페이지. 전에 본 적이 있으면 바로 그 페이지로 간다(home 에서는 가지 않는다) */
export function MyBirth({ home = false }: { home?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    const p = saved();
    if (!home && isPillar(p)) router.replace(`/today/${parseInt(p)}`);
  }, [home, router]);
  return (
    <BirthForm
      label="내 생일 8자리"
      cta="내 동물과 연애운 보기"
      onBirth={(b) => {
        track("today_submit");
        saved(b.pillar + (b.adult ? "" : "y"));
        // /today 는 기록에 남기지 않는다. 남기면 뒤로 가기를 누를 때마다 다시 이 페이지로 튕긴다
        router[home ? "push" : "replace"](`/today/${b.pillar}`);
      }}
    />
  );
}

/** 오늘의 연애운. 페이지는 미리 만들어 두고 날짜가 필요한 이 칸만 보는 사람의 화면에서 계산한다 */
export function TodayCard({ n }: { n: number }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => document.visibilityState === "visible" && setNow(Date.now());
    tick();
    document.addEventListener("visibilitychange", tick); // 어제 열어 둔 창으로 돌아와도 오늘 것이 보이게
    const timer = setInterval(tick, 60_000); // 켜 둔 채 자정이나 시간대가 바뀔 때
    return () => {
      document.removeEventListener("visibilitychange", tick);
      clearInterval(timer);
    };
  }, []);
  const height = HANDLE ? "min-h-[24.5rem]" : "min-h-[19rem]"; // 계산하기 전에도 자리를 잡아 두어 아래 글이 밀리지 않는다
  if (now === null) return <div className={height} />;

  const f = fortune(n, now);
  const date = new Date(now).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "long" });
  return (
    <div className={height}>
      <h2 className="text-sm text-[#C7BBD4]">{date} 연애운</h2>
      <Score value={f.score} />
      <h3 className="mt-6 text-lg font-semibold">{f.title}</h3>
      <p className="mt-2 leading-relaxed text-[#E9E1F2]">{f.lines[0]}</p>
      <p className="mt-2 leading-relaxed text-[#E9E1F2]">{f.lines[1]}</p>
      <p className="mt-4 text-sm text-[#F0D49A]">연락하기 좋은 시간은 {f.hour}</p>
      {HANDLE && (
        <a href={`https://ig.me/m/${HANDLE}`} onClick={() => track("today_dm")} className={`mt-6 block ${GOLD}`}>
          내일부터 인스타 DM으로 보기
        </a>
      )}
    </div>
  );
}

function Score({ value }: { value: number }) {
  return (
    <>
      <p className="mt-1 text-5xl font-bold tabular-nums">
        {value}
        <span className="ml-1 text-xl font-medium text-[#C7BBD4]">점</span>
      </p>
      <div aria-hidden className="mt-4 h-2 rounded-full bg-white/10">
        <div className="h-2 rounded-full bg-[#D9B36A]" style={{ width: `${value}%` }} />
      </div>
    </>
  );
}

export function Share({ text, path, children }: { text: string; path: string; children: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    track("today_share");
    const url = SITE + path;
    try {
      if (navigator.share) return await navigator.share({ text, url });
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
    } catch {
      /* 사용자가 공유 창을 닫음 */
    }
  }
  return (
    <button onClick={share} className={`w-full ${LINE}`}>
      {copied ? "주소를 복사했어요" : children}
    </button>
  );
}

/** 상대 생일 → 궁합. 결과 주소(?with=번호)에도 생일은 없다 */
export function PairBox({ n }: { n: number }) {
  const [other, setOther] = useState<number | null>(null);
  const [young, setYoung] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // 위쪽 Action 이 DM 에서 온 표시(?me=y)를 먼저 저장해 둔다. 친구가 보낸 결과(?with=번호)도 만 19세 미만에게는 열지 않는다
    if (saved()?.endsWith("y")) return setYoung(true);
    const q = new URLSearchParams(location.search).get("with");
    if (!isPillar(q)) return;
    setOther(parseInt(q));
    box.current?.scrollIntoView();
  }, []);

  if (other === null)
    return (
      <div ref={box}>
        {!young && (
          <BirthForm
            label="상대 생일 8자리"
            cta="궁합 보기"
            onBirth={(b) => {
              if (!b.adult) return "상대가 아직 만 19세가 아니에요.";
              track("today_pair");
              setOther(b.pillar);
              history.replaceState(null, "", `?with=${b.pillar}`);
            }}
          />
        )}
        <p className="mt-4 text-center text-sm text-[#C7BBD4]">궁합은 두 사람 모두 만 19세부터 볼 수 있어요.</p>
      </div>
    );

  const p = pairOf(n, other);
  const names = `${josa(nickname(n), "과", "와")} ${nickname(other)}`;
  return (
    <div ref={box} role="status">
      <p className="text-sm text-[#C7BBD4]">{names}</p>
      <Score value={p.score} />
      <p className="mt-6 text-lg font-semibold">{p.title}</p>
      <p className="mt-2 leading-relaxed text-[#E9E1F2]">{p.text}</p>
      <div className="mt-6 grid gap-3">
        <Share text={`${names} 궁합은 ${p.score}점이래. 우리도 볼래?`} path={`/today/${n}?with=${other}`}>
          궁합 결과 보내기
        </Share>
        {other !== n && (
          <Link href={`/today/${other}`} className={LINE}>
            {nickname(other)} 알아보기
          </Link>
        )}
        <button
          onClick={() => {
            setOther(null);
            history.replaceState(null, "", location.pathname);
          }}
          className="min-h-[44px] text-sm text-[#C7BBD4] underline underline-offset-4"
        >
          다른 사람과 보기
        </button>
      </div>
    </div>
  );
}

/** 페이지 위와 아래의 버튼 한 자리. 내 페이지면 보내기가 먼저, 친구가 보낸 페이지면 내 동물 찾기가 먼저다 */
export function Action({ n, hook, bottom = false }: { n: number; hook: string; bottom?: boolean }) {
  const [mine, setMine] = useState(false);
  useEffect(() => {
    // DM 버튼으로 온 사람은 주소에 me(만 19세 미만은 me=y)가 붙어 온다. 그대로 복사해 보내면 친구 것이 되므로 바로 지운다
    const me = new URLSearchParams(location.search).get("me");
    if (me !== null) {
      saved(n + (me === "y" ? "y" : ""));
      history.replaceState(null, "", location.pathname);
    }
    setMine(parseInt(saved() ?? "") === n);
  }, [n]);

  const name = nickname(n);
  if (mine !== bottom)
    return (
      <Share
        text={mine ? `나는 ${josa(name, "이래", "래")}. “${hook}” 너는?` : `${name}의 날에 태어난 사람이래. “${hook}” 너는 무슨 동물이야?`}
        path={`/today/${n}`}
      >
        친구에게 보내기
      </Share>
    );
  return (
    <Link href="/today" onClick={() => mine && saved(null)} className={`block ${mine ? LINE : GOLD}`}>
      {mine ? "다른 생일로 보기" : "내 동물 알아보기"}
    </Link>
  );
}
