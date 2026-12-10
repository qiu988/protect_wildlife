import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// 站点主体（前台 + 后台）共用导航和页脚
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
