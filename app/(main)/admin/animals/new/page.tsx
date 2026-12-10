import Link from 'next/link';
import AnimalForm from '@/components/AnimalForm';

export const metadata = { title: '新增动物 | 管理后台' };

export default function NewAnimalPage() {
  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/animals" className="text-xs text-stone-500 hover:text-forest-600">
          ← 返回动物管理
        </Link>
        <h1 className="mt-2 text-xl font-bold text-stone-800">新增动物资料</h1>
        <p className="mt-1 text-sm text-stone-500">
          填写资料并上传配图，保存后立即在前台图鉴中展示。
        </p>
      </div>

      <AnimalForm />
    </div>
  );
}
