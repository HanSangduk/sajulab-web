// P301 — 인스타그램 API 를 부르는 한 곳. 서버 전용.
// 문서 확인 2026-12: Instagram API with Instagram Login, v27.0.
const GRAPH = process.env.IG_GRAPH_URL ?? "https://graph.instagram.com/v27.0";

/** body 가 있으면 POST. 실패하면 던진다 — 메시지에는 번호만 담고 상대 아이디나 글은 담지 않는다. */
export async function ig(path: string, body?: object) {
  const res = await fetch(`${GRAPH}/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      // 붙여 넣다 섞인 줄바꿈을 지운다. 그대로 두면 토큰이 통째로 든 오류 글이 기록에 남는다
      Authorization: `Bearer ${process.env.IG_ACCESS_TOKEN?.replace(/\s/g, "")}`,
      "Content-Type": "application/json",
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = json?.error;
    throw Object.assign(new Error(`인스타 ${res.status} (code ${e?.code ?? "?"}/${e?.error_subcode ?? "-"})`), { status: res.status });
  }
  return json;
}
