import { create } from "zustand";
import type {
  Content,
  Category,
  ReviewItem,
  Tag,
  WeeklyReport,
  ViewTrendItem,
  ContentStatus,
  StatusHistoryItem,
  PromotionStatus,
  DailyStatItem,
} from "@/types";
import { loadFromStorage, saveToStorage, generateId } from "@/utils/storage";
import {
  createMockCategories,
  createMockContents,
  createMockReviews,
  createMockTags,
  createMockViewTrends,
} from "@/utils/mock";
import { generateWeeklyReport as makeReport } from "@/utils/report";

interface AppState {
  contents: Content[];
  categories: Category[];
  reviews: ReviewItem[];
  tags: Tag[];
  reports: WeeklyReport[];
  viewTrends: ViewTrendItem[];
  sidebarCollapsed: boolean;
  loading: boolean;
  currentUser: string;

  initData: () => void;

  createContent: (data: Partial<Content>) => Content;
  updateContent: (id: string, data: Partial<Content>) => void;
  deleteContent: (id: string) => void;
  restoreContent: (id: string) => void;
  permanentlyDelete: (id: string) => void;
  emptyRecycleBin: () => void;
  duplicateContent: (id: string) => Content;
  pinContent: (id: string, pinned: boolean) => void;
  withdrawContent: (id: string) => void;
  batchPinContent: (ids: string[], pinned: boolean) => { success: number; skipped: number };
  batchWithdrawContent: (ids: string[]) => { success: number; skipped: number };
  batchDeleteContent: (ids: string[]) => { success: number; skipped: number };

  setPromotionStatus: (id: string, status: PromotionStatus) => void;
  setPromotionNote: (id: string, note: string) => void;
  ensureDailyStats: (id: string) => DailyStatItem[];

  createCategory: (data: Partial<Category>) => Category;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  approveReview: (id: string, note?: string) => void;
  rejectReview: (id: string, reason: string) => void;

  createTag: (name: string, color?: string) => Tag;
  deleteTag: (id: string) => void;

  generateWeeklyReport: (startDate: string, endDate: string) => WeeklyReport;

  checkScheduledContent: () => void;

  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;

  _persist: () => void;
}

const STORAGE_KEY = "app_data_v1";
const CURRENT_USER = "张运营";

