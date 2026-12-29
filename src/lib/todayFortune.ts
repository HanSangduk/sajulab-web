// P301 — 생일 → 오늘의 연애운. 인스타 DM 자동 답장(/api/ig/webhook)과 /today 가 같이 쓴다.
// AI·서버·저장소 없음. 태어난 날의 일주 번호(0=갑자 … 59=계해)와 오늘 일진만으로 문장을 고른다.
// 생일은 저장하지 않는다. 버튼에는 일주 번호만 들어가서, 며칠 뒤에 눌러도 그날 운세가 나간다.
// import 를 두지 않는다 — node --test 가 이 파일을 그대로 읽는다.

const STEMS = "갑을병정무기경신임계";
const BRANCHES = "자축인묘진사오미신유술해";
const COLORS = ["푸른", "붉은", "황금", "하얀", "검은"]; // 목 화 토 금 수
export const ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];

const DAY = 864e5;
/** 1970-01-01 부터 센 날수 → 일주 번호. 백엔드 만세력(korean_lunar_calendar)과 1930~2050년 44,195일 모두 같다. */
const pillarOfDay = (epochDay: number) => (epochDay + 2440637) % 60;
/** 한국 날짜로 오늘 */
const kstDay = (now: number) => Math.floor((now + 9 * 36e5) / DAY);

export const todayPillar = (now: number) => pillarOfDay(kstDay(now));
export const pillarName = (p: number) => STEMS[p % 10] + BRANCHES[p % 12];
/** 을묘일 → «푸른 토끼». 띠가 태어난 해의 동물이라면, 이것은 태어난 날의 동물이다 */
export const nickname = (p: number) => `${COLORS[(p % 10) >> 1]} ${ANIMALS[p % 12]}`;

const LOOKS = [
  "첫인상은 싱그럽고 호기심이 많아 보여요.",
  "첫인상은 밝고 환해요.",
  "첫인상은 듬직하고 편안해요.",
  "첫인상은 깔끔하고 조금 도도해요.",
  "첫인상은 차분하고 속을 알 수 없어요.",
];
export const IN_LOVE = [
  "좋아하면 상대 기분을 누구보다 먼저 알아채요.",
  "좋아하면 천천히, 대신 오래 가요.",
  "좋아하면 돌려 말하지 않아요.",
  "좋아하면 다정한 말 한마디에 약해져요.",
  "좋아하면 큰 계획부터 세워요.",
  "좋아하면 조용히 지켜보다 한 번에 다가가요.",
  "좋아하면 바로 달려가요.",
  "좋아하면 말보다 챙겨 주는 걸로 티가 나요.",
  "좋아하면 자꾸 웃기려고 해요.",
  "좋아하면 사소한 말까지 다 기억해요.",
  "좋아하면 끝까지 그 사람 편이에요.",
  "좋아하면 아낌없이 줘요.",
];
/** 태어난 날로 본 성격 두 줄 */
export const trait = (p: number) => `${LOOKS[(p % 10) >> 1]} ${IN_LOVE[p % 12]}`;

// ── 생일 읽기 ─────────────────────────────────────────────

export type Birth =
  | { ok: true; pillar: number; solar: string }
  | { ok: false; why: "none" | "unclear" | "young" | "idNumber" };

