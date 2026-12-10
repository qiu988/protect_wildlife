// 浏览器端 Supabase 客户端
// 只允许在「客户端组件」（文件顶部有 'use client'）里导入使用
import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // 缺少环境变量时直接抛出，便于本地排查（不会暴露密钥内容）
  throw new Error('缺少 NEXT_PUBLIC_SUPABASE_URL 或 NEXT_PUBLIC_SUPABASE_ANON_KEY，请检查 .env.local');
}

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
