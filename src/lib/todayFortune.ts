// P301·P302 — 생일 읽기와 날마다의 연애운. DM 답장(dm.ts)과 /today 화면이 같이 쓴다.
// AI·서버·저장소 없음. 태어난 날의 일주 번호(0=갑자 … 59=계해)와 오늘 일진만으로 문장을 고른다.
// 생일은 저장하지 않는다. 버튼과 주소에는 일주 번호만 들어가서, 며칠 뒤에 눌러도 그날 운세가 나간다.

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

// ── 생일 읽기 ─────────────────────────────────────────────

export type Birth =
  | { ok: true; pillar: number; solar: string; adult: boolean; lunar: boolean; rest: string } // rest = 읽은 날짜를 뺀 나머지 글
  | { ok: false; why: "none" | "unclear" | "young" | "idNumber" };

/** 양력 날짜 → 날수. 없는 날(2월 30일)이면 null */
function solarDay(y: number, m: number, d: number): number | null {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.getTime() / DAY : null;
}

// 1930~2049년의 음력. 한 해가 36진수 다섯 글자 = 윤달 번호(4비트) · 설날이 1월 20일에서 며칠 뒤인지(6비트) · 달마다 30일이면 1(13비트).
// 만세력(korean_lunar_calendar)에서 뽑았다. 기기 달력(Intl)은 브라우저마다 답이 달라서 쓰지 않는다.
const LUNAR =
  "21vom0syio1m3o02x4rp1oz9s12dbk2addv14xuo3iu9j1nf8g0t1kg1m6pi1gyw01s4xs49js41tev41rets45b8i1ngpc3axsn" +
  "0t39c1nzm83cbjp24yhc24nao4kjlv22oa845cxk1nhls0tzjk1o5ty1ovc012br42aa8k2aagw28afk1ypsz1nlfk3bvs70ufgg" +
  "1rrio3n14l1550g145b43h99w1lu8w2ww540f1lc0ug4g1s41y24re82493448ims21v2843s2i1m31s0f8lc3dsie12dhs24r9s" +
  "4m5bp29vhc21vqo1m2pf1m3ps2x4u01rsgw12ddc2b2px14xww10xz43aukk0t1m81m6rk3byua0j6tc49klz1texc1rew045bad" +
  "1ngr40t3341m88j1nzo03dq610wpnk24o4w4kkg522oc01ngn43azbo0tzlc1o5vk3dq1u12btc2aaae2aaio28ahs1ypv91yu0w" +
  "0u2n41ov1v1s4803n16j155281qmgg3h9c61luao0q8ds0u3b90uhrk1s43k49i5e2495c4jr8n21v401lvrk386790f8nk0w2j4";

/** 음력 날짜 → 날수. 없는 날이면 null */
function lunarDay(y: number, m: number, d: number, leap: boolean): number | null {
  const v = parseInt(LUNAR.slice((y - 1930) * 5, (y - 1929) * 5), 36);
  let day = Date.UTC(y, 0, 20) / DAY + ((v >> 4) & 63);
  for (let i = 0, month = 1, isLeap = false; month <= 12; i++) {
    const length = 29 + ((v >> (10 + i)) & 1);
    if (month === m && isLeap === leap) return d >= 1 && d <= length ? day + d - 1 : null;
    day += length;
    isLeap = month === (v & 15) && !isLeap;
    if (!isLeap) month++;
  }
  return null;
}

/** 윤달이라는 말: 윤달 · 윤8월 · 윤팔월 · (윤) · 음력 윤. 이름 속의 윤(채윤 · 윤서)은 아니다 */
const LEAP = /윤달|\(\s*윤\s*\)|음력?\s*윤(?![가-힣])|(?:^|[^가-힣]|[년력음])윤(?:음력|\s*\d{1,2}\s*월|[일이삼사오육칠팔구십]{0,2}월)/;

/** 날짜 뒤에 «음력» 말고 이런 말만 있으면 그 날짜가 음력이라는 뜻이다(«19960314 여자 음력이에요 시간 모름»). 같은 글이 두 가지로 쪼개지지 않게 고른다 */
const LUNAR_TAIL =
  /^(?:음력?|윤(?:달|\s*\d{1,2}\s*월|[일이삼사오육칠팔구십]{0,2}월)?|여자?|남자?|여성|남성|오전|오후|새벽|아침|저녁|밤|낮|반|[자축인묘진사오미신유술해]시|\d{1,2}[시분살]|(?:태어난\s*)?시[간각]?[은는도]?\s*(?:모름|몰라|모르겠어|모르겠습니다|모릅니다)|이에요|이예요|예요|이요|요|입니다|이고|인데|임|맞아|생|일|올해|연애운|운세|사주|봐|주세요|궁금해|부탁드려|부탁드립니다|안녕하세요|감사합니다|[^가-힣\w])*$/;

