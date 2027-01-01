// P301~P303 — 인스타 DM 자동 답장. 생일을 보내면 사주 풀이, 오늘의 연애운, 버튼이 차례로 나간다.
// 무엇을 답할지는 dm.replyTo 가 정하고, 여기는 확인·중복 거르기·보내기만 한다.
// 받은 글과 생일은 저장하지도 로그에 남기지도 않는다. 서버가 떠 있는 동안만 보낸 사람·메시지의 번호와, 생일에서 나온 동물 번호(60가지 중 하나, 만 19세 미만의 생일이면 y)를 기억한다.
import { createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { SITE } from "@/lib/constants";
import { ig } from "@/lib/ig";
import { replyTo, type Reply } from "@/lib/dm";

export const runtime = "nodejs";
export const maxDuration = 60; // 네 통을 10초씩 + 다시 보내기 한 번 12초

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

// ponytail: 서버가 떠 있는 동안만 가는 기억. 운영에서 재 보니 5분을 쉬면 남아 있고 10분을 쉬면 비었다(2027-01).
// 비면 같은 알림에 두 번 답하거나, 이어 온 생일의 풀이에 궁합 버튼이 안 붙는다.
const seen = new Map<string, string>(); // 답한 알림
const met = new Map<string, string>(); // 말을 나눈 사람 → 그 대화에서 처음 본 동물의 번호, 아직 없으면 ""
function remember(map: Map<string, string>, key: string, value = "") {
  map.delete(key);
  map.set(key, value);
  if (map.size > 1000) map.delete(map.keys().next().value!); // 가장 오래된 것부터 잊는다
}

interface Event {
  sender?: { id?: string };
  recipient?: { id?: string };
  message?: { mid?: string; text?: string; is_echo?: boolean; is_deleted?: boolean; attachments?: unknown[] };
  postback?: { mid?: string; payload?: string };
}

/**
 * 그 사람과의 대화에서 맨 처음 말인가. 사람을 적어 두지 않고 그때그때 인스타에 묻는다. 목록은 새것부터 온다(문서 확인 2027-01).
 * 잇달아 두 마디를 보내도 첫 말 하나만 맞다. 막 시작된 대화라 목록이 비어 있으면 처음으로 본다.
 * 권한이 모자라면 늘 빈 목록이 온다는 신고가 있다(2026-08). 그래도 안내가 말할 때마다 나가지 않게, 서버가 기억하는 사람이면 부르지 않는다.
 */
async function isFirst(id: string, mid?: string) {
  const { data } = await ig(`me/conversations?platform=instagram&user_id=${id}&fields=messages`);
  const mids: unknown[] = data.flatMap((c: { messages: { data: { id: string }[] } }) => c.messages.data.map((m) => m.id));
  if (!mids.includes(mid)) console.error("IG_DM 대화 목록에 이 말이 없음"); // 목록이 늦거나 번호가 다르다. 늘 이러면 이 함수를 고쳐야 한다
  return !mids.length || mids.at(-1) === mid;
}

async function handle(account: string, ev: Event) {
  const { message, postback } = ev;
  const id = ev.sender?.id;
  // 내가 보낸 말에는 답하지 않는다. 사람이 먼저 말을 건 상대라는 것만 기억한다
  if (message?.is_echo) return ev.recipient?.id && remember(met, ev.recipient.id, met.get(ev.recipient.id));
  if (!id) return;
  const mid = message?.mid ?? postback?.mid;
  if (message?.is_deleted) {
    met.delete(id); // 보낸 말을 취소하면 그 사람을 잊는다
    if (mid) remember(seen, mid); // 취소 알림이 먼저 오면 뒤에 온 그 말에 답하지 않는다
    return;
  }
  if (mid) {
    if (seen.has(mid)) return;
    remember(seen, mid);
  }

  const text = message?.text ?? (message?.attachments && "📷"); // 글 없이 온 릴스 공유·사진은 그림말 하나로 친다
  const prev = met.get(id);
  const answer = (first: boolean) => replyTo({ text, payload: postback?.payload }, Date.now(), { site: SITE, meetUrl: process.env.IG_MEET_URL, first, prev });
  let replies = answer(false);
  // 모르는 사람이 첫 마디일 때 답이 달라지는 말(인사, 릴스 공유, «사주 봐 주세요»)을 하면 첫 마디인지 묻는다. 못 물어보면 첫 마디가 아닌 것으로 본다
  const hello = answer(true);
  const ask = prev === undefined && hello[0]?.text !== replies[0]?.text;
  const first = ask && (await isFirst(id, mid).catch((e) => console.error("IG_DM", e.message)));
  // 묻는 사이에 다음 말을 처리했다. 풀이가 나가고 있으면 «생일을 보내 주세요»는 군말이고, 사람이 볼 말이면 안내가 그것을 «읽음»으로 덮는다
  if (ask && met.has(id)) return;
  if (first) replies = hello;
  // 첫 마디가 아니라고 하면 아직 모르는 사람으로 둔다. 잇달아 보낸 두 마디가 거꾸로 오면 첫 마디가 뒤에 오고, 그때 안내가 가야 한다
  // 글도 버튼도 아닌 알림(인스타가 내용을 안 주는 말)으로는 아는 사람이 되지 않는다. 함께 보낸 인사에 안내가 가야 한다
  if ((!ask || first) && (text || postback)) remember(met, id, replies[0]?.prev ?? prev);

  const send = (reply: Reply) =>
    ig(`${account}/messages`, {
      recipient: { id },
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
  // 차례가 바뀌지 않게 하나씩 보낸다. 한 통이 끝내 안 가면 그 뒤는 보내지 않는다.
  // 인스타가 제 쪽 오류(5xx)라고 답하면 알림 하나에 한 번만 다시 보낸다. 답이 늦은 것은 이미 갔을 수 있어 다시 보내지 않는다
  let again = true;
  for (const reply of replies) {
    await send(reply).catch(async (e) => {
      if (!(e.status >= 500) || !again) throw e;
      again = false;
      await new Promise((r) => setTimeout(r, 1500));
      return send(reply);
    });
  }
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
