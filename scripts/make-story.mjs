// P301 — 아침 스토리 그림 60장(일주마다 한 장)을 public/story/00.jpg … 59.jpg 로 만든다. 맥 + 크롬 + Pretendard 필요.
//   node --experimental-strip-types scripts/make-story.mjs [번호 …]
// 서버에서 그리지 않고 미리 만들어 둔다: 인스타는 JPEG 만 받고, 글꼴을 못 불러와 깨진 그림이 올라갈 일이 없다.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { nickname, zodiacOf } from "../src/lib/todayFortune.ts";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const COLORS = ["#5B9E6F", "#E85A4F", "#D4A843", "#B8C4D0", "#5BA8C8"]; // 목화토금수 — sajuType.ts 의 오행 색
const page = new URL("story.html", import.meta.url);
const out = fileURLToPath(new URL("../public/story/", import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), "story-"));

const list = process.argv.slice(2).map(Number);
for (const p of list.length ? list : Array.from({ length: 60 }, (_, i) => i)) {
  page.hash = encodeURIComponent(JSON.stringify({ day: nickname(p), color: COLORS[(p % 10) >> 1], ...zodiacOf(p) }));
  const png = join(tmp, "s.png");
  execFileSync(CHROME, ["--headless=new", "--hide-scrollbars", "--window-size=1080,1920", "--force-device-scale-factor=1",
    `--user-data-dir=${join(tmp, "profile")}`, `--screenshot=${png}`, page.href], { stdio: "ignore" });
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "82", png, "--out", join(out, `${String(p).padStart(2, "0")}.jpg`)], { stdio: "ignore" });
}
rmSync(tmp, { recursive: true });