const DANGI = new Intl.DateTimeFormat("en-u-ca-dangi", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

/** 양력 날짜 → 날수. 없는 날(2월 30일)이면 null */
function solarDay(y: number, m: number, d: number): number | null {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.getTime() / DAY : null;
}

/** 음력 날짜 → 날수. 음력 1월 1일은 양력 1월 20일보다 빠르지 않아서 그날부터 400일 안에 있다. */
function lunarDay(y: number, m: number, d: number, leap: boolean): number | null {
  for (let e = Date.UTC(y, 0, 20) / DAY, end = e + 400; e < end; e++) {
    const p = Object.fromEntries(DANGI.formatToParts(e * DAY).map((x) => [x.type as string, x.value]));
    // 안드로이드 크롬은 달을 «03»으로, 다른 곳은 «3»으로 준다. 윤달에는 어디서나 뒤에 bis 가 붙는다
    if (+p.relatedYear === y && +p.day === d && p.month.replace(/^0/, "") === (leap ? `${m}bis` : `${m}`)) return e;
  }
  return null;
}

/** 날짜 뒤에 «음력» 말고 이런 말만 있으면 그 날짜가 음력이라는 뜻이다(«19960314 여자 음력이에요 07:30») */
const LUNAR_TAIL =
  /^(?:음력?|윤달?|여자?|남자?|여성|남성|오전|오후|새벽|아침|저녁|밤|낮|반|[자축인묘진사오미신유술해]시|\d{1,2}[시분살]|\d{1,2}:\d\d|이에요|이예요|예요|이요|요|입니다|이고|생|일|[^가-힣\w])*$/;

export function parseBirth(input: string, now: number): Birth {
  const t = input
    .normalize("NFKC")
    .replace(/[A-Za-z][\w.\-]*\d[\w.\-]*/g, " ") // 아이디(minji980503 · sua.960314)는 생일이 아니다
    .replace(/(\d)\s*([.\-/·\s])\s*(\d{1,2})\s*\2\s*(\d)/g, "$1.$3.$4") // 96/3/14 → 96.3.14. 기호가 서로 다른 «12/3 7시»는 약속이라 그대로 둔다
    .trim();
  if (/(?:^|\D)(?:19|20)?\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\D{0,3}[1-8]\d{6}(?!\d)/.test(t)) return { ok: false, why: "idNumber" };

  // 못 읽었을 때 되묻는 것은 «생일을 적으려던 말»일 때만. «100점이래요»·«2월 14일 모임 되나요»에는 끼어들지 않는다.
  const digits = t.replace(/\D/g, "").length;
  const meant =
    digits >= 3 && digits <= 8 && (/^[\d\s.,\-/년월일생양음력윤달]+$/.test(t) || /\d\s*년?\s*생|생일|생년|태어|양력|음력/.test(t));
  const miss = (why: "unclear" | "young"): Birth => ({ ok: false, why: meant ? why : "none" });

  // 뒤읽기(?<!)는 iOS 16.4 아래 인스타 안 브라우저에서 파일째 깨지므로 쓰지 않는다
  const m =
    t.match(/(?:^|\W)((?:19|20)\d\d)(\d\d)(\d\d)(?:\d\d){0,2}(?![\d_]|[A-Za-z]{2})/) ?? // 19960314, 뒤에 시각 07·0730 이 붙어도
    t.match(/(?:^|\W)(\d\d)(\d\d)(\d\d)(?![\d_]|[A-Za-z]{2})/) ?? // 960314
    t.match(/(?:^|\W)((?:19|20)\d\d|\d\d)\.(\d{1,2})\.(\d{1,2})(?!\d|시|명)/) ?? // 96.3.14
    // 1996년 3월 14일 · 96년 3/14 · 96년생 3월 14일 · 96 3월 14일 · 1995년 윤8월 3일
    t.match(
      /(?:^|\W)((?:19|20)\d\d|\d\d)\s*(?:년도?|(?:년생|[.\-/\s])(?=\s*\d{1,2}\s*월))\s*(?:음력\s*)?(?:윤달?\s*)?(\d{1,2})\s*[월.\-/\s]\s*(\d{1,2})(?!\d)/,
    );
  if (!m) return miss("unclear");

  // 음력은 날짜 바로 앞뒤에 붙여 적은 것만 믿는다. 딴 데서 «음력»이나 «음»이 보이면(«음력은 몰라요», «음.. 960314») 짐작하지 않고 되묻는다
  const from = m.index ?? 0;
  const before = t.slice(0, from + m[0].indexOf(m[1]));
  const after = t.slice(from + m[0].length);
  const lunar =
    /음력|윤/.test(m[0]) ||
    /(?:음력|\(\s*음\s*\)|윤달)\s*(?:생년월일|생일)?(?:은|는|이|으로)?[\s:,./)-]*(?:[여남]자?[\s,/]+)?(?:윤달?\s*)?$/.test(before) ||
    (/음력|\(\s*음\s*\)|윤달|[^가-힣]음$/.test(after) && LUNAR_TAIL.test(after));
  const leap = /윤달|(?:^|[^가-힣]|년|력)윤(?![가-힣])/.test(t);
  const rest = `${before} ${after}`;
  if ((lunar ? /양력|양\s*[/)]|아니|아닌|아님|말고/ : /음력|윤달|(?:^|[^가-힣])음(?![가-힣])/).test(rest)) return { ok: false, why: "unclear" };

  const today = new Date(kstDay(now) * DAY);
  const [mm, dd] = [+m[2], +m[3]];
  // 두 자리 해: 만 14세가 될 수 있는 해까지는 2000년대로 읽는다
  const yy = m[1].length === 4 ? +m[1] : +m[1] <= today.getUTCFullYear() - 14 - 2000 ? 2000 + +m[1] : 1900 + +m[1];
  if (yy < 1930) return miss("unclear");

  const day = lunar ? lunarDay(yy, mm, dd, leap) : solarDay(yy, mm, dd);
  if (day === null || day > kstDay(now)) return miss("unclear");

  const b = new Date(day * DAY);
  const beforeBirthday =
    today.getUTCMonth() * 40 + today.getUTCDate() < b.getUTCMonth() * 40 + b.getUTCDate() ? 1 : 0;
  if (today.getUTCFullYear() - b.getUTCFullYear() - beforeBirthday < 14) return miss("young");

  return {
    ok: true,
    pillar: pillarOfDay(day),
    solar: `${b.getUTCFullYear()}년 ${b.getUTCMonth() + 1}월 ${b.getUTCDate()}일`,
  };
}

