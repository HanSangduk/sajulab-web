// P301 — 웹훅과 아침 작업을 가짜 인스타 서버에 물려 본다. 진짜 인스타는 부르지 않는다.
//   npm run build && node scripts/ig-e2e.mjs          (40초쯤)
//   npm run build && SLOW=1 node scripts/ig-e2e.mjs   (늦은 답·멈춘 답까지, 2분쯤)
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
  published = [];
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
    if (p === "me") return out(200, mode.wrapped ? { data: [{ user_id: "178414" }] } : { user_id: "178414", id: "9" });
    if (p.endsWith("/messages") && mode.late) await nap(10600); // 받아 놓고 늦게 답한다
    if (p.endsWith("/messages")) {
      if (mode.dead || (mode.flaky && tries++ === 0)) return out(500, { error: { code: 2, message: "temporarily unavailable" } });
    }
    if (p.endsWith("/messages"))
      return body.recipient.id === "BAD"
        ? out(400, { error: { code: 100, error_subcode: 2534014, message: "no user" } })
        : out(200, { recipient_id: body.recipient.id, message_id: "m" });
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
t("둘째 시크릿도 받음", (await post([msg("19960314")], { key: "meta-secret" })) === 200 && calls.length === 1);
// ③ 생일
const one = msg("19960314");
t("생일 → 200", (await post([one])) === 200);
t("한 번 보냄", calls.length === 1, calls.length);
const c = calls[0];
t(
  "주소·상대·열쇠",
  c.m === "POST" && c.p === "178414/messages" && c.body.recipient.id === "U1" && c.auth === "Bearer TOK",
  JSON.stringify(c),
);
const pl = c.body.message.attachment?.payload;
t(
  "버튼 두 개",
  pl?.template_type === "button" &&
    pl.buttons.length === 2 &&
    pl.buttons[0].type === "postback" &&
    pl.buttons[0].payload === "TODAY:46" &&
    pl.buttons[1].type === "web_url" &&
    /\/today$/.test(pl.buttons[1].url),
  JSON.stringify(pl),
);
t("답 글", /하얀 개의 날에 태어났어요/.test(pl.text) && /오늘 연애운 \d\d점/.test(pl.text));
t("같은 알림 두 번이면 한 번만", (await post([one])) === 200 && !calls.length);
t("내가 보낸 말은 무시", (await post([msg("19960314", { is_echo: true })])) === 200 && !calls.length);
t("사람에게 한 말은 무시", (await post([msg("몇 시까지 가면 돼요?")])) === 200 && !calls.length);
t(
  "사진만 온 것",
  (await post([ev({ message: { mid: "p1", attachments: [{ type: "image", payload: { url: "x" } }] } })])) === 200 &&
    !calls.length,
);
t("읽음 알림", (await post([ev({ read: { mid: "z" } })])) === 200 && !calls.length);
t(
  "버튼",
  (await post([ev({ postback: { mid: "b1", title: "오늘 운세 보기", payload: "TODAY:46" } })])) === 200 &&
    /^하얀 개의 오늘 연애운/.test(calls[0]?.body.message.attachment.payload.text),
);
t(
  "빠른 답장 단추",
  (await post([msg("오늘 연애운 보기", { quick_reply: { payload: "START" } })])) === 200 &&
    /생일을 8자리로/.test(calls[0]?.body.message.text),
);
t("스토리 답장", (await post([msg("960314", { reply_to: { story: { id: "s", url: "u" } } })])) === 200 && calls.length === 1);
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
  calls.filter((x) => x.body.recipient.id === "BAD").length === 1 && calls.length === 3,
  calls.length,
);
t("실패는 번호만 기록", /IG_DM 인스타 400 \(code 100\/2534014\)/.test(log), log);
t("기록에 생일·아이디 없음", !/1996|0606|BAD|1995/.test(log), log);
// ④-2 인스타가 비틀거릴 때
mode = { flaky: 1 };
tries = 0;
log = "";
t("잠깐 500 이면", (await post([msg("19960314")])) === 200);
await nap(2200);
t("한 번 더 보내서 닿음", calls.length === 2 && !/IG_DM/.test(log), calls.length + log);
mode = { dead: 1 };
log = "";
await post([msg("19960314")]);
await nap(2200);
t("계속 500 이면 두 번에서 멈추고 기록", calls.length === 2 && /IG_DM 인스타 500/.test(log), calls.length + log);
mode = { delay: 1500 };
await post([msg("19960314")]);
t("답장을 기다리지 않고 200", post.ms < 700, post.ms);
await nap(1700);
t("그래도 답장은 나감", calls.length === 1, calls.length);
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
    prof.persistent_menu[0].call_to_actions.length === 2 &&
    prof.ice_breakers[0].call_to_actions.length === 1,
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
  [200, 400, 500].includes(await post(null, { raw: "{" })) && (await post([msg("19960314")])) === 200 && calls.length === 1,
);
if (process.env.SLOW) {
  mode = { late: 1 };
  log = "";
  await post([msg("19960314")]);
  await nap(14000);
  t("늦게 답해도 같은 글을 두 번 안 보냄", calls.length === 1 && /IG_DM/.test(log), calls.length + log);
  mode = {};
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
