import { useEffect, useMemo, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import type { BreadcrumbItem } from "./Breadcrumb";

const breadcrumbMap: Record<string, BreadcrumbItem[]> = {
  "/dashboard": [{ label: "首页", link: "/dashboard" }, { label: "数据概览" }],
  "/contents": [{ label: "首页", link: "/dashboard" }, { label: "内容管理" }],
  "/contents/new": [
    { label: "首页", link: "/dashboard" },
    { label: "内容管理", link: "/contents" },
    { label: "新建内容" },
  ],
  "/categories": [{ label: "首页", link: "/dashboard" }, { label: "栏目管理" }],
  "/reviews": [{ label: "首页", link: "/dashboard" }, { label: "审核中心" }],
  "/recycle": [{ label: "首页", link: "/dashboard" }, { label: "回收站" }],
};

function getBreadcrumbItems(pathname: string): BreadcrumbItem[] {
  if (breadcrumbMap[pathname]) {
    return breadcrumbMap[pathname];
  }
  if (pathname.startsWith("/contents/edit/")) {
    return [
      { label: "首页", link: "/dashboard" },
      { label: "内容管理", link: "/contents" },
      { label: "编辑内容" },
    ];
  }
  return [{ label: "首页", link: "/dashboard" }];
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-xl bg-white border border-slate-200 p-5 animate-pulse"
          >
            <div className="h-4 w-20 bg-slate-200 rounded mb-3" />
            <div className="h-8 w-32 bg-slate-200 rounded mb-3" />
            <div className="h-3 w-24 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-white border border-slate-200 p-6 animate-pulse">
        <div className="h-5 w-40 bg-slate-200 rounded mb-5" />
        <div className="h-64 bg-slate-100 rounded-lg" />
      </div>
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden animate-pulse">
        <div className="h-12 border-b border-slate-200 bg-slate-50 px-4" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-16 border-b border-slate-100 px-4 flex items-center gap-4"
          >
            <div className="h-10 w-10 rounded-lg bg-slate-200 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-64 bg-slate-200 rounded" />
              <div className="h-3 w-32 bg-slate-200 rounded" />
            </div>
            <div className="h-6 w-16 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AppLayout() {
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const loading = useAppStore((s) => s.loading);
  const initData = useAppStore((s) => s.initData);
  const checkScheduledContent = useAppStore((s) => s.checkScheduledContent);
  const location = useLocation();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    initData();
  }, [initData]);

  useEffect(() => {
    checkScheduledContent();
    timerRef.current = setInterval(() => {
      checkScheduledContent();
    }, 30000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [checkScheduledContent]);

  const breadcrumbItems = useMemo(
    () => getBreadcrumbItems(location.pathname),
    [location.pathname]
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <Topbar items={breadcrumbItems} />
      <main
        className={cn(
          "pt-[60px] transition-all duration-300 min-h-screen",
          sidebarCollapsed ? "pl-[72px]" : "pl-[240px]"
        )}
      >
        <div className="p-6">{loading ? <Skeleton /> : <Outlet />}</div>
      </main>
    </div>
  );
}
