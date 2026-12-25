import type { NextConfig } from "next";
import { CSP_REPORT_ONLY } from "./src/lib/csp";
import { androidReleaseManifest } from "./src/data/manifest";
import { LEGACY_HOSTS, SITE_URL } from "./src/lib/siteUrl";

// Every APK file name the site has ever linked under /downloads, plus the current one.
const apkUrl = androidReleaseManifest.apkUrl;
const currentApkFile = apkUrl?.split("/").pop() ?? "";
const downloadFiles = [
  "MyLaws-1.1.0-preview-debug.apk",
  "MyLaws-1.1.1-preview-debug.apk",
  "MyLaws-1.2.0-preview-debug.apk",
  "MyLaws-1.2.1-release.apk",
  ...(currentApkFile.endsWith(".apk") ? [currentApkFile] : []),
].filter((f, i, all) => all.indexOf(f) === i);
// No published APK (apkUrl null): no download redirects rather than a broken one.

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Inline the (small, ~18 kB) global CSS into the HTML so it does not block first paint on slow phones.
  experimental: { inlineCss: true },
  // Server code reads the corpus with fs at runtime (src/data/legal.generated.ts), and the dense retrieval
  // index too (src/lib/hybridRetrieval.ts; optional, without it retrieval is BM25 + subword). Ship them
  // with every server function.
  outputFileTracingIncludes: {
    '/**': [
      './src/data/corpus/provisions.json',
      './src/data/corpus/acts.json',
      './src/data/corpus/procedures.json',
      './src/data/corpus/version.json',
    ],
    '/api/answer': ['./src/data/corpus/semantic_index.json'],
    '/api/translate': ['./src/data/corpus/semantic_index.json'],
  },
  redirects: async () => [
    // Pages on the old *.vercel.app alias go to www.mylaws.app. /api stays: app versions up to 1.2.2
    // call it there, and the app's HTTP client does not follow a redirect for a POST.
    ...LEGACY_HOSTS.map((host) => ({
      source: "/:path((?!api(?:/|$)).*)",
      has: [{ type: "host" as const, value: host }],
      destination: `${SITE_URL}/:path`,
      permanent: true,
    })),
    {
      source: "/application",
      destination: "/download",
      permanent: true,
    },
    // The APK is a GitHub Release asset; old /downloads links go to the current build (from the manifest).
    ...(apkUrl ? downloadFiles : []).map((file) => ({
      source: `/downloads/${file}`,
      destination: apkUrl!,
      permanent: false,
    })),
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        // The microphone is for Agent Mode on /ask; the browser still asks the person first.
        { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
        { key: "Content-Security-Policy-Report-Only", value: CSP_REPORT_ONLY },
        { key: "Reporting-Endpoints", value: "csp=\"/api/csp-report\"" },
      ],
    },
    {
      // The service worker must be re-checked on every visit so a new version is picked up at once.
      source: "/sw.js",
      headers: [
        { key: "Cache-Control", value: "no-cache, max-age=0, must-revalidate" },
        { key: "Content-Type", value: "application/javascript; charset=utf-8" },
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
