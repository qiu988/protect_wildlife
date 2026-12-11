# 野生动物保护科普平台

面向公众的野生动物保护科普与线索上报网站，课程实训项目。

- 技术栈：Next.js 14（App Router）+ Tailwind CSS + Supabase（数据库 / Auth / Storage）
- 部署：GitHub 托管代码 → Vercel 自动部署
- 角色：普通访客（无需登录）/ 管理员（Supabase Auth 邮箱密码登录）

## 功能一览

**关于示例配图**：种子数据的 `image_url` 指向项目自带的 `public/animals/*.jpg`，所以执行完 SQL 图鉴立刻就有配图，不依赖 Storage。后台在「动物管理」里重新上传图片后，该字段会替换成 Supabase Storage 的地址，两者可以共存。想换图直接替换 `public/animals/` 里的同名文件。

**换成自己的轮播图**：把三张照片命名为 `beluga.jpg`、`panda.jpg`、`ibis.jpg`（建议 1920×1080、JPEG）直接覆盖 `public/banner/` 下的同名文件即可；想换文案或增删页数，改 `components/Banner.tsx` 顶部的 `SLIDES` 数组。落地页 Hero 复用 `beluga.jpg`，一并换掉即可。

**前台**

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 落地页（站点入口） | `/` | 打开域名第一眼看到的产品介绍页，不含站点导航；`/landing` 为同一页面别名 |
| 首页（主站） | `/home` | 轮播 banner、统计卡片、快捷入口、最新收录与资讯 |
| 动物图鉴 | `/animals` | 按类别 / 保护等级 / 名称筛选 |
| 动物详情 | `/animals/[id]` | 名称、别名、类别、保护等级、濒危等级、分布、习性、威胁、措施、配图 |
| 新闻公告 | `/news`、`/news/[id]` | 列表 + 详情，仅展示已发布内容 |
| 我要上报 | `/report` | 违规举报 / 救助求助表单，可匿名、可传图 |
| 科普助手 | `/assistant` | 站内知识库问答：物种资料、保护等级、救助与举报流程 |
| 管理员登录 | `/login` | Supabase Auth 邮箱密码登录 |

**后台**（`/admin`，需登录且需在 `admins` 表中授权）

- `/admin` 数据概览（资料数、待核实上报数、最新上报）
- `/admin/animals` 动物资料增删改（含图片上传到 Storage）
- `/admin/news` 新闻新增、编辑、下架
- `/admin/reports` 查看全部上报，修改状态：待核实 / 核实中 / 已处理

## 目录结构

```
wildlife-web/
├─ app/
│  ├─ layout.tsx                 根布局（html/body）
│  ├─ globals.css                Tailwind 入口与通用组件类
│  ├─ landing/page.tsx           落地页（独立，无站点导航）
│  ├─ (main)/                    主体路由组：共用一个导航 + 页脚
│  │  ├─ layout.tsx
│  │  ├─ page.tsx                首页
│  │  ├─ animals/page.tsx        图鉴列表（筛选）
│  │  ├─ animals/[id]/page.tsx   图鉴详情
│  │  ├─ news/page.tsx           新闻列表
│  │  ├─ news/[id]/page.tsx      新闻详情
│  │  ├─ report/page.tsx         上报表单
│  │  ├─ login/page.tsx          管理员登录
│  │  └─ admin/
│  │     ├─ layout.tsx           后台布局（登录 + 管理员校验）
│  │     ├─ page.tsx             数据概览
│  │     ├─ animals/             列表 / 新增 / 编辑
│  │     ├─ news/                列表 / 新增 / 编辑
│  │     └─ reports/page.tsx     上报管理
├─ components/
│  ├─ Navbar.tsx Footer.tsx      导航栏（含移动端菜单）、页脚
│  ├─ Banner.tsx                 首页轮播
│  ├─ AnimalCard.tsx NewsCard.tsx
│  ├─ AnimalFilter.tsx           图鉴筛选（写 URL 参数）
│  ├─ ImageUpload.tsx            图片上传到 Supabase Storage
│  ├─ AnimalForm.tsx NewsForm.tsx ReportForm.tsx
│  ├─ DeleteButton.tsx           删除按钮
│  ├─ ReportStatusSelect.tsx     上报状态下拉
│  └─ LogoutButton.tsx
├─ lib/
│  ├─ supabase.ts                浏览器端客户端
│  ├─ supabase-server.ts         服务端客户端 + 用户/管理员判断
│  ├─ types.ts                   数据类型
│  └─ constants.ts               枚举、徽章配色、日期格式化
├─ public/banner/                首页轮播照片（beluga 白鲸 / panda 大熊猫 / ibis 朱鹮）
├─ public/animals/               图鉴示例配图（7 个物种各一张）
├─ supabase/schema.sql           建表 + RLS + 存储桶 + 示例数据
├─ middleware.ts                 刷新登录态、拦截未登录访问 /admin
├─ .env.local.example            环境变量模板
├─ tailwind.config.ts postcss.config.js tsconfig.json next.config.mjs
└─ package.json
```

