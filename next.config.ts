import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The dense retrieval index is read with fs at runtime (src/lib/hybridRetrieval.ts): ship it with the
  // API functions that retrieve. It is optional; without it retrieval falls back to BM25 + subword.
  outputFileTracingIncludes: {
    '/api/answer': ['./src/data/corpus/semantic_index.json'],
    '/api/translate': ['./src/data/corpus/semantic_index.json'],
  },
  redirects: async () => [
    {
      source: "/application",
      destination: "/download",
      permanent: true,
    },
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
    {
      // Personal/dynamic APIs are never cached. /api/sources serves the immutable, versioned corpus
      // and sets its own CDN-friendly Cache-Control + ETag.
      source: "/api/:path((?!sources).*)",
      headers: [
        { key: "Cache-Control", value: "no-store, max-age=0" },
      ],
    },
  ],
};

export default nextConfig;
