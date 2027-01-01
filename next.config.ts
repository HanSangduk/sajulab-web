import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 2027-01 (P302·P303): 앱 서버가 닫혀 결과가 나오지 않는 길과, 앱 설치를 권하는 초대·궁합 카드를 /today 로 보낸다. 서버를 다시 열면 이 묶음을 지우고, 화면의 앱 단추를 뺀 P303 커밋도 되돌린다.
  // 앱이 공유한 타입 카드(/t/화진)는 서버 없이도 나오므로 그대로 둔다.
  async redirects() {
    return ["/t", "/love", "/love/:code*", "/r/:code*", "/c/:id*"].map((source) => ({ source, destination: "/today", permanent: false }));
  },
  // 향후 api.sajulab.ai 프록시 필요 시
  // async rewrites() {
  //   return [
  //     { source: '/api/:path*', destination: 'https://api.sajulab.ai/:path*' },
  //   ];
  // },
};

export default nextConfig;
