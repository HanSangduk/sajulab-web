// P301~P303 — 받은 인스타 DM 하나에 무엇을 답할지 정한다. 서버 전용(글 60편이 들어 있어 화면 번들에 넣지 않는다).
// 긴 글은 보통 글로 먼저 보내고, 버튼이 달린 글은 짧게 마지막에 보낸다. 인스타 앱이 버튼 글의 뒤를 잘라 보여 준다는 신고가 있다.
import { mateOf, pairOf, josa } from "./pair.ts";
import { SAJU } from "./saju60.ts";
import { fortune, months, nickname, parseBirth, pillarName } from "./todayFortune.ts";

export interface Reply {
  text: string; // 보통 글은 1,000바이트, 버튼 글은 640자까지
  buttons?: ({ title: string; payload: string } | { title: string; url: string })[];
  prev?: string; // 이 대화에서 처음 본 번호. 첫 통에만 붙이고 인스타로는 보내지 않는다
}

const TWO = "19960314 19950822";
const ASK = "생일을 8자리로 보내 주세요. 예) 19960314\n음력이면 “음력 19960314”처럼 적고, 태어난 시간은 몰라도 돼요.";
// 답장을 보내면 인스타가 그 대화를 «읽음»으로 바꾼다. 안내 뒤에 온 다른 이야기에는 답하지 않아 «안 읽음»으로 남고, 사람이 본다
const AUTO = "지금 답은 자동으로 나가요. 사주 말고 하실 말씀이 있으면 생일 없이 한 번 더 적어 주세요. 사람이 읽고 답할게요.";
const GUIDE =
  `안녕하세요, 냥도사예요. 태어난 날로 보는 사주와 오늘의 연애운을 무료로 봐 드려요.\n\n${ASK}\n` +
  `생일은 운세를 계산할 때만 쓰고 따로 저장하지 않아요.\n\n${AUTO}`;
const ASK_AGAIN = `생일을 알아보지 못했어요. 태어난 해부터 적어 주세요.\n\n${ASK}`;
const ASK_TWO = `두 사람 생일을 양력 8자리로 한 번에 보내 주세요. 무료예요.\n예) ${TWO}\n\n궁합은 만 19세부터 볼 수 있어요.\n\n${AUTO}`;
const ADULTS = "궁합은 두 사람 모두 만 19세부터 볼 수 있어요.";

/** 2028년 입춘부터는 2027년 글을 보내지 않는다 */
const YEAR_END = Date.parse("2028-02-04T00:00:00+09:00");

/**
 * key = 일주 번호(0~59). 만 19세 미만의 생일이면 뒤에 y 가 붙는다(궁합은 만 19세부터).
 * 페이지 주소의 me 는 그 동물을 «내 동물»로 저장하라는 표시다
 */
const buttons = (key: string, now: number, site: string): Reply["buttons"] => [
  { title: "오늘 연애운 보기", payload: `TODAY:${key}` },
  ...(now < YEAR_END ? [{ title: "2027년 연애운 보기", payload: `YEAR:${key}` }] : []),
  { title: "자세히 보기", url: `${site}/today/${parseInt(key)}?me${key.endsWith("y") ? "=y" : ""}` },
];

/** «1996년 3월 14일» → «19960314 19950822». 손님이 그대로 베껴 쓰는 보기라 그 사람 생일을 넣는다 */
function example(solar: string) {
  const [y, m, d] = solar.match(/\d+/g)!;
  const mine = y + m.padStart(2, "0") + d.padStart(2, "0");
  return `${mine} ${mine === "19950822" ? "19960314" : "19950822"}`;
}

const today = (pillar: number, now: number) => {
  const f = fortune(pillar, now);
  return `${f.me}의 오늘 연애운 ${f.score}점\n${f.title}\n\n${f.lines.join("\n")}\n연락하기 좋은 시간은 ${f.hour}.`;
};

