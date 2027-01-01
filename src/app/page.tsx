import Image from "next/image";
import Link from "next/link";
import { MyBirth } from "./today/client";

/* 한자 도장 — 사주랩 시그니처 모티프 */
function Stamp({ char, tone = "gold" }: { char: string; tone?: "gold" | "red" }) {
  const color =
    tone === "red"
      ? "border-[#E2553A]/70 text-[#E2553A]"
      : "border-[#D9B36A]/50 text-[#D9B36A]";
  return (
    <span
      className={`inline-flex h-11 w-11 flex-none items-center justify-center border ${color} font-serif text-2xl select-none`}
      aria-hidden
    >
      {char}
    </span>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen break-keep bg-[#161310] text-[#EDE5D4]">
      <main>
      {/* ───────── Hero ───────── */}
      <header className="relative overflow-hidden">
        {/* 한자 워터마크 */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-16 font-serif text-[22rem] leading-none text-[#EDE5D4]/[0.04] select-none"
        >
          緣
        </span>

        {/* 금박 별 악센트 */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-[12%] top-32 font-serif text-xl text-[#D9B36A]/30 select-none"
        >
          ✦
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute right-[18%] top-64 font-serif text-sm text-[#D9B36A]/25 select-none"
        >
          ✦
        </span>

        <div className="relative mx-auto max-w-3xl px-6 pb-20 pt-16 text-center">
          {/* 보름달 메달리온 */}
          <div className="relative mx-auto mb-8 h-36 w-36">
            <div
              aria-hidden
              className="absolute -inset-4 rounded-full bg-[#E2553A]/15 blur-2xl"
            />
            <Image
              src="/kakao-share.png"
              alt="도사 고양이 냥도사"
              width={144}
              height={144}
              priority
              className="relative rounded-full border border-[#D9B36A]/40 object-cover"
            />
          </div>

          <p className="mb-5 inline-block border border-[#E2553A]/60 px-3 py-1 text-xs tracking-widest text-[#E2553A]">
            생일 하나로 보는 연애 사주
          </p>

          <h1 className="font-serif text-4xl leading-snug tracking-tight sm:text-[3.4rem] sm:leading-[1.25]">
            그 사람, 나를
            <br />
            좋아하는 걸까?
          </h1>

          <p className="mx-auto mt-6 max-w-md leading-relaxed text-[#B5AB97]">
            생일 여덟 자리면 냥도사가 답해준다냥.
            <br />
            태어난 날의 동물부터 오늘의 연애운, 두&nbsp;사람 궁합까지.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/today"
              className="w-full rounded-full bg-[#E2553A] px-8 py-4 text-center font-semibold text-[#161310] transition-colors hover:bg-[#C8442B] hover:text-[#EDE5D4] sm:w-auto"
            >
              내 동물과 연애운 보기
            </Link>
            <Link
              href="/ohang"
              className="w-full rounded-full border border-[#EDE5D4]/25 px-8 py-4 text-center text-[#B5AB97] transition-colors hover:border-[#EDE5D4]/60 hover:text-[#EDE5D4] sm:w-auto"
            >
              30초 답장 테스트
            </Link>
          </div>

          <p className="mt-5 text-xs text-[#B5AB97]/70">
            무료 · 가입도 설치도 없이 바로 · 만 14세부터, 궁합은 만 19세부터
          </p>
        </div>
      </header>

      {/* ───────── 태어난 날의 동물 (웹에서 바로 체험 → /today) ───────── */}
      <section className="border-y border-[#A8A090]/15 bg-[#161310]">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <div className="mb-10 flex items-center gap-4">
            <Stamp char="命" />
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl">
                태어난 날의 동물 찾기
              </h2>
              <p className="mt-1 text-sm text-[#B5AB97]">
                생일만 넣으면 60가지 중 내 동물과 성격, 2027년 연애운까지
              </p>
            </div>
          </div>

          <div className="grid gap-10 md:grid-cols-2 md:items-start">
            {/* 설명 */}
            <div className="order-2 md:order-1">
              <ul className="space-y-5 leading-relaxed text-[#B5AB97]">
                <li>
                  <strong className="text-[#EDE5D4]">생일 하나면 끝</strong> —
                  양력도 음력도 괜찮아요. 가입도 설치도 없이 바로 나와요.
                </li>
                <li>
                  <strong className="text-[#EDE5D4]">날마다 새로</strong> —
                  오늘의 연애운과 연락하기 좋은 시간이 매일 바뀌어요.
                </li>
                <li>
                  <strong className="text-[#EDE5D4]">둘이 보는 궁합</strong> —
                  좋아하는 사람 생일을 넣으면 두 사람 궁합이 나와요.
                </li>
              </ul>
              <p className="mt-6 border-l-2 border-[#D9B36A]/60 pl-4 text-sm text-[#B5AB97]/80">
                생일은 이 화면에서만 계산하고 서버로 보내지 않아요.
              </p>
            </div>

            {/* 생일 입력 */}
            <div className="order-1 mx-auto w-full max-w-md rounded-2xl border border-[#A8A090]/20 bg-[#1B1712] p-6 sm:p-8 md:order-2">
              <MyBirth home />
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 연애 오행 테스트 (30초 무입력 미끼 → /ohang) ───────── */}
      <section className="border-b border-[#A8A090]/15 bg-[#14110E]">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-6 py-14 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-4">
            <Stamp char="結" />
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl">
                카톡 답장으로 보는 내 연애 오행
              </h2>
              <p className="mt-1 text-sm text-[#B5AB97]">
                답장 5개만 고르면 끝 — 불꽃 · 물결 · 새싹 · 서리 · 능선, 나는
                어느 결일까
              </p>
            </div>
          </div>
          <Link
            href="/ohang"
            className="w-full flex-none rounded-full border border-[#D9B36A]/60 px-8 py-4 text-center font-semibold text-[#D9B36A] transition-colors hover:bg-[#D9B36A] hover:text-[#161310] sm:w-auto"
          >
            30초 테스트 하기
          </Link>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="mx-auto max-w-3xl px-6 py-20">
        <h2 className="mb-8 text-center font-serif text-2xl">자주 묻는 질문</h2>
        <div className="divide-y divide-[#A8A090]/15 border-y border-[#A8A090]/15">
          <details className="group px-2 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-[#EDE5D4] marker:content-none">
              <span>
                <span className="mr-2 text-[#E2553A]">問</span> 무료인가요?
              </span>
              <span className="text-[#B5AB97] group-open:hidden">+</span>
              <span className="hidden text-[#B5AB97] group-open:inline">−</span>
            </summary>
            <p className="mt-3 pl-7 text-sm leading-relaxed text-[#B5AB97]">
              네, 이 사이트에서 보는 태어난 날의 동물과 연애운, 궁합, 답장
              테스트는 모두 무료예요. 가입도 필요 없어요.
            </p>
          </details>
          <details className="group px-2 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-[#EDE5D4] marker:content-none">
              <span>
                <span className="mr-2 text-[#E2553A]">問</span> 앱에서 결제한 적이
                있어요
              </span>
              <span className="text-[#B5AB97] group-open:hidden">+</span>
              <span className="hidden text-[#B5AB97] group-open:inline">−</span>
            </summary>
            <p className="mt-3 pl-7 text-sm leading-relaxed text-[#B5AB97]">
              환불과 구독, 탈퇴는{" "}
              <Link href="/support" className="text-[#D9B36A] underline underline-offset-4">
                고객 지원
              </Link>
              에서 안내해요.
            </p>
          </details>
          <details className="group px-2 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-[#EDE5D4] marker:content-none">
              <span>
                <span className="mr-2 text-[#E2553A]">問</span> 분석 결과를
                진지하게 믿어도 되나요?
              </span>
              <span className="text-[#B5AB97] group-open:hidden">+</span>
              <span className="hidden text-[#B5AB97] group-open:inline">−</span>
            </summary>
            <p className="mt-3 pl-7 text-sm leading-relaxed text-[#B5AB97]">
              사주랩의 글은 전통 명리학을 바탕으로 쓴, 재미와 참고를 위한
              것이에요. 인생의 중요한 결정은 냥도사보다 당신의 마음을 믿으세요.
            </p>
          </details>
        </div>
      </section>

      {/* ───────── 최종 CTA ───────── */}
      <section className="bg-[#E2553A]">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 py-16 text-center">
          <Image
            src="/kakao-share.png"
            alt="냥도사"
            width={72}
            height={72}
            className="rounded-full border-2 border-[#161310]/30 object-cover"
          />
          <p className="font-serif text-2xl leading-snug text-[#161310] sm:text-3xl">
            오늘 만날 사람 중에,
            <br />
            인연이 있을지도 모릅니다
          </p>
          <Link
            href="/today"
            className="rounded-full bg-[#161310] px-10 py-4 font-semibold text-[#EDE5D4] transition-colors hover:bg-[#2A241C]"
          >
            내 동물과 연애운 보기
          </Link>
        </div>
      </section>

      </main>

      {/* ───────── Footer ───────── */}
      <footer className="border-t border-[#A8A090]/15">
        <div className="mx-auto max-w-5xl px-6 py-10 text-sm text-[#B5AB97]/80">
          <p className="font-serif text-[#EDE5D4]">사주랩</p>
          <p className="mt-1 text-xs">
            도사 고양이 냥도사가 당신의 하루를 함께합니다
          </p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs">
            <Link href="/terms" className="hover:text-[#EDE5D4]">
              이용약관
            </Link>
            <Link href="/privacy" className="hover:text-[#EDE5D4]">
              개인정보 처리방침
            </Link>
            <Link href="/messenger-terms" className="hover:text-[#EDE5D4]">
              두근사주 약관
            </Link>
            <Link href="/account-deletion" className="hover:text-[#EDE5D4]">
              회원 탈퇴 안내
            </Link>
            <Link href="/support" className="hover:text-[#EDE5D4]">
              고객 지원
            </Link>
            <Link href="/en" className="hover:text-[#EDE5D4]">
              English
            </Link>
          </div>
          <p className="mt-6 text-xs text-[#B5AB97]/80">
            © 2026 사주랩 · 개인 개발자 한상덕 · 문의: richramsang@gmail.com
          </p>
        </div>
      </footer>
    </div>
  );
}
