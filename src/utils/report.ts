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
    generatedAt: new Date().toISOString(),
  };
}

export function renderReportText(report: WeeklyReport): string {
  const { startDate, endDate, summary } = report;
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

  lines.push(`— 生成时间：${formatDate(report.generatedAt)} —`);

  return lines.join("\n");
}
