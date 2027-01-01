// P301·P302 — 미리 찍어 두는 그림. 맥 + 크롬 + Pretendard 필요.
//   node --experimental-strip-types scripts/make-images.mjs story [번호 …]   아침 스토리 public/story/00.jpg … 59.jpg
//   node --experimental-strip-types scripts/make-images.mjs card  [번호 …]   공유 미리보기 public/card/00.jpg … 59.jpg
// 서버에서 그리지 않는다: 볼 때마다 드는 비용이 없고, 글꼴을 못 불러와 깨진 그림이 나갈 일이 없다. 인스타는 JPEG 만 받는다.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SAJU } from "../src/lib/saju60.ts";
import { nickname, zodiacOf } from "../src/lib/todayFortune.ts";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const COLORS = ["#5B9E6F", "#E85A4F", "#D4A843", "#B8C4D0", "#5BA8C8"]; // 목화토금수 — sajuType.ts 의 오행 색
const [kind, ...pick] = process.argv.slice(2);
const [size, more] = { story: ["1080,1920", zodiacOf], card: ["1200,630", (p) => ({ hook: `“${SAJU[p].hook}”` })] }[kind];
const page = new URL(`${kind}.html`, import.meta.url);
const out = fileURLToPath(new URL(`../public/${kind}/`, import.meta.url));
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "img-"));

for (const p of pick.length ? pick.map(Number) : SAJU.keys()) {
  page.hash = encodeURIComponent(JSON.stringify({ day: nickname(p), color: COLORS[(p % 10) >> 1], ...more(p) }));
  const png = join(tmp, "s.png");
  execFileSync(CHROME, ["--headless=new", "--hide-scrollbars", `--window-size=${size}`, "--force-device-scale-factor=1",
    `--user-data-dir=${join(tmp, "profile")}`, `--screenshot=${png}`, page.href], { stdio: "ignore" });
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "82", png, "--out", join(out, `${String(p).padStart(2, "0")}.jpg`)], { stdio: "ignore" });
}
rmSync(tmp, { recursive: true });