## 一、准备 Supabase

1. 打开 [supabase.com](https://supabase.com) 注册并 **New project**（区域选新加坡或东京，国内访问更快），记下数据库密码。
2. 左侧 **SQL Editor → New query**，把 `supabase/schema.sql` 全文粘贴执行。
   脚本会创建 `animals`、`news`、`reports`、`admins` 四张表、`is_admin()` 函数、全部 RLS 策略、`animal-images` 存储桶，并写入示例数据：**18 个物种（覆盖哺乳类、鸟类、爬行类、两栖类、鱼类、昆虫、其他 7 个类别）、9 条新闻、2 条上报记录**。
   示例数据用「不存在才插入」的写法，脚本可以重复执行，不会产生重复行。
3. 左侧 **Authentication → Users → Add user**，填邮箱 + 密码，勾选 *Auto Confirm User*（否则邮箱收不到确认信无法登录）。
   创建后在该用户行复制 **UID**，回到 SQL Editor 执行：
   ```sql
   insert into public.admins (user_id, note)
   values ('这里粘贴刚才的 UID', '站点管理员');
   ```
   这一步不做的话，登录后台会提示「当前账号没有管理权限」。
4. 左侧 **Project Settings → API**，复制 `Project URL` 和 `anon public` key。

## 二、本地运行

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量：复制模板后填入自己的值
cp .env.local.example .env.local
#   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
#   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...

# 3. 启动开发服务器
npm run dev
# 打开 http://localhost:3000
```

常用地址：首页 `/`、落地页 `/landing`、后台 `/admin`、登录 `/login`。

> 注意：`.env.local` 已被 `.gitignore` 忽略，不会提交到 GitHub。
> 只使用 `anon public key`，**不要**把 `service_role key` 写进前端变量，否则会绕过所有 RLS。

## 三、提交到 GitHub

```bash
# 在项目根目录
git init
git add .
git commit -m "feat: 野生动物保护科普网站（Next.js + Tailwind + Supabase）"

# 先在 GitHub 上新建一个空仓库（不要勾选 README），然后：
git branch -M main
git remote add origin https://github.com/<你的用户名>/wildlife-web.git
git push -u origin main
```

提交前自查：`git status` 里不应出现 `node_modules/`、`.next/`、`.env.local`。

## 四、部署到 Vercel

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 账号登录。
2. **Add New → Project**，选择刚才的仓库，Framework 会自动识别为 Next.js，构建命令和输出目录保持默认。
3. 展开 **Environment Variables**，添加两条（Production / Preview 都勾上）：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. 点击 **Deploy**，等待 1—2 分钟，拿到形如 `https://wildlife-web-xxx.vercel.app` 的域名。
5. 之后每次 `git push`，Vercel 都会自动重新部署。

部署完成后建议回归验证一遍：

- 打开 `/`（落地页）→ 点「进入网站」→ `/home`（主站首页）、图鉴筛选、新闻详情是否正常；
- 提交一条上报，看后台 `/admin/reports` 是否出现、能否改状态；
- 后台新增动物并上传图片，确认前台图鉴能看到配图。

## 五、常见问题

**登录后仍提示「没有管理权限」**
`admins` 表里没有你的用户 UID。到 SQL Editor 执行 `insert into public.admins(user_id) values ('UID');`。

**上传图片报 `new row violates row-level security policy`**
说明当前登录账号不是管理员（`is_admin()` 返回 false），或存储策略没执行成功。重新跑 `schema.sql` 第 7 节。

**访客提交带图片的上报失败**
匿名用户只允许上传到 `animal-images/reports/` 目录（脚本里单独放开了这条策略），代码已把上报图片放在 `reports/` 下，请确认策略已执行。

**前台看不到刚发的新闻**
新闻 `status` 必须是 `published`。`offline` 的记录只有管理员在后台能看到。

**Vercel 构建失败提示缺少环境变量**
Vercel 项目的 Environment Variables 没配置，或配置后没有重新部署（Deployments → Redeploy）。

## 六、可扩展方向（选做）

- 志愿者报名：新增 `volunteers` 表 + 表单，RLS 只允许匿名插入、管理员读取。
- 科普答题：`quiz_questions` / `quiz_records` 两张表，前端做单选判分。
- 留言审核：`comments` 表加 `status`（待审核 / 通过 / 拒绝），前台只读通过状态。
- 图片优化：把 `<img>` 换成 `next/image`，并在 `next.config.mjs` 里配置 Supabase 存储域名的 `remotePatterns`。