// ── 오늘의 연애운 ─────────────────────────────────────────

// 내 일간에서 본 오늘 천간(십신). [점수, 한 줄, 말 세 가지]
const GODS: [number, string, [string, string, string]][] = [
  [68, "나와 닮은 기운이 온 날", [
    "취향이 닮은 사람과 말이 잘 통해요. 요즘 듣는 노래부터 물어보세요.",
    "상대도 같은 생각을 하고 있을지 몰라요. 눈치 보던 말을 먼저 꺼내 보세요.",
    "친구처럼 편한 사람이 다시 보여요. 둘만 아는 이야기를 하나 꺼내 보세요.",
  ]], // 비견
  [62, "괜히 이기고 싶어지는 날", [
    "작은 일로 다투기 쉬워요. 오늘은 한 번 져 주는 쪽이 더 멋져요.",
    "남과 견주는 말만 빼면 하루가 부드러워요.",
    "질투가 나면 따지지 말고 보고 싶었다고 말해 보세요.",
  ]], // 겁재
  [78, "편하게 웃는 날", [
    "맛있는 걸 같이 먹으면 마음이 열려요. 점심 이야기로 말을 걸어 보세요.",
    "애쓰지 않아도 분위기가 풀려요. 웃긴 사진 한 장이면 충분해요.",
    "느긋한 모습이 매력으로 보여요. 평소 말투 그대로 다가가세요.",
  ]], // 식신
  [70, "말이 술술 나오는 날", [
    "농담 하나가 분위기를 바꿔요. 마지막 말은 다정하게 끝내세요.",
    "솔직한 말이 통해요. 돌려 말하지 말고 한 문장으로 보내 보세요.",
    "재치가 반짝이는 만큼 말이 세질 수 있어요. 보내기 전에 한 번만 더 읽어 보세요.",
  ]], // 상관
  [82, "뜻밖의 만남이 오는 날", [
    "평소 안 가던 자리에서 인연이 보여요. 오늘 들어온 약속은 받아 보세요.",
    "가볍게 던진 말이 약속이 돼요. 이번 주에 시간 되냐고 물어보세요.",
    "새로운 사람에게 끌리는 날이에요. 먼저 웃어 보세요.",
  ]], // 편재
  [86, "꾸준함이 예뻐 보이는 날", [
    "작은 약속을 지키는 모습에 마음이 가요. 전에 들은 말을 기억해서 꺼내 보세요.",
    "화려한 말보다 꾸준한 안부가 통해요. 어제 하던 이야기를 이어 가 보세요.",
    "오래 볼 사람이 보이는 날이에요. 밥 한 끼 약속을 잡아 보세요.",
  ]], // 정재
  [80, "심장이 먼저 뛰는 날", [
    "두근거림이 크게 와요. 설레도 답은 천천히 정하세요.",
    "거침없이 다가오는 사람이 있을 수 있어요. 좋으면 웃고, 아니면 분명히 말하세요.",
    "긴장한 티가 오히려 귀여워 보여요. 떨린다고 말해도 괜찮아요.",
  ]], // 편관
  [88, "믿음이 쌓이는 날", [
    "말투가 단정한 사람이 눈에 들어와요. 약속이 있다면 5분 먼저 나가 보세요.",
    "믿을 만한 모습이 매력이 돼요. 할 수 있는 것만 약속하세요.",
    "사이를 한 걸음 좁히기 좋아요. 다음에 언제 볼지 먼저 정해 보세요.",
  ]], // 정관
  [66, "생각이 많아지는 날", [
    "혼자 상상하다 지치기 쉬워요. 궁금한 건 짧게 물어보세요.",
    "답장이 늦어도 뜻을 붙이지 마세요. 대개 별일 아니에요.",
    "혼자 보내는 시간이 나를 채워 줘요. 저녁 한두 시간은 나에게 쓰세요.",
  ]], // 편인
  [76, "챙김을 받는 날", [
    "누가 챙겨 주면 그냥 받으세요. 고맙다는 말이 다음 만남을 만들어요.",
    "따뜻한 말이 먼저 와요. 기댄다고 작아지지 않아요.",
    "오래 알던 사람이 힘이 돼요. 안부를 먼저 물어보세요.",
  ]], // 정인
];

