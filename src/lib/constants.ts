// P281 — 사이트/스토어 링크 단일 출처. 커스텀 도메인 전환 시 NEXT_PUBLIC_SITE_URL 한 줄로.
// 손으로 적는 값이라 https:// 를 빼먹거나 뒤에 /today 가 붙어도 도메인만 골라 쓴다(DM 단추는 https 주소만 받는다).
export const HOST =
  process.env.NEXT_PUBLIC_SITE_URL?.match(/[^\s/:"'?#.,;()<>]+(?:\.[^\s/:"'?#.,;()<>]+)+/)?.[0].toLowerCase() ?? "sajulab-web.vercel.app";
export const SITE = `https://${HOST}`;
export const PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.han.sajulab";
