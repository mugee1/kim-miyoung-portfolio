import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: { qualities: [75, 90] }, // 케이스 화면은 글자가 작아 90으로
};

export default nextConfig;