function year(pillar: number): string {
  const list = (test: (n: number) => boolean) =>
    months(pillar).flatMap((n, i) => (test(n) ? [`${i + 1}월`] : [])).join(" · ");
  return (
    `${nickname(pillar)}의 2027년 연애운\n\n${SAJU[pillar].y2027}\n\n` +
    `가까워지기 좋은 달 ${list((n) => n >= 8)}\n말을 아낄 달 ${list((n) => n === -14)}\n\n` +
    `가장 잘 맞는 동물은 ${josa(nickname(mateOf(pillar)), "이에요", "예요")}.`
  );
}

// 사람이 답할 일. 생일이 섞여 있어도, 첫 마디라도 자동으로 답하지 않는다. «연애가 안 돼요 960314» 같은 손님은 막지 않는다.
// 전화번호는 앞에 숫자가 붙지 않고 가운데가 네 자리인 것만 본다. 안 그러면 «19801010 20010203»(두 생일)과 «20010114 0730»(생일과 시각)이 걸린다.
// 자살·자해는 붙여 쓴 «팔자해석»·«헤어지자해서»·«혼자살아요»가 걸리지 않게 앞뒤를 본다.
const FOR_HUMAN = [
  /https?:|www\.|@|환불|결제|주문|취소|입금|아이디|메일|오류|에러|모임|참석/,
  /(?:인증|예약|계좌|전화|송장|비밀)\s*번호|(?:앱|어플|로그인|결과|화면|링크|버튼).{0,12}(?:안(?!내|녕)|못|꺼|튕|멈)|(?:^|\D)01\d[-.\s]?\d{4}[-.\s]?\d{4}/,
  /(?<![가-힣])자[살해]|자살[하했할]|자해[하해했]|죽고\s*싶/,
  /(?:삭제\s*해|지워)\s*(?:[주-줳라]|달라)|삭제\s*(?:부탁|요청|요구|바랍|원|[주-줳])|열람|처리\s*정지/,
  // 뚜렷하게 위험한 일(P303). 뜻이 하나뿐인 말만 둔다. 코드를 모르는 쪽이 쓴 위험한 글 100개 가운데 23개만 걸린다(2027-01). 나머지는 답장에 붙는 AUTO 가 받친다.
  // 낱말을 늘리지 않는다: «죽이»·«죽는»·«살기 싫»·«괴롭히»는 잡는 것보다 «뒤죽박죽이에요»·«죽는 날까지 함께»·«같이 살기 싫은데 분가운» 같은 평범한 손님을 더 많이 막았다
  /(?<![가-힣])(?:죽(?:여\s*버|이(?:고\s*싶|겠)|었으면|을(?:래|게|\s*거(?!\s*같)))|유서[를도]?\s*[쓰써썼쓴남])|같이\s*죽자|손목.{0,4}(?:긋|그[었어으]|상처)|팔[을에]?\s*(?:긋|그[었어으])|목숨을?\s*(?:끊|버리|잃)|뛰어내|극단적(?:인\s*(?:생각|선택)|\s*선택)|그만\s*살고|(?<![가-힣]\s*)살(?:고\s*싶지|기(?:가|도)?\s*싫)|사라지고\s*싶/,
  /(?<![멍골뼈]\s*)때(?:[려-렿](?!\s*(?:[맞쳐쳤치-칳]|주고))|[리-맇])|(?<![저나])한테\s*맞았|뺨을?\s*맞|주먹으로|칼을?\s*들|(?<![가-힣])목을?\s*졸|폭[력행]|성추행|성희롱|강간|몰카|감금|협박|몸을?\s*만[지져졌]/,
];

