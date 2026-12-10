/** @type {import('next').NextConfig} */
const nextConfig = {
  // 课程作业项目不配置 ESLint，构建时跳过检查，避免环境差异导致部署失败
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
