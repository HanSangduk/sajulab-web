// P301 — npm test. 기준값은 백엔드 만세력(korean_lunar_calendar)으로 뽑았다.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { ANIMALS, fortune, nickname, parseBirth, pillarName, replyTo, todayPillar, zodiacOf } from "./todayFortune.ts";

const kst = (s) => Date.parse(`${s}+09:00`);
const NOW = kst("2026-12-30T07:30:00");
const OPT = { site: "https://example.test" };
const day = (text, now = NOW) => {
  const b = parseBirth(text, now);
  return b.ok ? `${b.solar} ${pillarName(b.pillar)}` : b.why;
};
const say = (msg, opt = OPT) => replyTo(msg, NOW, opt)?.text ?? null;

test("일주: 만세력과 같다", () => {
  assert.equal(day("19920212"), "1992년 2월 12일 무오");
  assert.equal(day("19960615"), "1996년 6월 15일 계미");
  assert.equal(day("19960314"), "1996년 3월 14일 경술");
  assert.equal(nickname(todayPillar(NOW)), "황금 호랑이");
});

test("오늘은 한국 시간 자정에 바뀐다", () => {
  assert.equal(pillarName(todayPillar(kst("2026-12-30T23:59:59"))), "무인");
  assert.equal(pillarName(todayPillar(kst("2026-12-31T00:00:00"))), "기묘");
});

test("생일을 적는 여러 모양", () => {
  for (const s of ["19960314", "960314", "1996.03.14", "1996-3-14", "96/3/14", "96 3 14", "1996년 3월 14일", "96년 3월 14일생이에요",
    "저 96.3.14 여자예요", "１９９６０３１４", "199603140730", "1996031407", "안녕하세요 1996년3월14일 오전 7시 30분이요",
    "채윤 19960314", "960314 지윤 31살", "96년생 3월 14일이요", "1996·03·14", "양력 19960314", "960314 음악 좋아해요", "96 3월 14일 여자", "19960314F",
    "내일 소개팅 있어요 960314", "연애가 안 돼요 960314", "번호 물어봐도 될까요 96.3.14", "앱 보고 왔어요 안녕하세요 960314", "앱 안내 보고 왔어요 960314"]) {
    assert.equal(day(s), "1996년 3월 14일 경술", s);
    assert.match(say({ text: s }) ?? "답 없음", /양력 1996년 3월 14일/, s); // 사람이 볼 말로 잘못 걸러지지 않는다
  }
  assert.equal(day("050314"), "2005년 3월 14일 정유");
});

test("음력과 윤달", () => {
  for (const s of ["음력 19960314", "19960314(음)", "960314 음", "1996년 음력 3월 14일", "19960314 여자 음력이에요", "음력 1996.3.14 07:30",
    "음력 19960314 0730", "음력 96/3/14", "96. 3. 14 (음력) 묘시", "생일(음력): 96 3 14 김지윤", "(음) 19960314", "음력 생일 19960314", "음력으로 96/3/14", "음력 여자 19960314"]) {
    assert.equal(day(s), "1996년 5월 1일 무술", s);
  }
  // 날짜 뒤 «음력» 옆에 흔히 붙는 말
  for (const w of ["남자", "여성", "남성", "오전 7시", "오후", "새벽", "아침", "저녁", "밤", "낮", "7시 반", "이예요", "여자예요", "이요", "요", "입니다", "이고 여자", "생", "생일"]) {
    assert.equal(day(`19960314 음력 ${w}`), "1996년 5월 1일 무술", w);
  }
  for (const s of ["음력 1995년 윤8월 3일", "1995년윤8월3일", "음력 19950803(윤)", "음력 1995.8.3 윤달", "윤달 19950803",
    "19950803 윤달", "19950803 음력 윤달", "음력 윤 19950803", "1995년 음력윤8월 3일"]) {
    assert.equal(day(s), "1995년 9월 27일 신유", s);
  }
  assert.equal(day("음력 19950803"), "1995년 8월 28일 신묘");
  assert.equal(day("음력 윤달 19950803"), "1995년 9월 27일 신유"); // /today 가 이렇게 붙여 넘긴다
  assert.equal(day("음력 19960330"), "unclear"); // 그해 음력 3월은 29일까지
  // 음력이 날짜에 붙어 있지 않으면 짐작하지 않고 되묻는다
  for (const s of ["양력 19960314 음력 19960125", "음력 19960125 양력 19960314", "1996.3.14(음1.25)", "음력 말고 양력 19960314", "19960314 음력은 몰라요",
    "음력은 모름 19960314", "음력 아냐 19960314", "음력 x 19960314", "19960314 음력으로 며칠이에요?", "19960314 양/음력 상관없나요?",
    "음 19960314", "19960314 음..", "960314 음? 이렇게요", "음력 19950803 윤달 아님", "음력 19950803 윤달 아니에요", "음력 19950803 윤달 아닌 평달",
    "음력 19960314 말고 19960501", "양/음력 19960314", "19960314 윤달은 몰라요"]) {
    assert.equal(day(s), "unclear", s);
  }
});

