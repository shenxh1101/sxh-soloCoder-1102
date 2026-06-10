## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (React 18)"
        A["UI 层 (Pages/Components)"]
        B["状态管理层 (Zustand)"]
        C["路由层 (React Router)"]
        D["工具层 (Utils/Hooks)"]
    end
    subgraph "数据层 (Mock + LocalStorage)"
        E["Mock 数据生成器"]
        F["LocalStorage 持久化"]
        G["类型定义 (TypeScript)"]
    end
    subgraph "UI 组件层"
        H["Tailwind CSS 样式系统"]
        I["Lucide React 图标库"]
        J["图表库 (自定义 SVG 图表)"]
    end
    A --> B
    A --> C
    A --> D
    B --> E
    B --> F
    B --> G
    A --> H
    A --> I
    A --> J
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand@4（全局状态）+ React Hooks（局部状态）
- **路由方案**：React Router DOM@6
- **图标库**：Lucide React@0.424
- **数据持久化**：LocalStorage（模拟后端）
- **富文本编辑**：基于 contentEditable 的简易编辑器
- **图表方案**：原生 SVG 实现自定义图表组件（轻量级，无需额外依赖）

## 3. 路由定义

| 路由路径 | 页面组件 | 页面描述 |
|----------|----------|----------|
| `/` | 重定向至 `/dashboard` | 首页重定向 |
| `/dashboard` | DashboardPage | 数据概览仪表盘 |
| `/contents` | ContentListPage | 内容列表页 |
| `/contents/new` | ContentEditPage | 新建内容（编辑发布页） |
| `/contents/edit/:id` | ContentEditPage | 编辑已有内容 |
| `/categories` | CategoryPage | 栏目管理页 |
| `/reviews` | ReviewPage | 审核中心页 |
| `/recycle` | RecyclePage | 回收站页 |

## 4. 数据模型定义

### 4.1 实体关系图

```mermaid
erDiagram
    CONTENT {
        string id PK
        string title
        string subtitle
        string type
        string coverImage
        string content
        string status
        string categoryId FK
        string[] tags
        number views
        boolean isPinned
        string scheduledAt
        string publishedAt
        string author
        number signupLimit
        number signupCount
        string signupDeadline
        string deletedAt
        string deleter
        string createdAt
        string updatedAt
    }
    CATEGORY {
        string id PK
        string name
        string parentId FK
        string icon
        string description
        number sortOrder
        boolean enabled
    }
    REVIEW {
        string id PK
        string contentId FK
        string submitter
        string submitterAvatar
        string submittedAt
        string reviewStatus
        string reviewer
        string reviewedAt
        string rejectReason
        string reviewNote
    }
    TAG {
        string id PK
        string name
        string color
        number usageCount
    }
    WEEKLY_REPORT {
        string id PK
        string startDate
        string endDate
        object content
        string generatedAt
    }
    CATEGORY ||--o{ CONTENT : "包含"
    CONTENT ||--o{ REVIEW : "被审核"
```

### 4.2 核心类型定义

```typescript
// 内容类型
type ContentType = 'article' | 'activity';
type ContentStatus = 'draft' | 'published' | 'scheduled' | 'reviewing' | 'withdrawn' | 'deleted';

interface Content {
  id: string;
  title: string;
  subtitle?: string;
  type: ContentType;
  coverImage?: string;
  content: string;
  status: ContentStatus;
  categoryId: string;
  tags: string[];
  views: number;
  signupCount: number;
  signupLimit?: number;
  signupDeadline?: string;
  isPinned: boolean;
  scheduledAt?: string;
  publishedAt?: string;
  author: string;
  deletedAt?: string;
  deleter?: string;
  createdAt: string;
  updatedAt: string;
}

interface Category {
  id: string;
  name: string;
  parentId: string | null;
  icon?: string;
  description?: string;
  sortOrder: number;
  enabled: boolean;
}

interface ReviewItem {
  id: string;
  contentId: string;
  submitter: string;
  submitterAvatar?: string;
  submittedAt: string;
  reviewStatus: 'pending' | 'approved' | 'rejected';
  reviewer?: string;
  reviewedAt?: string;
  rejectReason?: string;
}

interface Tag {
  id: string;
  name: string;
  color: string;
  usageCount: number;
}

interface WeeklyReport {
  id: string;
  startDate: string;
  endDate: string;
  summary: {
    totalContents: number;
    totalViews: number;
    totalSignups: number;
    categoryBreakdown: { name: string; count: number }[];
    topContents: { title: string; views: number }[];
  };
  generatedAt: string;
}
```