function buildInitialData(): {
  contents: Content[];
  categories: Category[];
  reviews: ReviewItem[];
  tags: Tag[];
  viewTrends: ViewTrendItem[];
} {
  const categories = createMockCategories();
  const tags = createMockTags();
  const contents = createMockContents(categories, tags);
  const reviews = createMockReviews(contents);
  const viewTrends = createMockViewTrends(14);
  return { contents, categories, reviews, tags, viewTrends };
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function generateDailyStats(
  publishedAt: string,
  totalViews: number,
  totalSignups: number
): DailyStatItem[] {
  const start = new Date(publishedAt);
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  const N = Math.max(1, diffDays + 1);

  const ratio = 0.7 + Math.random() * 0.4;
  const weights: number[] = [];
  let weightSum = 0;
  for (let i = 0; i < N; i++) {
    const w = Math.pow(ratio, N - 1 - i) * (0.8 + Math.random() * 0.4);
    weights.push(w);
    weightSum += w;
  }

  const stats: DailyStatItem[] = [];
  let viewsLeft = totalViews;
  let signupsLeft = totalSignups;

  for (let i = 0; i < N; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const isLast = i === N - 1;
    const weight = weights[i];
    const share = weight / weightSum;

    let views: number;
    let signups: number;

    if (isLast) {
      views = Math.max(0, viewsLeft);
      signups = Math.max(0, signupsLeft);
    } else {
      views = Math.round(totalViews * share);
      signups = Math.round(totalSignups * share);
      views = Math.min(views, viewsLeft);
      signups = Math.min(signups, signupsLeft);
    }

    viewsLeft -= views;
    signupsLeft -= signups;

    stats.push({
      date: formatDate(date),
      views,
      signups,
    });
  }

  return stats;
}

export const useAppStore = create<AppState>((set, get) => ({
  contents: [],
  categories: [],
  reviews: [],
  tags: [],
  reports: [],
  viewTrends: [],
  sidebarCollapsed: false,
  loading: true,
  currentUser: CURRENT_USER,

  initData: () => {
    const saved = loadFromStorage<{
      contents: Content[];
      categories: Category[];
      reviews: ReviewItem[];
      tags: Tag[];
      reports: WeeklyReport[];
      viewTrends: ViewTrendItem[];
    } | null>(STORAGE_KEY, null);

    if (saved && saved.contents && saved.contents.length > 0) {
      set({
        contents: saved.contents,
        categories: saved.categories,
        reviews: saved.reviews,
        tags: saved.tags,
        reports: saved.reports || [],
        viewTrends: saved.viewTrends || createMockViewTrends(14),
        loading: false,
      });
    } else {
      const initial = buildInitialData();
      set({ ...initial, reports: [], loading: false });
      setTimeout(() => get()._persist(), 0);
    }
  },

  _persist: () => {
    const { contents, categories, reviews, tags, reports, viewTrends } = get();
    saveToStorage(STORAGE_KEY, {
      contents,
      categories,
      reviews,
      tags,
      reports,
      viewTrends,
    });
  },

  createContent: (data) => {
    const now = new Date().toISOString();
    const initStatus = data.status || "draft";
    const initialNote = initStatus === "published" ? "创建并立即发布" : "创建内容";
    const content: Content = {
      id: generateId("ctn"),
      title: data.title || "未命名内容",
      subtitle: data.subtitle,
      type: data.type || "article",
      coverImage: data.coverImage,
      content: data.content || "",
      status: initStatus,
      categoryId: data.categoryId || "cat_announce",
      tags: data.tags || [],
      views: 0,
      signupCount: 0,
      signupLimit: data.signupLimit,
      signupDeadline: data.signupDeadline,
      isPinned: data.isPinned || false,
      scheduledAt: data.scheduledAt,
      publishedAt:
        initStatus === "published" ? now : data.publishedAt || undefined,
      author: CURRENT_USER,
      createdAt: now,
      updatedAt: now,
      promotionStatus: "normal",
      promotionNote: undefined,
      dailyStats: undefined,
      statusHistory: [
        { status: initStatus, changedAt: now, changedBy: CURRENT_USER, note: initialNote },
      ],
    };
    const contents = [content, ...get().contents];
    set({ contents });
    setTimeout(() => get()._persist(), 0);
    return content;
  },

  updateContent: (id, data) => {
    const now = new Date().toISOString();
    const contents = get().contents.map((c) => {
      if (c.id !== id) return c;
      const next: Content = { ...c, ...data, updatedAt: now };
      if (data.status && data.status !== c.status) {
        const history: StatusHistoryItem = {
          status: data.status as ContentStatus,
          changedAt: now,
          changedBy: CURRENT_USER,
        };
        const map: Record<ContentStatus, string> = {
          draft: "保存为草稿",
          scheduled: "设置定时发布",
          published: c.publishedAt ? "重新发布" : "首次发布",
          reviewing: "提交审核",
          withdrawn: "撤回已发布",
          deleted: "删除至回收站",
        };
        history.note = map[data.status as ContentStatus] || "状态变更";
        next.statusHistory = [...(c.statusHistory || []), history];
        if (data.status === "published") {
          next.publishedAt = now;
        }
      }
      return next;
    });
    set({ contents });
    setTimeout(() => get()._persist(), 0);
  },

  deleteContent: (id) => {
    const now = new Date().toISOString();
    const contents = get().contents.map((c) => {
      if (c.id !== id) return c;
      const history: StatusHistoryItem = {
        status: "deleted",
        changedAt: now,
        changedBy: CURRENT_USER,
        note: "删除至回收站",
      };
      return {
        ...c,
        status: "deleted" as const,
        deletedAt: now,
        deleter: CURRENT_USER,
        updatedAt: now,
        statusHistory: [...(c.statusHistory || []), history],
      };
    });
    set({ contents });
    setTimeout(() => get()._persist(), 0);
  },

  restoreContent: (id) => {
    const now = new Date().toISOString();
    const contents = get().contents.map((c) => {
      if (c.id !== id) return c;
      const history: StatusHistoryItem = {
        status: "draft",
        changedAt: now,
        changedBy: CURRENT_USER,
        note: "从回收站恢复至草稿",
      };
      return {
        ...c,
        status: "draft" as const,
        deletedAt: undefined,
        deleter: undefined,
        updatedAt: now,
        statusHistory: [...(c.statusHistory || []), history],
      };
    });
    set({ contents });
    setTimeout(() => get()._persist(), 0);
  },

  permanentlyDelete: (id) => {
    const contents = get().contents.filter((c) => c.id !== id);
    set({ contents });
    setTimeout(() => get()._persist(), 0);
  },

  emptyRecycleBin: () => {
    const contents = get().contents.filter((c) => c.status !== "deleted");
    set({ contents });
    setTimeout(() => get()._persist(), 0);
  },

  duplicateContent: (id) => {
    const source = get().contents.find((c) => c.id === id);
    if (!source) throw new Error("Content not found");
    const now = new Date().toISOString();
    const copy: Content = {
      ...source,
      id: generateId("ctn"),
      title: source.title + "（副本）",
      status: "draft",
      isPinned: false,
      views: 0,
      signupCount: 0,
      publishedAt: undefined,
      scheduledAt: undefined,
      deletedAt: undefined,
      deleter: undefined,
      promotionStatus: undefined,
      promotionNote: undefined,
      dailyStats: undefined,
      createdAt: now,
      updatedAt: now,
      author: CURRENT_USER,
      statusHistory: [
        { status: "draft", changedAt: now, changedBy: CURRENT_USER, note: "复制创建副本" },
      ],
    };
    const contents = [copy, ...get().contents];
    set({ contents });
    setTimeout(() => get()._persist(), 0);
    return copy;
  },

  pinContent: (id, pinned) => {
    get().updateContent(id, { isPinned: pinned });
  },

  withdrawContent: (id) => {
    get().updateContent(id, { status: "withdrawn" });
  },

  setPromotionStatus: (id, status) => {
    const now = new Date().toISOString();
    const contents = get().contents.map((c) =>
      c.id === id ? { ...c, promotionStatus: status, updatedAt: now } : c
    );
    set({ contents });
    setTimeout(() => get()._persist(), 0);
  },

  setPromotionNote: (id, note) => {
    const now = new Date().toISOString();
    const contents = get().contents.map((c) =>
      c.id === id ? { ...c, promotionNote: note, updatedAt: now } : c
    );
    set({ contents });
    setTimeout(() => get()._persist(), 0);
  },

  ensureDailyStats: (id) => {
    const content = get().contents.find((c) => c.id === id);
    if (!content) return [];
    if (content.dailyStats && content.dailyStats.length > 0) {
      return content.dailyStats;
    }
    const publishTime = content.publishedAt || content.createdAt;
    const stats = generateDailyStats(publishTime, content.views, content.signupCount);
    const contents = get().contents.map((c) =>
      c.id === id ? { ...c, dailyStats: stats } : c
    );
    set({ contents });
    setTimeout(() => get()._persist(), 0);
    return stats;
  },

  createCategory: (data) => {
    const cat: Category = {
      id: generateId("cat"),
      name: data.name || "新栏目",
      parentId: data.parentId ?? null,
      icon: data.icon,
      description: data.description,
      sortOrder: data.sortOrder ?? get().categories.length + 1,
      enabled: data.enabled ?? true,
    };
    const categories = [...get().categories, cat];
    set({ categories });
    setTimeout(() => get()._persist(), 0);
    return cat;
  },

  updateCategory: (id, data) => {
    const categories = get().categories.map((c) =>
      c.id === id ? { ...c, ...data } : c
    );
    set({ categories });
    setTimeout(() => get()._persist(), 0);
  },

  deleteCategory: (id) => {
    const categories = get().categories.filter(
      (c) => c.id !== id && c.parentId !== id
    );
    const defaultCat = categories[0]?.id || "cat_announce";
    const contents = get().contents.map((c) =>
      c.categoryId === id ? { ...c, categoryId: defaultCat } : c
    );
    set({ categories, contents });
    setTimeout(() => get()._persist(), 0);
  },

  approveReview: (id, note) => {
    const now = new Date().toISOString();
    const reviews = get().reviews.map((r) =>
      r.id === id
        ? {
            ...r,
            reviewStatus: "approved" as const,
            reviewer: CURRENT_USER,
            reviewedAt: now,
            reviewNote: note || r.reviewNote,
          }
        : r
    );
    const rv = get().reviews.find((r) => r.id === id);
    let contents = get().contents;
    if (rv) {
      contents = contents.map((c) => {
        if (c.id !== rv.contentId) return c;
        const history: StatusHistoryItem = {
          status: "published",
          changedAt: now,
          changedBy: CURRENT_USER,
          note: "审核通过后发布",
        };
        return {
          ...c,
          status: "published" as const,
          publishedAt: now,
          updatedAt: now,
          statusHistory: [...(c.statusHistory || []), history],
        };
      });
    }
    set({ reviews, contents });
    setTimeout(() => get()._persist(), 0);
  },

  rejectReview: (id, reason) => {
    const now = new Date().toISOString();
    const reviews = get().reviews.map((r) =>
      r.id === id
        ? {
            ...r,
            reviewStatus: "rejected" as const,
            reviewer: CURRENT_USER,
            reviewedAt: now,
            rejectReason: reason,
          }
        : r
    );
    set({ reviews });
    setTimeout(() => get()._persist(), 0);
  },

  createTag: (name, color) => {
    const colors = [
      "bg-primary-100 text-primary-700",
      "bg-accent-100 text-accent-700",
      "bg-success-100 text-success-700",
      "bg-warning-100 text-warning-700",
      "bg-purple-100 text-purple-700",
      "bg-cyan-100 text-cyan-700",
    ];
    const tag: Tag = {
      id: generateId("tag"),
      name,
      color: color || colors[Math.floor(Math.random() * colors.length)],
      usageCount: 0,
    };
    const tags = [...get().tags, tag];
    set({ tags });
    setTimeout(() => get()._persist(), 0);
    return tag;
  },

  deleteTag: (id) => {
    const tags = get().tags.filter((t) => t.id !== id);
    const contents = get().contents.map((c) => ({
      ...c,
      tags: c.tags.filter((t) => t !== id),
    }));
    set({ tags, contents });
    setTimeout(() => get()._persist(), 0);
  },

  generateWeeklyReport: (startDate, endDate) => {
    const report = makeReport(startDate, endDate, get().contents, get().categories);
    const reports = [report, ...get().reports];
    set({ reports });
    setTimeout(() => get()._persist(), 0);
    return report;
  },

  checkScheduledContent: () => {
    const now = Date.now();
    const nowISO = new Date().toISOString();
    let changed = false;
    const contents = get().contents.map((c) => {
      if (
        c.status === "scheduled" &&
        c.scheduledAt &&
        new Date(c.scheduledAt).getTime() <= now
      ) {
        changed = true;
        const isRepublish = !!c.publishedAt;
        const historyNote = isRepublish
          ? "定时重新发布自动生效"
          : "定时发布自动生效";
        const history: StatusHistoryItem = {
          status: "published",
          changedAt: c.scheduledAt,
          changedBy: CURRENT_USER,
          note: historyNote,
        };
        return {
          ...c,
          status: "published" as const,
          publishedAt: c.scheduledAt,
          scheduledAt: undefined,
          updatedAt: nowISO,
          statusHistory: [
            ...(c.statusHistory || []),
            history,
          ],
        };
      }
      return c;
    });
    if (changed) {
      set({ contents });
      setTimeout(() => get()._persist(), 0);
    }
  },

  batchPinContent: (ids, pinned) => {
    if (ids.length === 0) return { success: 0, skipped: 0 };
    const now = new Date().toISOString();
    const idSet = new Set(ids);
    let success = 0;
    const contents = get().contents.map((c) => {
      if (!idSet.has(c.id)) return c;
      if (c.status === "deleted") return c;
      success++;
      return { ...c, isPinned: pinned, updatedAt: now };
    });
    const skipped = ids.length - success;
    set({ contents });
    setTimeout(() => get()._persist(), 0);
    return { success, skipped };
  },

  batchWithdrawContent: (ids) => {
    if (ids.length === 0) return { success: 0, skipped: 0 };
    const now = new Date().toISOString();
    const idSet = new Set(ids);
    let success = 0;
    const contents = get().contents.map((c) => {
      if (!idSet.has(c.id)) return c;
      if (c.status !== "published") return c;
      success++;
      const history: StatusHistoryItem = {
        status: "withdrawn",
        changedAt: now,
        changedBy: CURRENT_USER,
        note: "批量撤回",
      };
      return {
        ...c,
        status: "withdrawn" as const,
        updatedAt: now,
        statusHistory: [
          ...(c.statusHistory || []),
          history,
        ],
      };
    });
    const skipped = ids.length - success;
    set({ contents });
    setTimeout(() => get()._persist(), 0);
    return { success, skipped };
  },

  batchDeleteContent: (ids) => {
    if (ids.length === 0) return { success: 0, skipped: 0 };
    const now = new Date().toISOString();
    const idSet = new Set(ids);
    let success = 0;
    const contents = get().contents.map((c) => {
      if (!idSet.has(c.id)) return c;
      if (c.status === "deleted") return c;
      success++;
      const history: StatusHistoryItem = {
        status: "deleted",
        changedAt: now,
        changedBy: CURRENT_USER,
        note: "批量删除",
      };
      return {
        ...c,
        status: "deleted" as const,
        deletedAt: now,
        deleter: CURRENT_USER,
        updatedAt: now,
        statusHistory: [
          ...(c.statusHistory || []),
          history,
        ],
      };
    });
    const skipped = ids.length - success;
    set({ contents });
    setTimeout(() => get()._persist(), 0);
    return { success, skipped };
  },

  toggleSidebar: () =>
    set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
}));
