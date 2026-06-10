import { useState } from "react";
import {
  Plus,
  FolderKanban,
  PenLine,
  Trash2,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Eye,
  EyeOff,
  Save,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

interface EditingCategory {
  id?: string;
  name: string;
  description: string;
  parentId: string | null;
  icon: string;
  sortOrder: number;
  enabled: boolean;
}

export default function CategoryPage() {
  const categories = useAppStore((s) => s.categories);
  const contents = useAppStore((s) => s.contents);
  const createCategory = useAppStore((s) => s.createCategory);
  const updateCategory = useAppStore((s) => s.updateCategory);
  const deleteCategory = useAppStore((s) => s.deleteCategory);

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<EditingCategory | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const toggleExpand = (id: string) => {
    const next = new Set(expandedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setExpandedIds(next);
  };

  const rootCategories = categories.filter((c) => c.parentId === null);
  const getChildren = (parentId: string) =>
    categories.filter((c) => c.parentId === parentId);
  const getContentCount = (catId: string) =>
    contents.filter((c) => c.categoryId === catId && c.status !== "deleted")
      .length;

  const startCreate = (parentId: string | null = null) => {
    setEditing({
      name: "",
      description: "",
      parentId,
      icon: "",
      sortOrder: categories.length + 1,
      enabled: true,
    });
    setIsCreating(true);
  };

  const startEdit = (cat: Category) => {
    setEditing({
      id: cat.id,
      name: cat.name,
      description: cat.description || "",
      parentId: cat.parentId,
      icon: cat.icon || "",
      sortOrder: cat.sortOrder,
      enabled: cat.enabled,
    });
    setIsCreating(false);
  };

  const cancelEdit = () => {
    setEditing(null);
    setIsCreating(false);
  };

  const saveEdit = () => {
    if (!editing || !editing.name.trim()) return;

    if (isCreating) {
      createCategory({
        name: editing.name.trim(),
        description: editing.description.trim() || undefined,
        parentId: editing.parentId,
        icon: editing.icon.trim() || undefined,
        sortOrder: editing.sortOrder,
        enabled: editing.enabled,
      });
    } else if (editing.id) {
      updateCategory(editing.id, {
        name: editing.name.trim(),
        description: editing.description.trim() || undefined,
        parentId: editing.parentId,
        icon: editing.icon.trim() || undefined,
        sortOrder: editing.sortOrder,
        enabled: editing.enabled,
      });
    }
    cancelEdit();
  };

  const renderCategory = (cat: Category, level: number = 0) => {
    const children = getChildren(cat.id);
    const hasChildren = children.length > 0;
    const isExpanded = expandedIds.has(cat.id);
    const isEditingThis = editing?.id === cat.id && !isCreating;
    const contentCount = getContentCount(cat.id);

    return (
      <div key={cat.id}>
        {isEditingThis && editing ? (
          <div
            className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-2"
            style={{ marginLeft: level * 24 }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  名称
                </label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  排序
                </label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      sortOrder: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  描述
                </label>
                <input
                  type="text"
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  placeholder="可选"
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                />
              </div>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-blue-100">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={editing.enabled}
                  onChange={(e) =>
                    setEditing({ ...editing, enabled: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                启用
              </label>
              <div className="flex gap-2">
                <button
                  onClick={cancelEdit}
                  className="h-8 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  取消
                </button>
                <button
                  onClick={saveEdit}
                  className="h-8 px-3 rounded-lg bg-blue-600 text-sm text-white hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  保存
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "group flex items-center gap-2 px-3 py-3 rounded-lg transition-all duration-150 border border-transparent",
              cat.enabled
                ? "hover:bg-slate-50 hover:border-slate-200"
                : "bg-slate-50 opacity-60"
            )}
            style={{ marginLeft: level * 24 }}
          >
            <GripVertical className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab shrink-0" />
            {hasChildren ? (
              <button
                onClick={() => toggleExpand(cat.id)}
                className="w-5 h-5 rounded flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors shrink-0"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            ) : (
              <span className="w-5 shrink-0" />
            )}
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0">
              <FolderKanban className="w-4 h-4 text-slate-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "text-sm font-medium truncate",
                    cat.enabled ? "text-slate-800" : "text-slate-500"
                  )}
                >
                  {cat.name}
                </span>
                {!cat.enabled && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-200 text-slate-600 shrink-0">
                    已禁用
                  </span>
                )}
              </div>
              {cat.description && (
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {cat.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 shrink-0 mx-2">
              <span className="flex items-center gap-1">
                <FolderKanban className="w-3.5 h-3.5" />
                {contentCount}
              </span>
            </div>
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                onClick={() =>
                  updateCategory(cat.id, { enabled: !cat.enabled })
                }
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                  cat.enabled
                    ? "text-slate-400 hover:text-amber-600 hover:bg-amber-50"
                    : "text-emerald-500 hover:bg-emerald-50"
                )}
                title={cat.enabled ? "禁用" : "启用"}
              >
                {cat.enabled ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => startEdit(cat)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                title="编辑"
              >
                <PenLine className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      `确定删除栏目「${cat.name}」？其下子栏目和内容将移至默认栏目。`
                    )
                  ) {
                    deleteCategory(cat.id);
                  }
                }}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="删除"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {hasChildren && isExpanded && (
          <div className="mt-1 space-y-1">
            {children.map((child) => renderCategory(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">栏目管理</h1>
          <p className="text-sm text-slate-500 mt-1">
            管理内容分类和层级结构
          </p>
        </div>
        <button
          onClick={() => startCreate(null)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          新建栏目
        </button>
      </div>

      {isCreating && editing && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">
            新建栏目
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
                placeholder="请输入栏目名称"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                父级栏目
              </label>
              <select
                value={editing.parentId || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    parentId: e.target.value || null,
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="">作为顶级栏目</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                描述
              </label>
              <input
                type="text"
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                placeholder="可选，简短描述"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              />
            </div>
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-blue-100">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={editing.enabled}
                onChange={(e) =>
                  setEditing({ ...editing, enabled: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              立即启用
            </label>
            <div className="flex gap-2">
              <button
                onClick={cancelEdit}
                className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={saveEdit}
                disabled={!editing.name.trim()}
                className="h-9 px-4 rounded-lg bg-blue-600 text-sm text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                创建
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="space-y-1">
          {rootCategories.length === 0 ? (
            <div className="py-16 text-center">
              <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">暂无栏目，点击上方按钮创建</p>
            </div>
          ) : (
            rootCategories.map((cat) => renderCategory(cat))
          )}
        </div>
      </div>
    </div>
  );
}