## 5. 状态管理设计（Zustand Store）

```typescript
interface AppState {
  // 数据
  contents: Content[];
  categories: Category[];
  reviews: ReviewItem[];
  tags: Tag[];
  reports: WeeklyReport[];
  
  // UI 状态
  sidebarCollapsed: boolean;
  loading: boolean;
  
  // 内容操作
  createContent: (data: Partial<Content>) => Content;
  updateContent: (id: string, data: Partial<Content>) => void;
  deleteContent: (id: string, soft?: boolean) => void;
  restoreContent: (id: string) => void;
  permanentlyDelete: (id: string) => void;
  emptyRecycleBin: () => void;
  duplicateContent: (id: string) => Content;
  pinContent: (id: string, pinned: boolean) => void;
  withdrawContent: (id: string) => void;
  
  // 栏目操作
  createCategory: (data: Partial<Category>) => Category;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  reorderCategories: (orderedIds: string[]) => void;
  
  // 审核操作
  approveReview: (id: string, note?: string) => void;
  rejectReview: (id: string, reason: string) => void;
  
  // 标签操作
  createTag: (name: string, color?: string) => Tag;
  deleteTag: (id: string) => void;
  
  // 周报操作
  generateWeeklyReport: (startDate: string, endDate: string) => WeeklyReport;
  
  // UI 操作
  toggleSidebar: () => void;
}
```

## 6. 项目目录结构

```
src/
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx        # 应用主布局
│   │   ├── Sidebar.tsx          # 侧边栏导航
│   │   ├── Topbar.tsx           # 顶部操作栏
│   │   └── Breadcrumb.tsx       # 面包屑导航
│   ├── ui/
│   │   ├── Button.tsx           # 按钮组件
│   │   ├── Input.tsx            # 输入框组件
│   │   ├── Badge.tsx            # 标签组件
│   │   ├── Modal.tsx            # 弹窗组件
│   │   ├── Table.tsx            # 表格组件
│   │   ├── Card.tsx             # 卡片组件
│   │   ├── Dropdown.tsx         # 下拉菜单
│   │   ├── Select.tsx           # 选择器组件
│   │   ├── DatePicker.tsx       # 日期选择器
│   │   ├── TagInput.tsx         # 标签输入组件
│   │   └── Pagination.tsx       # 分页组件
│   ├── charts/
│   │   ├── LineChart.tsx        # 折线图组件
│   │   ├── BarChart.tsx         # 柱状图组件
│   │   └── PieChart.tsx         # 饼图组件
│   └── content/
│       ├── Editor.tsx           # 富文本编辑器
│       ├── CoverUploader.tsx    # 封面上传组件
│       └── ActivityConfig.tsx   # 活动报名配置
├── pages/
│   ├── DashboardPage.tsx        # 数据概览页
│   ├── ContentListPage.tsx      # 内容列表页
│   ├── ContentEditPage.tsx      # 编辑发布页
│   ├── CategoryPage.tsx         # 栏目管理页
│   ├── ReviewPage.tsx           # 审核中心页
│   └── RecyclePage.tsx          # 回收站页
├── store/
│   └── useAppStore.ts           # Zustand 全局状态
├── types/
│   └── index.ts                 # TypeScript 类型定义
├── utils/
│   ├── mock.ts                  # Mock 数据生成
│   ├── storage.ts               # LocalStorage 封装
│   ├── date.ts                  # 日期工具函数
│   └── report.ts                # 周报生成工具
├── hooks/
│   └── useDebounce.ts           # 防抖 Hook
├── App.tsx                      # 根组件
├── main.tsx                     # 入口文件
└── index.css                    # 全局样式
```

## 7. Mock 数据初始化策略

1. **栏目数据**：创建6-8个示例栏目，含2-3级层级结构
2. **内容数据**：生成30-50条 mock 内容，覆盖所有状态（草稿/发布/定时/撤回/删除），混合图文和活动类型
3. **审核数据**：生成8-12条待审核投稿，含历史审核记录
4. **标签数据**：生成10-15个常用标签
5. **数据持久化**：首次访问生成 mock 数据并写入 localStorage，后续操作持久化到 localStorage
