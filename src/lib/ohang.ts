// P-web — 연애 오행 테스트(/ohang) 데이터·채점. 카톡 답장 5문항 → 오행 5유형 (클라 채점, 생일·서버 불필요).
// 유형 카피는 결과카드·릴스·캐러셀과 단일 출처로 공유.

export type Element = "fire" | "water" | "wood" | "metal" | "earth";

export interface OhangType {
  key: Element;
  hanja: string;
  name: string;
  accent: string; // 유형 액센트 컬러
  def: string; // 한 줄 정의
  habits: [string, string, string]; // 카톡에서 이런 사람
  power: string;
  care: string;
  good: Element; // 잘 맞는 결 (상생)
  warn: Element; // 조심할 결 (상극)
  gauge: number; // 설렘 발화점 (재미 지표)
  nyang: string; // 냥도사 한마디
}

export const OHANG: Record<Element, OhangType> = {
  fire: {
    key: "fire",
    hanja: "火",
    name: "직진 불꽃형",
    accent: "#E8956D",
    def: "마음이 생기면 숨기는 게 더 어려운 사람",
    habits: [
      "답장 평균 3분 컷 — 밀당이 뭔지 모름, 알고 싶지도 않음",
      "ㅋㅋㅋ 개수가 곧 호감도 게이지, 진심이면 자음이 길어짐",
      "“말 나온 김에 지금 볼래?” 약속을 그 자리에서 잡아버림",
    ],
    power: "같이 있으면 심심할 틈이 없는 에너지",
    care: "내 속도에 상대가 데지 않게, 가끔 한 템포만",
    good: "wood",
    warn: "water",
    gauge: 92,
    nyang:
      "불은 방향이 있으면 등불이고 없으면 산불이다냥. 네 직진은 무기니까, 딱 한 번만 상대 템포를 물어봐주면 무적이다냥.",
  },
  water: {
    key: "water",
    hanja: "水",
    name: "스며드는 물결형",
    accent: "#8FB8D9",
    def: "천천히, 그러나 확실하게 젖어드는 사람",
    habits: [
      "보낸 톡 다시 읽기 장인 — ‘ㅋ 한 개’의 온도까지 감지함",
      "마음을 직접 말하는 대신 새벽 감성과 노래 링크로 흘림",
      "확신이 서기 전까진 절대 티 안 냄 (근데 이미 다 티 남)",
    ],
    power: "상대의 미세한 변화를 읽는 눈치",
    care: "혼자 시뮬레이션 백 번 돌리다 타이밍 놓치지 않기",
    good: "metal",
    warn: "earth",
    gauge: 68,
    nyang:
      "물은 바위도 뚫는다냥, 단 흐르고 있을 때만. 재기만 하는 물은 고인다냥 — 이번 주에 딱 한 번, 먼저 물결을 일으켜보라냥.",
  },
  wood: {
    key: "wood",
    hanja: "木",
    name: "먼저 물주는 새싹형",
    accent: "#9EC98F",
    def: "관계를 정원처럼 가꾸는 사람",
    habits: [
      "상대가 흘린 말 기억했다가 다음 대화에 심어둠 — “그거 어떻게 됐어?”",
      "질문이 끊기지 않음, 대화가 안 죽는 이유의 구할이 이 사람",
      "기념일·취향·최애 메뉴 자동 저장, 인간 클라우드",
    ],
    power: "같이 있으면 내가 더 나은 사람이 되는 기분",
    care: "물을 너무 자주 주면 나부터 마른다 — 내 화분도 챙기기",
    good: "water",
    warn: "metal",
    gauge: 81,
    nyang:
      "네가 키운 대화는 어디서든 자란다냥. 근데 정원사도 그늘이 필요하다냥 — 받는 것도 연습이다냥.",
  },
  metal: {
    key: "metal",
    hanja: "金",
    name: "늦게 녹는 서리형",
    accent: "#C9CDD6",
    def: "겉은 시크, 녹으면 제일 순정인 사람",
    habits: [
      "답장은 늦지 않게, 근데 절대 급해 보이지 않게 (계산 아님, 본능임)",
      "‘좋아해’ 대신 ‘너 그거 좋아하지 않았나’로 마음을 말함",
      "한 번 마음 준 사람한텐 서리 밑이 온천 — 아는 사람만 앎",
    ],
    power: "흔들리지 않는 기준, 그래서 더 궁금해지는 사람",
    care: "쿨한 척이 벽이 되지 않게, 가끔 온도 공개하기",
    good: "earth",
    warn: "fire",
    gauge: 57,
    nyang:
      "서리는 약한 게 아니라 아껴 쓰는 거다냥. 근데 온천인 거, 그 사람한테만은 살짝 보여줘도 된다냥.",
  },
  earth: {
    key: "earth",
    hanja: "土",
    name: "끝까지 품는 능선형",
    accent: "#D9B36A",
    def: "옆에 있으면 이상하게 편안해지는 사람",
    habits: [
      "“힘들다” 한 마디에 통화 두 시간 각 잡아주는 사람",
      "리액션이 과하지 않은데 이상하게 다 말하게 됨",
      "먼저 연락 안 해도 관계가 안 끊김 — 다들 돌아오는 자리",
    ],
    power: "밀당 없는 한결같음, 요즘 제일 귀한 재능",
    care: "다 받아주다 내 마음 순번이 밀리지 않게",
    good: "fire",
    warn: "wood",
    gauge: 74,
    nyang:
      "산은 오라고 소리치지 않아도 다들 찾아온다냥. 대신 산도 가끔은 먼저 내려와보라냥 — 그게 신호다냥.",
  },
};