const CALM = [
  "잔잔하게 흘러가는 날이라 무리해서 만들지 않아도 돼요.",
  "큰 파도는 없어요. 평소처럼 대하면 충분해요.",
  "오늘 건넨 말이 며칠 뒤에 돌아와요. 가볍게 인사만 남겨 두세요.",
];

/** 두 지지(띠 자리)의 관계 → [점수, 말]. 관계가 없으면 말은 빈 칸 */
function tie(a: number, b: number): [number, string] {
  const [x, y] = a < b ? [a, b] : [b, a];
  if (x === y) return [4, "오늘은 내 기운이 두 배예요. 하고 싶은 대로 해 보세요."];
  if ((x + y) % 12 === 1) return [12, "서로 끌어당기는 기운이 있어요. 망설이던 연락이 있다면 오늘이에요."]; // 육합
  if ((y - x) % 4 === 0) return [8, "마음이 쉽게 맞아요. 같이 할 일을 하나 정해 보세요."]; // 삼합
  if (y - x === 6) return [-14, "말끝이 부딪히기 쉬우니 한 박자 쉬고 답하세요."]; // 충
  if (y - x === (x % 2 ? 5 : 7)) return [-8, "괜히 서운해지기 쉬워요. 서운하면 이유부터 짧게 말하세요."]; // 원진
  return [0, ""];
}

// 깨어 있는 시간의 지지: 진(7시) … 해(21시)
const HOURS = ["아침 7~9시", "오전 9~11시", "낮 11시~1시", "낮 1~3시", "오후 3~5시", "저녁 5~7시", "저녁 7~9시", "밤 9~11시"];

export interface Fortune {
  me: string; // 푸른 토끼
  meDay: string; // 을묘
  today: string; // 붉은 말
  score: number; // 48~98
  title: string;
  lines: [string, string];
  hour: string;
}

export function fortune(pillar: number, now: number): Fortune {
  const day = kstDay(now);
  const t = pillarOfDay(day);
  const [s, d] = [pillar % 10, pillar % 12];
  const same = (t % 10) % 2 === s % 2;
  const god = (((((t % 10) >> 1) - (s >> 1) + 5) % 5) * 2) + (same ? 0 : 1);
  const [base, title, says] = GODS[god];
  const [bonus, word] = tie(d, t % 12);
  const round = Math.floor(day / 10); // 같은 십신은 열흘마다 온다 → 그때마다 다음 말
  // 연락하기 좋은 시간: 나와 오늘 둘 다에게 잘 맞는 시간대(같으면 늦은 쪽)
  let best = 0;
  HOURS.forEach((_, i) => {
    const fit = (k: number) => tie(d, k + 4)[0] + tie(t % 12, k + 4)[0];
    if (fit(i) >= fit(best)) best = i;
  });
  return {
    me: nickname(pillar),
    meDay: pillarName(pillar),
    today: nickname(t),
    score: Math.min(98, base + bonus),
    title,
    lines: [says[round % 3], word || CALM[day % 3]],
    hour: HOURS[best],
  };
}

/** 오늘 띠별로 본 연애운: 열리는 띠 셋(육합·삼합), 말조심할 띠 하나(충). 스토리·릴스가 쓴다. */
export function zodiacOf(pillar: number) {
  const d = pillar % 12;
  return {
    good: [(13 - d) % 12, (d + 4) % 12, (d + 8) % 12].map((i) => ANIMALS[i]),
    careful: ANIMALS[(d + 6) % 12],
  };
}

// ── DM 답장 ───────────────────────────────────────────────

export interface Reply {
  text: string;
  buttons?: ({ title: string; payload: string } | { title: string; url: string })[];
}

const ASK = "생일을 8자리로 보내 주세요. 예) 19960314\n음력이면 \"음력 19960314\"처럼 적으면 돼요.";
export const GUIDE =
  `안녕하세요, 냥도사예요. 태어난 날의 동물과 오늘의 연애운을 봐 드려요.\n\n${ASK}\n\n` +
  "생일은 운세를 계산할 때만 쓰고 따로 저장하지 않아요. 지금 답은 자동으로 나가요. 다른 이야기를 적어 주시면 사람이 읽고 답할게요.";

