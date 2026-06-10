import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  SlidersHorizontal,
  FileText,
  Calendar,
  Eye,
  PenLine,
  Trash2,
  MoreHorizontal,
  X,
  Undo2,
  Pin,
  PinOff,
  Square,
  CheckSquare,
  Check,
  AlertTriangle,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { STATUS_BADGE_MAP, CONTENT_TYPE_MAP } from "@/types";
import type { ContentStatus } from "@/types";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type BatchAction = "withdraw" | "pin" | "unpin" | "delete";

interface BatchResult {
  action: BatchAction;
  actionLabel: string;
  success: number;
  skipped: number;
}

const STATUS_ICON_MAP: Record<ContentStatus, string> = {
  draft: "📋",
  published: "✅",
  scheduled: "⏰",
  reviewing: "📝",
  withdrawn: "♻️",
  deleted: "🗑️",
};

export default function ContentListPage() {
  const contents = useAppStore((s) => s.contents);
  const categories = useAppStore((s) => s.categories);
  const deleteContent = useAppStore((s) => s.deleteContent);
  const pinContent = useAppStore((s) => s.pinContent);
  const duplicateContent = useAppStore((s) => s.duplicateContent);
  const withdrawContent = useAppStore((s) => s.withdrawContent);
  const batchPinContent = useAppStore((s) => s.batchPinContent);
  const batchWithdrawContent = useAppStore((s) => s.batchWithdrawContent);
  const batchDeleteContent = useAppStore((s) => s.batchDeleteContent);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchResult, setBatchResult] = useState<BatchResult | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
    mode?: "danger" | "default";
    confirmText?: string;
  } | null>(null);

  const filteredContents = useMemo(
    () =>
      contents.filter((c) => {
        if (c.status === "deleted") return false;
        if (search && !c.title.toLowerCase().includes(search.toLowerCase()))
          return false;
        if (statusFilter !== "all" && c.status !== statusFilter) return false;
        return true;
      }),
    [contents, search, statusFilter]
  );

  const filteredIds = useMemo(
    () => new Set(filteredContents.map((c) => c.id)),
    [filteredContents]
  );

  const allChecked =
    filteredContents.length > 0 &&
    filteredContents.every((c) => selectedIds.has(c.id));

  const indeterminate =
    selectedIds.size > 0 && !allChecked;

  const getCategoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name || "未分类";

  const statusOptions = [
    { value: "all", label: "全部状态" },
    { value: "draft", label: "草稿" },
    { value: "reviewing", label: "待审核" },
    { value: "scheduled", label: "定时发布" },
    { value: "published", label: "已发布" },
    { value: "withdrawn", label: "已撤回" },
  ];

  const selectedStatusCounts = useMemo(() => {
    const counts = new Map<ContentStatus, number>();
    selectedIds.forEach((id) => {
      const c = contents.find((x) => x.id === id);
      if (c) {
        counts.set(c.status, (counts.get(c.status) || 0) + 1);
      }
    });
    return counts;
  }, [selectedIds, contents]);

  const toggleAll = () => {
    if (allChecked) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        filteredIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        filteredIds.forEach((id) => next.add(id));
        return next;
      });
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  const selectedPublished = useMemo(
    () =>
      contents.filter(
        (c) => selectedIds.has(c.id) && c.status === "published"
      ).length,
    [selectedIds, contents]
  );

  const selectedNonDeleted = useMemo(
    () => contents.filter((c) => selectedIds.has(c.id) && c.status !== "deleted").length,
    [selectedIds, contents]
  );

  const selectedDeleted = useMemo(
    () => contents.filter((c) => selectedIds.has(c.id) && c.status === "deleted").length,
    [selectedIds, contents]
  );

  const showBatchResult = (result: BatchResult) => {
    setBatchResult(result);
    const timer = setTimeout(() => {
      setBatchResult((cur) => (cur && cur.action === result.action ? null : cur));
    }, 3000);
    return () => clearTimeout(timer);
  };

  const getSkipReason = (action: BatchAction): string => {
    switch (action) {
      case "withdraw":
        return "仅「已发布」内容可撤回";
      case "delete":
        return "已删除内容自动跳过";
      case "pin":
      case "unpin":
        return "已删除内容自动跳过";
    }
  };

  const handleBatchWithdraw = () => {
    const total = selectedIds.size;
    const skipped = total - selectedPublished;
    setConfirmConfig({
      title: `确认批量撤回 ${selectedPublished} 条内容？`,
      description: `将对 ${selectedPublished} 条已发布内容执行撤回操作，其余 ${skipped} 条非已发布会自动跳过，确认？`,
      mode: "default",
      onConfirm: () => {
        const { success, skipped } = batchWithdrawContent(Array.from(selectedIds));
        clearSelection();
        setConfirmOpen(false);
        showBatchResult({
          action: "withdraw",
          actionLabel: "批量撤回",
          success,
          skipped,
        });
      },
    });
    setConfirmOpen(true);
  };

  const handleBatchDelete = () => {
    setConfirmConfig({
      title: `确认批量删除 ${selectedNonDeleted} 条内容？`,
      description: `将对 ${selectedNonDeleted} 条非已删除内容执行删除，其余 ${selectedDeleted} 条已删除自动跳过，确认？`,
      mode: "danger",
      onConfirm: () => {
        const { success, skipped } = batchDeleteContent(Array.from(selectedIds));
        clearSelection();
        setConfirmOpen(false);
        showBatchResult({
          action: "delete",
          actionLabel: "批量删除",
          success,
          skipped,
        });
      },
    });
    setConfirmOpen(true);
  };

  const handleBatchPin = (pinned: boolean) => {
    if (selectedIds.size === 0) return;
    const action: BatchAction = pinned ? "pin" : "unpin";
    const actionLabel = pinned ? "批量置顶" : "批量取消置顶";
    setConfirmConfig({
      title: `确认${actionLabel} ${selectedNonDeleted} 条内容？`,
      description: `将对 ${selectedNonDeleted} 条非已删除内容执行置顶切换，其余自动跳过，确认？`,
      mode: "default",
      onConfirm: () => {
        const { success, skipped } = batchPinContent(Array.from(selectedIds), pinned);
        clearSelection();
        setConfirmOpen(false);
        showBatchResult({
          action,
          actionLabel,
          success,
          skipped,
        });
      },
    });
    setConfirmOpen(true);
  };

  const orderedStatusList: ContentStatus[] = [
    "draft",
    "published",
    "scheduled",
    "reviewing",
    "withdrawn",
    "deleted",
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">内容管理</h1>
          <p className="text-sm text-slate-500 mt-1">
            管理社区所有图文和活动内容
          </p>
        </div>
        <Link
          to="/contents/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          新建内容
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索标题..."
              className="w-full h-10 pl-9 pr-9 rounded-lg border border-slate-200 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button className="h-10 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5 text-sm shrink-0">
              <Filter className="w-4 h-4" />
              筛选
            </button>
            <button className="h-10 w-10 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-600 text-white text-sm font-medium">
              <Check className="w-3.5 h-3.5" />
              已选 {selectedIds.size} 项
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {orderedStatusList
                .filter((s) => (selectedStatusCounts.get(s) || 0) > 0)
                .map((status) => {
                  const count = selectedStatusCounts.get(status)!;
                  const badge = STATUS_BADGE_MAP[status];
                  return (
                    <span
                      key={status}
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium",
                        badge.className
                      )}
                    >
                      {STATUS_ICON_MAP[status]}
                      {badge.label} {count}
                    </span>
                  );
                })}
            </div>
            {selectedPublished > 0 && (
              <button
                onClick={handleBatchWithdraw}
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5"
              >
                <Undo2 className="w-4 h-4" />
                批量撤回（{selectedPublished}）
              </button>
            )}
            <button
              onClick={() => handleBatchPin(true)}
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <Pin className="w-4 h-4" />
              批量置顶
            </button>
            <button
              onClick={() => handleBatchPin(false)}
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <PinOff className="w-4 h-4" />
              批量取消置顶
            </button>
            <button
              onClick={handleBatchDelete}
              className="h-9 px-3 rounded-lg border border-danger-200 bg-danger-50 text-danger-700 text-sm font-medium hover:bg-danger-100 transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              批量删除（{selectedNonDeleted}）
            </button>
          </div>
          <button
            onClick={clearSelection}
            className="h-9 px-3 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-white transition-colors text-sm font-medium"
          >
            取消选择
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 w-10">
                  <button
                    onClick={toggleAll}
                    className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:text-primary-600"
                    title={allChecked ? "取消全选" : "全选当前筛选结果"}
                  >
                    {allChecked ? (
                      <CheckSquare className="w-5 h-5 text-primary-600" />
                    ) : indeterminate ? (
                      <div className="w-5 h-5 rounded border-2 border-primary-600 flex items-center justify-center">
                        <div className="w-2.5 h-0.5 bg-primary-600 rounded-sm" />
                      </div>
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  内容
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  类型
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  栏目
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  浏览
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  更新时间
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredContents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 text-sm">暂无内容</p>
                  </td>
                </tr>
              ) : (
                filteredContents.map((content) => (
                  <tr
                    key={content.id}
                    className={cn(
                      "border-b border-slate-100 hover:bg-slate-50 transition-colors",
                      content.isPinned && "bg-amber-50/50",
                      selectedIds.has(content.id) && "bg-primary-50/60"
                    )}
                  >
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleOne(content.id)}
                        className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:text-primary-600"
                      >
                        {selectedIds.has(content.id) ? (
                          <CheckSquare className="w-5 h-5 text-primary-600" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                          {content.coverImage ? (
                            <img
                              src={content.coverImage}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 truncate max-w-xs">
                            {content.isPinned && (
                              <span className="inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px] font-medium mr-1.5 align-middle">
                                置顶
                              </span>
                            )}
                            {content.title}
                          </p>
                          {content.subtitle && (
                            <p className="text-xs text-slate-500 truncate max-w-xs mt-0.5">
                              {content.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "badge-base",
                          CONTENT_TYPE_MAP[content.type].className
                        )}
                      >
                        {CONTENT_TYPE_MAP[content.type].label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {getCategoryName(content.categoryId)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "badge-base",
                          STATUS_BADGE_MAP[content.status].className
                        )}
                      >
                        {STATUS_BADGE_MAP[content.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        {content.views.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {new Date(content.updatedAt).toLocaleDateString(
                            "zh-CN"
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="relative inline-flex items-center gap-1">
                        <Link
                          to={`/contents/edit/${content.id}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="编辑"
                        >
                          <PenLine className="w-4 h-4" />
                        </Link>
                        <div className="relative">
                          <button
                            onClick={() =>
                              setOpenMenuId(
                                openMenuId === content.id ? null : content.id
                              )
                            }
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                          {openMenuId === content.id && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setOpenMenuId(null)}
                              />
                              <div className="absolute right-0 top-full mt-1 w-36 rounded-lg bg-white border border-slate-200 shadow-lg py-1 z-20 text-left">
                                {content.status === "published" && (
                                  <button
                                    onClick={() => {
                                      withdrawContent(content.id);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                                  >
                                    <Undo2 className="w-3.5 h-3.5" />
                                    撤回
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    pinContent(
                                      content.id,
                                      !content.isPinned
                                    );
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                                >
                                  {content.isPinned ? (
                                    <>
                                      <PinOff className="w-3.5 h-3.5" />
                                      取消置顶
                                    </>
                                  ) : (
                                    <>
                                      <Pin className="w-3.5 h-3.5" />
                                      置顶
                                    </>
                                  )}
                                </button>
                                <button
                                  onClick={() => {
                                    duplicateContent(content.id);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  复制
                                </button>
                                <button
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setConfirmConfig({
                                      title: `确认删除「${content.title}」？`,
                                      description:
                                        "删除后内容将移入回收站，可在 30 天内恢复。",
                                      mode: "danger",
                                      onConfirm: () => {
                                        deleteContent(content.id);
                                        setConfirmOpen(false);
                                      },
                                    });
                                    setConfirmOpen(true);
                                  }}
                                  className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-1.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  删除
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {confirmConfig && (
        <ConfirmDialog
          open={confirmOpen}
          onCancel={() => setConfirmOpen(false)}
          title={confirmConfig.title}
          content={confirmConfig.description}
          variant={confirmConfig.mode === "danger" ? "danger" : "default"}
          onConfirm={confirmConfig.onConfirm}
          confirmText={confirmConfig.confirmText}
        />
      )}

      {batchResult && (
        <div className="fixed bottom-6 right-6 z-50 bg-white rounded-xl shadow-xl border border-slate-200 p-4 w-80 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                <Check className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">
                  {batchResult.actionLabel} 完成
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  成功 <span className="font-medium text-emerald-600">{batchResult.success}</span> 条，跳过{" "}
                  <span className="font-medium text-slate-500">{batchResult.skipped}</span> 条
                  {batchResult.skipped > 0 && (
                    <span className="block mt-1 text-slate-400">
                      {getSkipReason(batchResult.action)}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={() => setBatchResult(null)}
              className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setBatchResult(null)}
            className="mt-3 w-full h-8 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 transition-colors"
          >
            知道了
          </button>
        </div>
      )}
    </div>
  );
}
