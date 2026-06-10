import type { Content, Category, WeeklyReport } from "@/types";
import { generateId } from "./storage";
import { formatDate } from "./date";

export function generateWeeklyReport(
  startDate: string,
  endDate: string,
  contents: Content[],
  categories: Category[]
): WeeklyReport {
  const start = new Date(startDate).getTime();
  const endRaw = new Date(endDate);
  endRaw.setHours(23, 59, 59, 999);
  const end = endRaw.getTime();

  const periodContents = contents.filter((c) => {
    if (c.status !== "published") return false;
    if (!c.publishedAt) return false;
    const t = new Date(c.publishedAt).getTime();
    return t >= start && t <= end;
  });

  const totalContents = periodContents.length;
  const totalViews = periodContents.reduce((sum, c) => sum + c.views, 0);
  const totalSignups = periodContents.reduce((sum, c) => sum + c.signupCount, 0);

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const categoryCount = new Map<string, number>();
  periodContents.forEach((c) => {
    const name = categoryMap.get(c.categoryId) || "未分类";
    categoryCount.set(name, (categoryCount.get(name) || 0) + 1);
  });
  const categoryBreakdown = Array.from(categoryCount.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const topContents = [...periodContents]
    .sort((a, b) => b.views - a.views)
    .slice(0, 10)
    .map((c) => ({ title: c.title, views: c.views, id: c.id }));

  const now = Date.now();

  const highConversion = periodContents
    .filter((c) => c.type === "activity" && c.views > 0)
    .map((c) => ({
      id: c.id,
      title: c.title,
      views: c.views,
      signupCount: c.signupCount,
      rate: Number(((c.signupCount / c.views) * 100).toFixed(2)),
    }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 5);

  const fillingUp = periodContents
    .filter((c) => {
      if (c.type !== "activity") return false;
      const limit = c.signupLimit ?? Number.MAX_VALUE;
      if (limit === Number.MAX_VALUE) return false;
      return c.signupCount / limit >= 0.8;
    })
    .map((c) => {
      const limit = c.signupLimit!;
      return {
        id: c.id,
        title: c.title,
        signupCount: c.signupCount,
        signupLimit: limit,
        ratio: Number((c.signupCount / limit).toFixed(3)),
      };
    })
    .sort((a, b) => b.ratio - a.ratio);

  const expired = periodContents
    .filter(
      (c) =>
        c.type === "activity" &&
        c.signupDeadline &&
        new Date(c.signupDeadline).getTime() < now
    )
    .map((c) => ({
      id: c.id,
      title: c.title,
      signupDeadline: c.signupDeadline!,
      signupCount: c.signupCount,
    }))
    .sort(
      (a, b) =>
        new Date(b.signupDeadline).getTime() - new Date(a.signupDeadline).getTime()
    );

  return {
    id: generateId("rpt"),
    startDate,
    endDate,
    summary: {
      totalContents,
      totalViews,
      totalSignups,
      categoryBreakdown,
      topContents,
    },
    activitySection: {
      highConversion,
      fillingUp,
      expired,
    },
    generatedAt: new Date().toISOString(),
  };
}

export function renderReportText(report: WeeklyReport): string {
  const { startDate, endDate, summary, activitySection } = report;
  const lines: string[] = [];

  lines.push(`📰 社区周报（${formatDate(startDate, "date")} ~ ${formatDate(endDate, "date")}）`);
  lines.push("");
  lines.push(`【内容概览】`);
  lines.push(`• 新增内容：${summary.totalContents} 篇`);
  lines.push(`• 累计阅读量：${summary.totalViews.toLocaleString()} 次`);
  lines.push(`• 活动报名：${summary.totalSignups.toLocaleString()} 人`);
  lines.push("");

  if (summary.categoryBreakdown.length > 0) {
    lines.push(`【栏目分布】`);
    const maxCount = Math.max(...summary.categoryBreakdown.map((c) => c.count));
    summary.categoryBreakdown.forEach((c) => {
      const bar = "█".repeat(Math.round((c.count / maxCount) * 10)) || "▏";
      lines.push(`• ${c.name.padEnd(8)} ${bar} ${c.count}篇`);
    });
    lines.push("");
  }

  if (summary.topContents.length > 0) {
    lines.push(`【热门内容 TOP ${Math.min(5, summary.topContents.length)}】`);
    summary.topContents.slice(0, 5).forEach((c, i) => {
      lines.push(
        `  ${i + 1}. ${c.title} —— ${c.views.toLocaleString()}阅读`
      );
    });
    lines.push("");
  }

  lines.push(`【活动运营专题】`);
  lines.push("");

  if (activitySection.highConversion.length > 0) {
    lines.push(`📊 高转化活动 TOP ${activitySection.highConversion.length}`);
    activitySection.highConversion.forEach((c, i) => {
      lines.push(
        `  ${i + 1}. ${c.title} —— ${c.rate.toFixed(1)}%转化（${c.views}阅读 / ${c.signupCount}报名）`
      );
    });
    lines.push("");
  }

  lines.push(`🎯 报名即将截止活动（≥80%）`);
  if (activitySection.fillingUp.length > 0) {
    activitySection.fillingUp.forEach((c, i) => {
      lines.push(
        `  ${i + 1}. ${c.title} —— 进度 ${(c.ratio * 100).toFixed(0)}%（${c.signupCount}/${c.signupLimit}）`
      );
    });
  } else {
    lines.push(`  （暂无达到阈值的活动）`);
  }
  lines.push("");

  lines.push(`⏰ 本周已截止活动`);
  if (activitySection.expired.length > 0) {
    activitySection.expired.forEach((c, i) => {
      lines.push(
        `  ${i + 1}. ${c.title} —— 截止时间：${formatDate(c.signupDeadline)}（${c.signupCount}人报名）`
      );
    });
  } else {
    lines.push(`  （本周无截止活动）`);
  }
  lines.push("");

  lines.push(`— 生成时间：${formatDate(report.generatedAt)} —`);

  return lines.join("\n");
}
