import type { Animal, NewsItem } from './types';

// ============================================================
// 站内科普问答引擎
// 说明：不依赖任何外部大模型 API，直接对「动物图鉴 + 资讯」做关键词检索，
// 再把数据库里的字段组织成一段有结构的回答。这样课程演示、答辩现场都能稳定跑通，
// 也不用额外申请 API Key。想接真模型时，只要把 answer() 的返回换成接口结果即可。
// ============================================================

export type AssistantRef = { label: string; href: string };

export type AssistantAnswer = {
  text: string;
  bullets?: string[];
  refs?: AssistantRef[];
  chips?: string[];
};

const DEFAULT_CHIPS = [
  '中华穿山甲是什么动物？',
  '遇到受伤的野生动物怎么办？',
  '国家一级和国家二级有什么区别？',
  '发现有人捕猎野味怎么举报？',
];

export function welcomeAnswer(): AssistantAnswer {
  return {
    text: '我是站内的科普助手，可以回答物种信息、保护等级、救助方式和举报流程这几类问题。\n想问什么直接说，比如「朱鹮为什么濒危」。',
    chips: DEFAULT_CHIPS,
  };
}

/** 最长公共子串长度，用来做模糊匹配（「穿山甲」能匹配到「中华穿山甲」） */
function lcsLength(a: string, b: string): number {
  if (!a || !b) return 0;
  let best = 0;
  const prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i += 1) {
    let leftUp = 0;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = prev[j];
      prev[j] = a[i - 1] === b[j - 1] ? leftUp + 1 : 0;
      if (prev[j] > best) best = prev[j];
      leftUp = tmp;
    }
  }
  return best;
}