test("안드로이드 크롬처럼 음력 달을 «03»으로 줘도 읽는다", (t) => {
  const real = Intl.DateTimeFormat.prototype.formatToParts;
  t.mock.method(Intl.DateTimeFormat.prototype, "formatToParts", function (...a) {
    return real.apply(this, a).map((p) => ({ ...p, value: p.value.replace(/^\d(?!\d)/, "0$&") }));
  });
  assert.equal(day("음력 19960314"), "1996년 5월 1일 무술");
  assert.equal(day("음력 19950803"), "1995년 8월 28일 신묘");
  assert.equal(day("음력 윤달 19950803"), "1995년 9월 27일 신유");
});

test("1935~2012년 어느 날이든 이름과 함께 적어도 그날로 읽는다", () => {
  for (let t = Date.UTC(1935, 0, 3); t < Date.UTC(2012, 11, 20); t += 211 * 864e5) {
    const [y, m, d] = new Date(t).toISOString().slice(0, 10).split("-");
    const want = `${y}년 ${+m}월 ${+d}일`;
    for (const s of [`나윤 ${y}${m}${d}`, `김하음 ${y}. ${+m}. ${+d}. 여`, `${y.slice(2)}년 ${+m}월 ${+d}일 저녁 7시`, `${y.slice(2)}/${m}/${d}`]) {
      assert.ok(day(s).startsWith(want), `${s} → ${day(s)}`);
    }
  }
});

test("없는 날·앞날·어린 나이는 되묻거나 막는다", () => {
  for (const s of ["19960230", "19961301", "20300101", "0314", "3월 14일", "96년생 3/14", "19291231", "제 생일은 3월 14일이요"]) assert.equal(day(s), "unclear", s);
  assert.equal(day("20121230"), "2012년 12월 30일 을축"); // 오늘 만 14세
  assert.equal(day("20121231"), "young"); // 하루 모자람
  for (const s of ["960314-2345678", "960314–2345678", "960314ㅡ2345678", "960314 / 2345678", "19960314-2345678", "9603142345678"]) assert.equal(day(s), "idNumber", s);
  // 주문·송장 같은 긴 번호는 주민번호가 아니다
  for (const s of ["2026122912345678", "1234567890123", "5959603142345678"]) assert.equal(say({ text: `${s} 확인해 주세요` }), null, s);
  assert.match(say({ text: "주민번호 960314-2345678 로 신청했어요" }), /전송을 취소/); // 사람이 답할 말이어도 이것은 바로 알린다
});

