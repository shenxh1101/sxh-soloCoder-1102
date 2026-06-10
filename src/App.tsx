import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";
import { Home } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DashboardPage from "@/pages/DashboardPage";
import ContentListPage from "@/pages/ContentListPage";
import ContentEditPage from "@/pages/ContentEditPage";
import CategoryPage from "@/pages/CategoryPage";
import ReviewPage from "@/pages/ReviewPage";
import RecyclePage from "@/pages/RecyclePage";

function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-xl p-8 text-center">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
          <span className="text-4xl font-bold text-blue-600">404</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">页面未找到</h2>
        <p className="text-slate-500 mb-8 leading-relaxed">
          抱歉，您访问的页面不存在或已被删除。请检查链接是否正确，或返回首页继续浏览。
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
        >
          <Home className="w-5 h-5" />
          返回首页
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/contents" element={<ContentListPage />} />
          <Route path="/contents/new" element={<ContentEditPage />} />
          <Route path="/contents/edit/:id" element={<ContentEditPage />} />
          <Route path="/categories" element={<CategoryPage />} />
          <Route path="/reviews" element={<ReviewPage />} />
          <Route path="/recycle" element={<RecyclePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}
