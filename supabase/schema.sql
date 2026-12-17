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

-- ============================================================
-- 8. 补充物种与资讯（第二批）
--    补齐「昆虫」「其他」两个原本为空的类群，并丰富新闻列表
-- ============================================================
insert into public.animals
  (name, alias, category, protection_level, endangered_level, summary,
   distribution, habits, threats, measures, image_url)
select * from (values
  ('雪豹', '艾叶豹', '哺乳类', '国家一级', '易危', '高原岩栖的大型猫科动物，被称为“雪山之王”。', '青藏高原及天山、昆仑山、祁连山的高山裸岩与高寒草甸，海拔多在 3000 米以上。', '独居、领域性强，多在晨昏活动；捕食岩羊、北山羊等，一次进食可维持数日。', '皮毛与骨骼的非法贸易、因牲畜损失引发的报复性猎杀、栖息地破碎化与猎物减少。', '建立雪豹自然保护区并推行社区共管，推广防兽围栏与损失补偿，用红外相机开展种群监测。', '/animals/snow_leopard.jpg'),
  ('藏羚羊', '藏羚', '哺乳类', '国家一级', '近危', '青藏高原特有的大型羚羊，曾因“沙图什”披肩遭大规模盗猎。', '青海可可西里、西藏羌塘、新疆阿尔金山等地的高寒荒漠草原。', '集群生活，雌性每年长距离迁徙到产仔地；以针茅、苔草等高寒植物为食。', '历史上为获取底绒的盗猎、迁徙通道被道路与围栏阻断、产仔地人为干扰。', '设立可可西里等保护区并常态巡护，严打盗猎与走私，保护迁徙与产仔通道。', '/animals/antelope.jpg'),
  ('滇金丝猴', '黑白仰鼻猴', '哺乳类', '国家一级', '濒危', '分布海拔最高的灵长类之一，仰鼻、粉面、厚唇，被称为“雪山精灵”。', '云南西北与西藏东南的云岭、白马雪山高山针叶林。', '树栖，群居数十至上百只；以松萝、云杉嫩叶、花芽和树皮为食。', '冷杉林被砍伐、放牧挤压与栖息地碎片化，导致猴群相互隔离。', '建立白马雪山等保护区，退耕还林、社区共管，建设生态廊道连通隔离猴群。', '/animals/snub_monkey.jpg'),
  ('绿孔雀', '越鸟', '鸟类', '国家一级', '极危', '中国唯一的本土原生孔雀，种群数量比大熊猫更稀少。', '云南热带与亚热带干热河谷的季雨林、灌丛与河滩。', '地面活动为主，夜间栖于树上；杂食，取食草籽、嫩芽、昆虫与小型脊椎动物。', '栖息地被水电、采矿和种植园侵占，农药与投毒，繁殖期人为干扰。', '建立绿孔雀保护小区，修复河谷季雨林，开展巡护与社区宣传。', '/animals/green_peafowl.jpg'),
  ('褐马鸡', '角鸡', '鸟类', '国家一级', '易危', '中国特有雉类，尾羽曾被用作古代武将的“鹖冠”。', '山西芦芽山、河北小五台山等华北山地的针阔混交林。', '地面觅食，秋冬结群活动；以植物嫩叶、种子、浆果与昆虫为食。', '森林砍伐与道路切割、冬季食物短缺、非法捕猎。', '建立芦芽山等自然保护区，封山育林，冬季定点补食并开展种群监测。', '/animals/eared_pheasant.jpg'),
  ('玳瑁', '十三鳞', '爬行类', '国家一级', '极危', '背甲呈放射状花纹的海龟，因“玳瑁制品”长期被大量捕杀。', '南海、东海南部海域的珊瑚礁与浅海，产卵于广东、海南沿海沙滩。', '以海绵与礁间无脊椎动物为食；性成熟晚、繁殖周期长，种群恢复极慢。', '为获取背甲的捕杀、渔业误捕、塑料垃圾缠绕、产卵沙滩被开发。', '禁止玳瑁制品交易，保护产卵沙滩，开展搁浅救助与卫星追踪研究。', '/animals/hawksbill.jpg'),
  ('虎纹蛙', '田鸡', '两栖类', '国家二级', '易危', '体型较大的蛙类，背部有纵向肤褶与深色斑纹，曾因食用被大量捕捉。', '长江以南的稻田、池塘、沟渠与浅水湿地。', '夜行性，捕食昆虫、小鱼虾甚至同类幼体；繁殖期雄蛙鸣叫求偶。', '过度捕捉食用、农药化肥污染、稻田与湿地生境减少。', '列入国家二级保护，规范人工养殖来源，推广减药种植并保护农田湿地。', '/animals/tiger_frog.jpg'),
  ('胭脂鱼', '火烧鳊', '鱼类', '国家二级', '易危', '中国特有的淡水鱼，成鱼体侧有一条醒目的胭脂红色纵带。', '长江干流及支流、闽江等水系的中下层水域。', '幼鱼在缓流区活动，成鱼喜深水；以底栖动物、藻类与有机碎屑为食。', '水利工程阻断洄游、过度捕捞、采砂与水质污染。', '实施人工繁殖与增殖放流，设立保护区并落实禁渔期管理。', '/animals/sucker_fish.jpg'),
  ('金斑喙凤蝶', '蝶中皇后', '昆虫', '国家一级', '濒危', '中国唯一被列为国家一级的蝴蝶，金绿色翅面极具辨识度。', '福建、江西、广东、广西、海南等地的常绿阔叶林。', '一年发生两代，幼虫取食木兰科植物；成虫访花吸蜜，飞行迅速。', '阔叶林被砍伐改造、寄主植物减少、标本贸易与野外采集压力。', '保护常绿阔叶林与木兰科寄主植物，禁止采集交易，开展种群调查。', '/animals/birdwing.jpg'),
  ('阳彩臂金龟', '长臂金龟', '昆虫', '国家二级', '濒危', '鞘翅呈金属绿并带橙黄边缘的大型金龟，雄虫前足极长。', '福建、浙江、江西、广西等亚热带常绿阔叶林。', '成虫夏季活动，取食树液与熟果；幼虫在腐木与腐殖土中发育。', '原始阔叶林减少、林内腐木被清理、标本与宠物贸易采集。', '保护老龄阔叶林与倒木资源，禁止商业采集，开展分布与种群调查。', '/animals/scarab.jpg'),
  ('中国鲎', '马蹄蟹', '其他', '国家二级', '濒危', '有四亿多年历史的“活化石”，蓝色血液被用于医学试剂检测。', '福建、广东、广西、海南沿海的潮间带沙滩与浅海。', '底栖，随潮汐活动；以沙蚕、贝类与有机碎屑为食，幼体在沙滩育幼。', '取血与食用捕捞、沙滩开发与围填海、海洋污染。', '列入国家二级保护，限制采捕与取血，保护育幼沙滩并开展增殖放流。', '/animals/horseshoe_crab.jpg')
) as v(name, alias, category, protection_level, endangered_level, summary,
       distribution, habits, threats, measures, image_url)
