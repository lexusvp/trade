/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  async rewrites() {
    const { backendOrigin, aiBackendOrigin } = await import("./lib/backend-origin.mjs");
    const { origin, configured } = backendOrigin();
    const aiOrigin = aiBackendOrigin();
    const beforeFiles = [];
    if (aiOrigin !== origin) {
      beforeFiles.push({
        source: "/api/v1/ai/:path*",
        destination: aiOrigin + "/api/v1/ai/:path*",
      });
    }
    beforeFiles.push({ source: "/api/v1/:path*", destination: origin + "/api/v1/:path*" });
    if (configured) {
      beforeFiles.push({
        source: "/api/market/collection",
        destination: origin + "/api/v1/market/collection",
      });
    }
    return { beforeFiles, afterFiles: [], fallback: [] };
  },
};
