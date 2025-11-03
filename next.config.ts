import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  images: {
    unoptimized: true, // 关闭图片优化（避免 APP 内置浏览器兼容问题）
  },
  // 如果部署在子路径下（如 https://yourdomain.com/assistant），取消下面注释
  // basePath: "/assistant",
  
  // 开启独立输出模式（适合 Docker 或服务器部署）
  output: "standalone",
};

export default nextConfig;
