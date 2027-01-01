import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 2027-01 (P302): 앱 서버가 닫혀 생일 계산과 결과가 나오지 않는 두 길을 /today 로 보낸다. 서버를 다시 열면 이 묶음을 지운다.
  // 앱이 공유한 타입 카드(/t/화진)는 서버 없이도 나오므로 그대로 둔다.
  async redirects() {
    return ["/t", "/love", "/love/:code*"].map((source) => ({ source, destination: "/today", permanent: false }));
  },
  // 향후 api.sajulab.ai 프록시 필요 시
  // async rewrites() {
  //   return [
  //     { source: '/api/:path*', destination: 'https://api.sajulab.ai/:path*' },
  //   ];
  // },
};

export default nextConfig;
