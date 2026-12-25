import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old URLs from earlier versions of the site.
  async redirects() {
    return [
      { source: "/about", destination: "/", permanent: true },
      { source: "/cv", destination: "/", permanent: true },
      { source: "/mission", destination: "/", permanent: true },
      { source: "/contact", destination: "/", permanent: true },
      { source: "/portfolio", destination: "/#projects", permanent: false },
      { source: "/portfolio/notiva", destination: "/projects/notiva", permanent: false },
      { source: "/portfolio/multroid-robotics", destination: "/projects/multroid-robotics", permanent: false },
      { source: "/portfolio/:slug", destination: "/#projects", permanent: false },
    ];
  },
};

export default nextConfig;
