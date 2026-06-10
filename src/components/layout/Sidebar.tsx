import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  ClipboardCheck,
  Trash2,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

const menuItems = [
  {
    label: "数据概览",
    to: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "内容管理",
    to: "/contents",
    icon: FileText,
  },
  {
    label: "栏目管理",
    to: "/categories",
    icon: FolderKanban,
  },
  {
    label: "审核中心",
    to: "/reviews",
    icon: ClipboardCheck,
    showBadge: true,
  },
  {
    label: "回收站",
    to: "/recycle",
    icon: Trash2,
  },
];

export default function Sidebar() {
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const currentUser = useAppStore((s) => s.currentUser);
  const reviews = useAppStore((s) => s.reviews);
  const pendingCount = reviews.filter((r) => r.reviewStatus === "pending").length;

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-40 overflow-hidden",
        sidebarCollapsed ? "w-[72px]" : "w-[240px]"
      )}
    >
      <div className="h-[60px] flex items-center px-4 border-b border-slate-200 shrink-0">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm shrink-0">
          社
        </div>
        {!sidebarCollapsed && (
          <span className="ml-3 font-semibold text-slate-800 text-base whitespace-nowrap">
            社区内容管理
          </span>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "group relative flex items-center h-10 rounded-lg transition-all duration-200",
                    sidebarCollapsed ? "justify-center px-0" : "px-3",
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )
                }
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {!sidebarCollapsed && (
                  <span className="ml-3 text-sm font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                )}
                {!sidebarCollapsed && item.showBadge && pendingCount > 0 && (
                  <span className="ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-medium">
                    {pendingCount > 99 ? "99+" : pendingCount}
                  </span>
                )}
                {sidebarCollapsed && item.showBadge && pendingCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-medium flex items-center justify-center">
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
                {sidebarCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 rounded-md bg-slate-800 text-white text-xs whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50 shadow-lg">
                    {item.label}
                    {item.showBadge && pendingCount > 0 && (
                      <span className="ml-1.5 text-red-300">
                        ({pendingCount})
                      </span>
                    )}
                  </div>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-slate-200 p-3 shrink-0">
        <div
          className={cn(
            "flex items-center rounded-lg transition-colors duration-200",
            sidebarCollapsed ? "justify-center py-2" : "px-2 py-2 hover:bg-slate-50"
          )}
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm shrink-0">
            {currentUser.charAt(0)}
          </div>
          {!sidebarCollapsed && (
            <div className="ml-3 min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-800 truncate">
                {currentUser}
              </div>
              <div className="text-xs text-slate-500 truncate">运营管理员</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