/** 从问题里找出最可能被问到的物种 */
function matchSpecies(question: string, animals: Animal[]): Animal[] {
  const q = question.replace(/[\s，。？?！!、,.「」"'']/g, '');
  const scored = animals
    .map((animal) => {
      const name = animal.name ?? '';
      const alias = animal.alias ?? '';
      let score = 0;
      if (q.includes(name)) score = name.length + 4;
      else if (name.includes(q) && q.length >= 2) score = name.length + 2;
      else score = Math.max(score, lcsLength(q, name));
      score = Math.max(score, lcsLength(q, alias));
      return { animal, score };
    })
    // 只靠两个字的公共片段（「中华」这种泛用前缀）容易误判，所以门槛按问题长度收紧
    .filter((item) => item.score >= 3 || (item.score === 2 && q.length <= 4))
    .sort((a, b) => b.score - a.score);
  return scored.map((item) => item.animal);
}

const CATEGORY_WORDS: Record<string, string> = {
  哺乳: '哺乳类',
  兽: '哺乳类',
  鸟: '鸟类',
  禽: '鸟类',
  爬行: '爬行类',
  蛇: '爬行类',
  龟: '爬行类',
  鳄: '爬行类',
  两栖: '两栖类',
  蛙: '两栖类',
  鱼: '鱼类',
  昆虫: '昆虫',
};

function animalCard(animal: Animal): AssistantAnswer {
  const bullets: string[] = [];
  if (animal.distribution) bullets.push(`分布：${animal.distribution}`);
  if (animal.habits) bullets.push(`习性：${animal.habits}`);
  if (animal.threats) bullets.push(`生存威胁：${animal.threats}`);
  if (animal.measures) bullets.push(`保护措施：${animal.measures}`);

  const alias = animal.alias ? `（别名：${animal.alias}）` : '';
  const summary = animal.summary ? `\n${animal.summary}` : '';

  return {
    text: `${animal.name}${alias}，${animal.category}，保护等级 ${animal.protection_level}，濒危等级 ${animal.endangered_level}。${summary}`,
    bullets,
    refs: [{ label: `查看「${animal.name}」详情`, href: `/animals/${animal.id}` }],
    chips: [`${animal.name}吃什么？`, `${animal.name}为什么濒危？`, '遇到受伤的野生动物怎么办？'],
  };
}

const RESCUE_STEPS = [
  '先保持距离观察：确认是受伤、被困还是只是暂时停留，不要立刻上手抓。',
  '不要投喂、不要带回家饲养：错误食物和应激反应往往比伤情更致命。',
  '记录信息：拍清楚照片或视频，记下时间、地点和周围环境。',
  '联系专业机构：林业主管部门、野生动物救助站或 12345；幼鸟落巢多数情况下亲鸟就在附近，不必干预。',
  '情况紧急时在站内「我要上报」选择「救助求助」类型并附上照片，后台会跟进流转。',
];

export function answer(question: string, animals: Animal[], news: NewsItem[]): AssistantAnswer {
  const q = question.trim();
  if (!q) return welcomeAnswer();

  const wantsRescue = /受伤|救助|救它|救救|捡到|撞到|困住|迷路|落巢|幼鸟|怎么办/.test(q) &&
    /动物|鸟|兽|蛇|龟|蛙|鱼|它|野生/.test(q);
  const wantsReport = /举报|违法|非法|捕猎|捕杀|买卖|交易|贩卖|野味|投毒|陷阱|网捕/.test(q);
  const wantsLevel = /一级|二级|三有|保护等级|级别|极危|濒危|易危|近危/.test(q);
  const wantsList = /有哪些|多少种|全部|名录|都收录|介绍一下这个平台|都有什么/.test(q);

  // 1. 举报流程
  if (wantsReport) {
    return {
      text: '发现非法捕猎、交易、运输、投喂或伤害野生动物的行为，可以走站内的「违规举报」通道。',
      bullets: [
        '尽量不惊动对方，先拍照或录视频，保留时间、地点等关键信息。',
        '不要自行交涉、不要购买，避免打草惊蛇或产生交易风险。',
        '在「我要上报」中选择「违规举报」类型，地点写清楚到街道或水域名称。',
        '情况紧急（正在发生的伤害）请同时拨打 110 或当地林业部门电话。',
      ],
      refs: [{ label: '去提交违规举报', href: '/report' }],
      chips: ['举报需要留联系方式吗？', '救助求助和违规举报有什么区别？', '国家一级保护动物有哪些？'],
    };
  }

  // 2. 救助流程
  if (wantsRescue && !matchSpecies(q, animals).length) {
    const guide = news.find((item) => /救助|救助指南|受伤/.test(item.title));
    return {
      text: '遇到受伤或受困的野生动物，原则是「不接触、不投喂、及时联系专业机构」。',
      bullets: RESCUE_STEPS,
      refs: [
        ...(guide ? [{ label: `阅读《${guide.title}》`, href: `/news/${guide.id}` }] : []),
        { label: '提交救助求助', href: '/report' },
      ],
      chips: ['幼鸟掉下巢要送回吗？', '可以自己养一段时间再放生吗？', '上报后多久会有人处理？'],
    };
  }

  // 3. 命中具体物种
  const species = matchSpecies(q, animals);
  if (species.length === 1) return animalCard(species[0]);
  if (species.length > 1) {
    return {
      text: `和图鉴里这些物种有关，你想了解哪一个？`,
      bullets: species
        .slice(0, 5)
        .map(
          (item) =>
            `${item.name}：${item.category} · ${item.protection_level} · ${item.endangered_level}`,
        ),
      refs: species.slice(0, 5).map((item) => ({
        label: `查看「${item.name}」`,
        href: `/animals/${item.id}`,
      })),
      chips: species.slice(0, 3).map((item) => `${item.name}为什么濒危？`),
    };
  }

  // 4. 保护等级科普
  if (wantsLevel) {
    const first = animals.filter((item) => item.protection_level === '国家一级');
    const second = animals.filter((item) => item.protection_level === '国家二级');
    return {
      text: '国内野生动物按保护力度分国家一级、国家二级，以及「三有」动物（有重要生态、科学、社会价值）。等级越高，法律保护越严，非法猎捕、交易可能直接构成犯罪。',
      bullets: [
        first.length
          ? `站内收录的国家一级：${first.map((item) => item.name).join('、')}`
          : '站内暂无国家一级物种',
        second.length
          ? `国家二级：${second.map((item) => item.name).join('、')}`
          : '站内暂无国家二级物种',
        '濒危等级（极危/濒危/易危）来自 IUCN 评估，说的是「灭绝风险」，和保护等级是两套体系。',
      ],
      refs: [{ label: '按保护等级筛选图鉴', href: '/animals' }],
      chips: ['大熊猫是国家几级保护动物？', '极危和濒危哪个更严重？', '哪些行为算违法？'],
    };
  }

  // 5. 按类群浏览
  const groupWord = Object.keys(CATEGORY_WORDS).find((word) => q.includes(word));
  if (groupWord) {
    const category = CATEGORY_WORDS[groupWord];
    const list = animals.filter((item) => item.category === category);
    if (list.length) {
      return {
        text: `站内收录了 ${list.length} 种${category}动物，点开可以看分布、习性和保护措施。`,
        bullets: list.map(
          (item) => `${item.name}：${item.protection_level} · ${item.endangered_level}`,
        ),
        refs: [{ label: `去看${category}图鉴`, href: '/animals?category=' + encodeURIComponent(category) }],
        chips: [`${list[0].name}是什么动物？`, '它们都属于国家一级保护吗？'],
      };
    }
  }

  // 6. 平台说明
  if (wantsList) {
    return {
      text: `站内目前收录 ${animals.length} 个物种、${animals.filter((a) => a.category).length ? new Set(animals.map((a) => a.category)).size : 0} 个类群，以及 ${news.length} 条保护资讯。`,
      bullets: [
        '「动物图鉴」可按类别、保护等级、濒危等级筛选。',
        '「新闻公告」收录政策解读、活动动态和救助指南。',
        '「我要上报」支持违规举报与救助求助，可匿名提交并上传照片。',
      ],
      refs: [{ label: '进入动物图鉴', href: '/animals' }],
      chips: ['站内有哪些濒危物种？', '遇到受伤的野生动物怎么办？'],
    };
  }

  // 7. 资讯/政策
  if (/政策|新闻|名录调整|公告|活动/.test(q) && news.length) {
    return {
      text: '最近的保护资讯有这几条，点进去可以看全文。',
      bullets: news.slice(0, 3).map((item) => `${item.title}（${item.published_at?.slice(0, 10) ?? ''}）`),
      refs: news.slice(0, 3).map((item) => ({ label: item.title, href: `/news/${item.id}` })),
      chips: ['新名录调整了什么？', '普通人能为保护做什么？'],
    };
  }

  // 8. 兜底
  return {
    text: `这个问题超出了站内资料的范围。我目前能回答物种资料、保护等级、救助方式和举报流程这几类问题，换个问法试试？`,
    chips: DEFAULT_CHIPS,
    refs: [{ label: '先逛逛动物图鉴', href: '/animals' }],
  };
}
