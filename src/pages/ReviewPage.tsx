import { useState } from "react";
import {
  ClipboardCheck,
  Check,
  X,
  Eye,
  User,
  Clock,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  FileText,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { REVIEW_STATUS_MAP, CONTENT_TYPE_MAP } from "@/types";
import { cn } from "@/lib/utils";

type FilterType = "all" | "pending" | "approved" | "rejected";

export default function ReviewPage() {
  const reviews = useAppStore((s) => s.reviews);
  const contents = useAppStore((s) => s.contents);
  const approveReview = useAppStore((s) => s.approveReview);
  const rejectReview = useAppStore((s) => s.rejectReview);

  const [filter, setFilter] = useState<FilterType>("pending");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [noteInput, setNoteInput] = useState("");

  const filteredReviews = reviews.filter((r) => {
    if (filter === "all") return true;
    return r.reviewStatus === filter;
  });

  const pendingCount = reviews.filter((r) => r.reviewStatus === "pending").length;
  const approvedCount = reviews.filter((r) => r.reviewStatus === "approved").length;
  const rejectedCount = reviews.filter((r) => r.reviewStatus === "rejected").length;

  const getContent = (contentId: string) =>
    contents.find((c) => c.id === contentId);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleApprove = (reviewId: string) => {
    approveReview(reviewId, noteInput || undefined);
    setNoteInput("");
    setExpandedId(null);
  };

  const openRejectModal = (reviewId: string) => {
    setRejectModal(reviewId);
    setRejectReason("");
  };

  const handleReject = () => {
    if (!rejectModal || !rejectReason.trim()) return;
    rejectReview(rejectModal, rejectReason.trim());
    setRejectModal(null);
    setRejectReason("");
  };

  const tabs = [
    { value: "all" as FilterType, label: "全部", count: reviews.length },
    { value: "pending" as FilterType, label: "待审核", count: pendingCount },
    { value: "approved" as FilterType, label: "已通过", count: approvedCount },
    { value: "rejected" as FilterType, label: "已驳回", count: rejectedCount },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">审核中心</h1>
        <p className="text-sm text-slate-500 mt-1">
          审核用户提交的内容发布申请
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="border-b border-slate-200 px-2">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className={cn(
                  "relative px-4 py-3 text-sm font-medium transition-colors",
                  filter === tab.value
                    ? "text-blue-600"
                    : "text-slate-600 hover:text-slate-800"
                )}
              >
                <span className="flex items-center gap-1.5">
                  {tab.label}
                  <span
                    className={cn(
                      "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-medium",
                      filter === tab.value
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {tab.count}
                  </span>
                </span>
                {filter === tab.value && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-600 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="py-20 text-center">
            <ClipboardCheck className="w-14 h-14 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">
              {filter === "pending"
                ? "暂无待审核内容"
                : filter === "approved"
                ? "暂无已通过的审核"
                : filter === "rejected"
                ? "暂无已驳回的审核"
                : "暂无审核记录"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReviews.map((review) => {
              const content = getContent(review.contentId);
              const isExpanded = expandedId === review.id;
              const isPending = review.reviewStatus === "pending";

              return (
                <div key={review.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                        review.reviewStatus === "pending"
                          ? "bg-amber-50"
                          : review.reviewStatus === "approved"
                          ? "bg-emerald-50"
                          : "bg-red-50"
                      )}
                    >
                      {content?.coverImage ? (
                        <img
                          src={content.coverImage}
                          alt=""
                          className="w-full h-full rounded-xl object-cover"
                        />
                      ) : (
                        <FileText
                          className={cn(
                            "w-5 h-5",
                            review.reviewStatus === "pending"
                              ? "text-amber-500"
                              : review.reviewStatus === "approved"
                              ? "text-emerald-500"
                              : "text-red-500"
                          )}
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold text-slate-800 truncate">
                              {content?.title ||
                                review.contentPreview?.title ||
                                "未知内容"}
                            </h3>
                            <span
                              className={cn(
                                "badge-base",
                                REVIEW_STATUS_MAP[review.reviewStatus].className
                              )}
                            >
                              {REVIEW_STATUS_MAP[review.reviewStatus].label}
                            </span>
                            {content && (
                              <span
                                className={cn(
                                  "badge-base",
                                  CONTENT_TYPE_MAP[content.type].className
                                )}
                              >
                                {CONTENT_TYPE_MAP[content.type].label}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <User className="w-3.5 h-3.5" />
                              {review.submitter}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {new Date(review.submittedAt).toLocaleString(
                                "zh-CN"
                              )}
                            </span>
                          </div>
                          {(content?.subtitle ||
                            review.contentPreview?.summary) && (
                            <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                              {content?.subtitle ||
                                review.contentPreview?.summary}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {isPending && (
                            <>
                              <button
                                onClick={() => handleApprove(review.id)}
                                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-emerald-500 text-white text-xs font-medium hover:bg-emerald-600 transition-colors shadow-sm"
                              >
                                <Check className="w-3.5 h-3.5" />
                                通过
                              </button>
                              <button
                                onClick={() => openRejectModal(review.id)}
                                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-red-500 text-white text-xs font-medium hover:bg-red-600 transition-colors shadow-sm"
                              >
                                <X className="w-3.5 h-3.5" />
                                驳回
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => toggleExpand(review.id)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                          {review.reviewStatus === "rejected" &&
                            review.rejectReason && (
                              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-100">
                                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                                <div>
                                  <p className="text-xs font-medium text-red-800">
                                    驳回原因
                                  </p>
                                  <p className="text-sm text-red-700 mt-1">
                                    {review.rejectReason}
                                  </p>
                                </div>
                              </div>
                            )}

                          {review.reviewStatus === "approved" &&
                            review.reviewNote && (
                              <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                                <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                                <div>
                                  <p className="text-xs font-medium text-emerald-800">
                                    审核备注
                                  </p>
                                  <p className="text-sm text-emerald-700 mt-1">
                                    {review.reviewNote}
                                  </p>
                                </div>
                              </div>
                            )}

                          {isPending && (
                            <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                审核备注（可选）
                              </label>
                              <textarea
                                value={noteInput}
                                onChange={(e) => setNoteInput(e.target.value)}
                                placeholder="输入审核意见..."
                                rows={3}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
                              />
                            </div>
                          )}

                          {(review.reviewer || review.reviewedAt) && (
                            <div className="flex items-center gap-4 text-xs text-slate-500">
                              {review.reviewer && (
                                <span>审核人：{review.reviewer}</span>
                              )}
                              {review.reviewedAt && (
                                <span>
                                  审核时间：
                                  {new Date(
                                    review.reviewedAt
                                  ).toLocaleString("zh-CN")}
                                </span>
                              )}
                            </div>
                          )}

                          <div className="flex justify-end gap-2">
                            <button className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                              <Eye className="w-3.5 h-3.5" />
                              查看详情
                            </button>
                            {isPending && (
                              <>
                                <button
                                  onClick={() => handleApprove(review.id)}
                                  className="inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-emerald-500 text-white text-xs font-medium hover:bg-emerald-600 transition-colors shadow-sm"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  通过审核
                                </button>
                                <button
                                  onClick={() => openRejectModal(review.id)}
                                  className="inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-red-500 text-white text-xs font-medium hover:bg-red-600 transition-colors shadow-sm"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  驳回申请
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md mx-4 rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                  <X className="w-4 h-4 text-red-600" />
                </div>
                <h3 className="text-base font-semibold text-slate-800">
                  驳回审核
                </h3>
              </div>
            </div>
            <div className="p-5">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                驳回原因 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="请详细说明驳回原因，方便提交者修改..."
                rows={4}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-y"
                autoFocus
              />
            </div>
            <div className="px-5 py-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
              <button
                onClick={() => {
                  setRejectModal(null);
                  setRejectReason("");
                }}
                className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 hover:bg-slate-100 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectReason.trim()}
                className="h-9 px-4 rounded-lg bg-red-500 text-sm text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
