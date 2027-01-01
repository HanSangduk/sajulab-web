// P-web — 연애 오행 인스타 스토리 카드 (1080×1920) next/og PNG. 유형별 정적 → 강캐시.
// 텍스트 전부 정적이라 glyph 서브셋 안전. /love share-image 패턴 차용.
import { ImageResponse } from "next/og";
import { HOST } from "@/lib/constants";
import { OHANG, isElement } from "@/lib/ohang";
import { loadNotoKR } from "@/lib/ogFont";

export const runtime = "nodejs";
const W = 1080;
const H = 1920;
const CACHE = "public, max-age=86400, s-maxage=2592000";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ type: string }> },
) {
  const { type } = await params;
  if (!isElement(type)) return fallback();
  const T = OHANG[type];

  const glyphs =
    "두근사주 연애 오행 판독 카톡에서 이런 사람 설렘 발화점 잘 맞는 결 조심할 너는 어느 결이야 답장 5개면 나옴 나는 % · — ?0123456789 /ohang byDecova " +
    `${HOST}${T.hanja}${T.name}${T.def}${T.habits.join("")}${OHANG[T.good].hanja}${OHANG[T.good].name}${OHANG[T.warn].hanja}${OHANG[T.warn].name}`;
  const [bold, regular] = await Promise.all([loadNotoKR(glyphs, 800), loadNotoKR(glyphs, 400)]);
  if (!bold && !regular) return fallback();
  const fonts = [
    ...(bold ? [{ name: "NotoKR", data: bold, weight: 800 as const, style: "normal" as const }] : []),
    ...(regular ? [{ name: "NotoKR", data: regular, weight: 400 as const, style: "normal" as const }] : []),
  ];

  const gold = "#D9B36A";
  const goldSoft = "#F0D49A";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(165deg, #241428 0%, #140B1C 52%, #0A0812 100%)",
          padding: 44,
          fontFamily: "NotoKR",
        }}
      >
        {/* 외곽 프레임 */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            border: `3px solid ${gold}66`,
            borderRadius: 42,
            padding: 26,
          }}
        >
          {/* 내부 프레임 */}
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              border: `1.5px solid ${gold}33`,
              borderRadius: 28,
              padding: "84px 64px 72px",
            }}
          >
            <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: 14, color: gold }}>
              두근사주 · 연애 오행 판독
            </span>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 300, fontWeight: 800, color: T.accent, lineHeight: 1 }}>
                {T.hanja}
              </span>
              <span style={{ fontSize: 78, fontWeight: 800, color: "#FFFFFF", marginTop: 40 }}>
                나는 {T.name}
              </span>
              <span style={{ fontSize: 38, color: "#E7D9EC", marginTop: 26 }}>— {T.def} —</span>

              {/* 설렘 발화점 */}
              <div style={{ display: "flex", flexDirection: "column", width: 620, marginTop: 64 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                  <span style={{ fontSize: 30, color: "#B9A9C9", letterSpacing: 6 }}>설렘 발화점</span>
                  <span style={{ fontSize: 44, fontWeight: 800, color: goldSoft }}>{T.gauge}%</span>
                </div>
                <div style={{ display: "flex", width: 620, height: 16, borderRadius: 8, background: "#FFFFFF1A", marginTop: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      width: (620 * T.gauge) / 100,
                      height: 16,
                      borderRadius: 8,
                      background: `linear-gradient(90deg, ${gold}, ${T.accent})`,
                    }}
                  />
                </div>
              </div>

              {/* 습관 */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: 780,
                  marginTop: 66,
                  padding: "42px 46px",
                  borderRadius: 34,
                  border: `1.5px solid ${T.accent}55`,
                  background: `${T.accent}14`,
                }}
              >
                <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: 10, color: gold }}>
                  카톡에서 이런 사람
                </span>
                {T.habits.map((h) => (
                  <span key={h} style={{ fontSize: 31, color: "#F2EBF7", marginTop: 24, lineHeight: 1.5 }}>
                    {h}
                  </span>
                ))}
              </div>

              {/* 궁합 */}
              <div style={{ display: "flex", gap: 22, marginTop: 46 }}>
                <span style={{ fontSize: 31, color: "#BFE3CF", display: "flex" }}>
                  잘 맞는 결 · {OHANG[T.good].hanja} {OHANG[T.good].name}
                </span>
                <span style={{ fontSize: 31, color: "#F2C3BB", display: "flex" }}>
                  조심할 결 · {OHANG[T.warn].hanja} {OHANG[T.warn].name}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: 40, fontWeight: 800, color: "#FFFFFF" }}>
                너는 어느 결이야?
              </span>
              <span style={{ fontSize: 32, color: goldSoft, marginTop: 16 }}>
                {`답장 5개면 나옴 · ${HOST}/ohang`}
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts: fonts.length ? fonts : undefined, headers: { "Cache-Control": CACHE } },
  );
}

function fallback() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(165deg, #241428 0%, #0A0812 100%)",
          color: "#F0D49A",
          fontSize: 44,
          fontWeight: 700,
        }}
      >
        {`Dugeun Saju · ${HOST}/ohang`}
      </div>
    ),
    { width: W, height: H, headers: { "Cache-Control": CACHE } },
  );
}
