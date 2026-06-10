export type ContentType = "article" | "activity";
export type ContentStatus =
  | "draft"
  | "published"
  | "scheduled"
  | "reviewing"
  | "withdrawn"
  | "deleted";

export type PromotionStatus = "normal" | "promoting" | "paused";

export interface StatusHistoryItem {
  status: ContentStatus;
  changedAt: string;
  changedBy: string;
  note?: string;
}

export interface DailyStatItem {
  date: string;
  views: number;
  signups: number;
}

export interface Content {
  id: string;
  title: string;
  subtitle?: string;
  type: ContentType;
  coverImage?: string;
  content: string;
  status: ContentStatus;
  categoryId: string;
  tags: string[];
  views: number;
  signupCount: number;
  signupLimit?: number;
  signupDeadline?: string;
  isPinned: boolean;
  scheduledAt?: string;
  publishedAt?: string;
  author: string;
  deletedAt?: string;
  deleter?: string;
  createdAt: string;
  updatedAt: string;
  statusHistory?: StatusHistoryItem[];
  promotionStatus?: PromotionStatus;
  promotionNote?: string;
  dailyStats?: DailyStatItem[];
}

export interface ActivityReportBlock {
  highConversion: {
    id: string;
    title: string;
    views: number;
    signupCount: number;
    rate: number;
  }[];
  fillingUp: {
    id: string;
    title: string;
    signupCount: number;
    signupLimit: number;
    ratio: number;
  }[];
  expired: {
    id: string;
    title: string;
    signupDeadline: string;
    signupCount: number;
  }[];
}

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  icon?: string;
  description?: string;
  sortOrder: number;
  enabled: boolean;
}

export interface ReviewItem {
  id: string;
  contentId: string;
  submitter: string;
  submitterAvatar?: string;
  submittedAt: string;
  reviewStatus: "pending" | "approved" | "rejected";
  reviewer?: string;
  reviewedAt?: string;
  rejectReason?: string;
  reviewNote?: string;
  contentPreview?: {
    title: string;
    type: ContentType;
    coverImage?: string;
    summary: string;
  };
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  usageCount: number;
}

export interface WeeklyReport {
  id: string;
  startDate: string;
  endDate: string;
  summary: {
    totalContents: number;
    totalViews: number;
    totalSignups: number;
    categoryBreakdown: { name: string; count: number }[];
    topContents: { title: string; views: number; id: string }[];
  };
  activitySection: ActivityReportBlock;
  generatedAt: string;
}

export const PROMOTION_STATUS_MAP: Record<PromotionStatus, StatusBadgeMeta> = {
  normal: {
    label: "未推广",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
  promoting: {
    label: "推广中",
    className: "bg-primary-50 text-primary-700 border-primary-100",
  },
  paused: {
    label: "暂停推广",
    className: "bg-amber-50 text-amber-700 border-amber-100",
  },
};

export interface ViewTrendItem {
  date: string;
  views: number;
  signups: number;
  publishes: number;
}

export interface StatusBadgeMeta {
  label: string;
  className: string;
}

export const STATUS_BADGE_MAP: Record<ContentStatus, StatusBadgeMeta> = {
  draft: {
    label: "草稿",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  published: {
    label: "已发布",
    className: "bg-success-50 text-success-700 border-success-100",
  },
  scheduled: {
    label: "定时发布",
    className: "bg-warning-50 text-warning-700 border-warning-100",
  },
  reviewing: {
    label: "待审核",
    className: "bg-accent-50 text-accent-700 border-accent-100",
  },
  withdrawn: {
    label: "已撤回",
    className: "bg-slate-50 text-slate-600 border-slate-200",
  },
  deleted: {
    label: "已删除",
    className: "bg-danger-50 text-danger-600 border-danger-100",
  },
};

export const REVIEW_STATUS_MAP: Record<
  ReviewItem["reviewStatus"],
  StatusBadgeMeta
> = {
  pending: {
    label: "待审核",
    className: "bg-warning-50 text-warning-700 border-warning-100",
  },
  approved: {
    label: "已通过",
    className: "bg-success-50 text-success-700 border-success-100",
  },
  rejected: {
    label: "已驳回",
    className: "bg-danger-50 text-danger-600 border-danger-100",
  },
};

export const CONTENT_TYPE_MAP: Record<ContentType, StatusBadgeMeta> = {
  article: {
    label: "图文",
    className: "bg-primary-50 text-primary-700 border-primary-100",
  },
  activity: {
    label: "活动",
    className: "bg-accent-50 text-accent-700 border-accent-100",
  },
};
