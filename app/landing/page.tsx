import LandingPage from '@/components/landing/LandingPage';

// 站点入口：打开域名第一眼看到的就是这一页（纯静态，不依赖数据库）
export const metadata = {
  title: '野生动物保护科普平台 | 认识它，才能更好地保护它',
  description:
    '一个面向公众的野生动物保护科普平台：动物图鉴、保护资讯，以及违规举报与救助求助通道。',
};

export default function Page() {
  return <LandingPage />;
}
