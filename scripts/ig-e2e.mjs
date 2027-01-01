// P301~P303 — 웹훅과 아침 작업을 가짜 인스타 서버에 물려 본다. 진짜 인스타는 부르지 않는다.
//   npm run build && node scripts/ig-e2e.mjs          (1분쯤)
//   npm run build && SLOW=1 node scripts/ig-e2e.mjs   (늦은 답·멈춘 답까지, 3분쯤)
import http from "node:http";
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("..", import.meta.url));
const free = () =>
  new Promise((r) => {
    const s = http.createServer().listen(0, "127.0.0.1", () => {
      const p = s.address().port;
      s.close(() => r(p));
    });
  });
let calls = [],
  mode = {},
  polls = 0,
  tries = 0,
  published = [],
  threads = {}; // 사람마다 나눈 말의 번호, 오래된 것부터
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const fake = http.createServer((q, s) => {
  let b = "";
  q.on("data", (d) => (b += d));
  q.on("end", async () => {
    const u = new URL(q.url, "http://x");
    const p = u.pathname.replace("/v27.0/", "");
    const body = b ? JSON.parse(b) : null;
    calls.push({ m: q.method, p, q: u.search, body, auth: q.headers.authorization });
    const out = (c, o) => {
      s.writeHead(c, { "content-type": "application/json" });
      s.end(JSON.stringify(o));
    };
    if (mode.delay) await nap(mode.delay);
    if (mode.hang?.some((x) => p.endsWith(x))) return;
    if (mode.expired) return out(400, { error: { code: 190, error_subcode: 463, message: "expired" } });
    if (p === "me/conversations") {
      if (mode.slow1 && calls.filter((x) => x.p === p).length === 1) await nap(200); // 먼저 물은 것에 늦게 답한다
      if (mode.threadsFail || u.searchParams.get("fields") !== "messages" || u.searchParams.get("platform") !== "instagram") return out(400, { error: { code: 100 } });
      if (mode.empty) return out(200, { data: [] }); // 권한이 모자라면 늘 빈 목록이 온다는 신고가 있다
      const all = threads[u.searchParams.get("user_id")]?.slice(0, mode.late1 ? -1 : undefined) ?? []; // late1 = 방금 온 말이 목록에 아직 없다
      const data = all.map((id) => ({ id, created_time: "0" })).reverse();
      return out(200, { data: data.length ? [{ id: "t", messages: { data } }] : [] });
    }
    if (p === "me") return out(200, mode.wrapped ? { data: [{ user_id: "178414" }] } : { user_id: "178414", id: "9" });
    if (p.endsWith("/messages") && mode.late) await nap(10600); // 받아 놓고 늦게 답한다
    if (p.endsWith("/messages")) {
      tries++;
      if (mode.dead || mode.fail?.includes(tries)) return out(500, { error: { code: 2, message: "temporarily unavailable" } });
    }
    if (p.endsWith("/messages"))
      return body.recipient.id === "BAD"
        ? out(400, { error: { code: 100, error_subcode: 2534014, message: "no user" } })
        : ((threads[body.recipient.id] ??= []).push("m" + tries), out(200, { recipient_id: body.recipient.id, message_id: "m" }));
    if (p.endsWith("/subscribed_apps")) return out(200, { success: true });
    if (p.endsWith("/messenger_profile") && /composer_input_disabled|webview_height_ratio/.test(b))
      return out(400, { error: { code: 100 } }); // 문서: 인스타에서는 못 쓴다
    if (p.endsWith("/messenger_profile")) return mode.menuFail ? out(500, { error: { code: 2 } }) : out(200, { success: true });
    if (p.endsWith("/media")) {
      polls = 0;
      return out(200, { id: "C1" });
    }
    if (p === "C1")
      return out(200, { status_code: mode.storyError ? "ERROR" : mode.stuck || ++polls < 3 ? "IN_PROGRESS" : "FINISHED" });
    if (p.endsWith("/content_publishing_limit")) {
      const since = +u.searchParams.get("since");
      if (mode.limitFail || !(Date.now() / 1000 - since <= 86400)) return out(400, { error: { code: 100 } });
      return out(200, { data: [{ quota_usage: published.filter((t) => t / 1000 >= since).length }] });
    }
    if (p.endsWith("/media_publish")) {
      published.push(Date.now());
      return out(200, { id: "M1" });
    }
    out(404, { error: { code: 1 } });
  });
});
const gp = await free(),
  wp = await free(),
  wp2 = await free();
