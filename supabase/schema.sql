-- ============================================================
-- 野生动物保护科普网站 · Supabase 数据库初始化脚本
-- 使用方式：Supabase 控制台 → SQL Editor → 新建查询 → 全选粘贴执行
-- 说明：脚本可重复执行（都带了 if not exists / drop policy if exists）
-- ============================================================

-- 0. 依赖扩展（gen_random_uuid 需要）
create extension if not exists "pgcrypto";

-- ============================================================
-- 1. 管理员表
--    只存「谁是管理员」，账号本身由 Supabase Auth 管理
--    建好 Auth 用户后，手动插一条记录即可授权：
--    insert into public.admins(user_id) values ('<Auth 用户 id>');
-- ============================================================
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  note       text,
  created_at timestamptz not null default now()
);

-- 判断当前登录用户是不是管理员（security definer 避免 RLS 递归）
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ============================================================
-- 2. 动物科普表 animals
-- ============================================================
create table if not exists public.animals (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,                 -- 名称
  alias            text,                          -- 别名
  category         text not null,                 -- 类别：哺乳类/鸟类/爬行类/两栖类/鱼类/昆虫/其他
  protection_level text not null default '未列入', -- 保护等级：国家一级/国家二级/三有动物/省级重点/未列入
  endangered_level text not null default '未评估', -- 濒危等级：极危/濒危/易危/近危/无危/未评估
  summary          text,                          -- 一句话简介（列表卡片用）
  distribution     text,                          -- 分布区域
  habits           text,                          -- 生活习性
  threats          text,                          -- 生存威胁
  measures         text,                          -- 保护措施
  image_url        text,                          -- 配图（Supabase Storage 公共地址）
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists animals_category_idx on public.animals (category);
create index if not exists animals_level_idx on public.animals (protection_level);

-- ============================================================
-- 3. 新闻公告表 news
-- ============================================================
create table if not exists public.news (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  summary      text,                                    -- 摘要
  content      text not null,                           -- 正文（纯文本，用换行分段）
  cover_url    text,                                    -- 封面图
  status       text not null default 'published'
               check (status in ('published', 'offline')), -- published=已发布，offline=已下架
  published_at timestamptz not null default now(),
  created_at   timestamptz not null default now()
);

create index if not exists news_status_idx on public.news (status, published_at desc);

-- ============================================================
-- 4. 上报记录表 reports（违规举报 / 救助求助）
-- ============================================================
create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in ('violation', 'rescue')), -- 违规举报 / 野生动物救助
  location    text not null,                        -- 发生地点
  occurred_at timestamptz,                          -- 发生时间
  description text not null,                        -- 情况描述
  contact     text,                                 -- 联系方式，可空=匿名
  image_url   text,                                 -- 现场图片
  status      text not null default 'pending'
              check (status in ('pending', 'verifying', 'resolved')), -- 待核实/核实中/已处理
  created_at  timestamptz not null default now()
);

create index if not exists reports_status_idx on public.reports (status, created_at desc);

-- ============================================================
-- 5. updated_at 自动更新触发器
-- ============================================================
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists animals_touch_updated_at on public.animals;
create trigger animals_touch_updated_at
  before update on public.animals
  for each row execute function public.touch_updated_at();

-- ============================================================
-- 6. 开启 RLS 行级安全
-- ============================================================
alter table public.admins  enable row level security;
alter table public.animals enable row level security;
alter table public.news    enable row level security;
alter table public.reports enable row level security;

-- ---------- admins：只有管理员能看自己的授权记录 ----------
drop policy if exists "admins 管理员可读" on public.admins;
create policy "admins 管理员可读"
  on public.admins for select
  to authenticated
  using (public.is_admin() or user_id = auth.uid());

-- ---------- animals：所有人可读，仅管理员可写 ----------
drop policy if exists "animals 公开可读" on public.animals;
create policy "animals 公开可读"
  on public.animals for select
  to anon, authenticated
  using (true);

