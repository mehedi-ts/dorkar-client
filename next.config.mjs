function resolveBackendOrigin() {
  const raw =
    process.env.BACKEND_ORIGIN ||
    process.env.API_PROXY_TARGET ||
    "http://localhost:5000";
  return raw.replace(/\/api\/v1\/?$/i, "").replace(/\/+$/, "");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  async rewrites() {
    const backendOrigin = resolveBackendOrigin();
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