/** 날짜 바로 뒤의 «아니고 960315»: 고쳐 적은 것이라 짐작하지 않는다 */
const FIXED =
  /^[일생이가은는]*[\s,.]*(?:(?:[일생이가은는]{1,2}|[아앗헉]|이거)\s+)?(?:아(?:니(?:[고라면에예요야다네구아었지죠]|(?=[\s,]*\d))|[닌님녜뇨])|말고|또는|혹은|오타|잘못|정정(?![가-힣])|정정합)/;

export function parseBirth(input: string, now: number): Birth {
  const today = new Date(kstDay(now) * DAY);
  const thisYear = today.getUTCFullYear() - 2000;
  const raw = input
    .normalize("NFKC")
    .replace(/음녁|(^|[^가-힣])(?:음역(?!대)|평달|구력(?=(?:으로)?\s*\d\d[\d.]))|陰曆?/g, "$1음력")
    .replace(/[A-Za-z][\w.\-]*\d[\w.\-]*/g, " "); // 아이디(minji980503 · sua.960314)는 생일이 아니다
  if (/(?:^|\D)(?:19|20)?\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\D{0,3}[1-8]\d{6}(?!\d)/.test(raw)) return { ok: false, why: "idNumber" };

  // 못 읽었을 때 되묻는 것은 «생일을 적으려던 말»일 때만. «100점이래요»·«2월 14일 모임 되나요»에는 끼어들지 않는다.
  const clock = /(^|\D)\d{1,2}:\d\d(?![\d:])/g; // 태어난 시각은 쓰지 않는다
  const digits = (s: string) => s.replace(/\D/g, "").length;
  const meant =
    digits(raw.replace(clock, "$1")) >= 3 && digits(raw) <= 9 && (/^[\d\s.,\-/년월일생양음력윤달]+$/.test(raw) || /\d\s*년?\s*생|생일|생년|태어|양력|음력/.test(raw) || LEAP.test(raw));
  const miss = (why: "unclear" | "young"): Birth => ({ ok: false, why: meant ? why : "none" });

  const t = raw
    .replace(clock, "$1:") // 남겨 두면 «96 3 14 07:30 95 8 22»의 30 이 상대 생일에 섞인다
    .replace(new RegExp(`(?:20)?(?:${thisYear - 1}|${thisYear}|${thisYear + 1})년`, "g"), " ") // «2027년 96.3.14»의 2027년은 운세를 볼 해다
    // 96/3/14 → 96.3.14. 기호가 서로 다른 «12/3 7시»는 약속이라 그대로 둔다
    .replace(/(^|\D)(\d{4}|\d\d)\s*([.\-/·\s])\s*(0?[1-9]|1[0-2])\s*\3\s*(0?[1-9]|[12]\d|3[01])(?!\d)/g, "$1$2.$4.$5")
    .trim();

  // 뒤읽기(?<!)는 iOS 16.4 아래 인스타 안 브라우저에서 파일째 깨지므로 쓰지 않는다
  const m =
    t.match(/(?:^|\W)((?:19|20)\d\d)(\d\d)(\d\d)(?:\d\d){0,2}(?![\d_]|[A-Za-z]{2})/) ?? // 19960314, 뒤에 시각 07·0730 이 붙어도
    t.match(/(?:^|\W)(\d\d)(\d\d)(\d\d)(?![\d_]|[A-Za-z]{2})/) ?? // 960314
    // 둘 중 글에서 먼저 나오는 것: 96.3.14 | 1996년 3월 14일 · 96년 3/14 · 96년생 3월 14일 · 96 3월 14일 · 1995년 윤8월 3일
    t.match(
      /(?:^|\W)((?:19|20)\d\d|\d\d)(?:\.(\d{1,2})\.(\d{1,2})(?!\d|시|명|살)|\s*(?:년도?|(?:년생|[.\-/\s])(?=\s*\d{1,2}\s*월))\s*(?:음력\s*)?(?:윤달?\s*)?(0?[1-9]|1[0-2])\s*[월.\-/\s]\s*(\d{1,2})(?!\d))/,
    );
  if (!m) return miss("unclear");

  // 음력은 날짜 바로 앞뒤에 붙여 적은 것만 믿는다. 딴 데서 «음력»이나 «음»이 보이면(«음력은 몰라요», «음.. 960314») 짐작하지 않고 되묻는다
  const from = m.index ?? 0;
  const before = t.slice(0, from + m[0].indexOf(m[1]));
  const after = t.slice(from + m[0].length);
  const lunar =
    /음력|윤/.test(m[0]) ||
    /(?:음력|\(\s*[음윤]\s*\)|윤달)\s*(?:생년월일|생일)?(?:은|이|으로|이[에예]요|이요|인데|입니다)?[\s:,./)\]-]*(?:[여남]자?[\s,/]+)?(?:윤달?\s*)?$/.test(before) ||
    ((/음력|\(\s*음\s*\)|[^가-힣]음$/.test(after) || LEAP.test(after)) && LUNAR_TAIL.test(after));
  const leap = LEAP.test(t);
  const rest = `${before} ${after}`;
  const odd = lunar
    ? /양력|양\s*[/)]/.test(rest) || (LEAP.test(after) && !LUNAR_TAIL.test(after)) // «윤달은 몰라요»
    : leap || /음력|(?:^|[^가-힣])음(?![가-힣])/.test(rest);
  if (odd || FIXED.test(after)) return { ok: false, why: "unclear" };

  const [mm, dd] = [+(m[2] ?? m[4]), +(m[3] ?? m[5])];
  const yy = +m[1] + (m[1].length === 4 ? 0 : +m[1] <= thisYear ? 2000 : 1900); // 두 자리 해: 올해까지는 2000년대
  if (yy < 1930) return miss("unclear");

  const day = lunar ? lunarDay(yy, mm, dd, leap) : solarDay(yy, mm, dd);
  if (day === null || day > kstDay(now)) return miss("unclear");
  // «950803 윤»: 성일 수도, 윤달일 수도 있다. 그해 그달에 윤달이 있을 때만 묻는다
  const yun = /(?:^|[^가-힣])윤[^가-힣\w]*$/.test(before) || /^일?[^가-힣\w]*윤(?![가-힣])/.test(after);
  if (yun && !leap && lunarDay(yy, mm, dd, true) !== null) return { ok: false, why: "unclear" };

  const b = new Date(day * DAY);
  const beforeBirthday =
    today.getUTCMonth() * 40 + today.getUTCDate() < b.getUTCMonth() * 40 + b.getUTCDate() ? 1 : 0;
  const age = today.getUTCFullYear() - b.getUTCFullYear() - beforeBirthday;
  if (age < 14) return miss("young");

  return {
    ok: true,
    pillar: pillarOfDay(day),
    solar: `${b.getUTCFullYear()}년 ${b.getUTCMonth() + 1}월 ${b.getUTCDate()}일`,
    adult: age >= 19,
    lunar,
    rest,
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
  "서두르지 않아도 되는 날이에요. 마음이 편한 만큼만 다가가 보세요.",
];

