import { useMemo, useState } from "react";
import {
  BarChart3,
  FileText,
  Eye,
  Users,
  TrendingUp,
  Calendar,
  Newspaper,
  FileSpreadsheet,
  Copy,
  Check,
  Target,
  ChevronRight,
  Clock,
  UserPlus,
  X as XIcon,
  Megaphone,
  Pause,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import LineChart from "@/components/charts/LineChart";
import BarChart from "@/components/charts/BarChart";
import PieChart from "@/components/charts/PieChart";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { renderReportText } from "@/utils/report";
import { formatDate, getWeekRange, getDateBefore } from "@/utils/date";
import type { WeeklyReport, Content, PromotionStatus } from "@/types";
import { PROMOTION_STATUS_MAP } from "@/types";
import { cn } from "@/lib/utils";

const PIE_COLORS = [
  "#2563eb",
  "#f97316",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

type TrendRange = "7d" | "14d";
type ReportRangePreset = "thisWeek" | "lastWeek" | "custom";

export default function DashboardPage() {
  const {
    contents,
    categories,
    viewTrends,
    generateWeeklyReport,
    ensureDailyStats,
    setPromotionStatus,
    setPromotionNote,
  } = useAppStore();

  const [trendRange, setTrendRange] = useState<TrendRange>("14d");
  const [reportPreset, setReportPreset] = useState<ReportRangePreset>("thisWeek");
  const [reportStartDate, setReportStartDate] = useState<string>(
    formatDate(getWeekRange().start, "date")
  );
  const [reportEndDate, setReportEndDate] = useState<string>(
    formatDate(getWeekRange().end, "date")
  );
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [currentReport, setCurrentReport] = useState<WeeklyReport | null>(null);
  const [copied, setCopied] = useState(false);
  const [activityDetailOpen, setActivityDetailOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Content | null>(null);
  const [promotionNoteInput, setPromotionNoteInput] = useState("");

  const activeContents = useMemo(
    () => contents.filter((c) => c.status !== "deleted"),
    [contents]
  );

  const promotionOverview = useMemo(() => {
    const activities = activeContents.filter((c) => c.type === "activity");
    const promoting = activities.filter(
      (c) => c.promotionStatus === "promoting"
    ).length;
    const paused = activities.filter(
      (c) => c.promotionStatus === "paused"
    ).length;
    return { promoting, paused };
  }, [activeContents]);

  const stats = useMemo(() => {
    const totalCount = activeContents.length;
    const publishedCount = activeContents.filter(
      (c) => c.status === "published"
    ).length;
    const draftReviewCount = activeContents.filter(
      (c) => c.status === "draft" || c.status === "reviewing"
    ).length;
    const totalViews = activeContents.reduce((sum, c) => sum + c.views, 0);
    const totalSignups = activeContents.reduce(
      (sum, c) => sum + c.signupCount,
      0
    );
    const sevenDaysAgo = getDateBefore(7).getTime();
    const weeklyPublished = activeContents.filter(
      (c) => new Date(c.createdAt).getTime() >= sevenDaysAgo
    ).length;

    return [
      {
        label: "内容总数",
        value: totalCount.toLocaleString(),
        change: "+12",
        icon: FileText,
        color: "from-blue-500 to-blue-600",
      },
      {
        label: "已发布",
        value: publishedCount.toLocaleString(),
        change: "+5",
        icon: Eye,
        color: "from-emerald-500 to-emerald-600",
      },
      {
        label: "草稿待审",
        value: draftReviewCount.toLocaleString(),
        change: "-2",
        icon: FileSpreadsheet,
        color: "from-violet-500 to-violet-600",
      },
      {
        label: "总阅读量",
        value: totalViews.toLocaleString(),
        change: "+8.5%",
        icon: BarChart3,
        color: "from-orange-500 to-orange-600",
      },
      {
        label: "总报名数",
        value: totalSignups.toLocaleString(),
        change: "+23",
        icon: Users,
        color: "from-pink-500 to-pink-600",
      },
      {
        label: "本周发布",
        value: weeklyPublished.toLocaleString(),
        change: "+3",
        icon: Calendar,
        color: "from-cyan-500 to-cyan-600",
      },
    ];
  }, [activeContents]);

  const lineChartData = useMemo(() => {
    const sliced =
      trendRange === "7d" ? viewTrends.slice(-7) : viewTrends;
    return sliced.map((t) => ({
      date: t.date.slice(5),
      value: t.views,
      value2: t.signups,
    }));
  }, [viewTrends, trendRange]);

  const barChartData = useMemo(() => {
    const sliced =
      trendRange === "7d" ? viewTrends.slice(-7) : viewTrends;
    return sliced.map((t) => ({
      label: t.date.slice(5),
      value: t.publishes,
    }));
  }, [viewTrends, trendRange]);

  const pieChartData = useMemo(() => {
    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
    const countMap = new Map<string, number>();
    activeContents.forEach((c) => {
      const name = categoryMap.get(c.categoryId) || "未分类";
      countMap.set(name, (countMap.get(name) || 0) + 1);
    });
    const entries = Array.from(countMap.entries());
    return entries.map(([label, value], i) => ({
      label,
      value,
      color: PIE_COLORS[i % PIE_COLORS.length],
    }));
  }, [activeContents, categories]);

  const hotContents = useMemo(() => {
    return [...activeContents]
      .filter((c) => c.status === "published")
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);
  }, [activeContents]);

  const conversionData = useMemo(() => {
    const activities = activeContents.filter(
      (c) => c.type === "activity" && c.status === "published"
    );
    const totalViews = activities.reduce((sum, c) => sum + c.views, 0);
    const totalSignups = activities.reduce((sum, c) => sum + c.signupCount, 0);
    const overallRate = totalViews > 0 ? (totalSignups / totalViews) * 100 : 0;
    const topConversion = [...activities]
      .filter((c) => c.views > 0)
      .sort((a, b) => (b.signupCount / b.views) - (a.signupCount / a.views))
      .slice(0, 5)
      .map((c) => ({
        id: c.id,
        title: c.title,
        views: c.views,
        signupCount: c.signupCount,
        signupLimit: c.signupLimit,
        signupDeadline: c.signupDeadline,
        publishedAt: c.publishedAt,
        rate: (c.signupCount / c.views) * 100,
        categoryName: categories.find((cat) => cat.id === c.categoryId)?.name || "未分类",
        raw: c,
      }));
    return { overallRate, totalViews, totalSignups, topConversion, activityCount: activities.length };
  }, [activeContents, categories]);

  const getCategoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name || "未分类";

  const resolveReportRange = () => {
    if (reportPreset === "thisWeek") {
      const { start, end } = getWeekRange();
      return {
        start: formatDate(start, "date"),
        end: formatDate(end, "date"),
      };
    }
    if (reportPreset === "lastWeek") {
      const now = new Date();
      now.setDate(now.getDate() - 7);
      const { start, end } = getWeekRange(now);
      return {
        start: formatDate(start, "date"),
        end: formatDate(end, "date"),
      };
    }
    return { start: reportStartDate, end: reportEndDate };
  };

  const handleGenerateReport = () => {
    const { start, end } = resolveReportRange();
    if (!start || !end) return;
    const report = generateWeeklyReport(start, end);
    setCurrentReport(report);
    setReportModalOpen(true);
  };

  const handleCopyReport = async () => {
    if (!currentReport) return;
    const text = renderReportText(currentReport);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenActivityDetail = (activity: Content) => {
    setSelectedActivity(activity);
    setPromotionNoteInput(activity.promotionNote || "");
    setActivityDetailOpen(true);
  };

  const handleSavePromotionNote = () => {
    if (!selectedActivity) return;
    setPromotionNote(selectedActivity.id, promotionNoteInput);
  };

  const handleChangePromotionStatus = (status: PromotionStatus) => {
    if (!selectedActivity) return;
    setPromotionStatus(selectedActivity.id, status);
  };

  const reportText = currentReport ? renderReportText(currentReport) : "";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">数据概览</h1>
          <p className="text-sm text-slate-500 mt-1">
            社区内容运营数据总览
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <TrendingUp className="w-4 h-4 text-emerald-500" />
          <span>较上周增长 12.5%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isPositive = !stat.change.startsWith("-");
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-card-hover transition-shadow duration-200"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-800 mt-2">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-sm`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-3 text-xs">
                <TrendingUp
                  className={`w-3.5 h-3.5 ${
                    isPositive ? "text-emerald-500" : "text-danger-500 rotate-180"
                  }`}
                />
                <span
                  className={`font-medium ${
                    isPositive ? "text-emerald-600" : "text-danger-600"
                  }`}
                >
                  {stat.change}
                </span>
                <span className="text-slate-400">较上周</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-slate-800">
              阅读量 &amp; 报名数趋势
            </h2>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              <button
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  trendRange === "7d"
                    ? "bg-white text-primary-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-800"
                }`}
                onClick={() => setTrendRange("7d")}
              >
                近7天
              </button>
              <button
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  trendRange === "14d"
                    ? "bg-white text-primary-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-800"
                }`}
                onClick={() => setTrendRange("14d")}
              >
                近14天
              </button>
            </div>
          </div>
          <div className="w-full">
            <LineChart
              data={lineChartData}
              height={260}
              labels={{ line1: "阅读量", line2: "报名数" }}
              colors={{ line1: "#3b82f6", line2: "#f97316" }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-slate-800">
              内容发布统计
            </h2>
            <Newspaper className="w-5 h-5 text-slate-400" />
          </div>
          <div className="w-full">
            <BarChart data={barChartData} height={260} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-5">
            栏目分布
          </h2>
          <div className="w-full flex justify-center">
            <PieChart data={pieChartData} size={240} />
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">热门内容</h2>
            <span className="text-xs text-slate-400">按浏览量排序 · TOP 5</span>
          </div>
          <div className="divide-y divide-slate-100">
            {hotContents.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-400">
                暂无已发布内容
              </div>
            ) : (
              hotContents.map((c, i) => (
                <div
                  key={c.id}
                  className="px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold shrink-0 ${
                      i === 0
                        ? "bg-amber-100 text-amber-700"
                        : i === 1
                        ? "bg-slate-200 text-slate-700"
                        : i === 2
                        ? "bg-orange-100 text-orange-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {c.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatDate(c.createdAt, "date")} · {getCategoryName(c.categoryId)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700 shrink-0">
                    <Eye className="w-4 h-4 text-slate-400" />
                    {c.views.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center shadow-sm">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">报名转化率</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  活动阅读 → 报名转化分析
                </p>
              </div>
            </div>
            <div className="text-center py-4">
              <p className="text-4xl font-bold text-slate-800">
                {conversionData.overallRate.toFixed(1)}%
              </p>
              <p className="text-sm text-slate-500 mt-2">整体活动转化率</p>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
              <div className="text-center">
                <p className="text-lg font-semibold text-slate-700">
                  {conversionData.totalViews.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">活动总阅读</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-accent-600">
                  {conversionData.totalSignups.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">活动总报名</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400">
                共 {conversionData.activityCount} 个已发布活动参与统计
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center shadow-sm">
                <Megaphone className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">推广动作概览</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  活动推广状态统计
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-primary-100 bg-primary-50 p-4 text-center">
                <div className="w-8 h-8 mx-auto mb-2 rounded-lg bg-primary-100 flex items-center justify-center">
                  <Megaphone className="w-4 h-4 text-primary-600" />
                </div>
                <p className="text-2xl font-bold text-primary-700">
                  {promotionOverview.promoting}
                </p>
                <p className="text-xs text-primary-600 mt-1">推广中</p>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-center">
                <div className="w-8 h-8 mx-auto mb-2 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Pause className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-2xl font-bold text-amber-700">
                  {promotionOverview.paused}
                </p>
                <p className="text-xs text-amber-600 mt-1">已暂停</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">高转化活动 TOP 5</h2>
            <span className="text-xs text-slate-400">报名/阅读 · 仅统计阅读量 &gt; 0</span>
          </div>
          <div className="divide-y divide-slate-100">
            {conversionData.topConversion.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-400">
                暂无已发布的活动内容
              </div>
            ) : (
              conversionData.topConversion.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => handleOpenActivityDetail(item.raw)}
                  className="w-full px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors text-left group"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold shrink-0 ${
                      i === 0
                        ? "bg-accent-100 text-accent-700"
                        : i === 1
                        ? "bg-amber-100 text-amber-700"
                        : i === 2
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-slate-800 truncate group-hover:text-primary-700">
                        {item.title}
                      </p>
                      {(item.raw.promotionStatus === "promoting" ||
                        item.raw.promotionStatus === "paused") && (
                        <span
                          title={item.raw.promotionNote || undefined}
                          className={cn(
                            "inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-medium",
                            PROMOTION_STATUS_MAP[item.raw.promotionStatus].className
                          )}
                        >
                          {PROMOTION_STATUS_MAP[item.raw.promotionStatus].label}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.categoryName} · {item.views.toLocaleString()} 阅读 · {item.signupCount.toLocaleString()} 报名
                    </p>
                  </div>
                  <div className="shrink-0 text-right flex items-center gap-2">
                    <p className={`text-sm font-bold ${
                      item.rate >= 20
                        ? "text-emerald-600"
                        : item.rate >= 10
                        ? "text-accent-600"
                        : "text-slate-600"
                    }`}>
                      {item.rate.toFixed(1)}%
                    </p>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary-500 transition-colors" />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-sm">
              <FileSpreadsheet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">社区周报</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                一键生成指定周期的内容运营周报
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-3">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              时间范围
            </label>
            <select
              className="input-base"
              value={reportPreset}
              onChange={(e) => {
                const preset = e.target.value as ReportRangePreset;
                setReportPreset(preset);
                if (preset === "thisWeek") {
                  const { start, end } = getWeekRange();
                  setReportStartDate(formatDate(start, "date"));
                  setReportEndDate(formatDate(end, "date"));
                } else if (preset === "lastWeek") {
                  const now = new Date();
                  now.setDate(now.getDate() - 7);
                  const { start, end } = getWeekRange(now);
                  setReportStartDate(formatDate(start, "date"));
                  setReportEndDate(formatDate(end, "date"));
                }
              }}
            >
              <option value="thisWeek">本周</option>
              <option value="lastWeek">上周</option>
              <option value="custom">自定义</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              开始日期
            </label>
            <input
              type="date"
              className="input-base"
              value={reportStartDate}
              disabled={reportPreset !== "custom"}
              onChange={(e) => setReportStartDate(e.target.value)}
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              结束日期
            </label>
            <input
              type="date"
              className="input-base"
              value={reportEndDate}
              disabled={reportPreset !== "custom"}
              onChange={(e) => setReportEndDate(e.target.value)}
            />
          </div>

          <div className="sm:col-span-3">
            <Button
              variant="primary"
              className="w-full"
              icon={<FileSpreadsheet className="w-4 h-4" />}
              onClick={handleGenerateReport}
            >
              一键生成周报
            </Button>
          </div>
        </div>
      </div>

      <Modal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="社区周报预览"
        width={680}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setReportModalOpen(false)}
            >
              关闭
            </Button>
            <Button
              variant="primary"
              icon={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              onClick={handleCopyReport}
            >
              {copied ? "已复制" : "复制文本"}
            </Button>
          </>
        }
      >
        <div className="bg-slate-50 rounded-lg p-5 font-mono text-sm text-slate-700 whitespace-pre-wrap leading-relaxed border border-slate-200">
          {reportText}
        </div>
      </Modal>

      <Modal
        open={activityDetailOpen}
        onClose={() => setActivityDetailOpen(false)}
        title="活动效果详情"
        width={760}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setActivityDetailOpen(false)}
            >
              关闭
            </Button>
            {selectedActivity && (
              <Button
                variant="primary"
                icon={<BarChart3 className="w-4 h-4" />}
                onClick={() => {
                  window.location.href = `/contents/edit/${selectedActivity.id}`;
                }}
              >
                查看/编辑内容
              </Button>
            )}
          </>
        }
      >
        {selectedActivity && (() => {
          const rate =
            selectedActivity.views > 0
              ? (selectedActivity.signupCount / selectedActivity.views) * 100
              : 0;
          const remaining = selectedActivity.signupLimit
            ? Math.max(0, selectedActivity.signupLimit - selectedActivity.signupCount)
            : null;
          const deadlinePassed = selectedActivity.signupDeadline
            ? new Date(selectedActivity.signupDeadline).getTime() < Date.now()
            : false;

          const freshActivity = useAppStore.getState().contents.find(
            (c) => c.id === selectedActivity.id
          ) || selectedActivity;
          const dailyStats = freshActivity.dailyStats?.length
            ? freshActivity.dailyStats
            : ensureDailyStats(freshActivity.id);
          const slicedStats = dailyStats.slice(-14);
          const trendData = slicedStats.map((s) => ({
            date: s.date.slice(5),
            value: s.views,
            value2: s.signups,
          }));

          const currentStatus: PromotionStatus =
            freshActivity.promotionStatus || "normal";

          return (
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-20 h-20 rounded-xl bg-slate-100 shrink-0 overflow-hidden flex items-center justify-center">
                  {selectedActivity.coverImage ? (
                    <img
                      src={selectedActivity.coverImage}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <FileText className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold text-slate-800 leading-snug line-clamp-2">
                      {selectedActivity.title}
                    </h3>
                    {(currentStatus === "promoting" || currentStatus === "paused") && (
                      <span
                        title={freshActivity.promotionNote || undefined}
                        className={cn(
                          "inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-medium",
                          PROMOTION_STATUS_MAP[currentStatus].className
                        )}
                      >
                        {PROMOTION_STATUS_MAP[currentStatus].label}
                      </span>
                    )}
                  </div>
                  {selectedActivity.subtitle && (
                    <p className="text-sm text-slate-500 mt-1.5 line-clamp-2">
                      {selectedActivity.subtitle}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-2">
                    {categories.find((c) => c.id === selectedActivity.categoryId)?.name ||
                      "未分类"}{" "}
                    · 发布于 {selectedActivity.publishedAt
                      ? formatDate(selectedActivity.publishedAt)
                      : "—"}
                  </p>
                </div>
                <div
                  className={`px-3 py-1.5 rounded-lg text-sm font-bold ${
                    rate >= 20
                      ? "bg-emerald-100 text-emerald-700"
                      : rate >= 10
                      ? "bg-accent-100 text-accent-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {rate.toFixed(1)}%
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-primary-50 border border-primary-100 p-4">
                  <div className="flex items-center gap-1.5 text-xs text-primary-600 mb-1">
                    <Eye className="w-3.5 h-3.5" />
                    阅读量
                  </div>
                  <p className="text-2xl font-bold text-slate-800">
                    {selectedActivity.views.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-accent-50 border border-accent-100 p-4">
                  <div className="flex items-center gap-1.5 text-xs text-accent-600 mb-1">
                    <UserPlus className="w-3.5 h-3.5" />
                    已报名
                  </div>
                  <p className="text-2xl font-bold text-slate-800">
                    {selectedActivity.signupCount.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 mb-1">
                    <Users className="w-3.5 h-3.5" />
                    报名上限
                  </div>
                  <p className="text-2xl font-bold text-slate-800">
                    {selectedActivity.signupLimit
                      ? selectedActivity.signupLimit.toLocaleString()
                      : "不限"}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-100 p-4">
                  <div className="flex items-center gap-1.5 text-xs text-amber-600 mb-1">
                    <Clock className="w-3.5 h-3.5" />
                    剩余名额
                  </div>
                  <p className="text-2xl font-bold text-slate-800">
                    {remaining === null
                      ? "不限"
                      : remaining === 0
                      ? "已满"
                      : remaining.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <p className="text-xs text-slate-500 font-medium">报名截止时间</p>
                  {selectedActivity.signupDeadline ? (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span
                        className={`text-sm font-medium ${
                          deadlinePassed ? "text-slate-400" : "text-slate-700"
                        }`}
                      >
                        {formatDate(selectedActivity.signupDeadline)}
                      </span>
                      {deadlinePassed && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                          已截止
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">未设置截止时间</p>
                  )}
                </div>
                <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <p className="text-xs text-slate-500 font-medium">报名进度</p>
                  {selectedActivity.signupLimit ? (
                    <>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            (selectedActivity.signupCount /
                              selectedActivity.signupLimit) >=
                            0.9
                              ? "bg-danger-500"
                              : "bg-accent-500"
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              (selectedActivity.signupCount /
                                selectedActivity.signupLimit) *
                                100
                            )}%`,
                          }}
                        />
                      </div>
                      <p className="text-xs text-slate-500">
                        已报名 {selectedActivity.signupCount.toLocaleString()} / 上限{" "}
                        {selectedActivity.signupLimit.toLocaleString()}（
                        {(
                          (selectedActivity.signupCount /
                            selectedActivity.signupLimit) *
                          100
                        ).toFixed(1)}
                        %）
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-slate-400">无上限设置</p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-sm font-semibold text-slate-700">
                    每日数据明细
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">
                          日期
                        </th>
                        <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">
                          阅读量
                        </th>
                        <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">
                          报名数
                        </th>
                        <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">
                          当日转化率
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {slicedStats.map((s, idx) => {
                        const dailyRate =
                          s.signups > 0 && s.views > 0
                            ? ((s.signups / s.views) * 100).toFixed(1) + "%"
                            : "0.0%";
                        return (
                          <tr
                            key={s.date}
                            className={cn(
                              "border-b border-slate-50",
                              idx < slicedStats.length - 1 && "hover:bg-slate-50/50"
                            )}
                          >
                            <td className="px-4 py-2.5 text-slate-700">
                              {s.date.slice(5)}
                            </td>
                            <td className="px-4 py-2.5 text-right text-slate-700 tabular-nums">
                              {s.views.toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 text-right text-accent-600 tabular-nums font-medium">
                              {s.signups.toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 text-right text-slate-700 tabular-nums">
                              {dailyRate}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-semibold text-slate-700">
                    近 {slicedStats.length} 天转化趋势
                  </h4>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" />
                      阅读量
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-orange-500" />
                      报名数
                    </span>
                  </div>
                </div>
                <div className="w-full">
                  <LineChart
                    data={trendData}
                    height={200}
                    labels={{ line1: "阅读量", line2: "报名数" }}
                    colors={{ line1: "#3b82f6", line2: "#f97316" }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-5">
                <h4 className="text-sm font-semibold text-slate-700 mb-4">
                  运营动作
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <p className="text-xs text-slate-500 mb-2.5 font-medium">
                      推广状态
                    </p>
                    <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                      {(["normal", "promoting", "paused"] as PromotionStatus[]).map(
                        (status) => {
                          const isActive = currentStatus === status;
                          const meta = PROMOTION_STATUS_MAP[status];
                          return (
                            <button
                              key={status}
                              onClick={() => handleChangePromotionStatus(status)}
                              className={cn(
                                "px-3.5 py-1.5 text-xs font-medium rounded-md transition-all",
                                isActive
                                  ? "bg-primary-600 text-white shadow-sm"
                                  : "text-slate-600 hover:text-slate-800 hover:bg-white"
                              )}
                            >
                              {meta.label}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-2.5 font-medium">
                      复盘备注
                    </p>
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={promotionNoteInput}
                        onChange={(e) => setPromotionNoteInput(e.target.value)}
                        placeholder="记录本次推广复盘、效果评估、后续建议..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                      />
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={handleSavePromotionNote}
                        >
                          保存备注
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