drop policy if exists "animals 管理员新增" on public.animals;
create policy "animals 管理员新增"
  on public.animals for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "animals 管理员修改" on public.animals;
create policy "animals 管理员修改"
  on public.animals for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "animals 管理员删除" on public.animals;
create policy "animals 管理员删除"
  on public.animals for delete
  to authenticated
  using (public.is_admin());

-- ---------- news：已发布的公开可读，管理员可读写全部 ----------
drop policy if exists "news 已发布公开可读" on public.news;
create policy "news 已发布公开可读"
  on public.news for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "news 管理员新增" on public.news;
create policy "news 管理员新增"
  on public.news for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "news 管理员修改" on public.news;
create policy "news 管理员修改"
  on public.news for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "news 管理员删除" on public.news;
create policy "news 管理员删除"
  on public.news for delete
  to authenticated
  using (public.is_admin());

-- ---------- reports：匿名可提交，仅管理员可查看与处理 ----------
drop policy if exists "reports 匿名可提交" on public.reports;
create policy "reports 匿名可提交"
  on public.reports for insert
  to anon, authenticated
  with check (true);

drop policy if exists "reports 管理员可查看" on public.reports;
create policy "reports 管理员可查看"
  on public.reports for select
  to authenticated
  using (public.is_admin());

drop policy if exists "reports 管理员可修改状态" on public.reports;
create policy "reports 管理员可修改状态"
  on public.reports for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "reports 管理员可删除" on public.reports;
create policy "reports 管理员可删除"
  on public.reports for delete
  to authenticated
  using (public.is_admin());

-- ============================================================
-- 7. 存储桶 animal-images
--    public = true：访客可以直接用公开 URL 显示图片；
--    写操作（上传/覆盖/删除）只允许管理员。
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'animal-images',
  'animal-images',
  true,
  5242880, -- 单文件最大 5MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "animal-images 公开读取" on storage.objects;
create policy "animal-images 公开读取"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'animal-images');

drop policy if exists "animal-images 管理员上传" on storage.objects;
create policy "animal-images 管理员上传"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'animal-images' and public.is_admin());

-- 访客提交上报时需要上传现场照片，因此额外放开：匿名用户只能往 reports/ 目录上传
-- （管理员上传不受目录限制；如果需要更严格，可改为使用独立桶 report-images）
drop policy if exists "animal-images 访客上传上报图片" on storage.objects;
create policy "animal-images 访客上传上报图片"
  on storage.objects for insert
  to anon
  with check (
    bucket_id = 'animal-images'
    and (storage.foldername(name))[1] = 'reports'
  );

drop policy if exists "animal-images 管理员覆盖" on storage.objects;
create policy "animal-images 管理员覆盖"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'animal-images' and public.is_admin())
  with check (bucket_id = 'animal-images' and public.is_admin());

drop policy if exists "animal-images 管理员删除" on storage.objects;
create policy "animal-images 管理员删除"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'animal-images' and public.is_admin());

-- ============================================================
-- 8. 初始化管理员（重要：先做这一步才能进后台）
--    步骤：
--      a) Supabase 控制台 → Authentication → Users → Add user
--         填写邮箱 + 密码，勾选 Auto Confirm User
--      b) 复制该用户的 UID，执行下面这条 SQL（把 uuid 换成真实值）：
--     insert into public.admins (user_id, note)
--     values ('00000000-0000-0000-0000-000000000000', '站点管理员');
-- ============================================================

-- ============================================================
-- 9. 示例数据（可选，方便验收演示；不需要可整段删掉）
--    - 写法带「不存在才插入」，重复执行不会产生重复数据
--    - image_url 先用项目自带的 public/animals 图片，后台改成上传图后会替换成 Storage 地址
-- ============================================================

-- 7 个物种，覆盖 5 个类别 / 2 个保护等级 / 4 个濒危等级，保证筛选功能有内容
insert into public.animals
  (name, alias, category, protection_level, endangered_level, summary,
   distribution, habits, threats, measures, image_url)
