import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Host sandbox blocks the loopback socket Turbopack uses for loader
    // child processes (ECONNREFUSED). Worker threads stay in-process.
    // On Node 24.13.1+ Next.js falls back to child processes automatically.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  cacheComponents: true,
  partialPrefetching: true,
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
