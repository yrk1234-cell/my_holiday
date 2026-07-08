# GO Travel Proxy

火山方舟大模型 API 代理服务，用于安全接入 Doubao 生成旅游行程方案。

## 目录结构

```
server/
├── package.json
├── index.js
└── README.md
```

## 准备工作

1. 在项目根目录 `/Users/bytedance/my_holiday_trae/` 下复制 `.env.example` 为 `.env`：

```bash
cp ../.env.example ../.env
```

2. 编辑 `.env`，填入真实的 `VOLC_API_KEY`（火山方舟控制台 https://console.volcengine.com/ark 申请）：

```
VOLC_API_KEY=sk-xxxxxxxxxxxxxxxxxxxx
VOLC_API_URL=https://ark.cn-beijing.volces.com/api/v3/chat/completions
VOLC_MODEL_ID=doubao-pro-32k
PORT=8899
```

> ⚠️ 安全提示：`.env` 已在 `.gitignore` 中，请勿提交到代码仓库，也勿暴露到前端。

## 安装依赖

```bash
cd server
pnpm install
```

## 启动服务

```bash
# 普通启动
pnpm start

# 开发模式（文件变更自动重启）
pnpm dev
```

启动后访问 http://127.0.0.1:8899/ 即可打开前端 demo 页面 `holiday_trip_app.html`。

## 接口说明

### POST /api/ai-plan

调用火山方舟 Doubao 生成行程方案。

请求体：

```json
{
  "origin": "北京",
  "days": 3,
  "people": 2,
  "transport": "train",
  "preference": "nature"
}
```

成功响应：

```json
{
  "ok": true,
  "plan": {
    "title": "GO 推荐：去秦皇岛，听海发呆",
    "score": "匹配度 92%",
    "meta": ["3 天 2 夜", "预算：人均约 1200", "高铁 2h"],
    "route": [["Day 1 上午：抵达", "..."]],
    "outputs": [["吃", "..."], ["住", "..."], ["提醒", "..."]],
    "mapPoints": [["北京", 39.9042, 116.4074, "start", "城市出发点"]]
  }
}
```

失败响应（HTTP 422，前端可降级到本地模板）：

```json
{
  "ok": false,
  "error": "服务端未配置 API Key，前端请降级到本地模板"
}
```

### GET /api/health

健康检查，返回服务状态与配置情况（不泄露 Key）。

### GET /

返回前端 demo 页面 `holiday_trip_app.html`。

## 字段映射

前端传入英文枚举，服务端在 Prompt 中映射为中文：

- `transport`: train→高铁 / car→自驾 / bus→大巴 / plane→飞机
- `preference`: nature→去海边发呆/自然风光 / food→在人间烟火里走走/美食 / couple→和喜欢的人看夜色/情侣

## 超时与错误处理

- 上游请求 30 秒超时自动 abort，返回 422
- 任何失败（网络/Key 失效/JSON 解析失败）统一返回 422，前端可降级
- 启动时若未配置 `VOLC_API_KEY`，仅打印警告不退出，保证前端 demo 可访问
