import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  env: {
    // Local QA of the Christmas tree against the Firebase emulators:
    //   NEXT_PUBLIC_FIREBASE_EMULATORS=1 npm run build
    // Always inlined, so the emulator code is dropped from normal builds.
    FIREBASE_EMULATORS: process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1" ? "1" : "0",
  },
};

export default nextConfig;
