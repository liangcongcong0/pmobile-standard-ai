import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  images: {
    unoptimized: true, // 关闭图片优化（避免 APP 内置浏览器兼容问题）
  },

  // 如果部署在子路径下（如 https://yourdomain.com/assistant），取消下面注释
  // basePath: "/assistant",

  // 使用相对路径引用静态资源（支持任意路径部署）
  assetPrefix: "./",
  // 开发环境下允许的跨域来源（允许所有地址访问）
  allowedDevOrigins: ['*'],

  // 静态导出模式（生成 HTML 文件）
  output: "export",

  // 构建时忽略 ESLint 和 TypeScript 错误
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
