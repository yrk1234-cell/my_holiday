# Tasks

- [x] Task 1: 移除前端模板数据与算法函数
  - [x] SubTask 1.1: 删除 `var ORIGIN_CITIES = {...}` 对象（原 1215-1240 行，26 行）
  - [x] SubTask 1.2: 删除 `var DESTINATIONS = {...}` 对象（原 1242-1385 行，144 行）
  - [x] SubTask 1.3: 删除 `var TRANSPORT_LABELS`、`var PREFERENCE_LABELS` 映射对象
  - [x] SubTask 1.4: 删除 `function haversine`、`function estimateTravelHours`、`function estimateBudget`、`function calcScore`、`function pickDestinations`、`function buildPlan` 六个算法函数
  - [x] SubTask 1.5: 删除出发地快速选择按钮的渲染 IIFE（原 1794-1810 行，17 行）

- [x] Task 2: 调整 AI 开关默认值与提示文案
  - [x] SubTask 2.1: 移除 `<input type="checkbox" id="ai-toggle" checked>` 的 `checked` 属性（第 1076 行）
  - [x] SubTask 2.2: 修改开关下方 `<small>` 提示文案为"开启后由 AI 生成，需启动代理服务"
  - [x] SubTask 2.3: 调整 `formState` 默认值，origin 改为空字符串（第 1456 行）

- [x] Task 3: 重写 generatePlan 与降级逻辑
  - [x] SubTask 3.1: 移除 `generatePlan` 中对 `ORIGIN_CITIES[origin]` 的校验分支
  - [x] SubTask 3.2: AI 开关关闭时，Toast 提示"请开启 AI 智能生成并启动代理服务"，直接 return
  - [x] SubTask 3.3: AI 开关开启时调用 `generatePlanAI`，成功走 `finishGenerate`
  - [x] SubTask 3.4: AI 失败时（catch 分支）移除 `buildPlan` 降级调用，改为 Toast 提示错误并恢复按钮状态
  - [x] SubTask 3.5: 简化 `finishGenerate` 函数，移除 `isFallback` 参数与相关分支

- [x] Task 4: 同步更新 README 与原 spec checklist
  - [x] SubTask 4.1: 更新 README.md，移除"AI 模式 vs 本地模板"对比表，改为纯 AI 模式说明
  - [x] SubTask 4.2: 更新 README.md 中使用指南，说明 AI 开关默认关闭，需手动开启
  - [x] SubTask 4.3: 更新 `.trae/specs/integrate-volcengine-ai-planner/checklist.md`，将"降级到本地模板"相关检查点标记为已废弃（添加说明）

# Task Dependencies
- Task 2 依赖 Task 1（移除数据后才能调整开关默认值）
- Task 3 依赖 Task 1 + Task 2
- Task 4 依赖 Task 1 + Task 2 + Task 3
