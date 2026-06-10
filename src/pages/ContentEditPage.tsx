import { useState, useEffect, useMemo, type ReactNode } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Eye,
  Send,
  Plus,
  X,
  CalendarClock,
  AlertCircle,
  Rocket,
  History,
  FileText,
  Rocket as RocketIcon,
  Undo2,
  Trash2,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import type { ContentType, ContentStatus } from "@/types";
import { STATUS_BADGE_MAP } from "@/types";
import RichEditor from "@/components/content/RichEditor";
import CoverUploader from "@/components/content/CoverUploader";
import ActivityConfig from "@/components/content/ActivityConfig";

const KEYWORD_PATTERNS: { keyword: string; className: string }[] = [
  { keyword: "首次发布", className: "text-primary-700 font-semibold" },
  { keyword: "重新发布", className: "text-emerald-700 font-semibold" },
  { keyword: "删除至回收站", className: "text-red-600 font-semibold" },
  { keyword: "批量删除", className: "text-red-600 font-semibold" },
  { keyword: "从回收站恢复", className: "text-amber-600 font-semibold" },
  { keyword: "定时发布自动生效", className: "text-purple-700 font-semibold" },
  { keyword: "定时重新发布", className: "text-purple-700 font-semibold" },
];

function highlightNoteKeywords(note: string): ReactNode {
  const sorted = [...KEYWORD_PATTERNS].sort(
    (a, b) => b.keyword.length - a.keyword.length
  );
  const escaped = sorted.map((p) =>
    p.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const regex = new RegExp(`(${escaped.join("|")})`, "g");

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = regex.exec(note)) !== null) {
    if (match.index > lastIndex) {
      parts.push(note.slice(lastIndex, match.index));
    }
    const matched = match[0];
    const pattern = sorted.find((p) => p.keyword === matched);
    if (pattern) {
      parts.push(
        <span key={keyCounter++} className={pattern.className}>
          {matched}
        </span>
      );
    } else {
      parts.push(matched);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < note.length) {
    parts.push(note.slice(lastIndex));
  }

  return <>{parts}</>;
}

