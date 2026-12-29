// P301 — 인스타 DM 자동 답장. 생일을 보내면 태어난 날의 동물과 오늘의 연애운이 나간다.
// 무엇을 답할지는 todayFortune.replyTo 가 정하고, 여기는 확인·중복 거르기·보내기만 한다.
// 받은 글과 생일은 저장하지도 로그에 남기지도 않는다.
import { createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { SITE } from "@/lib/constants";
import { ig } from "@/lib/ig";
import { replyTo } from "@/lib/todayFortune";

export const runtime = "nodejs";
export const maxDuration = 30; // 보내기 10초 + 다시 보내기 10초

// 메타에 주소를 등록할 때 한 번 맞춰 보는 낱말이라 비밀이 아니다. 진짜 확인은 POST 의 서명이 한다.
const VERIFY_TOKEN = "dugeunsaju";

export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  if (q.get("hub.mode") !== "subscribe" || q.get("hub.verify_token") !== VERIFY_TOKEN) {
    return new Response(null, { status: 403 });
  }
  return new Response(q.get("hub.challenge") ?? "");
}

/** 앱 시크릿은 인스타 앱용과 메타 앱용 둘이 있다. 어느 쪽으로 서명하는지 문서가 갈려서 쉼표로 둘 다 받는다. */
function signed(raw: Buffer, header: string | null) {
  return (process.env.IG_APP_SECRET ?? "").split(",").some((secret) => {
    if (!secret.trim()) return false;
    const want = Buffer.from(`sha256=${createHmac("sha256", secret.trim()).update(raw).digest("hex")}`);
    const got = Buffer.from(header ?? "");
    return want.length === got.length && timingSafeEqual(want, got);
  });
}

// ponytail: 같은 알림이 두 번 와도 한 번만 답하는 기억. 서버가 새로 뜨면 비워진다(그때는 답이 두 번 갈 수 있다).
const seen = new Set<string>();

interface Event {
  sender?: { id?: string };
  message?: { mid?: string; text?: string; is_echo?: boolean; quick_reply?: { payload?: string } };
  postback?: { mid?: string; payload?: string };
}

async function handle(account: string, ev: Event) {
  const { message, postback } = ev;
  if (!ev.sender?.id || message?.is_echo) return; // 내가 보낸 말은 건너뛴다
  const mid = message?.mid ?? postback?.mid;
  if (mid) {
    if (seen.has(mid)) return;
    if (seen.size > 1000) seen.clear();
    seen.add(mid);
  }

  const reply = replyTo(
    { text: message?.text, payload: postback?.payload ?? message?.quick_reply?.payload },
    Date.now(),
    { site: SITE, meetUrl: process.env.IG_MEET_URL },
  );
  if (!reply) return;

  const send = () =>
    ig(`${account}/messages`, {
      recipient: { id: ev.sender?.id },
      message: reply.buttons
        ? {
            attachment: {
              type: "template",
              payload: {
                template_type: "button",
                text: reply.text,
                buttons: reply.buttons.map((b) => ({ type: "url" in b ? "web_url" : "postback", ...b })),
              },
            },
          }
        : { text: reply.text },
    });
  // 인스타가 제 쪽 오류(5xx)라고 답하면 한 번만 다시 보낸다. 답이 늦은 것은 이미 갔을 수 있어 다시 보내지 않는다
  await send().catch(async (e) => {
    if (!(e.status >= 500)) throw e;
    await new Promise((r) => setTimeout(r, 1500));
    return send();
  });
}

export async function POST(req: Request) {
  if (!process.env.IG_APP_SECRET || !process.env.IG_ACCESS_TOKEN) return new Response(null, { status: 503 });
  const raw = Buffer.from(await req.arrayBuffer());
  if (!signed(raw, req.headers.get("x-hub-signature-256"))) return new Response(null, { status: 401 });

  const body: { entry?: { id: string; messaging?: Event[] }[] } = JSON.parse(raw.toString("utf8"));
  const jobs = (body.entry ?? []).flatMap((e) => (e.messaging ?? []).map((ev) => handle(e.id, ev)));
  // 답장을 기다리지 않고 바로 200 을 준다. 늦거나 실패를 돌려주면 메타가 같은 알림을 36시간 동안 되풀이해 보낸다.
  after(
    Promise.allSettled(jobs).then((all) => {
      for (const r of all) {
        if (r.status === "rejected") console.error("IG_DM", r.reason instanceof Error ? r.reason.message : "실패");
      }
    }),
  );
  return new Response("ok");
}