// 낱말 답장은 «그 말뿐»일 때만 — «두근사주 앱이 안 열려요»·«그만큼 좋았어요»는 사람이 읽는다.
// 토막이 두 가지로 쪼개지지 않게 고른다(«저도» = 저+도). 겹치면 긴 글에서 정규식이 끝나지 않는다.
const STOP = /^(?:이제)?(?:그만|중단|수신거부|stop)(?:좀|보내|받을게|할게|할래|해|하세|합니다|주세요|세요|줘|요)*$/i;
const WANT =
  /^(?=.*(?:운세|연애운|사주|궁합))(?:안녕하세요|안녕|저|제|내|나|우리|오늘|올해|신년|새해|2027년?|운세|연애운|사주|궁합|[의도를을이가은는랑좀요]|보기|볼래|보고싶|받고싶|받을래|봐|보내|알려|궁금|부탁|신청|어떻게|해|할게|드려|드립니다|합니다|습니다|어|줘|주세요)+$/;
// 궁합 보는 법을 묻는 말의 토막. 이것을 빼고 WANT 와 맞댄다(«궁합도 무료인가요?» → 궁합도요)
const HOW = /어케|봄|보려면|볼수|있|되|돼|무료|인가|뭐(?!야)|야/g;
// 첫 마디라도 안내를 보내지 않고 사람이 먼저 읽을 말. 넓게 잡고, 손님이 흔히 쓰는 «궁금해 죽겠어요»·«멍때리다가»·«마음 돌려주세요» 같은 말만 뺀다.
// 평범한 손님도 쓰는 말이라 생일이 섞인 글에는 보지 않는다. «요즘 돈이 자꾸 나가요 940228»·«출생신고가 늦어서 진짜 생일은 960314»가 아무 답도 못 받게 된다.
const SERIOUS = [
  // 일 제안
  /협업|협찬|제휴|콜라보|제안(?!\s*(?:받[았은고]|했))|섭외|의뢰|인터뷰|취재|공구|공동구매|체험단|\bppl\b|(?:광고|투자)\s*(?:문의|비용|단가|협|관련|미팅|진행)|투자자/i,
  // 위험한 일
  /(?<!멍\s*)때(?:[려-렿](?!\s*[치맞])|[리-맇])|(?<![저나])한테\s*맞[아았고은]|맞고\s*살(?!가|\s*수)|폭[력행]|성추행|성희롱|강간|몰카|감금|협박|스토킹|괴롭[혀-혛히-힣]/,
  /죽(?:으|는(?!\s*줄)|어[버야]|을(?!\s*(?:[것거꺼]\s*같|만큼|지경|뻔|까\s*봐)))|손목(?!이|시계|을?\s*잡)|목숨|뛰어내|극단적|(?:살고\s*싶지|그만\s*살)|살기(?:가|도)?\s*싫|사라지고\s*싶/,
  // 돈과 권리
  /충전(?!\s*(?:없|해야|하[나는면다]|필요|할)|기)|구매[했한]|빠져나[갔간]|(?:돈|카드|요금|금액).{0,8}나(?:갔|가고)|(?:돈|금|금액|코인|원)[을를은이]?\s*.{0,4}돌려|청구(?!역)/,
  /고소(?!한\s)|법적|사칭|(?<!혼인\s*)신고(?!\s*있)|삭제|지우[세십시]|탈퇴|(?<![가-힣])해지|구독\s*해지|허락도?\s*(?:없이|안\s*받|한\s*적|구하|받고\s*쓰)|저작권|초상권|침해|철회|유출|책임자/,
];

// 이름 «고소영»·«신고은»은 «고소»·«신고»가 아니다. «고소정도는 각오하세요»는 이름이 아니다
const NAME = /(?:고소[영현연희정은윤민미율]|신고[은운])(?=[이인입에예라]|[^가-힣]|$)/g;

/**
 * 보낼 말을 차례대로 돌려준다. 빈 목록이면 아무것도 보내지 않는다.
 * 답장이 나가면 인스타가 그 말을 «읽음»으로 바꿔 사람이 놓치기 쉽다. 그래서 알아들은 것에만 답한다.
 */