where not exists (select 1 from public.animals a where a.name = v.name);

insert into public.news (title, summary, content, status, cover_url, published_at)
select * from (values
  ('迁徙季候鸟保护专项行动启动', '林业与公安部门联合开展巡护，重点打击猎捕、毒杀和非法交易候鸟行为。', E'每年春秋两季是候鸟迁徙高峰，也是猎捕、毒杀和非法交易的高发期。\n\n本轮专项行动重点：\n1. 对沿海滩涂、湖泊湿地等候鸟停歇地开展常态化巡护；\n2. 清理捕鸟网、毒饵与电子诱捕设备；\n3. 联合市场监管部门排查餐饮场所与花鸟市场；\n4. 畅通公众举报渠道。\n\n市民如果发现架网、投毒、成规模捕捉候鸟的情况，请先拍照取证，再通过本站“我要上报—违规举报”提交，紧急情况同时拨打 110。', '/animals/crane.jpg', 'published', now() - interval '3 days'),
  ('如何辨别“野生”与“人工繁育”个体', '同样是保护动物，人工繁育种群与野外种群的管理要求完全不同。', E'很多人以为“人工养出来的就能买卖”，这个理解并不准确。\n\n判断要点：\n1. 人工繁育个体必须有合法的繁育许可与专用标识（脚环、芯片或标识卡）；\n2. 交易时需要随附来源证明，消费者有权要求查看；\n3. 列入名录的物种，即使来自人工繁育，也须在许可范围内经营利用；\n4. 无法提供合法来源证明的，一律按非法来源处理。\n\n遇到来路不明的“养殖”野生动物，请不要购买，并可向市场监管或林业部门反映。', '/animals/tiger_frog.jpg', 'published', now() - interval '6 days'),
  ('三起非法野生动物交易典型案例通报', '涉及穿山甲鳞片、猛禽与活体龟类，相关责任人已被追究刑事责任。', E'近期公开通报的三起案例：\n\n案例一：某地查获穿山甲鳞片若干，涉案人员通过社交软件联络交易，因危害珍贵、濒危野生动物罪被判处有期徒刑并处罚金。\n\n案例二：有人在山区架设捕鸟网并非法出售猛禽，被巡护人员现场发现，涉案工具全部收缴。\n\n案例三：网络平台上以“宠物龟”名义出售保护龟类，卖家与买家均被追责。\n\n提醒：购买、运输、寄递保护动物及其制品，同样可能构成违法，不存在“只是买来养”的免责空间。', '/animals/pangolin.jpg', 'published', now() - interval '10 days'),
  ('周末湿地巡护志愿者招募', '每月两次的湿地巡护与观鸟记录，欢迎本地市民报名参与。', E'湿地巡护志愿活动每月开展两次，主要内容：\n\n1. 沿固定样线巡查，记录鸟类种类与数量；\n2. 清理废弃渔网、塑料垃圾与非法捕鸟装置；\n3. 向游客发放保护宣传资料，劝导投喂、惊扰行为；\n4. 发现受伤或受困动物，第一时间联系救助站。\n\n参与不需要专业背景，我们会提供观鸟手册和现场培训。想参加可在“我要上报”里留言说明意向，或联系当地保护区管理处。', '/banner/beluga.jpg', 'published', now() - interval '14 days'),
  ('一只受伤白鹭的 21 天：救助全过程记录', '从市民上报、专业救治到放归湿地，一条线索如何走完全流程。', E'第 1 天：市民在河堤发现一只翅膀下垂的白鹭，拍照后通过本站提交救助求助，注明位置与时间。\n\n第 3 天：属地救护站到场，判断为翅骨骨折合并脱水，转入临时救助点固定包扎。\n\n第 9 天：复查拍片，骨痂开始形成，逐步增加活动空间。\n\n第 16 天：在救护点水池试飞，飞行姿态基本恢复正常。\n\n第 21 天：选择与原发现地同一片湿地放归，佩戴环志以便后续观察。\n\n这条线索的价值在于：报得早、位置准、没有自行投喂。', '/animals/ibis.jpg', 'published', now() - interval '20 days'),
  ('城市边缘也有野生动物：如何与它们相处', '貉、刺猬、黄鼬频繁出现在小区，多数情况下并不需要人为干预。', E'城市扩张让一些适应力强的野生动物进入了小区与公园。遇到它们，记住几条原则：\n\n1. 不要投喂。投喂会让动物失去对人的警惕，增加冲突与疾病传播风险。\n2. 不要围堵追打。留出通道，多数动物会自行离开。\n3. 不要带回家。私自饲养野生动物既违法，也很难养活。\n4. 真正需要介入的情况：明显外伤、被困管道或深坑、幼兽与母兽分离且长时间无人照看。\n5. 发现受伤个体，通过本站“我要上报—救助求助”提交，附照片与具体位置。', '/animals/green_peafowl.jpg', 'published', now() - interval '25 days')
) as v(title, summary, content, status, cover_url, published_at)
where not exists (select 1 from public.news n where n.title = v.title);
-- ============================================================
-- 9. 补充科普正文：分布区域 + 生活习性（18 个物种）
--    说明：按 name 覆盖更新，重复执行结果一致；后台手改过的内容会被这里重置
-- ============================================================
update public.animals set distribution = '中国特有。野生种群分布在四川盆地周边的岷山、邛崃山、凉山、大相岭、小相岭五大山系，陕西秦岭中段南坡，以及甘肃文县、武都一带，栖息于海拔 1200—3400 米的亚高山竹林。全国野生大熊猫约 1800 只，栖息地受公路、农田与采伐切割成数十个孤立板块。', habits = '每天进食 12—16 小时，主食箭竹、冷箭竹等高山竹类，占食物总量的 99%。因消化道短、竹类营养低，需大量进食补偿，日食竹可达 12—38 公斤。除发情期和育幼期外独自生活，有领域性，靠肛周腺分泌物和爪痕标记。善爬树、会游泳，冬季不冬眠，随竹笋生长做垂直迁移。' where name = '大熊猫';
update public.animals set distribution = '曾广布于东亚，20 世纪一度被认为野外灭绝。1981 年在陕西洋县重新发现 7 只后，野生种群逐步恢复，现集中于陕西汉中盆地的洋县、城固一带，并向秦岭南北扩散；河南董寨、浙江德清等地建有再引入种群。栖息于海拔 1200 米以下的冬水田、河滩与沼泽。', habits = '白天在浅水湿地觅食，用细长下弯的喙探入泥中，取食泥鳅、黄鳝、小鱼、蛙类和水生昆虫。傍晚飞回高大乔木夜宿，多在松树、栓皮栎等混交林的高树上营巢。繁殖期 3—6 月，每窝产 2—4 枚卵，双亲共同育雏。对农药和水质极其敏感，是湿地环境的指示物种。' where name = '朱鹮';
update public.animals set distribution = '分布于中国南方，包括台湾、海南、广东、广西、云南、福建、江西、浙江、湖南等地，境外见于尼泊尔、缅甸、越南、老挝和泰国北部。栖息于海拔 1500 米以下的丘陵、山地阔叶林、针阔混交林与灌丛，偏好有大量蚁巢的疏松土壤。', habits = '夜行性、独居，白天蜷缩在自挖的洞穴中休息，洞深可达 1—3 米，常一洞一兽并频繁更换。主食白蚁和蚂蚁，靠敏锐嗅觉定位蚁巢后用前爪掘开，以可伸出口外约 40 厘米的长舌黏食，口中无齿。善挖掘和攀爬，受惊时蜷成球以鳞甲御敌。每年繁殖 1 胎，每胎 1—2 仔。' where name = '中华穿山甲';
update public.animals set distribution = '分布于东海和南海沿岸，包括浙江宁波、福建平潭与厦门、广东湛江、广西钦州与北海、海南以及台湾西海岸，集中于潮间带沙滩、泥滩和浅海。近三十年因填海、滩涂开发和过度捕采，多个传统产卵场已经消失。', habits = '底栖生活，白天埋入沙中只露出剑尾，夜间到沙滩与泥滩觅食，主食双壳类、多毛类和小型甲壳动物。每年 5—9 月大潮时成对上岸产卵，雌鲎在沙中挖穴产卵，雄鲎附着其背。幼鲎要在潮间带育幼 8—10 年才性成熟。血液含铜蓝蛋白呈蓝色，是鲎试剂原料，因此被大量捕采放血。' where name = '中国鲎';
update public.animals set distribution = '分布于青藏高原及周边高山：新疆天山、昆仑山、阿尔金山，青海，西藏，甘肃祁连山，四川西部，内蒙古西部，境外见于中亚 12 国。中国拥有全球六成以上栖息地，活动于海拔 2500—5500 米的高山裸岩、灌丛与高山草甸。', habits = '独居且领域性极强，单只个体领域可达 100—1000 平方公里，靠刨痕、喷尿和粪便标记边界。晨昏与夜间活动，捕食岩羊、北山羊、旱獭、高原兔等，一次进食可维持数日。粗长尾巴用于平衡和保暖，可跃过 6 米以上距离；厚毛、小耳、大鼻腔适应高寒缺氧。约每两年繁殖一次，每胎 1—3 仔。' where name = '雪豹';
update public.animals set distribution = '青藏高原特有种。主要分布于西藏那曲与阿里、青海可可西里与三江源、新疆阿尔金山，羌塘—可可西里—阿尔金山构成连续分布区，栖息于海拔 3700—5500 米的高寒草原与高寒荒漠。', habits = '群居，非繁殖期雌雄分群，雌群可达数百只。每年 6—7 月，雌羊从三江源、羌塘长途迁徙 300 公里以上，前往可可西里太阳湖、卓乃湖集中产仔，是全球最壮观的有蹄类迁徙之一。以针茅、苔草等高原草本为食，奔跑时速可达 70—80 公里。雄性长角。底绒极细（沙图什原料），曾因此遭大规模盗猎。' where name = '藏羚羊';
update public.animals set distribution = '中国特有，仅分布于云南西北部与西藏东南部交界的横断山区，包括迪庆白马雪山、丽江老君山等云岭山脉，生活在海拔 3000—4500 米的高山针叶林与针阔混交林。野生种群约 3800 只，被分割为十余个孤立群体。', habits = '树栖、群居，群体 20—100 只，由多个一雄多雌单元组成，等级分明，理毛是主要的社交方式。主食松萝（地衣）、针叶、树皮、芽苞与竹笋，冬季食物匮乏时会下地啃食竹叶和树皮。日行性，每天移动数百米至数公里。多在 7—9 月繁殖，妊娠约 7 个月，每胎 1 仔。' where name = '滇金丝猴';
update public.animals set distribution = '中国仅存于云南中部与南部的干热河谷季雨林，包括楚雄双柏、玉溪新平、普洱、西双版纳等地；境外见于缅甸、泰国、越南、柬埔寨和印尼爪哇。中国野生种群估计不足 600 只，栖息地正被水电、采矿和热带作物种植蚕食。', habits = '地栖为主，夜间上树栖息。晨昏在河谷、林缘和火烧迹地觅食，食性杂，取食草籽、嫩叶、浆果、昆虫、蜥蜴与小型蛇类。繁殖期 2—6 月，雄鸟展开长尾求偶炫耀，一雄多雌；巢筑于地面浅坑。性机警、善奔跑，飞行能力弱，遇险多靠奔走隐蔽。' where name = '绿孔雀';
update public.animals set distribution = '中国特有。分布于山西吕梁山（关帝山、庞泉沟）、河北小五台山和北京西部山地，陕西黄龙山有再引入种群。栖息于海拔 1100—2600 米的针阔混交林、亚高山灌丛与林缘草甸，分布区狭窄且相互隔离。', habits = '地栖、群居，秋冬结成 10—30 只群体活动，春季分散成对。主食植物嫩叶、根茎、种子与浆果，也吃昆虫。晨昏在林下觅食，夜间栖于高大乔木。繁殖期 4—6 月，每窝 4—10 枚卵，雄鸟护巢凶猛，会主动冲撞入侵者。尾羽曾是古代冠饰原料，历史上遭大量捕猎；现为中国鸟类学会会徽物种。' where name = '褐马鸡';
update public.animals set distribution = '广泛分布于全球热带与亚热带海域。中国见于南海和东海南部，包括海南、西沙与南沙群岛、广东、福建、台湾沿岸的珊瑚礁区。成年个体多在珊瑚礁、潟湖与礁坡定居，幼体随洋流漂流。', habits = '海栖。主食海绵，也吃海葵、水母和藻类，是少数能耐受并消化海绵毒素的动物，对维持珊瑚礁生态平衡至关重要。用鹰嘴状的坚硬喙从礁缝中撬取食物。雌龟每 2—3 年上岸产卵一次，每窝 100—150 枚，卵的孵化温度决定后代性别。背甲花纹被工艺品市场追捧，长期遭盗猎。' where name = '玳瑁';
update public.animals set distribution = '分布于中国南方，包括浙江、福建、江西、湖南、广东、广西、海南、云南、贵州和台湾的水田、池塘、沟渠与沼泽；境外见于东南亚各国。是南方农田生态系统中最常见的大型蛙类之一。', habits = '夜行性，白天潜伏在田埂洞穴或草丛中，夜间蹲守水边捕食。体型大，体长可达 12 厘米，性情凶猛，捕食昆虫、小鱼、虾、蟹、泥鳅、其他蛙类甚至小鼠，食物不足时会同类相食。繁殖期 4—7 月，雄蛙鸣叫求偶，每只雌蛙产卵 2000—5000 枚。因个体大、肉质好曾遭大规模捕捉，也是对农药污染最敏感的指示物种之一。' where name = '虎纹蛙';
update public.animals set distribution = '中国特有。分布于长江中上游干流及其支流，包括四川、重庆、湖北、湖南、江西，闽江也有分布。葛洲坝、三峡工程建成后，洄游通道被阻断，野生种群急剧萎缩，现为国家二级保护动物。', habits = '江河洄游性鱼类。幼鱼在长江中下游干流及通江湖泊肥育，性成熟后上溯至上游金沙江、岷江等急流江段产卵。主食底栖无脊椎动物、水生昆虫幼虫、有机碎屑和藻类，用向下位的口在石面刮食。体侧有一条胭脂红色纵带，繁殖期雄鱼色彩更艳，最大个体可达 30 公斤。' where name = '胭脂鱼';
update public.animals set distribution = '分布于长江、珠江、闽江等水系，海洋中见于黄海、东海和南海北部大陆架。历史产卵场在长江上游金沙江段，葛洲坝截流后仅存于葛洲坝下江段，近年已多年未监测到自然产卵。', habits = '大型溯河洄游鱼类，寿命可达 40 年，性成熟需 9—18 年。每年 6—8 月成体从近海进入长江口，溯江而上 2000 余公里，10—11 月在江底石砾处产卵，产后返回海洋。主食底栖鱼类、虾蟹和软体动物，靠吻部腹面的触须与电感受器在浑浊江水中定位猎物。现存野生个体估计不足 20 尾，极度濒危。' where name = '中华鲟';
update public.animals set distribution = '中国特有。仅分布于安徽东南部的宣城、郎溪、广德、泾县以及浙江西北部长兴一带的丘陵水塘、河沟与沼泽。野生个体估计不足 300 条，栖息地被分割为数十个孤立小斑块；人工繁育种群已超过一万条。', habits = '穴居，用前爪和吻部在塘埂掘洞，洞道结构复杂，有通气孔和专门的冬眠室。夜行性，主食螺、蚌、虾、鱼、蛙、水鸟和小型哺乳动物。10 月下旬入洞冬眠，次年 4 月出蛰。6—7 月产卵，每窝 10—30 枚，靠巢材发酵产生的温度孵化，雌鳄有护巢行为。咬合力强，但性情相对温和。' where name = '扬子鳄';
update public.animals set distribution = '中国特有。分布于长江、黄河、珠江流域的山区溪流，包括湖南张家界、贵州、四川、陕西南部、湖北、江西、广西、安徽等地，栖息于海拔 200—1500 米水质清澈、多石缝的山溪与地下暗河。', habits = '夜行性，白天藏身溪边石缝和岩洞，夜间出来捕食。主食鱼、蟹、蛙、虾、水蛇与水生昆虫，靠侧线感知水流振动定位猎物，张口吸入式捕食，咬住不放。皮肤裸露并分泌黏液，可辅助呼吸；受惊时发出类似婴儿啼哭的声音，故俗称「娃娃鱼」。体外受精，雌鲵产卵 400—1500 枚，雄鲵负责护卵。' where name = '大鲵';
update public.animals set distribution = '繁殖地在中国黑龙江扎龙、三江平原、吉林向海和内蒙古东部沼泽；越冬地主要在江苏盐城沿海滩涂、山东黄河三角洲，少量在长江中下游及朝鲜半岛。全球野生种群约 3000 只，是数量最少的鹤类之一。', habits = '湿地涉禽，腿长颈长，在浅水沼泽中缓步觅食，主食鱼、虾、蛙、螺和水生昆虫，也吃芦苇嫩芽与谷物。终生配对，求偶时双鹤对舞齐鸣，鸣声可传数公里。4—5 月在芦苇丛中营巢，每窝 2 枚卵，双亲共同孵化育雏。秋季 9—10 月南迁，春季 2—3 月北归，迁徙时排成队形飞行。' where name = '丹顶鹤';
update public.animals set distribution = '中国特有珍稀蝶类，分布于福建武夷山、广东、广西、海南、江西、浙江南部和湖南南部的常绿阔叶林，境外仅越南有少量记录。为国家一级保护动物，被誉为「蝶中皇后」，野外种群密度极低。', habits = '一年发生 2 代，成虫分别在 4—6 月和 7—9 月出现。飞翔迅速，喜在高大树冠层活动，极少降到地面，因而极难观察和记录。幼虫以木兰科植物（如深山含笑、木莲）为寄主。雄蝶翅面有金绿色斑块，后翅具细长尾突，因外形华美成为收藏市场的天价标本，盗采是主要威胁之一。' where name = '金斑喙凤蝶';
update public.animals set distribution = '分布于中国南方，包括福建、广东、广西、海南、云南、贵州、江西、浙江等地的低山常绿阔叶林与竹林；境外见于越南、老挝、泰国。曾一度被认为国内灭绝，近年在多个保护区重新记录到。', habits = '一年一代，成虫 6—9 月出现，昼伏夜出，有趋光性，常被灯光诱集。幼虫在腐殖土和朽木中生活 1—2 年，蛀食腐木，参与物质循环；成虫期较短，取食树汁和熟透的果实。雄虫前足极长，可达体长两倍，用于争夺配偶和攀爬。因体型硕大、外形奇特，是甲虫收藏的热门对象，野外已不多见。' where name = '阳彩臂金龟';