/** 두 지지(띠 자리)의 관계 → [점수, 말]. 육합 12 · 삼합 8 · 같음 4 · 없음 0 · 원진 -8 · 충 -14 */
export function tie(a: number, b: number): [number, string] {
  const [x, y] = a < b ? [a, b] : [b, a];
  if (x === y) return [4, "오늘은 내 기운이 두 배예요. 하고 싶은 대로 해 보세요."];
  if ((x + y) % 12 === 1) return [12, "서로 끌어당기는 기운이 있어요. 망설이던 연락이 있다면 먼저 해 보세요."]; // 육합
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
  // 연락하기 좋은 시간: 오늘 남은 시간대 가운데 나와 오늘에 함께 맞는 때(같으면 늦은 쪽). 남은 때가 다 안 맞으면 내일 것을 말한다
  const fit = (k: number) => tie(d, k + 4)[0] + tie(t % 12, k + 4)[0];
  let [best, top] = [-1, 0];
  for (let i = Math.max(0, Math.floor((((now + 9 * 36e5) % DAY) / 36e5 - 7) / 2)); i < 8; i++) if (fit(i) >= top) [best, top] = [i, fit(i)];
  return {
    me: nickname(pillar),
    meDay: pillarName(pillar),
    today: nickname(t),
    score: Math.min(98, base + bonus),
    title,
    lines: [says[round % 3], word || CALM[day % 3]],
    hour: HOURS[best] ?? `내일 ${fortune(pillar, (day + 1) * DAY - 9 * 36e5).hour}`,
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

/** 2027년 1월~12월에 내 날이 그 달과 맺는 점수. 1월=축 · 2월=인 … 12월=자 */
export const months = (pillar: number) => Array.from({ length: 12 }, (_, i) => tie(pillar % 12, (i + 1) % 12)[0]);