export function replyTo(
  msg: { text?: string; payload?: string },
  now: number,
  opt: { site: string; meetUrl?: string; first?: boolean; prev?: string }, // first = 이 사람이 처음 건 말, prev = 이 대화에서 처음 본 번호(기억하고 있으면)
): Reply[] {
  const [, kind, key] = msg.payload?.match(/^(TODAY|YEAR):([1-5]?\dy?)$/) ?? [];
  if (key) {
    const isYear = kind === "YEAR" && now < YEAR_END;
    return [
      { text: isYear ? year(parseInt(key)) : today(parseInt(key), now), prev: opt.prev || key },
      { text: isYear ? "오늘 하루도 궁금하면 아래 버튼을 누르세요." : "내일 다시 누르면 새 운세가 나와요.", buttons: buttons(key, now, opt.site) },
    ];
  }
  const [, x, y] = msg.payload?.match(/^PAIR:([1-5]?\d):([1-5]?\d)$/) ?? [];
  if (x) return pairReply([[+x], [+y]], opt.site, opt.prev || x);
  if (msg.payload === "START") return [{ text: GUIDE }];
  if (msg.payload === "PAIR") return [{ text: ASK_TWO }];
  if (msg.payload === "HUMAN") return [{ text: "궁금한 것을 생일은 빼고 편하게 적어 주세요. 사람이 읽고 답할게요." }];
  if (msg.payload === "MEET") return [meet(opt.meetUrl)];

  const text = (msg.text ?? "").trim();
  if (!text || text.length > 200) return [];

  // 날짜 말고 한글이 여섯 자부터면, 봐 달라는 말뿐인 것을 빼고는 이야기를 적은 것으로 본다. 가려내지 못한 힘든 이야기일 수 있어 자동 답인 것을 알린다
  const story = text.replace(/\d+\s*[년월일시분]|[^가-힣]/g, "");
  const auto = story.length > 5 && !WANT.test(story) ? `\n\n${AUTO}` : "";

  const b = parseBirth(text, now);
  if (!b.ok && b.why === "idNumber")
    return [{ text: "주민등록번호 뒷자리는 필요 없어요. 보낸 메시지를 길게 눌러 전송을 취소하고, 생일 8자리만 보내 주세요." + auto }];

  const only = text.replace(/[^가-힣a-z0-9]/gi, "");
  if (/^(?:사주)?소개팅(?:이?요|보기)?$/.test(only)) return [meet(opt.meetUrl)];
  if (FOR_HUMAN.some((r) => r.test(text))) return [];

  if (b.ok) {
    const key = b.pillar + (b.adult ? "" : "y");
    const prev = opt.prev || key;
    // 두 사람 생일이면 궁합. 음력으로 적은 글은 한 사람 생일을 두 가지로 적은 것일 수 있어 첫 생일만 본다
    const other = b.lunar ? null : parseBirth(b.rest, now);
    if (other?.ok && other.solar !== b.solar) {
      if (/호적|민증|주민|실제(?!로\s)/.test(text)) return [{ text: ASK_AGAIN + auto }]; // «960314 (호적은 960401)»은 한 사람이다
      if (!b.adult || !other.adult) return [{ text: ADULTS + auto, prev: (b.adult ? other.pillar : b.pillar) + "y" }]; // 그다음에도 궁합을 먼저 권하지 않는다
      return pairReply([[b.pillar, b.solar], [other.pillar, other.solar]], opt.site, prev, auto);
    }
    // 이어 온 생일은 상대일 수도, 어머니일 수도, 고쳐 보낸 제 생일일 수도 있다. 말투나 차례로 짐작하지 않는다(두 번 틀렸다, P303).
    // 늘 그 생일의 풀이를 다 보내고, 처음 본 생일까지 만 19세 이상이면 동물 이름을 적은 궁합 버튼 한 통을 더한다.
    // ponytail: 생일을 기억하지 않으니 두 사람이 같은 동물이면(60분의 1) 그 한 통이 없다
    const open = b.adult && !prev.endsWith("y");
    const mate = open && parseInt(prev) !== b.pillar ? parseInt(prev) : undefined;

    const s = SAJU[b.pillar];
    const me = nickname(b.pillar);
    const day = pillarName(b.pillar);
    return [
      {
        text:
          `${me}의 날에 태어났어요.\n양력 ${b.solar}은 ${day}일이고, ${josa(day, "은", "는")} ${josa(me, "을", "를")} 뜻해요.\n“${s.hook}”\n\n${s.self}\n\n` +
          `연애할 때\n${s.love}\n\n조심할 점\n${s.weak}${auto}`,
        prev,
      },
      { text: today(b.pillar, now) + (open && mate === undefined ? `\n\n궁합은 두 사람 생일을 한 번에 보내면 봐 드려요.\n예) ${example(b.solar)}` : "") },
      {
        text: `${me}의 운세는 날마다 바뀌어요. 궁금할 때 아래 버튼을 누르세요.\n팔로우해 두면 아침마다 띠별 연애운도 스토리로 볼 수 있어요.`,
        buttons: buttons(key, now, opt.site),
      },
      ...(mate === undefined
        ? []
        : [
            {
              text: `${josa(nickname(mate), "과", "와")} ${me}의 궁합도 볼 수 있어요.`,
              buttons: [{ title: `${josa(nickname(mate), "과", "와")} 궁합 보기`, payload: `PAIR:${mate}:${key}` }],
            },
          ]),
    ];
  }
  if (/파티|선물/.test(text)) return []; // «2월 14일 생일 파티 되나요?»
  if (b.why === "young") return [{ text: "만 14세부터 볼 수 있어요." + auto }];
  if (b.why === "unclear") return [{ text: ASK_AGAIN + auto }];

  if (STOP.test(only)) return [{ text: "네, 더 보내지 않을게요. 다시 보고 싶을 때 생일을 보내 주세요." }];
  const want = WANT.test(text.includes("궁합") ? only.replace(HOW, "") : only);
  if (!want && (!opt.first || SERIOUS.some((r) => r.test(text.replace(NAME, ""))))) return [];
  return [{ text: text.includes("궁합") ? ASK_TWO : opt.first ? GUIDE : ASK }];
}