select * from (values
  ('大熊猫', '猫熊、竹熊', '哺乳类', '国家一级', '易危',
   '中国特有物种，全球生物多样性保护的旗舰物种。',
   '四川、陕西、甘肃三省的秦岭、岷山、邛崃山等山系竹林。',
   '以竹子为主食，每天进食 10—16 小时；善攀爬与游泳，多在清晨和黄昏活动。',
   '栖息地破碎化、竹类开花枯死、道路工程干扰。',
   '建立大熊猫国家公园与 60 余处自然保护区，建设生态廊道并开展圈养繁育放归。',
   '/animals/panda.jpg'),
  ('朱鹮', '朱鹭、红鹤', '鸟类', '国家一级', '濒危',
   '被誉为“东方宝石”的涉禽，曾一度被认为野外灭绝。',
   '陕西洋县为核心分布区，河南、浙江等地有人工繁育种群。',
   '栖息于水田、河滩与浅水湿地，以小鱼、泥鳅、蛙类和水生昆虫为食；繁殖期在树上营巢。',
   '湿地萎缩、农药污染导致食物减少，营巢大树被砍伐，人为干扰。',
   '建立自然保护区与人工繁育中心，实施野化放归，推广“鹮田”生态种植减少农药。',
   '/animals/ibis.jpg'),
  ('中华穿山甲', '鲮鲤', '哺乳类', '国家一级', '极危',
   '全身覆盖角质鳞片的食蚁兽类，被称为“森林卫士”。',
   '中国南方各省及东南亚地区，栖息于丘陵山地的阔叶林与灌丛。',
   '夜行性、独居，靠嗅觉挖掘蚁巢，用长舌舔食白蚁和蚂蚁，无齿。',
   '非法捕猎与贸易（鳞片、肉用）、栖息地丧失、食物资源减少。',
   '2020 年升级为国家一级并禁止药用，加强海关与市场监管，开展救助放归。',
   '/animals/pangolin.jpg'),
  ('扬子鳄', '鼍龙、土龙', '爬行类', '国家一级', '极危',
   '世界上体型最小的鳄鱼之一，中国特有孑遗物种。',
   '安徽宣城、浙江长兴等长江下游的池塘、沟渠与沼泽湿地。',
   '穴居，昼伏夜出，冬季冬眠；以鱼、虾、螺、蛙及小型水鸟为食。',
   '湿地围垦与栖息地破碎化、农药污染、人类干扰导致繁殖受阻。',
   '建立扬子鳄国家级自然保护区，人工繁育后野化放归，恢复湿地生境。',
   '/animals/alligator.jpg'),
  ('大鲵', '娃娃鱼', '两栖类', '国家二级', '极危',
   '现存最大的两栖动物，因叫声似婴儿啼哭得名。',
   '长江、黄河、珠江上游的山区溪流，喜清澈低温的岩石河段。',
   '昼伏夜出，靠皮肤和肺呼吸，以鱼、虾、蟹、蛙为食；体外受精，亲体有护卵行为。',
   '非法捕捉食用、水电工程阻断河道、水质污染与洞穴破坏。',
   '严禁野生个体捕猎与交易，规范人工养殖来源，保护山区溪流生境。',
   '/animals/salamander.jpg'),
  ('丹顶鹤', '仙鹤', '鸟类', '国家一级', '易危',
   '体态优雅的大型涉禽，中国传统文化中的长寿象征。',
   '黑龙江扎龙、吉林向海等地繁殖，江苏盐城等沿海湿地越冬。',
   '在芦苇沼泽营巢，以鱼虾、螺贝、水生植物和农田残留谷物为食；迁徙性强。',
   '湿地围垦与缺水、迁徙停歇地丧失、人为干扰与误食毒饵。',
   '建立扎龙、盐城等自然保护区，控制湿地补水，开展迁徙通道联合巡护。',
   '/animals/crane.jpg'),
  ('中华鲟', '鲟鱼、鳇鲟', '鱼类', '国家一级', '极危',
   '有一亿四千万年历史的“水中活化石”，溯河洄游鱼类。',
   '长江干流及近海，历史上可上溯至金沙江产卵场。',
   '海水中生长、长江中繁殖，性成熟需十余年；以底栖鱼类、虾蟹和软体动物为食。',
   '葛洲坝等水利工程阻断洄游通道、航运与采砂干扰、水体污染。',
   '实施人工繁殖与增殖放流，设立中华鲟自然保护区，开展洄游通道修复研究。',
   '/animals/sturgeon.jpg')
) as v(name, alias, category, protection_level, endangered_level, summary,
       distribution, habits, threats, measures, image_url)