test("사람에게 한 말에는 끼어들지 않는다", () => {
  for (const s of ["안녕하세요", "100점이래요 ㅋㅋ", "2월 14일 모임 되나요", "2027.2.14 모임 가능해요?", "010-1234-5678", "01012345678",
    "몇 시까지 가면 돼요?", "사주 소개팅 장소가 어디인지 알려 주세요", "❤️", "", "1", "3일", "소개팅 장소 어디예요?", "소개팅 환불해 주세요",
    "2월 14일이요", "300일이에요", "12/3 7시에 자리 있나요?", "2000 12/3 어때요", "96년생 1/10 참석합니다", "12.7 2명 갈게요", "12/7 3층 맞나요?", "12 3 7시에 만나요", "주문 991231 확인해 주세요", "인증번호 010203", "제 카톡은 minji980503", "인스타 sua.960314 예요", "960314sua 팔로우했어요", "제 생일 파티는 2027.2.14 19:30 이에요",
    "https://a.kr/1996/03/14", "결제했는데 960314", "결과가 안 나와요 960314", "앱이 자꾸 꺼져요 960314", "김지은 960314 010-1234-5678", "두근사주 앱이 안 열려요", "사주 앱 결제 오류나요", "그만큼 좋았어요", "그만해야 할까요", "오늘 운세 진짜 소름이에요"]) {
    assert.equal(say({ text: s }), null, s);
  }
  // 생일이 같이 있어도 사람이 볼 일
  for (const w of ["www.a.kr", "a@b.kr", "환불", "취소", "입금했어요", "아이디", "메일", "오류", "에러", "모임", "예약 번호", "계좌번호", "전화번호", "송장번호",
    "어플이 튕겨요", "로그인이 안 돼요", "화면이 멈춰요", "링크를 못 열어요", "버튼이 안 눌려요"]) {
    assert.equal(say({ text: `${w} 960314` }), null, w);
  }
  assert.equal(replyTo({}, NOW, OPT), null);
  assert.equal(replyTo({ payload: "TODAY:60" }, NOW, OPT), null);
});

test("버튼에는 생일이 아니라 일주 번호만 들어가고, 다음 날 눌러도 그날 운세가 나온다", () => {
  const first = replyTo({ text: "19960314" }, NOW, OPT);
  assert.deepEqual(first.buttons[0], { title: "오늘 운세 보기", payload: "TODAY:46" });
  assert.doesNotMatch(JSON.stringify(first.buttons), /1996|0314/);
  const next = replyTo({ payload: "TODAY:46" }, NOW + 864e5, OPT);
  assert.match(next.text, /^하얀 개의 오늘 연애운 \d\d점/);
  assert.notEqual(next.text, replyTo({ payload: "TODAY:46" }, NOW, OPT).text);
});

test("안내·그만·소개팅", () => {
  assert.match(say({ payload: "START" }), /저장하지 않아요/);
  for (const s of ["운세", "오늘의 운세!", "제 운세도 봐 주세요", "안녕하세요 연애운이 궁금해요 ㅎㅎ", "오늘의 운세 보내 주세요", "운세 신청합니다",
    "안녕 사주 볼래", "저 운세 부탁드려요", "내 운세 알려 줘", "나도 연애운 보고 싶어", "운세 받고 싶습니다", "운세 보기", "사주 어떻게 봐요", "운세 부탁드립니다", "운세 신청할게요", "운세 받을래요"]) assert.match(say({ text: s }), /생일을 8자리로/, s);
  for (const s of ["그만", "이제 그만 좀 보내 주세요", "수신 거부합니다", "STOP", "중단해 주세요", "그만 받을게요", "그만할게요", "그만할래", "그만하세요", "그만 보내세요", "그만 보내 줘"]) assert.match(say({ text: s }), /더 보내지 않을게요/, s);
  assert.match(say({ text: "소개팅" }), /아직 준비/); // 주소를 넣기 전에는 알리지 않는다
  assert.equal(replyTo({ text: "소개팅" }, NOW, { ...OPT, meetUrl: "https://m.test" }).buttons[0].url, "https://m.test");
  assert.doesNotMatch(say({ text: "19960314" }), /소개팅|모임/); // 운세 답장에 홍보를 섞지 않는다
  assert.match(say({ text: "19960314" }), /팔로우해 두면/); // 팔로우는 첫 답장에서 한 번 권하기만 한다
  assert.doesNotMatch(say({ payload: "TODAY:46" }), /팔로우/);
});

