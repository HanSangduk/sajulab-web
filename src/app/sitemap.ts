// P302 — 검색에 보일 페이지 목록. 네이버 서치어드바이저와 구글 서치콘솔에 /sitemap.xml 을 낸다.
import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/today", "/ohang", ...Array.from({ length: 60 }, (_, n) => `/today/${n}`)].map((path) => ({ url: SITE + path }));
}