fake.listen(gp, "127.0.0.1");
/** 보낸 글을 한 줄씩: 보통 글은 첫 줄, 버튼 글은 [버튼] */
const sent = (to) =>
  calls
    .filter((x) => x.p.endsWith("/messages") && (!to || x.body.recipient.id === to))
    .map(({ body: { message: m } }) => (m.text ? m.text.split("\n")[0] : "[" + m.attachment.payload.buttons.map((b) => b.title).join("·") + "]"));
let log = "";
const start = (port, env) =>
  new Promise((ok, no) => {
    const c = spawn("node_modules/.bin/next", ["start", "-p", port], {
      cwd: DIR,
      env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env },
    });
    c.stdout.on("data", (d) => {
      log += d;
      if (/Ready/.test(d)) ok(c);
    });
    c.stderr.on("data", (d) => (log += d));
    c.on("exit", (x) => no(new Error("next 종료 " + x + log)));
  });
const web = await start(wp, {
  IG_GRAPH_URL: `http://127.0.0.1:${gp}/v27.0`,
  IG_ACCESS_TOKEN: "TO\nK\n",
  IG_APP_SECRET: "inst-secret, meta-secret",
  CRON_SECRET: "cron-secret-123456",
});
const off = await start(wp2, {});
const B = `http://127.0.0.1:${wp}`,
  H = B + "/api/ig/webhook";
let pass = 0,
  fail = 0;
