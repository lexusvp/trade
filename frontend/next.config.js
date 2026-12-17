/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  outputFileTracingIncludes: { "/api/images/**/*": ["./media/*.jpg"] },
  async rewrites() {
    const { backendOrigin } = await import("./lib/backend-origin.mjs");
    const { origin } = backendOrigin();
    return { beforeFiles: [
      { source: "/api/v1/:path*", destination: origin + "/api/v1/:path*" },
    ], afterFiles: [], fallback: [] };
  },
};