export default function ContentEditPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const contents = useAppStore((s) => s.contents);
  const categories = useAppStore((s) => s.categories);
  const tags = useAppStore((s) => s.tags);
  const createContent = useAppStore((s) => s.createContent);
  const updateContent = useAppStore((s) => s.updateContent);
  const createTag = useAppStore((s) => s.createTag);

  const existing = id ? contents.find((c) => c.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title || "");
  const [subtitle, setSubtitle] = useState(existing?.subtitle || "");
  const [type, setType] = useState<ContentType>(existing?.type || "article");
  const [content, setContent] = useState(existing?.content || "");
  const [categoryId, setCategoryId] = useState(
    existing?.categoryId || categories[0]?.id || ""
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    existing?.tags || []
  );
  const [coverImage, setCoverImage] = useState(existing?.coverImage || "");
  const [signupLimit, setSignupLimit] = useState<number>(
    existing?.signupLimit || 0
  );
  const [signupDeadline, setSignupDeadline] = useState(
    existing?.signupDeadline || ""
  );
  const [scheduledAt, setScheduledAt] = useState(existing?.scheduledAt || "");
  const [newTagInput, setNewTagInput] = useState("");
  const [error, setError] = useState("");

  const categoryOptions = useMemo(() => {
    const result: { id: string; name: string; depth: number }[] = [];
    const parentCats = categories.filter((c) => !c.parentId);
    const childMap = new Map<string, typeof categories>();
    categories.forEach((c) => {
      if (c.parentId) {
        if (!childMap.has(c.parentId)) {
          childMap.set(c.parentId, []);
        }
        childMap.get(c.parentId)!.push(c);
      }
    });
    parentCats.forEach((p) => {
      result.push({ id: p.id, name: p.name, depth: 0 });
      const children = childMap.get(p.id) || [];
      children.forEach((c) => {
        result.push({ id: c.id, name: c.name, depth: 1 });
      });
    });
    return result;
  }, [categories]);

  useEffect(() => {
    if (!isEdit && categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [categories, isEdit, categoryId]);

  const handleAddTag = () => {
    const name = newTagInput.trim();
    if (!name) return;
    const existingTag = tags.find((t) => t.name === name);
    if (existingTag) {
      if (!selectedTags.includes(existingTag.id)) {
        setSelectedTags([...selectedTags, existingTag.id]);
      }
    } else {
      const newTag = createTag(name);
      setSelectedTags([...selectedTags, newTag.id]);
    }
    setNewTagInput("");
  };

  const handleRemoveTag = (tagId: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tagId));
  };

  const validate = () => {
    if (!title.trim()) {
      setError("请输入内容标题");
      return false;
    }
    if (!categoryId) {
      setError("请选择所属栏目");
      return false;
    }
    setError("");
    return true;
  };

  const handleSave = (status: "draft" | "reviewing" | "scheduled" | "published") => {
    if (!validate()) return;

    const data = {
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      type,
      content,
      categoryId,
      tags: selectedTags,
      coverImage: coverImage || undefined,
      signupLimit: signupLimit > 0 ? signupLimit : undefined,
      signupDeadline: signupDeadline || undefined,
      scheduledAt:
        status === "scheduled" && scheduledAt ? scheduledAt : undefined,
      status,
    };

    if (isEdit && id) {
      updateContent(id, data);
    } else {
      createContent(data);
    }
    navigate("/contents");
  };

  const getTagById = (tagId: string) => tags.find((t) => t.id === tagId);

  const statusHistory = existing?.statusHistory || [];

  const publishCount = useMemo(() => {
    let count = 0;
    statusHistory.forEach((h) => {
      if (h.note) {
        if (h.note.includes("首次发布")) count++;
        if (h.note.includes("重新发布")) count++;
      }
    });
    return count;
  }, [statusHistory]);

  const hasFirstPublish = statusHistory.some(
    (h) => h.note && h.note.includes("首次发布")
  );
  const hasRepublish = statusHistory.some(
    (h) => h.note && h.note.includes("重新发布")
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/contents"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {isEdit ? "编辑内容" : "新建内容"}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {isEdit ? "修改现有内容信息" : "创建新的社区内容"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSave("draft")}
            className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            保存草稿
          </button>
          <button className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            预览
          </button>
          <button
            onClick={() => handleSave("reviewing")}
            className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            提交审核
          </button>
          <button
            onClick={() =>
              handleSave(scheduledAt ? "scheduled" : "published")
            }
            className="h-9 px-4 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Rocket className="w-4 h-4" />
            {scheduledAt ? "定时发布" : "立即发布"}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                标题 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="请输入内容标题"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                副标题
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="可选，简短描述"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                内容类型
              </label>
              <div className="flex gap-2">
                {[
                  { value: "article", label: "图文" },
                  { value: "activity", label: "活动" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setType(opt.value as ContentType)}
                    className={cn(
                      "h-9 px-4 rounded-lg border text-sm font-medium transition-colors",
                      type === opt.value
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                正文内容
              </label>
              <RichEditor
                value={content}
                onChange={setContent}
                placeholder="请输入正文内容..."
              />
            </div>
          </div>

          {type === "activity" && (
            <ActivityConfig
              signupLimit={signupLimit}
              signupDeadline={signupDeadline}
              onSignupLimitChange={(v?: number) => setSignupLimit(v ?? 0)}
              onSignupDeadlineChange={(v: string) => setSignupDeadline(v)}
            />
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-slate-800">发布设置</h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                所属栏目 <span className="text-red-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="">请选择栏目</option>
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.depth > 0 ? `${"　".repeat(cat.depth)}└ ${cat.name}` : cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                标签
              </label>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5 min-h-[32px]">
                  {selectedTags.map((tagId) => {
                    const tag = getTagById(tagId);
                    if (!tag) return null;
                    return (
                      <span
                        key={tagId}
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium",
                          tag.color
                        )}
                      >
                        {tag.name}
                        <button
                          onClick={() => handleRemoveTag(tagId)}
                          className="hover:opacity-70 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="输入标签后回车"
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleAddTag}
                    className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                定时发布
              </label>
              <div className="relative">
                <CalendarClock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <p className="text-xs text-slate-400 mt-1.5">
                设置后点击"定时发布"将在指定时间自动发布
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-slate-800">封面图片</h2>
            <CoverUploader
              value={coverImage}
              onChange={setCoverImage}
              aspect="16/9"
            />
          </div>

          {isEdit && existing && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-slate-500" />
                <h2 className="text-lg font-semibold text-slate-800">发布记录</h2>
              </div>
              {statusHistory.length > 0 && (
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-100 text-xs text-slate-600">
                  <p>本次内容共经历 {statusHistory.length} 次状态变更</p>
                  {hasFirstPublish && (
                    <p className="mt-1">曾 {publishCount} 次发布</p>
                  )}
                  {!hasFirstPublish && hasRepublish && (
                    <p className="mt-1">曾 {publishCount} 次发布</p>
                  )}
                </div>
              )}
              <div className="space-y-0">
                {statusHistory.length === 0 ? (
                  <p className="text-sm text-slate-400 py-4 text-center">
                    暂无状态变更记录
                  </p>
                ) : (
                  statusHistory
                    .slice()
                    .reverse()
                    .map((item, idx, arr) => {
                      const IconComp = (() => {
                        switch (item.status) {
                          case "published":
                            return RocketIcon;
                          case "scheduled":
                            return Clock;
                          case "withdrawn":
                            return Undo2;
                          case "deleted":
                            return Trash2;
                          case "reviewing":
                            return CheckCircle2;
                          default:
                            return FileText;
                        }
                      })();
                      const colorClass = (() => {
                        switch (item.status) {
                          case "published":
                            return "bg-emerald-100 text-emerald-600";
                          case "scheduled":
                            return "bg-amber-100 text-amber-600";
                          case "withdrawn":
                            return "bg-slate-200 text-slate-600";
                          case "deleted":
                            return "bg-red-100 text-red-600";
                          case "reviewing":
                            return "bg-orange-100 text-orange-600";
                          default:
                            return "bg-blue-100 text-blue-600";
                        }
                      })();
                      return (
                        <div key={idx} className="flex gap-3 relative">
                          {idx < arr.length - 1 && (
                            <div
                              className="absolute left-[14px] top-7 w-px h-[calc(100%-20px)] bg-slate-200"
                              aria-hidden
                            />
                          )}
                          <div
                            className={cn(
                              "w-7 h-7 rounded-full flex items-center justify-center shrink-0 relative z-10",
                              colorClass
                            )}
                          >
                            <IconComp className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 pb-5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={cn(
                                  "badge-base",
                                  STATUS_BADGE_MAP[item.status as ContentStatus].className
                                )}
                              >
                                {STATUS_BADGE_MAP[item.status as ContentStatus].label}
                              </span>
                              <span className="text-xs text-slate-500">
                                {new Date(item.changedAt).toLocaleString("zh-CN")}
                              </span>
                              <span className="text-xs text-slate-400">· {item.changedBy}</span>
                            </div>
                            {item.note && (
                              <p className="text-sm text-slate-600 mt-1.5">
                                {highlightNoteKeywords(item.note)}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="h-20" />

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-sm shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="text-sm text-slate-500">
            {error ? (
              <span className="flex items-center gap-1.5 text-red-600">
                <AlertCircle className="w-4 h-4" />
                {error}
              </span>
            ) : (
              <span>编辑中的内容不会自动保存，记得及时保存草稿</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSave("draft")}
              className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              保存草稿
            </button>
            <button className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5">
              <Eye className="w-4 h-4" />
              预览
            </button>
            <button
              onClick={() => handleSave("reviewing")}
              className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              提交审核
            </button>
            <button
              onClick={() =>
                handleSave(scheduledAt ? "scheduled" : "published")
              }
              className="h-9 px-5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Rocket className="w-4 h-4" />
              {scheduledAt ? "定时发布" : "立即发布"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