const t = (n, c, x = "") => {
  c ? pass++ : (fail++, console.log("  ✗", n, x));
};
const sign = (s, k = "inst-secret") => "sha256=" + createHmac("sha256", k).update(s).digest("hex");
let n = 0;
const ev = (o, from = "U1") => ({ sender: { id: from }, recipient: { id: "178414" }, timestamp: Date.now(), ...o });
const msg = (text, extra = {}, from) => ev({ message: { mid: "mid" + ++n, text, ...extra } }, from);
const post = async (evs, { key, sig, url = H, raw } = {}) => {
  const s = raw ?? JSON.stringify({ object: "instagram", entry: [{ id: "178414", time: Date.now(), messaging: evs }] });
  calls = [];
  tries = 0;
  for (const e of evs ?? []) {
    const mid = (e.message ?? e.postback ?? e.read).mid, list = (threads[e.sender.id] ??= []);
    if (e.message?.is_deleted) threads[e.sender.id] = list.filter((x) => x !== mid); // 취소한 말은 목록에서 사라진다
    else if (!e.message?.is_echo && !list.includes(mid)) list.push(mid);
  }
  const t0 = Date.now();
  const r = await fetch(url, {
    method: "POST",
    body: s,
    headers: { "content-type": "application/json", ...(sig === null ? {} : { "x-hub-signature-256": sig ?? sign(s, key) }) },
  });
  post.ms = Date.now() - t0;
  for (let n = -1; n !== calls.length;) {
    n = calls.length;
    await nap(120);
  }
  return r.status;
};
// ① 주소 확인
let r = await fetch(H + "?hub.mode=subscribe&hub.verify_token=dugeunsaju&hub.challenge=1158201444");
t("확인 값 그대로", r.status === 200 && (await r.text()) === "1158201444");
t("확인 답은 글", /^text\/plain/.test(r.headers.get("content-type")), r.headers.get("content-type"));
t("낱말 틀리면 403", (await fetch(H + "?hub.mode=subscribe&hub.verify_token=x&hub.challenge=1")).status === 403);
t("그냥 열면 403", (await fetch(H)).status === 403);
// ② 서명
t("서명 없으면 401", (await post([msg("19960314")], { sig: null })) === 401 && !calls.length);
t("틀린 서명 401", (await post([msg("19960314")], { key: "nope" })) === 401 && !calls.length);
t("빈 서명 401", (await post([msg("19960314")], { sig: "sha256=" })) === 401 && !calls.length);
t("둘째 시크릿도 받음", (await post([msg("19960314")], { key: "meta-secret" })) === 200 && calls.length === 3);
// ③ 생일: 사주 풀이 → 오늘 연애운 → 버튼. 차례대로 세 통
const one = msg("19960314");
t("생일 → 200", (await post([one])) === 200);
t(
  "세 통이 차례대로",
  calls.length === 3 && /^하얀 개의 날에 태어났어요/.test(sent()[0]) && /^하얀 개의 오늘 연애운 \d\d점$/.test(sent()[1]) && /^\[오늘 연애운 보기·/.test(sent()[2]),
  sent().join(" | "),
);
t(
  "주소·상대·열쇠",
  calls.every((c) => c.m === "POST" && c.p === "178414/messages" && c.body.recipient.id === "U1" && c.auth === "Bearer TOK"),
  JSON.stringify(calls[0]),
);
t("긴 글은 보통 글로, 1,000바이트 안", calls.slice(0, 2).every((c) => Object.keys(c.body.message).join() === "text" && Buffer.byteLength(c.body.message.text) <= 1000));
const pl = calls[2].body.message.attachment.payload;
t(
  "버튼 세 개",
  pl.template_type === "button" &&
    JSON.stringify(pl.buttons.map((b) => [b.type, b.payload ?? b.url])) ===
      '[["postback","TODAY:46"],["postback","YEAR:46"],["web_url","https://sajulab-web.vercel.app/today/46?me"]]',
  JSON.stringify(pl),
);
t("버튼이 여는 페이지가 실제로 있음", (await (await fetch(B + "/today/46?me")).text()).includes("하얀 개"));
const PAIR = "하얀 개와 푸른 닭의 궁합 88점 | [궁합 결과 보내기·하얀 개 보기·푸른 닭 보기]";
t("두 사람 생일이면 궁합", (await post([msg("19960314 19950822")])) === 200 && sent().join(" | ") === PAIR, sent().join(" | "));
t("같은 알림 두 번이면 한 번만", (await post([one])) === 200 && !calls.length);
await post(Array.from({ length: 990 }, () => msg("환불")));
t("그사이 990통이 더 와도 같은 알림에는 또 답하지 않음", (await post([one])) === 200 && !calls.length, sent().join(" | "));
const two = msg("19950505");
await post([two]);
await post(Array.from({ length: 30 }, () => msg("환불")));
t("기억이 1,000개를 넘겨도 방금 온 알림은 잊지 않음", (await post([two])) === 200 && !calls.length, sent().join(" | "));
t("내가 보낸 말은 무시", (await post([msg("19960314", { is_echo: true })])) === 200 && !calls.length);
t("사람에게 한 말은 무시", (await post([msg("몇 시까지 가면 돼요?")])) === 200 && !sent().length);
const pic = (mid) => ({ message: { mid, attachments: [{ type: "ig_reel", payload: { url: "x" } }] } });
t("나누던 대화에 온 사진·릴스", (await post([ev(pic("p1"))])) === 200 && !sent().length);
t("보낸 말을 지웠다는 알림", (await post([ev({ message: { mid: "p3", is_deleted: true } }, "D1")])) === 200 && !calls.length);
t("읽음 알림", (await post([ev({ read: { mid: "z" } })])) === 200 && !calls.length);
t(
  "버튼",
  (await post([ev({ postback: { mid: "b1", title: "오늘 운세 보기", payload: "TODAY:46" } })])) === 200 &&
    calls.length === 2 &&
    /^하얀 개의 오늘 연애운/.test(sent()[0]) &&
    /^\[/.test(sent()[1]),
  sent().join(" | "),
);
t("같은 버튼 알림이 두 번 와도 한 번만", (await post([ev({ postback: { mid: "b1", payload: "TODAY:46" } })])) === 200 && !calls.length, sent().join(" | "));
t("2027년 버튼", (await post([ev({ postback: { mid: "b2", payload: "YEAR:46" } })])) === 200 && sent()[0] === "하얀 개의 2027년 연애운", sent().join(" | "));
t("궁합 메뉴", (await post([ev({ postback: { mid: "b3", payload: "PAIR" } })])) === 200 && /^두 사람 생일을/.test(sent()[0]), sent().join(" | "));
t("스토리 답장", (await post([msg("960314", { reply_to: { story: { id: "s", url: "u" } } })])) === 200 && calls.length === 3);
// ③-2 생일 없이 온 말: 대화의 첫 마디에만 안내가 간다
const ask = () => calls.filter((x) => x.p === "me/conversations").length;
const GUIDE = "안녕하세요, 냥도사예요. 태어난 날로 보는 사주와 오늘의 연애운을 무료로 봐 드려요.";
const HOW = "생일을 8자리로 보내 주세요. 예) 19960314";
/** 한 사람이 차례로 보낸 말마다 무엇이 나갔는지 */
const talk = async (who, ...texts) => {
  const got = [];
  for (const x of texts) {
    await post([].concat(x).map((m) => (typeof m === "string" ? msg(m, {}, who) : ev(m, who))));
    got.push(sent(who).join(" | "));
  }
  return got.join(" → ");
};
const same = (n, got, want) => t(n, got === want, got);
same("첫 마디에 안내, 그다음 말은 사람이 본다", await talk("N1", "안녕하세용", "신기하네요", "저기요?"), `${GUIDE} →  → `);
same("운세를 또 청하면 보내는 법만 짧게", await talk("N1", "사주 봐 주세요", "오늘의 운세"), `${HOW} → ${HOW}`);
same("첫 마디가 «사주 봐 주세요»여도 안내", await talk("N2", "사주 봐 주세요"), GUIDE);
// 두 마디를 잇달아 보내면, 물어볼 때 목록에 이미 둘 다 있다
same("잇달아 보낸 인사에는 안내 한 번", await talk("N12", ["안녕하세요", "릴스 보고 왔어요"], "어떻게 하는 거예요?"), `${GUIDE} → `);
t("궁합 안내와 생일 답장은 묻지 않고 바로", /^두 사람 생일을/.test(await talk("N1", "궁합 봐 주세요")) && !ask() && / \| .* \| \[/.test(await talk("N1", "19960314")) && !ask(), sent().join(" | "));
same("버튼을 누르면 받은 적 있는 안내라도 다시 간다", await talk("N1", { postback: { mid: "b10", payload: "START" } }), GUIDE);
// 사람이 답할 말 뒤에는 무엇이 와도 조용하다. 답장이 나가면 그 말까지 «읽음»이 된다
for (const [i, x] of ["환불해 주세요", "남자친구가 때려요", "협업 제안드립니다", "죽고 싶어요", "가".repeat(201)].entries()) same(`사람이 답할 말과 그다음 말: ${x.slice(0, 9)}`, await talk("H" + i, x, "저기요?", "확인 부탁드려요"), " →  → ");
same("한꺼번에 와도 마찬가지", await talk("H8", ["남자친구가 때려요", "어떻게 해야 해요"]), "");
same("인사 바로 뒤에 와도 안내로 덮지 않는다", await talk("H9", ["안녕하세요", "남자친구가 때려요"]), "");
same("첫 마디가 릴스 공유여도 안내는 한 번", await talk("N10", pic("p2"), "저도 봐 주세요"), `${GUIDE} → `);
same("한꺼번에 와도 한 번", await talk("N11", [pic("p4"), "이거 보고 왔어요"]), GUIDE);
same("«사람에게 물어보기» 뒤의 말도", await talk("N6", { postback: { mid: "b9", payload: "HUMAN" } }, "예약했는데 늦어요"), "궁금한 것을 생일은 빼고 편하게 적어 주세요. 사람이 읽고 답할게요. → ");
// 둘째 말에 «생일을 보내 주세요»가 먼저 나가도, 자동 답인 것과 저장하지 않는 것을 적은 첫 안내는 간다
mode = { slow1: 1 };
t("둘째 말의 답이 먼저 나가도 첫 안내는 간다", (await talk("N14", ["안녕하세요", "사주 봐 주세요"]), await nap(300), sent("N14").join(" | ") === `${HOW} | ${GUIDE}`), sent("N14").join(" | "));
mode = {};
// 첫 마디인지 묻는 사이에 풀이가 나갔으면 «생일을 보내 주세요»는 군말이다
for (const [i, x] of ["안녕하세요", "사주 봐 주세요"].entries())
  t(`«${x}»와 생일이 함께 오면 풀이만 세 통`, /^하얀 개의 날에 태어났어요\. \| .* \| \[/.test(await talk("N3" + i, [x, "19960314"])) && sent().length === 3 && ask() === 1, sent().join(" | "));
same("글도 사진도 아닌 알림이 겹쳐도 첫 안내는 간다", await talk("N15", ["반가워용", { message: { mid: "u1", is_unsupported: true } }]), GUIDE);
t("생일 뒤에 이어진 말에는 안내가 없다", (await talk("N4", ["19960314", "여자예요"])).split(" | ").length === 3, sent().join(" | "));
threads.N5 = ["old"];
mode = { late1: 1 };
log = "";
same("목록에 앞말만 보여도 첫 마디로 알지 않는다", await talk("N5", "저기요?"), "");
t("그때는 기록이 남는다", /IG_DM 대화 목록에 이 말이 없음/.test(log) && !/N5|저기요/.test(log), log);
log = "";
same("목록에 아직 아무 말도 없으면 첫 마디", await talk("N7", "안녕하세요"), GUIDE);
t("그때도 기록이 남는다", /IG_DM 대화 목록에 이 말이 없음/.test(log), log);
// 잇달아 보낸 두 마디의 알림이 거꾸로 와도 첫 말에 안내가 간다
const [m1, m2] = ["안녕하세요", "릴스 보고 왔어요"].map((x) => msg(x, {}, "N13").message);
threads.N13 = [m1.mid, m2.mid];
same("알림이 거꾸로 와도 안내 한 번", await talk("N13", { message: m2 }, { message: m1 }, "신기하네요"), ` → ${GUIDE} → `);
mode = { empty: 1 };
same("목록이 늘 비어 있어도 안내는 한 번", await talk("E1", "안녕하세요", "신기하네요", "저기요?"), `${GUIDE} →  → `);
same("사람이 답할 말 뒤에도 조용하다", await talk("E2", "환불해 주세요", "저기요?"), " → ");
same("사람이 먼저 말을 건 대화에도 끼어들지 않는다", (await post([ev({ sender: { id: "178414" }, recipient: { id: "E3" }, message: { mid: "e3", text: "안녕하세요", is_echo: true } })]), await talk("E3", "네 안녕하세요")), "");
mode = { threadsFail: 1 };
log = "";
same("대화를 못 물어보면 조용히 기록만", await talk("N8", "안녕하세요"), "");
t("그 기록에는 번호만", /IG_DM 인스타 400/.test(log) && !/N8|안녕/.test(log), log);
same("그때도 운세를 청하면 보내는 법", await talk("N8", "사주 봐 주세요"), HOW);
t("그때도 생일에는 답한다", (await talk("N8", "19960314")).split(" | ").length === 3);
mode = { dead: 1 };
await post([msg("오늘의 운세", {}, "N9")]);
await nap(2200);
mode = {};
same("못 보낸 안내는 다시 청하면 간다", await talk("N9", "오늘의 운세"), HOW);
// ③-3 생일을 보낸 사람이 생일을 하나 더 보낸다. 앞 생일의 번호(46)만 서버가 잠깐 기억했다가 궁합 버튼을 붙인다
const ONE = /^푸른 닭의 날에 태어났어요\. \| 푸른 닭의 오늘 연애운 \d\d점 \| \[오늘 연애운 보기·2027년 연애운 보기·자세히 보기\]/.source;
const SOLO = new RegExp(ONE + "$"), NEXT = new RegExp(ONE + " \\| \\[하얀 개와 궁합 보기\\]$");
const next = (n, got) => t(n, NEXT.test(got), got);
await talk("P1", "19960314");
await post([ev({ sender: { id: "178414" }, recipient: { id: "P1" }, message: { mid: "e1", text: "하얀 개의 날에…", is_echo: true } })]); // 내가 보낸 답도 알림으로 돌아온다
next("이어 온 생일에는 그 사람 풀이와 궁합 버튼", await talk("P1", "남친 950822"));
t("그때 인스타에 따로 묻지 않는다", !ask() && calls.length === 4, calls.map((x) => x.p).join());
const press = calls[3].body.message.attachment.payload.buttons[0].payload;
same("그 버튼을 누르면 궁합", await talk("P1", { postback: { mid: "b21", payload: press } }), PAIR);
same("기억이 사라진 뒤에 눌러도", await talk("P6", { postback: { mid: "b22", payload: press } }), PAIR);
next("그 뒤에 온 생일에도 궁합 버튼", await talk("P6", "950822"));
await talk("P2", { postback: { mid: "b20", payload: "TODAY:46" } });
next("어제 받은 버튼을 누른 사람도", await talk("P2", "950822"));
next("또 다른 사람 것도", await talk("P2", "그럼 950822는?"));
t("남의 생일과 섞이지 않는다", SOLO.test(await talk("P3", "950822")), sent().join(" | "));
await talk("P7", ["안녕하세요", "19960314"]); // 첫 마디인지 묻는 사이에 생일이 와도 번호를 잃지 않는다
next("인사와 생일이 함께 와도 기억한다", await talk("P7", "950822"));
const cancel = (mid = "mid" + n) => ({ message: { mid, is_deleted: true } });
await talk("P8", "19960314");
await talk("P8", cancel());
t("보낸 말을 취소하면 번호를 잊는다", SOLO.test(await talk("P8", "950822")), sent().join(" | "));
await talk("P9", "19960314");
await talk("P9", cancel());
same("그 뒤의 딴 말에 안내가 끼어들지 않는다", await talk("P9", "신기하네요"), "");
await talk("P12", "결제 어디서 해요");
await talk("P12", cancel());
same("처음 한 말을 취소하고 인사하면 안내가 간다", await talk("P12", "안녕하세요"), GUIDE);
same("취소 알림이 먼저 오면 뒤에 온 그 말에 답하지 않는다", await talk("P13", cancel("mid" + (n + 1)), "19960314"), " → ");
t("그 번호도 기억하지 않는다", SOLO.test(await talk("P13", "950822")), sent().join(" | "));
await talk("P11", "19960314", "신기하네요");
next("생일 뒤에 딴 말을 해도 번호를 잊지 않는다", await talk("P11", "950822"));
await talk("P14", "19960314", "950822 20100314");
t("만 19세 미만이라 막은 뒤에는 궁합을 먼저 권하지 않는다", SOLO.test(await talk("P14", "950822")), sent().join(" | "));
// 기억한 번호는 궁합 버튼에만 쓴다. 누구 것인지 모르니 «오늘 제 연애운»에 그 번호로 답하지 않는다
await talk("P10", "남친 950822");
same("남의 생일을 먼저 본 사람이 제 운세를 청하면 생일을 묻는다", await talk("P10", "오늘 제 연애운 보고싶어요"), HOW);
await talk("P4", "19960314");
await talk("P5", "19960314");
const crowd = (n) => post(Array.from({ length: n }, (_, i) => msg("환불", {}, `Z${n}-${i}`)));
await crowd(600);
await talk("P5", "19960314");
await crowd(601);
t("오래 조용한 사람부터 잊는다", SOLO.test(await talk("P4", "950822")), sent().join(" | "));
next("요즘 말한 사람은 기억한다", await talk("P5", "950822"));
t("소개팅은 준비 중", (await post([msg("소개팅")])) === 200 && /아직 준비/.test(calls[0]?.body.message.text));
// ④ 여럿이 한꺼번에, 하나는 실패
log = "";
t(
  "셋 중 하나 실패해도 200",
  (await post([msg("19950505", {}, "A"), msg("19960606", {}, "BAD"), msg("19970707", {}, "C")])) === 200,
);
t("셋 다 시도", new Set(calls.map((x) => x.body.recipient.id)).size === 3);
await nap(2200);
t(
  "받을 수 없는 사람에게는 다시 안 보냄",
  sent("BAD").length === 1 && sent("A").length === 3 && sent("C").length === 3,
  sent().join(" | "),
);
t("여럿이 섞여 가도 한 사람 안에서는 차례대로", ["A", "C"].every((x) => /태어났어요.*\|.*의 오늘 연애운.*\|\[/.test(sent(x).join("|"))), sent().join(" | "));
t("실패는 번호만 기록", /IG_DM 인스타 400 \(code 100\/2534014\)/.test(log), log);
t("기록에 생일·아이디 없음", !/1996|0606|BAD|1995/.test(log), log);
// ④-2 인스타가 비틀거릴 때
mode = { fail: [1] };
log = "";
t("잠깐 500 이면", (await post([msg("19960314")])) === 200);
await nap(2200);
t("한 번 더 보내고 나머지도 차례대로", calls.length === 4 && sent()[0] === sent()[1] && /^\[/.test(sent()[3]) && !/IG_DM/.test(log), sent().join(" | ") + log);
mode = { fail: [2] };
log = "";
await post([msg("19960314")]);
await nap(2200);
t("둘째 통이 막혀도 첫 통은 다시 안 보냄", calls.length === 4 && sent()[1] === sent()[2] && sent()[0] !== sent()[1] && !/IG_DM/.test(log), sent().join(" | ") + log);
mode = { fail: [1, 3] };
log = "";
await post([msg("19960314")]);
await nap(4200);
t("다시 보내기는 알림 하나에 한 번뿐", calls.length === 3 && /IG_DM 인스타 500/.test(log), sent().join(" | ") + log);
mode = { dead: 1 };
log = "";
await post([msg("19960314")]);
await nap(2200);
t("계속 500 이면 두 번에서 멈추고 기록", calls.length === 2 && /IG_DM 인스타 500/.test(log), calls.length + log);
mode = { delay: 1500 };
await post([msg("19960314")]);
t("답장을 기다리지 않고 200", post.ms < 700, post.ms);
await nap(5200);
t("그래도 세 통이 차례로 나감", calls.length === 3 && /^\[/.test(sent()[2]), sent().join(" | "));
mode = {};
// ⑤ 값이 없을 때
t("꺼진 상태 웹훅 503", (await post([msg("19960314")], { url: `http://127.0.0.1:${wp2}/api/ig/webhook` })) === 503);
t(
  "꺼진 상태 아침 작업 401",
  (await fetch(`http://127.0.0.1:${wp2}/api/ig/cron`, { headers: { authorization: "Bearer " } })).status === 401,
);
t(
  "꺼진 상태 undefined 로도 401",
  (await fetch(`http://127.0.0.1:${wp2}/api/ig/cron`, { headers: { authorization: "Bearer undefined" } })).status === 401,
);
// ⑥ 아침 작업
const cron = async (h, keep) => {
  calls = [];
  if (!keep) published = [];
  const r = await fetch(B + "/api/ig/cron", { headers: h ?? { authorization: "Bearer cron-secret-123456" } });
  return [r.status, r.status === 401 ? null : await r.json()];
};
t("열쇠 없으면 401", (await cron({}))[0] === 401 && !calls.length);
let [st, j] = await cron();
t("아침 작업 모두 됨", st === 200 && Object.values(j).every((v) => v === "ok"), JSON.stringify([st, j]));
const line = () => calls.map((x) => x.m + " " + x.p);
t(
  "스토리 순서",
  line()
    .filter((x) => !/subscribed|profile/.test(x))
    .join(" | ") ===
    "GET me | POST 178414/media | GET C1 | GET C1 | GET C1 | GET 178414/content_publishing_limit | POST 178414/media_publish",
  line().join(" | "),
);
t(
  "한국 자정부터 센다",
  +new URLSearchParams(calls.find((x) => x.p.endsWith("publishing_limit")).q).get("since") ===
    Date.parse(new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10) + "T00:00:00+09:00") / 1000,
);
t(
  "알림 받기와 메뉴도 한 번씩",
  line().filter((x) => /^POST 178414\/(subscribed_apps|messenger_profile)$/.test(x)).length === 2,
  line().join(" | "),
);
[st, j] = await cron(undefined, true);
t(
  "또 눌러도 스토리는 하루에 하나",
  st === 200 && !calls.some((x) => x.p.endsWith("/media_publish")) && /건너뜀/.test(j.story),
  line().join(" | ") + JSON.stringify(j),
);
mode = { limitFail: 1 };
[st, j] = await cron(undefined, true);
t("몇 번 올렸는지 모르면 올린다", st === 200 && calls.some((x) => x.p.endsWith("/media_publish")), line().join(" | "));
mode = {};
published = [];
[st, j] = await cron();
t(
  "받을 알림",
  /subscribed_fields=messages,messaging_postbacks/.test(
    decodeURIComponent(calls.find((x) => x.p.endsWith("/subscribed_apps"))?.q),
  ),
);
const img = calls.find((x) => x.p.endsWith("/media")).body;
t(
  "스토리 그림 주소",
  img.media_type === "STORIES" && /^https:\/\/sajulab-web\.vercel\.app\/story\/\d\d\.jpg$/.test(img.image_url),
  JSON.stringify(img),
);
const day = Math.floor((Date.now() + 9 * 36e5) / 864e5),
  want = String((day + 2440637) % 60).padStart(2, "0");
t("오늘 그림", img.image_url.endsWith(`/${want}.jpg`), img.image_url + " " + want);
r = await fetch(B + "/story/" + want + ".jpg");
t(
  "그림이 실제로 있음",
  r.status === 200 && r.headers.get("content-type") === "image/jpeg" && (await r.arrayBuffer()).byteLength < 8e6,
);
const prof = calls.find((x) => x.p.endsWith("/messenger_profile")).body;
t(
  "메뉴에 소개팅 없음",
  !JSON.stringify(prof).includes("MEET") &&
    prof.persistent_menu[0].call_to_actions.map((x) => x.payload).join() === "START,PAIR,HUMAN" &&
    prof.ice_breakers[0].call_to_actions.map((x) => x.payload).join() === "START,PAIR",
  JSON.stringify(prof),
);
mode = { menuFail: 1 };
[st, j] = await cron();
t("메뉴가 실패해도 스토리는 올림", st === 502 && j.story === "ok" && /500/.test(j.menu), JSON.stringify(j));
mode = { storyError: 1 };
[st, j] = await cron();
t(
  "그림 준비 실패면 안 올림",
  st === 502 && /ERROR/.test(j.story) && !calls.some((x) => x.p.endsWith("media_publish")),
  JSON.stringify(j),
);
mode = { expired: 1 };
log = "";
[st, j] = await cron();
await nap(100);
t("끝난 토큰은 기록에도 남음", /IG_CRON .*190/.test(log), log);
t("토큰이 끝나면 멈추고 알림", st === 502 && /190/.test(j.account) && calls.length === 1, JSON.stringify(j));
mode = { wrapped: 1 };
[st, j] = await cron();
t(
  "줄바꿈 섞인 토큰",
  calls.every((x) => x.auth === "Bearer TOK"),
  calls[0]?.auth,
);
t("계정 답이 겹으로 싸여 와도 됨", st === 200, JSON.stringify(j));
mode = {};
t(
  "깨진 글도 서버는 살아 있음",
  [200, 400, 500].includes(await post(null, { raw: "{" })) && (await post([msg("19960314")])) === 200 && calls.length === 3,
);
if (process.env.SLOW) {
  mode = { late: 1 };
  log = "";
  await post([msg("19960314")]);
  await nap(14000);
  t("늦게 답해도 같은 글을 두 번 안 보냄", calls.length === 1 && /IG_DM/.test(log), calls.length + log);
  mode = { delay: 9000 };
  log = "";
  await post([msg("19960314")]);
  await nap(29000);
  t("한 통에 9초씩 걸려도 세 통 다 감", calls.length === 3 && !/IG_DM/.test(log), calls.length + log);
  mode = { delay: 3000 };
  let t0 = Date.now();
  log = "";
  [st, j] = await cron();
  let ms = Date.now() - t0;
  t("호출마다 3초여도 60초 안에 올림", ms < 60000 && j.story === "ok", ms + JSON.stringify(j));
  console.log("  호출마다 3초:", (ms / 1000).toFixed(1) + "초", JSON.stringify(j));
  mode = { hang: ["/subscribed_apps", "/messenger_profile"] };
  t0 = Date.now();
  [st, j] = await cron();
  ms = Date.now() - t0;
  t("연결·메뉴가 멈춰도 스토리는 올림", ms < 20000 && j.story === "ok" && j.dm !== "ok", ms + JSON.stringify(j));
  console.log("  연결·메뉴가 멈춤:", (ms / 1000).toFixed(1) + "초", JSON.stringify(j));
  mode = { stuck: 1 };
  t0 = Date.now();
  log = "";
  [st, j] = await cron();
  ms = Date.now() - t0;
  await nap(100);
  t(
    "그림이 끝내 준비 안 되면 60초 전에 멈추고 기록",
    ms < 58000 && /IN_PROGRESS/.test(j.story) && /IG_CRON/.test(log),
    ms + JSON.stringify(j),
  );
  console.log("  그림이 준비 안 됨:", (ms / 1000).toFixed(1) + "초", JSON.stringify(j));
  mode = {};
}
console.log(`가짜 인스타 시험: 통과 ${pass} · 실패 ${fail}`);
web.removeAllListeners("exit");
off.removeAllListeners("exit");
web.kill();
off.kill();
fake.close();
process.exit(fail ? 1 : 0);
