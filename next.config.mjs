import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  outputFileTracingRoot: projectRoot,
  serverExternalPackages: ["@aikidosec/firewall", "pptx-automizer"],
  outputFileTracingIncludes: {
    "/api/export/pptx": ["./templates/pptx/base.pptx"],
  },
  async headers() {
    return [
      {
        source: "/artwork/:file([a-z-]+\\.[a-f0-9]{12}\\.webp)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
