# Tasks

- [x] Task 1: 搭建本地代理服务（Node + Express）
  - [x] SubTask 1.1: 创建 `server/` 目录，初始化 `package.json`，安装 express、dotenv、node-fetch（或内置 fetch）
  - [x] SubTask 1.2: 创建 `server/index.js`，监听 8899 端口，提供静态文件服务（托管 `holiday_trip_app.html`）
  - [x] SubTask 1.3: 新增 `POST /api/ai-plan` 路由，从 `.env` 读取 `VOLC_API_KEY`、`VOLC_MODEL_ID`、`VOLC_API_URL`，转发到火山方舟
  - [x] SubTask 1.4: 构造系统 Prompt 约束 LLM 输出指定 JSON Schema（含 mapPoints 坐标）
  - [x] SubTask 1.5: 错误处理：火山方舟失败时返回 422 + 错误信息，让前端降级
  - [x] SubTask 1.6: 新增 `.env.example`（占位符）、`.gitignore`（忽略 `.env`、`node_modules`）

- [x] Task 2: 前端接入 AI 生成模式
  - [x] SubTask 2.1: 在规划页新增"AI 生成"开关 UI（默认开）
  - [x] SubTask 2.2: 新增 `generatePlanAI(formState)` 函数，`fetch('/api/ai-plan')` 发送表单数据
  - [x] SubTask 2.3: 解析返回 JSON，构造与 `buildPlan` 相同结构的 plan 对象
  - [x] SubTask 2.4: 修改 `generatePlan`：AI 开关开启时调 `generatePlanAI`，失败降级 `buildPlan` + Toast 提示
  - [x] SubTask 2.5: AI 生成中也显示加载动画，超时 30s 自动降级

- [x] Task 3: 兼容与降级验证
  - [x] SubTask 3.1: AI 返回的 `mapPoints` 坐标直接喂给 `renderMap`，验证地图标注正常（结构兼容，本地模板 mapPoints 已验证可渲染）
  - [x] SubTask 3.2: 关闭代理服务或断网时，验证降级到本地模板可用（curl 测试无 Key 返回 422 + 前端 fetch 失败走 catch 降级 + Toast 提示）
  - [x] SubTask 3.3: 验证浏览器 Network 面板看不到火山方舟 URL 与 API Key（前端只请求同源 `/api/ai-plan`，真实 URL 与 Key 在代理服务端注入）

- [x] Task 4: 文档更新
  - [x] SubTask 4.1: 更新 `README.md`，补充代理服务安装步骤、`.env` 配置、AI 模式说明
  - [x] SubTask 4.2: 在 README 标注安全风险点（Key 保密、不要把 `.env` 提交到 git）

# Task Dependencies
- Task 2 依赖 Task 1（需要代理服务可调用）
- Task 3 依赖 Task 1 + Task 2
- Task 4 依赖 Task 1 + Task 2 + Task 3
