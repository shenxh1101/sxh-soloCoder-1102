import { useState } from "react";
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
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { STATUS_BADGE_MAP, CONTENT_TYPE_MAP } from "@/types";
import { cn } from "@/lib/utils";

export default function ContentListPage() {
  const contents = useAppStore((s) => s.contents);
  const categories = useAppStore((s) => s.categories);
  const deleteContent = useAppStore((s) => s.deleteContent);
  const pinContent = useAppStore((s) => s.pinContent);
  const duplicateContent = useAppStore((s) => s.duplicateContent);
  const withdrawContent = useAppStore((s) => s.withdrawContent);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filteredContents = contents.filter((c) => {
    if (c.status === "deleted") return false;
    if (search && !c.title.toLowerCase().includes(search.toLowerCase()))
      return false;
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    return true;
  });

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

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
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
                  <td colSpan={7} className="px-4 py-16 text-center">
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
                      content.isPinned && "bg-amber-50/50"
                    )}
                  >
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
                                    className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                                  >
                                    <span className="flex items-center gap-1.5">
                                      <Undo2 className="w-3.5 h-3.5" />
                                      撤回
                                    </span>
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
                                  className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  {content.isPinned ? "取消置顶" : "置顶"}
                                </button>
                                <button
                                  onClick={() => {
                                    duplicateContent(content.id);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  复制
                                </button>
                                <button
                                  onClick={() => {
                                    deleteContent(content.id);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                                >
                                  <span className="flex items-center gap-1.5">
                                    <Trash2 className="w-3.5 h-3.5" />
                                    删除
                                  </span>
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
    </div>
  );
}
