import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "image.tmdb.org",
      pathname: "/**",
    },
    {
      protocol: "https",
      hostname: "www.themoviedb.org",
      pathname: "/assets/**",
    },
  ],
  qualities: [100, 75],
},


  /* config options here */
  experimental: {
    agentFeedback: true,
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