where not exists (select 1 from public.animals a where a.name = v.name);

-- 3 条新闻：含政策解读与救助指南，方便演示列表、详情与上下架
insert into public.news (title, summary, content, status, cover_url)
select * from (values
  ('本市开展“野生动物保护宣传月”活动',
   '林业部门联合学校、社区开展科普进校园、进社区系列宣传活动。',
   E'为进一步提升公众野生动物保护意识，本月全市开展“野生动物保护宣传月”活动。\n\n活动内容包括：保护知识进校园讲座、湿地观鸟体验、野生动物救助案例展览等。欢迎广大市民通过本站“我要上报”通道提供违规线索或救助信息。\n\n林业部门提醒：遇到受伤的野生动物，请勿自行捕捉或投喂，应先保持距离观察，并拨打当地林业主管部门电话，或通过本站提交救助求助，由专业人员处置。',
   'published', '/banner/panda.jpg'),
  ('新版《国家重点保护野生动物名录》要点解读',
   '名录调整后，多种穿山甲、鹦鹉与淡水鱼类保护级别提升。',
   E'新版名录共列入野生动物 980 种和 8 类，其中哺乳类、鸟类占比最高。\n\n主要变化：\n1. 中华穿山甲、马来穿山甲由二级提升为一级；\n2. 多种淡水鱼类与两栖类首次纳入保护范围；\n3. 明确人工繁育种群与野外种群的区别管理要求。\n\n提示：保护级别提升意味着捕猎、交易、运输的法律责任同步加重。',
   'published', '/banner/ibis.jpg'),
  ('救助指南：遇到受伤的野生动物该怎么办',
   '先观察、不接触、不投喂，及时联系专业机构是最有效的帮助。',
   E'春夏是幼鸟落巢、动物误入居民区的高发期。正确做法：\n\n1. 保持距离。不要围观、追赶或触摸，避免动物应激受伤，也避免自身被抓咬。\n2. 不擅自投喂。人类食物会导致消化系统疾病，牛奶、面包对多数野生动物有害。\n3. 不私自饲养。野生动物携带病原，私自饲养既违法也不利于动物康复。\n4. 判断是否需要救助。幼鸟学飞落地多属正常，亲鸟常在附近；明显外伤、被困、被遗弃才需要介入。\n5. 及时上报。记录地点与时间，拍照留存，通过本站“我要上报—野生动物救助”提交，或直接联系当地野生动物救护中心。',
   'published', '/animals/crane.jpg')
) as v(title, summary, content, status, cover_url)
where not exists (select 1 from public.news n where n.title = v.title);

-- 2 条上报记录：让后台「上报管理」一登录就有数据可操作（一条待核实、一条已处理）
insert into public.reports (type, location, occurred_at, description, contact, status, image_url)
select * from (values
  ('violation', '城郊湿地公园北门附近', now() - interval '2 days',
   '看到有人在湿地边架设捕鸟网，已拍下现场照片。网长约十米，位置靠近芦苇荡。',
   null::text, 'pending', null::text),
  ('rescue', '开发区厂房后侧空地', now() - interval '6 days',
   '一只疑似受伤的猛禽停在墙角，翅膀下垂无法起飞，周围有工人围观。已联系园区保安拉起警戒线。',
   '138****0000', 'resolved', null::text)
) as v(type, location, occurred_at, description, contact, status, image_url)
where not exists (
  select 1 from public.reports r
  where r.location = v.location and r.description = v.description
);