test("같은 말이 되풀이되는 긴 글에도 바로 답한다", () => {
  const t0 = performance.now();
  for (const w of ["저도", "안녕하세요", "생일", "이요", "여자시", "음력", "운세이요", "그만해요", "1 ", "1.", "19 ", "음 ", " "]) {
    for (const s of [w.repeat(200).slice(0, 199) + "큼", `19960314 ${w.repeat(200).slice(0, 180)}큼`]) replyTo({ text: s }, NOW, OPT);
  }
  assert.ok(performance.now() - t0 < 500, `${Math.round(performance.now() - t0)}ms`);
});

test("60가지 × 60일: 인스타 글자 제한 안, 빈칸 없음", () => {
  for (let me = 0; me < 60; me++) {
    for (let d = 0; d < 60; d++) {
      const f = fortune(me, NOW + d * 864e5);
      assert.ok(f.score >= 50 && f.score <= 98 && f.lines[0] && f.lines[1] && f.hour && f.title);
    }
  }
  for (let t = kst("1990-01-01T12:00:00"), i = 0; i < 60; i++, t += 864e5) {
    const { text, buttons } = replyTo({ text: new Date(t).toISOString().slice(0, 10) }, NOW, OPT);
    assert.ok([...text].length <= 640 && Buffer.byteLength(text) <= 1000, `${text.length}자`);
    assert.doesNotMatch(text, /undefined|NaN/);
    assert.ok(buttons.every((b) => [...b.title].length <= 20));
  }
});

test("십신: 갑일에 태어난 사람의 열흘", () => {
  const gapDay = kst("2026-12-26T12:00:00"); // 갑술일
  assert.equal(pillarName(todayPillar(gapDay)), "갑술");
  assert.deepEqual(
    Array.from({ length: 10 }, (_, i) => fortune(0, gapDay + i * 864e5).title),
    ["나와 닮은 기운이 온 날", "괜히 이기고 싶어지는 날", "편하게 웃는 날", "말이 술술 나오는 날", "뜻밖의 만남이 오는 날", // 비견 겁재 식신 상관 편재
      "꾸준함이 예뻐 보이는 날", "심장이 먼저 뛰는 날", "믿음이 쌓이는 날", "생각이 많아지는 날", "챙김을 받는 날"], // 정재 편관 정관 편인 정인
  );
  assert.notEqual(fortune(0, gapDay).lines[0], fortune(0, gapDay + 10 * 864e5).lines[0]); // 같은 십신이 다시 와도 말은 다르다
});

test("스토리의 띠와 DM 의 말이 어긋나지 않는다", () => {
  const word = { good0: "서로 끌어당기는", good1: "마음이 쉽게 맞아요", good2: "마음이 쉽게 맞아요", careful: "말끝이 부딪히기" };
  for (let d = 0; d < 60; d++) {
    const now = NOW + d * 864e5;
    const z = zodiacOf(todayPillar(now));
    const line = (animal) => fortune(ANIMALS.indexOf(animal), now).lines[1];
    z.good.forEach((x, i) => assert.ok(line(x).startsWith(word[`good${i}`]), `${d} ${x} ${line(x)}`));
    assert.ok(line(z.careful).startsWith(word.careful));
  }
});

test("연락하기 좋은 시간: 나와 오늘에 함께 맞는 시간대", () => {
  assert.equal(fortune(51, kst("2026-12-31T12:00:00")).hour, "저녁 7~9시"); // 토끼날에 태어난 사람, 토끼날 → 술시(육합)
});

test("띠: 육합·삼합 셋과 충 하나", () => {
  assert.deepEqual(zodiacOf(14), { good: ["돼지", "말", "개"], careful: "원숭이" }); // 호랑이날
  assert.deepEqual(zodiacOf(0), { good: ["소", "용", "원숭이"], careful: "말" }); // 쥐날
});

test("스토리 그림 60장이 있다", () => {
  for (let i = 0; i < 60; i++) assert.ok(existsSync(new URL(`../../public/story/${String(i).padStart(2, "0")}.jpg`, import.meta.url)), `${i}`);
});