export const OHANG_ORDER: Element[] = ["fire", "water", "wood", "metal", "earth"];

export function isElement(v: string): v is Element {
  return (OHANG_ORDER as string[]).includes(v);
}

export interface OhangQuestion {
  situ: string; // 상황 설명
  text: string; // 상대 말풍선
  opts: { e: Element; label: string; t: string }[]; // 4지선다
}

// 각 원소는 5문항 중 정확히 4번 등장 (슬롯 20 = 5원소 × 4) — 편향 방지.
export const OHANG_QUESTIONS: OhangQuestion[] = [
  {
    situ: "퇴근길, 썸 상대가 갑자기 사진 한 장을 보냈다",
    text: "오늘 하늘 미쳤다 (노을 사진)",
    opts: [
      { e: "fire", label: "일단 움직인다", t: "“미쳤다 진짜?? 지금 나가서 볼게 — 넌 어디서 봤어!”" },
      { e: "water", label: "조용히 훅 들어간다", t: "“이 감성 뭐야… 저장했다. 이런 거 보면 나 생각났어?”" },
      { e: "wood", label: "상대부터 챙긴다", t: "“와 예쁘다ㅎㅎ 요즘 퇴근길에 하늘 볼 여유는 생긴 거야? 다행이네”" },
      { e: "earth", label: "편안하게 받는다", t: "“예쁘네ㅎㅎ 너 사진 잘 찍는다, 폰 기종 뭐야”" },
    ],
  },
  {
    situ: "밤 11시, 폰이 울렸다",
    text: "자니?",
    opts: [
      { e: "fire", label: "5초 안에 답장", t: "“ㄴㄴ 전화해”" },
      { e: "metal", label: "쿨한 척 (심장은 뛰는 중)", t: "“아직. 왜, 무슨 일 있어?”" },
      { e: "water", label: "온도를 재본다", t: "“안 자ㅎㅎ 근데 넌 이 시간까지 뭐 하다가 내 생각 났대?”" },
      { e: "earth", label: "일단 들어준다", t: "“응 아직! 오늘 무슨 일 있었어? 얘기해도 돼”" },
    ],
  },
  {
    situ: "내가 보낸 개그에 답장이 왔다. 근데…",
    text: "ㅋ",
    opts: [
      { e: "fire", label: "바로 따진다 (귀엽게)", t: "“야 ㅋ 한 개 뭔데ㅋㅋㅋ 웃겼으면 최소 세 개는 써라”" },
      { e: "metal", label: "동요 없음", t: "(쿨하게 넘어감) “아 맞다 너 그 얘기 들었어?”" },
      { e: "wood", label: "데이터로 만든다", t: "“앗 노잼이었나ㅋㅋ 취향 파악 완료. 다음 개그는 맞춤 제작해줄게”" },
      { e: "water", label: "의미를 읽는다", t: "(3분 고민) ‘ㅋ 한 개의 의미가 뭘까…’ 일단 가볍게 화제 전환" },
    ],
  },
  {
    situ: "이번엔 내가 주말 약속을 잡고 싶다. 나의 방식은?",
    text: "(내가 먼저 보내는 톡)",
    opts: [
      { e: "wood", label: "기억해뒀다가 맞춘다", t: "“주말에 뭐 해? 나 전시 갈까 하는데, 너 이런 거 좋아하지 않았나”" },
      { e: "water", label: "미끼를 던진다", t: "“주말에 딱히 약속 없으면… 나 좋은 데 아는데” (여지만 흘림)" },
      { e: "metal", label: "명분 있게 선명하게", t: "“토요일에 거기 간다던 거 아직 유효해? 시간 되면 같이 가자”" },
      { e: "earth", label: "부담 없이 깔아둔다", t: "“이번 주 고생 많았지, 주말엔 좀 쉬어. 나는 한강 갈 것 같은데”" },
    ],
  },
  {
    situ: "썸 상대의 도전 소식이 도착했다",
    text: "나 오늘 요리했는데 다 태움ㅋㅋㅋ (새까만 팬 사진)",
    opts: [
      { e: "wood", label: "웃어주고 질문 하나", t: "“ㅋㅋㅋ탄 것도 플레이팅이 되네. 근데 갑자기 요리는 어쩌다 시작했어?”" },
      { e: "fire", label: "기회를 놓치지 않는다", t: "“안 되겠다ㅋㅋㅋ 내가 맛있는 거 사줄게, 나와”" },
      { e: "earth", label: "일단 다독인다", t: "“그래도 시도한 게 어디야ㅎㅎ 다음엔 무조건 성공각”" },
      { e: "metal", label: "팩트에 은근 어필", t: "“불 조절 문제네, 다음엔 중불. …참고로 나 요리 좀 함”" },
    ],
  },
];

// 채점: 최다 득표. 동점이면 마지막 선택이 동점군에 있으면 그것(최근 응답 = 현재 상태), 아니면 고정 순서 첫 번째.
export function scoreOhang(picks: Element[]): Element {
  const score: Record<Element, number> = { fire: 0, water: 0, wood: 0, metal: 0, earth: 0 };
  for (const p of picks) score[p]++;
  const max = Math.max(...OHANG_ORDER.map((k) => score[k]));
  const tied = OHANG_ORDER.filter((k) => score[k] === max);
  const last = picks[picks.length - 1];
  return tied.includes(last) ? last : tied[0];
}
