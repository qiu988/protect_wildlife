// 数据表字段对应的 TypeScript 类型，与 supabase/schema.sql 保持一致

export type Animal = {
  id: string;
  name: string;
  alias: string | null;
  category: string;
  protection_level: string;
  endangered_level: string;
  summary: string | null;
  distribution: string | null;
  habits: string | null;
  threats: string | null;
  measures: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
};

export type NewsItem = {
  id: string;
  title: string;
  summary: string | null;
  content: string;
  cover_url: string | null;
  status: 'published' | 'offline';
  published_at: string;
  created_at: string;
};

export type ReportType = 'violation' | 'rescue';
export type ReportStatus = 'pending' | 'verifying' | 'resolved';

export type Report = {
  id: string;
  type: ReportType;
  location: string;
  occurred_at: string | null;
  description: string;
  contact: string | null;
  image_url: string | null;
  status: ReportStatus;
  created_at: string;
};
