import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Media, images and music never change under the same name, so browsers may keep them.
  // Rename a file when you replace it.
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];
    return [
      { source: "/media/:path*", headers: cache },
      { source: "/assets/:path*", headers: cache },
    ];
  },
};

export default nextConfig;
