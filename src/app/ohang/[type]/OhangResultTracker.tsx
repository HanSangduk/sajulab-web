"use client";

// P-web — 결과 뷰 계측(공유 유입 포함 측정 위해 결과 페이지에서 직접).
import { useEffect } from "react";
import { track } from "@/lib/track";

export default function OhangResultTracker({ type }: { type: string }) {
  useEffect(() => {
    track("ohang_result_view", { type });
  }, [type]);
  return null;
}