/** people = [일주 번호, 어느 생일인지]. 글로 받은 생일은 잘못 읽었을 때 보낸 사람이 알아보게 동물 옆에 적는다 */
function pairReply(people: [pillar: number, birth?: string][], site: string, prev: string, auto = ""): Reply[] {
  const [x, y] = people.map(([n]) => n);
  const p = pairOf(x, y);
  const each = [...new Set([x, y])];
  const birth = (n: number) => people.flatMap(([m, when]) => (m === n && when ? [when] : [])).join(" · ");
  return [
    {
      text:
        `${x === y ? `${nickname(x)} 두 사람` : `${josa(nickname(x), "과", "와")} ${nickname(y)}`}의 궁합 ${p.score}점\n${p.title}\n\n${p.text}\n\n` +
        each.map((n) => `${nickname(n)}${birth(n) && `(${birth(n)})`}: ${SAJU[n].hook}`).join("\n") +
        auto,
      prev,
    },
    {
      text: "결과를 상대에게 보내거나, 한 사람씩 더 볼 수 있어요.",
      buttons: [
        { title: "궁합 결과 보내기", url: `${site}/today/${x}?with=${y}` },
        ...each.map((n) => ({ title: `${nickname(n)} 보기`, url: `${site}/today/${n}` })),
      ],
    },
  ];
}

const meet = (url?: string): Reply =>
  url
    ? { text: "사주로 짝을 맞추는 소개팅 안내예요. 만 19세부터 신청할 수 있어요.", buttons: [{ title: "자리 보기", url }] }
    : { text: "사주 소개팅은 아직 준비하고 있어요. 열리면 스토리에 올릴게요." };
