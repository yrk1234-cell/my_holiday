# 切换为纯 AI 模式 Spec

## Why
用户希望 demo 后续只使用 AI 生成行程方案，不再使用硬编码模板。当前 AI 开关默认开启但保留本地模板作为兜底，且代码中保留了 `ORIGIN_CITIES`/`DESTINATIONS`/`buildPlan` 等大量模板数据。需要移除模板相关代码、关闭 AI 开关默认值（让用户主动开启），并调整降级策略为"提示错误而非降级到模板"。

## What Changes
- **MODIFIED**：`holiday_trip_app.html` 中 `ai-toggle` 默认值由 `checked` 改为非选中（移除 `checked` 属性），让用户主动开启 AI
- **REMOVED**：移除前端 `ORIGIN_CITIES`、`DESTINATIONS`、`TRANSPORT_LABELS`、`PREFERENCE_LABELS`、`haversine`、`estimateTravelHours`、`estimateBudget`、`calcScore`、`pickDestinations`、`buildPlan` 等模板与算法函数
- **REMOVED**：移除 `generatePlan` 中的本地模板降级分支（AI 失败时不再调 `buildPlan`），改为 Toast 提示错误并恢复按钮状态
- **MODIFIED**：移除 `generatePlan` 中对 `ORIGIN_CITIES` 的出发地校验（不再依赖本地城市库），改为直接发请求给后端校验
- **REMOVED**：移除出发地快速选择按钮（依赖 `ORIGIN_CITIES`），改为纯输入框
- **MODIFIED**：`finishGenerate` 函数保留，但不再接收 `isFallback` 参数（无降级概念）
- **MODIFIED**：README 同步更新，移除"本地模板"相关描述，强调纯 AI 模式

## Impact
- Affected specs: `integrate-volcengine-ai-planner`（降级策略变更：从"降级到模板"改为"提示错误"）
- Affected code:
  - `holiday_trip_app.html`：删除模板数据与算法函数约 300 行，简化 `generatePlan` 逻辑
  - `README.md`：更新 AI 模式说明，移除本地模板对比表
  - `.trae/specs/integrate-volcengine-ai-planner/checklist.md`：部分检查点失效（降级相关），需同步更新

## ADDED Requirements

### Requirement: 纯 AI 生成模式
系统 SHALL 仅通过 AI（火山方舟大模型）生成行程方案，不再提供本地模板兜底。AI 开关默认关闭，用户主动开启后调用代理服务。

#### Scenario: AI 开关默认关闭
- **WHEN** 用户首次打开规划页
- **THEN** AI 智能生成开关为关闭状态
- **AND** 开关下方提示"开启后由 AI 生成，需启动代理服务"

#### Scenario: AI 关闭时点击生成
- **WHEN** AI 开关关闭且用户点击「生成行程方案」
- **THEN** Toast 提示"请开启 AI 智能生成并启动代理服务"
- **AND** 不发起任何请求

#### Scenario: AI 开启但代理服务不可用
- **WHEN** AI 开关开启，用户点击生成，但代理服务未启动或返回 422
- **THEN** Toast 提示具体错误（如"AI 服务不可用，请检查代理服务"）
- **AND** 按钮恢复为可点击状态
- **AND** 不再降级到本地模板

## MODIFIED Requirements

### Requirement: 行程生成流程
原：`generatePlan` 根据 AI 开关，优先调用 `/api/ai-plan`，失败降级到 `buildPlan` 本地模板。
改：`generatePlan` 在 AI 开关关闭时提示用户开启；AI 开关开启时调用 `/api/ai-plan`，失败提示错误并恢复按钮。无本地模板降级路径。

### Requirement: AI 模式开关
原：默认开启 AI 模式。
改：默认关闭 AI 模式，开关下方提示文案改为"开启后由 AI 生成，需启动代理服务"。

## REMOVED Requirements

### Requirement: 本地模板降级
**Reason**: 用户明确要求只使用 AI 生成，移除模板代码与降级逻辑。
**Migration**: AI 失败时不再有兜底方案，用户需确保代理服务正常运行。错误信息更明确，便于排查。

### Requirement: 出发地城市库校验
**Reason**: `ORIGIN_CITIES` 仅服务于本地模板，移除后出发地校验由后端 AI 处理（AI 可识别任意城市）。
**Migration**: 出发地输入框不再限制为 20 个城市，用户可输入任意城市名，AI 会基于输入生成方案。

### Requirement: 出发地快速选择按钮
**Reason**: 依赖 `ORIGIN_CITIES` 数据，移除数据后按钮无意义。
**Migration**: 出发地改为纯输入框，placeholder 引导用户输入。
