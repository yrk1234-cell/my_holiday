# 接入火山方舟 AI 生成行程方案 Spec

## Why
当前 demo 的行程方案为硬编码模板（`DESTINATIONS` + `buildPlan`），目的地有限、文案固定、无法体现 AI 价值。接入火山方舟大模型 API 后，可基于用户输入的出发地、天数、人数、交通、偏好，由 LLM 动态生成个性化路线与文案，让 demo 真正具备"AI 旅行规划"能力。

同时，火山方舟 API Key 属于敏感凭证，**不可明文写入 HTML**，需要一套保密方案在纯前端 demo 场景下安全使用 Key。

## What Changes
- 新增 AI 行程生成模式：调用火山方舟 Doubao 模型，按用户输入动态生成行程方案（路线时间轴、吃住提醒、地图标注点）
- 新增 Key 管理保密方案：本地服务代理转发 + 环境变量注入，Key 不进入前端代码
- 新增本地代理服务（Node/Express），转发前端请求到火山方舟 API，并注入 API Key
- 修改 `holiday_trip_app.html`：新增"AI 生成"开关，调用本地代理而非直连火山方舟；保留硬编码模板作为兜底（断网/失败时降级）
- 修改路线生成流程：AI 返回结构化 JSON（含地图标注点坐标），前端渲染复用现有 `renderPlanResult`
- 新增 `.env.example` 与 `.gitignore` 规则，防止 Key 泄露

## Impact
- Affected specs: 无（首个 spec）
- Affected code:
  - `holiday_trip_app.html`（前端：新增 AI 模式、调用代理、降级逻辑）
  - `server/` 新目录（Node 代理服务）
  - `.env.example`、`.gitignore`（配置与安全）
  - `README.md`（补充安装与使用说明）

## ADDED Requirements

### Requirement: AI 行程生成
系统 SHALL 支持调用火山方舟大模型 API，基于用户的出发地、天数、人数、交通方式、偏好，动态生成个性化行程方案，包含路线时间轴、吃住提醒、地图标注点（名称+坐标+类型）。

#### Scenario: AI 生成成功
- **WHEN** 用户填写完规划表单并点击"AI 生成行程"
- **THEN** 前端调用本地代理 `/api/ai-plan`，代理转发到火山方舟并注入 API Key
- **AND** 返回结构化 JSON（title/score/meta/route/outputs/mapPoints）
- **AND** 前端复用 `renderPlanResult` 渲染，地图标注点由 AI 提供的坐标生成

#### Scenario: AI 生成失败降级
- **WHEN** 火山方舟 API 调用失败（网络错误/Key 失效/超时/限流）
- **THEN** 自动降级到本地硬编码模板 `buildPlan` 生成方案
- **AND** Toast 提示"AI 暂不可用，已用本地模板生成"

### Requirement: API Key 保密方案
系统 SHALL 通过本地代理服务安全使用火山方舟 API Key，Key 不得出现在任何前端可见代码、HTML、网络请求 URL 或浏览器调试面板中。

#### Scenario: Key 不暴露给前端
- **WHEN** 前端发起 AI 生成请求
- **THEN** 请求发往 `http://127.0.0.1:8899/api/ai-plan`（同源代理）
- **AND** 代理服务从 `.env` 读取 `VOLC_API_KEY` 注入到转发请求的 Authorization Header
- **AND** 前端网络面板只能看到 `/api/ai-plan` 请求，看不到火山方舟真实 URL 与 Key

#### Scenario: Key 不入库
- **WHEN** 项目目录被 git 跟踪
- **THEN** `.env` 被 `.gitignore` 忽略
- **AND** 仅提交 `.env.example`（占位符值）

### Requirement: AI 模式开关
系统 SHALL 提供"AI 生成 / 本地模板"切换开关，让用户选择生成方式，默认开启 AI 模式。

#### Scenario: 切换到本地模板
- **WHEN** 用户关闭"AI 生成"开关
- **THEN** 点击生成时直接调用 `buildPlan`，不请求代理服务

### Requirement: 结构化输出契约
火山方舟调用 SHALL 使用 JSON Mode 或系统提示约束输出为指定 JSON Schema，前端按统一契约解析。

#### Scenario: 契约字段
- **WHEN** AI 返回内容
- **THEN** 包含字段：`title`(string)、`score`(string)、`meta`(string[3])、`route`([string,string][])、`outputs`([string,string][])、`mapPoints`([string,number,number,string,string][])
- **AND** `mapPoints` 第 4 项 type ∈ {start,end,transport,scenic,food,stay}

## MODIFIED Requirements

### Requirement: 行程生成流程
原：`generatePlan` 直接调用 `buildPlan` 硬编码模板。
改：`generatePlan` 根据 AI 开关，优先调用 `/api/ai-plan`，失败降级到 `buildPlan`。地图渲染逻辑不变，`mapPoints` 字段格式与原 `STOP_STYLE` 兼容。

## REMOVED Requirements
无。
