import type { Content, Category, ReviewItem, Tag, ViewTrendItem } from "@/types";
import { generateId } from "./storage";
import { getDateBefore } from "./date";

const AUTHORS = ["张运营", "李社工", "王管理员", "赵志愿者", "陈主任"];
const SUBMITTERS = [
  "刘小明",
  "孙丽华",
  "周建国",
  "吴红梅",
  "郑海涛",
  "钱晓雯",
  "冯晓峰",
];
const AVATAR_COLORS = [
  "bg-primary-100 text-primary-700",
  "bg-accent-100 text-accent-700",
  "bg-success-100 text-success-700",
  "bg-warning-100 text-warning-700",
  "bg-purple-100 text-purple-700",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function createMockCategories(): Category[] {
  return [
    {
      id: "cat_announce",
      name: "社区公告",
      parentId: null,
      description: "重要通知、政策公告、停水停电等信息",
      sortOrder: 1,
      enabled: true,
    },
    {
      id: "cat_activity",
      name: "社区活动",
      parentId: null,
      description: "文化、体育、公益等各类活动",
      sortOrder: 2,
      enabled: true,
    },
    {
      id: "cat_activity_culture",
      name: "文化活动",
      parentId: "cat_activity",
      description: "文艺演出、书画展览、讲座等",
      sortOrder: 1,
      enabled: true,
    },
    {
      id: "cat_activity_sports",
      name: "体育健身",
      parentId: "cat_activity",
      description: "运动会、健身活动、比赛等",
      sortOrder: 2,
      enabled: true,
    },
    {
      id: "cat_service",
      name: "便民服务",
      parentId: null,
      description: "办事指南、生活服务、便民信息",
      sortOrder: 3,
      enabled: true,
    },
    {
      id: "cat_service_life",
      name: "生活服务",
      parentId: "cat_service",
      description: "家政、维修、配送等",
      sortOrder: 1,
      enabled: true,
    },
    {
      id: "cat_service_affairs",
      name: "办事指南",
      parentId: "cat_service",
      description: "各类证件办理、业务流程",
      sortOrder: 2,
      enabled: true,
    },
    {
      id: "cat_news",
      name: "社区新闻",
      parentId: null,
      description: "社区动态、人物故事、工作报道",
      sortOrder: 4,
      enabled: true,
    },
  ];
}

export function createMockTags(): Tag[] {
  const names = [
    "重要",
    "紧急",
    "置顶",
    "热门",
    "新活动",
    "免费",
    "亲子",
    "老年人",
    "志愿者",
    "环保",
    "节日",
    "培训",
    "义诊",
    "安全",
  ];
  const colors = [
    "bg-primary-100 text-primary-700",
    "bg-accent-100 text-accent-700",
    "bg-success-100 text-success-700",
    "bg-warning-100 text-warning-700",
    "bg-purple-100 text-purple-700",
    "bg-pink-100 text-pink-700",
    "bg-cyan-100 text-cyan-700",
  ];
  return names.map((name, i) => ({
    id: `tag_${i + 1}`,
    name,
    color: colors[i % colors.length],
    usageCount: randInt(3, 25),
  }));
}

const ARTICLE_TITLES = [
  ["关于社区道路改造施工的通知", "请各位居民注意施工期间出行安全"],
  ["2026年度社区居民医保缴费指南", "缴费时间、方式、标准全解读"],
  ["小区电梯维保计划公示", "本周将对所有电梯进行例行维保"],
  ["社区图书馆开放时间调整通知", "暑期延长开放，欢迎居民借阅"],
  ["垃圾分类宣传活动走进每栋楼", "共建绿色环保美好家园"],
  ["夏季用电安全提示", "高温天气请注意用电安全"],
  ["社区亲子绘画比赛开始报名", "展现孩子创意赢取精美奖品"],
  ["老年大学春季班招生启事", "丰富老年生活，学习新技能"],
  ["关于更换小区门禁系统的公告", "新系统更安全更便捷"],
  ["志愿者招募：让社区更美好", "期待您的加入，共同建设家园"],
];

const ACTIVITY_TITLES = [
  ["第六届社区邻里文化节开幕", "文艺演出+美食市集+互动游戏"],
  ["春季趣味运动会报名", "全家齐上阵，欢乐无极限"],
  ["社区义诊活动通知", "三甲医院专家坐诊，免费体检"],
  ["环保手工创意活动", "变废为宝，亲子共同参与"],
  ["端午节包粽子活动", "传承传统文化，共度佳节"],
  ["消防安全演练活动", "学习逃生技能，共建平安社区"],
  ["智能手机老年人培训班", "助您跨越数字鸿沟"],
  ["社区乒乓球友谊赛", "以球会友，锻炼身体"],
  ["青少年暑期夏令营招募", "寓教于乐，精彩一夏"],
  ["家电维修进社区便民活动", "免费维修小家电，服务送到家"],
];

export function createMockContents(
  categories: Category[],
  tags: Tag[]
): Content[] {
  const contents: Content[] = [];
  const catIds = categories.map((c) => c.id);
  const tagIds = tags.map((t) => t.id);
  const statuses: Content["status"][] = [
    "published",
    "published",
    "published",
    "published",
    "draft",
    "scheduled",
    "reviewing",
    "withdrawn",
    "deleted",
  ];

  const allTitles = [...ARTICLE_TITLES, ...ACTIVITY_TITLES];

  for (let i = 0; i < 42; i++) {
    const isActivity = i < 20 || (i >= 30 && i < 38);
    const pair = allTitles[i % allTitles.length];
    const daysAgo = randInt(0, 60);
    const createdAt = new Date(getDateBefore(daysAgo));
    createdAt.setHours(randInt(8, 20), randInt(0, 59));
    const status = i >= 38 ? "deleted" : statuses[i % statuses.length];
    const publishedAt =
      status === "published" || status === "withdrawn" || status === "deleted"
        ? new Date(createdAt.getTime() + randInt(0, 3600_000)).toISOString()
        : undefined;
    const scheduledAt =
      status === "scheduled"
        ? new Date(Date.now() + randInt(3_600_000, 7 * 86_400_000)).toISOString()
        : undefined;

    const signupLimit = isActivity ? randInt(30, 200) : undefined;
    const signupCount =
      isActivity && signupLimit
        ? randInt(0, Math.min(signupLimit, signupLimit - 5))
        : 0;
    const signupDeadline = isActivity
      ? new Date(createdAt.getTime() + randInt(3, 14) * 86_400_000).toISOString()
      : undefined;

    const contentTags: string[] = [];
    const tagCount = randInt(0, 3);
    for (let j = 0; j < tagCount; j++) {
      const t = pick(tagIds);
      if (!contentTags.includes(t)) contentTags.push(t);
    }

    const coverImages = [
      "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=400&fit=crop",
      "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800&h=400&fit=crop",
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop",
      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&h=400&fit=crop",
      "https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=800&h=400&fit=crop",
    ];

    contents.push({
      id: generateId("ctn"),
      title: pair[0],
      subtitle: pair[1],
      type: isActivity ? "activity" : "article",
      coverImage: i % 4 !== 0 ? pick(coverImages) : undefined,
      content: generateMockContent(pair[0], isActivity),
      status,
      categoryId: pick(catIds),
      tags: contentTags,
      views: randInt(50, 5800),
      signupCount,
      signupLimit,
      signupDeadline,
      isPinned: i < 3 && status === "published",
      scheduledAt,
      publishedAt,
      author: pick(AUTHORS),
      deletedAt:
        status === "deleted"
          ? new Date(Date.now() - randInt(1, 10) * 86_400_000).toISOString()
          : undefined,
      deleter: status === "deleted" ? pick(AUTHORS) : undefined,
      createdAt: createdAt.toISOString(),
      updatedAt: new Date(
        createdAt.getTime() + randInt(0, 2) * 86_400_000
      ).toISOString(),
    });
  }

  return contents.sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

function generateMockContent(title: string, isActivity: boolean): string {
  const paragraphs: string[] = [];
  paragraphs.push(
    `<h2>${title}</h2><p>亲爱的居民朋友们，大家好！为进一步提升社区服务质量，营造和谐美好的居住环境，我们特发布以下通知/活动信息，请各位居民知悉并积极参与。</p>`
  );
  if (isActivity) {
    paragraphs.push(
      `<h3>活动详情</h3><p><strong>活动时间：</strong>${randInt(2026, 2026)}年${randInt(
        6,
        12
      )}月${randInt(1, 28)}日 上午9:00-11:30</p><p><strong>活动地点：</strong>社区文化活动中心一楼多功能厅</p><p><strong>参与对象：</strong>本社区全体居民（部分活动需提前报名）</p>`
    );
    paragraphs.push(
      `<h3>活动亮点</h3><ul><li>专业团队现场指导，体验感强</li><li>互动游戏环节，参与即可获得精美礼品</li><li>现场提供免费茶水和小食</li><li>亲子共同参与，增进家庭感情</li></ul>`
    );
  } else {
    paragraphs.push(
      `<h3>具体事项说明</h3><p>为落实相关工作要求，保障居民正常生活秩序，现就有关事项说明如下：</p><ol><li>请各位居民提前做好相应准备工作</li><li>如需咨询，请拨打社区服务热线：010-8888-8888</li><li>工作时间：周一至周五 9:00-17:30</li><li>现场办公地点：社区服务中心2楼大厅</li></ol>`
    );
  }
  paragraphs.push(
    `<blockquote>温馨提示：如有特殊情况，我们将通过社区公告栏、居民微信群等渠道第一时间通知大家，请保持关注。感谢您的理解与支持！</blockquote>`
  );
  paragraphs.push(
    `<p>让我们携手共建和谐、温馨、美好的社区大家庭！</p><p style="text-align:right;"><em>——社区居委会</em></p>`
  );
  return paragraphs.join("");
}

export function createMockReviews(contents: Content[]): ReviewItem[] {
  const reviews: ReviewItem[] = [];
  const deletedContentIds = contents
    .filter((c) => c.status !== "deleted")
    .slice(0, 12)
    .map((c) => c.id);

  for (let i = 0; i < deletedContentIds.length; i++) {
    const c = contents.find((x) => x.id === deletedContentIds[i])!;
    const status: ReviewItem["reviewStatus"] =
      i < 5 ? "pending" : i < 9 ? "approved" : "rejected";
    const submitter = pick(SUBMITTERS);
    const submittedAt = new Date(
      getDateBefore(randInt(0, 7))
    ).toISOString();

    reviews.push({
      id: generateId("rvw"),
      contentId: c.id,
      submitter,
      submitterAvatar: pick(AVATAR_COLORS),
      submittedAt,
      reviewStatus: status,
      reviewer: status !== "pending" ? pick(AUTHORS) : undefined,
      reviewedAt:
        status !== "pending"
          ? new Date(
              new Date(submittedAt).getTime() + randInt(1, 48) * 3600_000
            ).toISOString()
          : undefined,
      rejectReason:
        status === "rejected"
          ? pick([
              "内容涉及敏感信息，请修改后重新提交",
              "图片清晰度不足，请重新上传",
              "活动信息与已有活动重复，请调整",
            ])
          : undefined,
      reviewNote:
        status === "approved"
          ? pick(["内容优质，已通过", "信息详实，推荐发布"])
          : undefined,
      contentPreview: {
        title: c.title,
        type: c.type,
        coverImage: c.coverImage,
        summary:
          c.subtitle ||
          c.content.replace(/<[^>]+>/g, "").slice(0, 60) + "...",
      },
    });
  }

  return reviews.sort(
    (a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
}

export function createMockViewTrends(days = 14): ViewTrendItem[] {
  const data: ViewTrendItem[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = getDateBefore(i);
    data.push({
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      views: randInt(800, 4200),
      signups: randInt(20, 280),
      publishes: randInt(0, 8),
    });
  }
  return data;
}