function fortuneReply(pillar: number, now: number, site: string, solar?: string): Reply {
  const f = fortune(pillar, now);
  const head = solar
    ? `${f.me}의 날에 태어났어요. (양력 ${solar}, ${f.meDay}일)\n${trait(pillar)}\n\n오늘 연애운 ${f.score}점`
    : `${f.me}의 오늘 연애운 ${f.score}점`;
  return {
    text:
      `${head}\n${f.title}\n\n${f.lines.join("\n")}\n연락하기 좋은 시간은 ${f.hour}.\n\n` +
      (solar
        ? "내일은 생일을 다시 적지 않아도 돼요. 아래 버튼만 누르세요.\n팔로우해 두면 아침마다 스토리로 알려 드려요."
        : "내일도 아래 버튼만 누르세요."),
    buttons: [
      { title: "오늘 운세 보기", payload: `TODAY:${pillar}` },
      { title: "친구 운세 봐 주기", url: `${site}/today` },
    ],
  };
}

/** 사람이 답할 일. 생일이 섞여 있어도 자동으로 답하지 않는다. «연애가 안 돼요 960314» 같은 손님은 막지 않는다 */
const FOR_HUMAN =
  /https?:|www\.|@|환불|결제|주문|취소|입금|아이디|메일|오류|에러|모임|참석|(?:인증|예약|계좌|전화|송장)\s*번호|(?:앱|어플|로그인|결과|화면|링크|버튼).{0,12}(?:안(?!내|녕)|못|꺼|튕|멈)|01\d[-.\s]?\d{3,4}[-.\s]?\d{4}/;

// 낱말 답장은 «그 말뿐»일 때만 — «두근사주 앱이 안 열려요»·«그만큼 좋았어요»는 사람이 읽는다.
// 토막이 두 가지로 쪼개지지 않게 고른다(«저도» = 저+도). 겹치면 긴 글에서 정규식이 끝나지 않는다.
const STOP = /^(?:이제)?(?:그만|중단|수신거부|stop)(?:좀|보내|받을게|할게|할래|해|하세|합니다|주세요|세요|줘|요)*$/i;
const WANT =
  /^(?=.*(?:운세|연애운|사주))(?:안녕하세요|안녕|저|제|내|나|오늘|운세|연애운|사주|[의도를을이가은는좀요]|보기|볼래|보고싶|받고싶|받을래|봐|보내|알려|궁금|부탁|신청|어떻게|해|할게|드려|드립니다|합니다|습니다|어|줘|주세요)+$/;

/**
 * 받은 DM 하나에 무엇을 답할지 정한다. null 이면 아무것도 보내지 않는다.
 * 답장이 나가면 인스타가 그 말을 «읽음»으로 바꿔 사람이 놓치기 쉽다. 그래서 알아들은 것에만 답한다.
 */
export function replyTo(
  msg: { text?: string; payload?: string },
  now: number,
  opt: { site: string; meetUrl?: string },
): Reply | null {
  const today = msg.payload?.match(/^TODAY:(\d{1,2})$/);
  if (today && +today[1] < 60) return fortuneReply(+today[1], now, opt.site);
  if (msg.payload === "START") return { text: GUIDE };
  if (msg.payload === "HUMAN") return { text: "궁금한 것을 편하게 적어 주세요. 사람이 읽고 답할게요." };
  if (msg.payload === "MEET") return meet(opt.meetUrl);

  const text = (msg.text ?? "").trim();
  if (!text || text.length > 200) return null;

  const b = parseBirth(text, now);
  if (!b.ok && b.why === "idNumber")
    return { text: "주민등록번호 뒷자리는 필요 없어요. 보낸 메시지를 길게 눌러 전송을 취소하고, 생일 8자리만 보내 주세요." };

  const only = text.replace(/[^가-힣a-z0-9]/gi, "");
  if (/^(?:사주)?소개팅(?:이?요|보기)?$/.test(only)) return meet(opt.meetUrl);
  if (FOR_HUMAN.test(text)) return null;

  if (b.ok) return fortuneReply(b.pillar, now, opt.site, b.solar);
  if (b.why === "young") return { text: "만 14세부터 볼 수 있어요." };
  if (b.why === "unclear") return { text: `생일을 알아보지 못했어요. 태어난 해부터 적어 주세요.\n\n${ASK}` };

  if (STOP.test(only)) return { text: "네, 더 보내지 않을게요. 다시 보고 싶을 때 생일을 보내 주세요." };
  if (WANT.test(only)) return { text: GUIDE };
  return null;
}

const meet = (url?: string): Reply =>
  url
    ? { text: "사주로 짝을 맞추는 소개팅 안내예요. 만 19세부터 신청할 수 있어요.", buttons: [{ title: "자리 보기", url }] }
    : { text: "사주 소개팅은 아직 준비하고 있어요. 열리면 스토리에 올릴게요." };
