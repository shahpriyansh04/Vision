/** @type {import('next').NextConfig} */
const nextConfig = {
  // Links on the landing page that point at something the app already has
  async redirects() {
    return [
      { source: "/signup", destination: "/register", permanent: false },
      { source: "/demo", destination: "/test?sample=1", permanent: false },
      { source: "/features", destination: "/#features", permanent: false },
    ];
  },
};

module.exports = nextConfig;
