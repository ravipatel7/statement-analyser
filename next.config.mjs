/** @type {import('next').NextConfig} */
const nextConfig = {
  // Let Node.js natively resolve pdfjs dependency if needed
  serverExternalPackages: ['pdfjs-dist'],

  // Silence Turbopack's warning about empty turbopack config
  turbopack: {},
};

export default nextConfig;
