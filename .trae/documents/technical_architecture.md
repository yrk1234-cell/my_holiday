# GO · AI 旅行规划 Demo · 技术架构文档

## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层 React + Vite + Tailwind"]
        UI["页面路由"]
        State["Zustand 状态"]
        Map["高德地图 SDK"]
    end
    subgraph Backend["后端层 Express + TypeScript"]
        Auth["认证中间件"]
        API["REST API"]
        Log["日志中间件"]
    end
    subgraph Data["数据层"]
        DB["SQLite (better-sqlite3)"]
        Mock["预置行程模板"]
    end
    subgraph External["外部服务"]
        Amap["高德地图 JS API"]
    end
    Frontend --> Backend
    Backend --> DB
    Backend --> Mock
    Frontend --> Amap
```

## 2. 技术栈说明

- **前端**：React@18 + TypeScript + tailwindcss@3 + vite + react-router-dom + zustand
- **后端**：Express@4 + TypeScript（ESM）
- **数据库**：SQLite（better-sqlite3，本地文件，零配置）
- **地图**：高德地图 JS API 2.0（Web 端免费、无需 HTTPS 本地可调试）
- **认证**：JWT（jsonwebtoken）+ bcrypt 密码哈希
- **初始化工具**：vite-init（react-express-ts 模板）

## 3. 路由定义

### 3.1 前端路由

| 路由 | 用途 | 是否需登录 |
|------|------|-----------|
| `/` | 首页（概念展示） | 否 |
| `/plan` | 行程规划页 | 是 |
| `/community` | 社区动态页 | 否（浏览）/ 是（发布） |
| `/achievements` | 成就排行页 | 是 |
| `/login` | 登录注册页 | 否 |

### 3.2 后端 API

| 方法 | 路径 | 用途 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录 |
| GET | `/api/auth/me` | 获取当前用户 |
| GET | `/api/plans/templates` | 获取行程模板列表 |
| POST | `/api/plans/generate` | 根据条件生成行程 |
| GET | `/api/plans/mine` | 获取我的收藏行程 |
| POST | `/api/plans/:id/favorite` | 收藏/取消收藏 |
| GET | `/api/posts` | 社区动态列表 |
| POST | `/api/posts` | 发布动态 |
| POST | `/api/posts/:id/like` | 点赞 |
| GET | `/api/achievements` | 成就列表与进度 |
| GET | `/api/leaderboard` | 积分排行榜 |

## 4. API 定义

### 4.1 认证相关

```typescript
// 注册请求
interface RegisterRequest {
  email: string;
  password: string;
  nickname: string;
}
// 登录响应
interface AuthResponse {
  token: string;
  user: {
    id: number;
    email: string;
    nickname: string;
    level: number;
    points: number;
  };
}
```

### 4.2 行程相关

```typescript
// 行程生成请求
interface GeneratePlanRequest {
  origin: string;          // 出发地
  days: number;            // 天数
  people: number;          // 人数
  transport: 'train' | 'car' | 'bus' | 'plane';
  preference: 'nature' | 'food' | 'couple' | 'culture' | 'family';
}
// 行程响应
interface PlanResponse {
  id: string;
  title: string;
  score: string;           // 匹配度
  meta: string[];          // 元信息标签
  route: Array<{ time: string; desc: string }>;
  outputs: Array<{ label: string; value: string }>;
  mapSummary: string;
  amapUrl: string;
  mapPoints: Array<[string, number, number, string, string]>;
}
```

### 4.3 社区与成就

```typescript
interface Post {
  id: number;
  userId: number;
  nickname: string;
  title: string;
  content: string;
  destination: string;
  tags: string[];
  likes: number;
  liked: boolean;
  createdAt: string;
}
interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  unlocked: boolean;
  progress: number;        // 0-100
  points: number;
}
```

## 5. 服务端架构

```mermaid
flowchart LR
    Router["路由层"] --> AuthMW["认证中间件"]
    AuthMW --> Controller["控制器"]
    Controller --> Service["服务层"]
    Service --> Repo["数据访问层"]
    Repo --> DB["SQLite"]
    Service --> Log["日志记录"]
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER ||--o{ PLAN : collects
    USER ||--o{ POST : publishes
    USER ||--o{ LIKE : creates
    USER ||--o{ ACHIEVEMENT_PROGRESS : has
    POST ||--o{ LIKE : receives
    USER {
        int id PK
        string email UK
        string password_hash
        string nickname
        int points
        int level
    }
    PLAN {
        int id PK
        string template_key
        string title
        json payload
    }
    POST {
        int id PK
        int user_id FK
        string title
        text content
        string destination
        json tags
        int likes
    }
    LIKE {
        int id PK
        int user_id FK
        int post_id FK
    }
    ACHIEVEMENT_PROGRESS {
        int id PK
        int user_id FK
        string achievement_id
        boolean unlocked
        int progress
    }
```

### 6.2 DDL

```sql
-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nickname TEXT NOT NULL,
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

-- 行程收藏表
CREATE TABLE IF NOT EXISTS user_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  template_key TEXT NOT NULL,
  title TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 社区动态表
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  destination TEXT,
  tags TEXT,
  likes INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 点赞表
CREATE TABLE IF NOT EXISTS likes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  post_id INTEGER NOT NULL,
  UNIQUE(user_id, post_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (post_id) REFERENCES posts(id)
);

-- 成就进度表
CREATE TABLE IF NOT EXISTS achievement_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  achievement_id TEXT NOT NULL,
  unlocked INTEGER DEFAULT 0,
  progress INTEGER DEFAULT 0,
  UNIQUE(user_id, achievement_id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## 7. 关键实现要点

### 7.1 地图集成

- 使用高德地图 JS API 2.0，通过 `@amap/amap-jsapi-loader` 加载
- 标注点类型区分颜色：出发/返程青绿、景点橙、餐饮金、住宿紫、交通蓝
- 虚线连线 + 自适应视野 `fitBounds`
- 信息窗点击交互，HTML 内容做转义防注入

### 7.2 认证安全

- 密码使用 bcrypt 哈希（saltRounds=10）
- JWT 签发 7 天有效期，存于 localStorage
- 受保护接口走 `authMiddleware` 校验
- 输入字段后端校验 + 前端校验

### 7.3 状态管理

- 使用 Zustand 管理：当前用户、行程收藏、社区列表、成就进度
- 持久化用户 token 与基本信息到 localStorage

### 7.4 日志与错误处理

- 后端 morgan HTTP 日志 + 自定义业务日志
- 前端统一 API 封装，错误走 toast 提示
- 地图加载失败降级为静态卡片
