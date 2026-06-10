import { useState } from "react";
import {
  Trash2,
  RotateCcw,
  X,
  FileText,
  Search,
  AlertTriangle,
  Calendar,
  User,
  Check,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { STATUS_BADGE_MAP, CONTENT_TYPE_MAP } from "@/types";
import { cn } from "@/lib/utils";

export default function RecyclePage() {
  const contents = useAppStore((s) => s.contents);
  const categories = useAppStore((s) => s.categories);
  const restoreContent = useAppStore((s) => s.restoreContent);
  const permanentlyDelete = useAppStore((s) => s.permanentlyDelete);
  const emptyRecycleBin = useAppStore((s) => s.emptyRecycleBin);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const deletedContents = contents.filter((c) => c.status === "deleted");
  const filteredContents = deletedContents.filter(
    (c) =>
      !search || c.title.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredContents.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredContents.map((c) => c.id)));
    }
  };

  const getCategoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name || "未分类";

  const handleRestore = (id: string) => {
    restoreContent(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleBulkRestore = () => {
    selectedIds.forEach((id) => restoreContent(id));
    setSelectedIds(new Set());
  };

  const handlePermanentDelete = (id: string) => {
    permanentlyDelete(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setConfirmDelete(null);
  };

  const handleBulkPermanentDelete = () => {
    selectedIds.forEach((id) => permanentlyDelete(id));
    setSelectedIds(new Set());
    setConfirmEmpty(false);
  };

  const handleEmptyBin = () => {
    emptyRecycleBin();
    setSelectedIds(new Set());
    setConfirmEmpty(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">回收站</h1>
          <p className="text-sm text-slate-500 mt-1">
            管理已删除的内容，可恢复或永久删除
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <>
              <button
                onClick={handleBulkRestore}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                批量恢复 ({selectedIds.size})
              </button>
              <button
                onClick={() => setConfirmEmpty(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-red-500 text-sm text-white hover:bg-red-600 transition-colors shadow-sm"
              >
                <Trash2 className="w-4 h-4" />
                批量删除
              </button>
            </>
          )}
          {deletedContents.length > 0 && (
            <button
              onClick={() => setConfirmEmpty(true)}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-red-200 bg-red-50 text-sm text-red-600 hover:bg-red-100 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              清空回收站
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索已删除内容..."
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
          {filteredContents.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={
                    selectedIds.size === filteredContents.length &&
                    filteredContents.length > 0
                  }
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                全选
              </label>
            </div>
          )}
        </div>

        {filteredContents.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-10 h-10 text-slate-400" />
            </div>
            <p className="text-slate-500">
              {search ? "没有找到匹配的内容" : "回收站是空的"}
            </p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-3 text-sm text-blue-600 hover:text-blue-700"
              >
                清除搜索
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3 w-12"></th>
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
                    删除人
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    删除时间
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredContents.map((content) => {
                  const isSelected = selectedIds.has(content.id);
                  return (
                    <tr
                      key={content.id}
                      className={cn(
                        "border-b border-slate-100 transition-colors",
                        isSelected
                          ? "bg-blue-50/50"
                          : "hover:bg-slate-50"
                      )}
                    >
                      <td className="px-4 py-3">
                        <label className="flex items-center justify-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(content.id)}
                            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                        </label>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                            {content.coverImage ? (
                              <img
                                src={content.coverImage}
                                alt=""
                                className="w-full h-full object-cover opacity-70"
                              />
                            ) : (
                              <FileText className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate max-w-xs line-through decoration-slate-300">
                              {content.title}
                            </p>
                            {content.subtitle && (
                              <p className="text-xs text-slate-500 truncate max-w-xs mt-0.5 line-through decoration-slate-300">
                                {content.subtitle}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "badge-base opacity-70",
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
                        <div className="flex items-center gap-1 text-sm text-slate-600">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            {content.deleter || "未知"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-sm text-slate-600">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate whitespace-nowrap">
                            {content.deletedAt
                              ? new Date(
                                  content.deletedAt
                                ).toLocaleDateString("zh-CN")
                              : "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleRestore(content.id)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 hover:bg-slate-50 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            恢复
                          </button>
                          <button
                            onClick={() => setConfirmDelete(content.id)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(confirmEmpty || confirmDelete) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md mx-4 rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-slate-800">
                    {confirmDelete
                      ? "确认永久删除？"
                      : selectedIds.size > 0
                      ? "确认批量永久删除？"
                      : "确认清空回收站？"}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2">
                    {confirmDelete
                      ? "此操作无法撤销，该内容将被永久删除。"
                      : selectedIds.size > 0
                      ? `将永久删除 ${selectedIds.size} 条内容，此操作无法撤销。`
                      : `将永久删除回收站中 ${deletedContents.length} 条内容，此操作无法撤销。`}
                  </p>
                </div>
              </div>
            </div>
            <div className="px-5 py-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
              <button
                onClick={() => {
                  setConfirmEmpty(false);
                  setConfirmDelete(null);
                }}
                className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 hover:bg-slate-100 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  if (confirmDelete) {
                    handlePermanentDelete(confirmDelete);
                  } else if (selectedIds.size > 0) {
                    handleBulkPermanentDelete();
                  } else {
                    handleEmptyBin();
                  }
                }}
                className="h-9 px-4 rounded-lg bg-red-500 text-sm text-white hover:bg-red-600 transition-colors shadow-sm flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
