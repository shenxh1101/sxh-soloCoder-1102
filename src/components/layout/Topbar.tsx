import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Search,
  Bell,
  User,
  LogOut,
  ChevronDown,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import Breadcrumb, { type BreadcrumbItem } from "./Breadcrumb";

interface TopbarProps {
  items?: BreadcrumbItem[];
}

export default function Topbar({ items = [] }: TopbarProps) {
  const navigate = useNavigate();
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const currentUser = useAppStore((s) => s.currentUser);
  const reviews = useAppStore((s) => s.reviews);

  const [searchFocused, setSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const pendingCount = reviews.filter((r) => r.reviewStatus === "pending").length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setUserMenuOpen(false);
  };

  return (
    <header
      className={cn(
        "fixed top-0 right-0 h-[60px] bg-white border-b border-slate-200 z-30 transition-all duration-300 flex items-center px-4",
        sidebarCollapsed ? "left-[72px]" : "left-[240px]"
      )}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={toggleSidebar}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors duration-150 shrink-0"
          aria-label="切换侧边栏"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="h-6 w-px bg-slate-200 shrink-0" />

        <Breadcrumb items={items} className="min-w-0" />
      </div>

      <div className="flex items-center gap-2">
        <div
          className={cn(
            "relative transition-all duration-200",
            searchFocused ? "w-72" : "w-48"
          )}
        >
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none shrink-0" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="搜索内容..."
            className="w-full h-9 pl-9 pr-9 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all duration-200"
          />
          {searchValue && (
            <button
              onClick={() => setSearchValue("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          className="relative w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors duration-150 shrink-0"
          aria-label="通知"
        >
          <Bell className="w-5 h-5" />
          {pendingCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
          )}
        </button>

        <div className="h-6 w-px bg-slate-200 mx-1 shrink-0" />

        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className={cn(
              "flex items-center gap-2 h-9 pl-1 pr-2 rounded-lg transition-colors duration-150",
              userMenuOpen ? "bg-slate-100" : "hover:bg-slate-50"
            )}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-semibold text-xs shrink-0">
              {currentUser.charAt(0)}
            </div>
            <span className="text-sm font-medium text-slate-700 hidden sm:block">
              {currentUser}
            </span>
            <ChevronDown
              className={cn(
                "w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200",
                userMenuOpen && "rotate-180"
              )}
            />
          </button>

          <div
            className={cn(
              "absolute right-0 top-full mt-2 w-48 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 transition-all duration-150 origin-top-right",
              userMenuOpen
                ? "opacity-100 scale-100 visible"
                : "opacity-0 scale-95 invisible pointer-events-none"
            )}
          >
            <div className="px-3 py-2 border-b border-slate-100 mb-1">
              <div className="text-sm font-semibold text-slate-800 truncate">
                {currentUser}
              </div>
              <div className="text-xs text-slate-500 truncate">运营管理员</div>
            </div>
            <button
              onClick={() => {
                setUserMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors duration-100"
            >
              <User className="w-4 h-4 text-slate-400" />
              个人设置
            </button>
            <div className="my-1 border-t border-slate-100" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-100"
            >
              <LogOut className="w-4 h-4" />
              退出登录
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
