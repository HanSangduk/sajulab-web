// P301 — 하루 한 번(vercel.json, 한국 아침 7시대): DM 연결과 첫 화면 메뉴를 맞추고 오늘의 스토리를 올린다.
// 인스타는 먼저 말을 거는 DM 을 막는다. 매일 부르는 일은 스토리가 하고, 생일로 답장하면 webhook 이 답한다.
// 처음 켤 때는 Vercel → Settings → Cron Jobs 에서 Run 을 누르면 바로 돈다. 이어서 여러 번 눌러도 스토리는 하루에 하나다.
import { SITE } from "@/lib/constants";
import { ig } from "@/lib/ig";
import { todayPillar } from "@/lib/todayFortune";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response(null, { status: 401 });
  if (!process.env.IG_ACCESS_TOKEN) return new Response("IG_ACCESS_TOKEN 없음", { status: 503 });

  const until = Date.now() + 25_000; // 그 뒤에 부를 셋(상태·횟수·게시)이 10초씩 걸려도 60초 안에 끝난다
  const done: Record<string, string> = {};
  let me = "";
  // 하나가 실패해도 나머지는 한다
  let failed = false;
  const step = async (name: string, run: () => Promise<unknown>) => {
    try {
      const note = await run();
      done[name] = typeof note === "string" ? note : "ok";
    } catch (e) {
      failed = true;
      done[name] = e instanceof Error ? e.message : "실패";
    }
  };

  const end = () => {
    console.log("IG_CRON", JSON.stringify(done));
    return Response.json(done, { status: failed ? 502 : 200 });
  };

  await step("account", async () => {
    const a = await ig("me?fields=user_id");
    me = a.user_id ?? a.data?.[0]?.user_id; // 문서의 예시는 data 로 한 겹 싸여 있다
    if (!me) throw new Error("계정 번호를 못 받음");
  });
  if (!me) return end();

  const dm = step("dm", () => ig(`${me}/subscribed_apps?subscribed_fields=messages,messaging_postbacks`, {}));

  const start = { title: "내 사주와 오늘 연애운 보기", payload: "START" };
  const pair = { title: "두 사람 궁합 보기", payload: "PAIR" };
  const meet = process.env.IG_MEET_URL ? [{ title: "사주 소개팅 보기", payload: "MEET" }] : [];
  const menu = step("menu", () =>
    ig(`${me}/messenger_profile`, {
      platform: "instagram",
      ice_breakers: [
        { call_to_actions: [start, pair, ...meet].map((x) => ({ question: x.title, payload: x.payload })), locale: "default" },
      ],
      persistent_menu: [
        {
          locale: "default",
          call_to_actions: [start, pair, ...meet, { title: "사람에게 물어보기", payload: "HUMAN" }].map((x) => ({
            type: "postback",
            ...x,
          })),
        },
      ],
    }),
  );

  const story = step("story", async () => {
    const n = String(todayPillar(Date.now())).padStart(2, "0");
    const { id } = await ig(`${me}/media`, { media_type: "STORIES", image_url: `${SITE}/story/${n}.jpg` });
    for (;;) {
      const { status_code } = await ig(`${id}?fields=status_code`);
      if (status_code === "FINISHED") break;
      if (status_code !== "IN_PROGRESS" || Date.now() > until) throw new Error(`스토리 준비 ${status_code}`);
      await new Promise((r) => setTimeout(r, 2000));
    }
    // 오늘 API 로 올린 것이 있으면 건너뛴다(손으로 올린 것은 세지 않는다). 확인이 안 되면 올린다 — 빠지는 것보다 두 번이 낫다
    const midnight = Math.floor((Date.now() + 9 * 36e5) / 864e5) * 86400 - 9 * 3600;
    const used = await ig(`${me}/content_publishing_limit?fields=quota_usage&since=${midnight}`).catch(() => null);
    if (used?.data?.[0]?.quota_usage > 0) return "오늘 이미 올려서 건너뜀";
    await ig(`${me}/media_publish`, { creation_id: id });
  });

  await Promise.all([dm, menu, story]);
  return end();
}
