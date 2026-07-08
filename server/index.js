/**
 * GO Travel Proxy - 火山方舟大模型 API 代理服务
 * --------------------------------------------------------
 * 作用：
 *  1. 安全代理火山方舟 Doubao 大模型，避免 API Key 暴露到前端
 *  2. 托管前端静态页面 holiday_trip_app.html
 *  3. 提供 POST /api/ai-plan 接口，返回结构化行程 JSON
 *
 * 安全机制：
 *  - API Key 仅在服务端通过 process.env 读取，不下发前端
 *  - 启用 CORS 仅用于本地 demo 联调
 *  - 30 秒超时主动 abort，防止长时阻塞
 *  - 任何异常返回 422，前端可降级到本地模板
 */

import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// 兼容 Node 18+ 内置 fetch，同时保留 node-fetch 作为兜底
// 若全局 fetch 存在则优先使用，否则回退到 node-fetch
const fetchImpl =
  typeof globalThis.fetch === 'function'
    ? globalThis.fetch
    : (await import('node-fetch')).default;

// ---------- 基本路径与常量 ----------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(PROJECT_ROOT, '.env');

// 加载上级目录 .env（用户可将 .env.example 复制为 .env 并填入真实 Key）
dotenv.config({ path: ENV_PATH });

// ---------- 配置项（全部从环境变量读取，避免硬编码） ----------
const PORT = Number(process.env.PORT) || 8899;
const VOLC_API_KEY = process.env.VOLC_API_KEY || '';
const VOLC_API_URL =
  process.env.VOLC_API_URL ||
  'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
const VOLC_MODEL_ID = process.env.VOLC_MODEL_ID || 'doubao-pro-32k';

// 请求超时时间（毫秒）
const REQUEST_TIMEOUT_MS = 90_000;

// ---------- 用户输入字段映射（前端英文 → Prompt 中文） ----------
const TRANSPORT_MAP = {
  train: '高铁',
  car: '自驾',
  bus: '大巴',
  plane: '飞机',
};

/**
 * 将交通方式转为中文描述（支持字符串或数组）
 * @param {string|string[]} transport 交通方式
 * @returns {string} 中文描述，如 "高铁+自驾"
 */
function transportToText(transport) {
  if (!transport) return '高铁';
  if (Array.isArray(transport)) {
    if (transport.length === 0) return '高铁';
    return transport.map((t) => TRANSPORT_MAP[t] || t).join('+');
  }
  return TRANSPORT_MAP[transport] || transport;
}

// 偏好直接透传前端中文值（如"去海边发呆""避暑纳凉""偏好吃喝"等）

// ---------- Express 应用 ----------
const app = express();

// 解析 JSON body（限制大小，防滥用）
app.use(express.json({ limit: '64kb' }));

// 启用 CORS（仅本地 demo 用途，允许任意来源）
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// 静态文件服务：托管上级目录（包含 holiday_trip_app.html）
// 禁用 index.html 默认页，避免覆盖下方 / 路由精确返回 holiday_trip_app.html
app.use(express.static(PROJECT_ROOT, { index: false }));

// 根路由精确返回 demo 页面
app.get('/', (req, res) => {
  const htmlPath = path.join(PROJECT_ROOT, 'holiday_trip_app.html');
  if (fs.existsSync(htmlPath)) {
    res.sendFile(htmlPath);
  } else {
    res.status(404).send('holiday_trip_app.html 未找到');
  }
});

/**
 * 构造系统 Prompt（约束 LLM 输出指定 JSON Schema）
 * @param {Object} params 用户输入参数
 * @param {string} params.origin 出发地
 * @param {string} params.destination 目的地（可选，空则自由规划）
 * @param {string|number} params.days 天数
 * @param {string|number} params.people 人数
 * @param {string|string[]} params.transport 交通方式（train/car/bus/plane，支持数组多选）
 * @returns {string} 完整 system prompt
 */
function buildSystemPrompt({ origin, destination, days, people, transport, preference }) {
  const transportText = transportToText(transport);
  const preferenceText = preference || '自然风光';
  // 目的地处理：空则自由规划，否则按指定目的地生成
  const destinationText = destination && String(destination).trim()
    ? String(destination).trim()
    : '由你自由推荐（综合出发地、偏好、天数选择最合适的目的地）';

  return `你是 GO 旅行规划助手，根据用户输入生成个性化行程方案。严格输出以下 JSON，不要任何额外文字、markdown 标记或代码块：

{
  "title": "GO 推荐：去XXX，XXX",
  "score": "匹配度 XX%",
  "meta": ["X 天 X 夜", "预算：人均约 XXX", "高铁 Xh"],
  "route": [
    ["Day 1 上午：XXX", "简短描述..."],
    ["Day 1 下午：XXX", "简短描述..."],
    ["Day 2 上午：XXX", "简短描述..."]
  ],
  "outputs": [
    ["吃", "简短推荐"],
    ["住", "简短建议"],
    ["提醒", "简短注意"]
  ],
  "mapPoints": [
    ["北京", 39.9042, 116.4074, "start", "城市出发点"],
    ["XXX站", 39.83, 119.48, "transport", "高铁抵达"],
    ["景点名", 39.85, 119.51, "scenic", "景点描述"],
    ["餐馆名", 39.85, 119.52, "food", "餐饮描述"],
    ["民宿名", 39.85, 119.51, "stay", "住宿描述"],
    ["北京（返程）", 39.9042, 116.4074, "end", "错峰返程"]
  ]
}

规则：
1. mapPoints 第 4 项 type 必须是以下之一：start、end、transport、scenic、food、stay
2. mapPoints 前两项为出发地坐标（type=start），末项为返程（type=end）
3. 经纬度为真实坐标（GCJ-02 火星坐标系，适配高德地图）。重要：start/end/transport/scenic 必须使用该地点的真实经纬度；若记不准具体餐馆/民宿（food/stay）的精确坐标，必须复用同一方案中最近的 scenic 或 transport 点位坐标，绝不编造或猜测，避免点位在地图上乱飘
4. 路线时间轴按天数动态填充，每天 2-3 个时段
5. 文案要精炼克制：route 每段描述控制在 40 字左右，outputs 每项控制在 30 字左右，mapPoints 描述控制在 15 字左右，宁可留白不要堆砌
6. 文案要诗意、具体、有画面感，体现"GO 把假期交给风"的品牌调性，但以简短为第一优先级
7. 预算要合理（含交通+食宿），匹配度综合距离/偏好/天数计算
8. 交通方式支持组合（如"高铁+自驾"表示去程高铁、当地自驾），行程中合理安排各交通方式的衔接

用户输入：出发地=${origin}、目的地=${destinationText}、天数=${days}、人数=${people}、交通=${transportText}、偏好=${preferenceText}`;
}

/**
 * 从 LLM 返回内容中提取 JSON
 * 兼容三种情况：纯 JSON、带 ```json 代码块、前后含解释文字
 * @param {string} content LLM 原始返回
 * @returns {Object|null} 解析后的对象，失败返回 null
 */
function extractJsonFromContent(content) {
  if (!content || typeof content !== 'string') return null;

  // 1. 直接解析
  try {
    return JSON.parse(content);
  } catch (_) {
    /* 继续尝试 */
  }

  // 2. 提取 ```json ... ``` 代码块
  const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    try {
      return JSON.parse(codeBlockMatch[1].trim());
    } catch (_) {
      /* 继续尝试 */
    }
  }

  // 3. 提取第一个 {...} 块
  const firstBrace = content.indexOf('{');
  const lastBrace = content.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const slice = content.slice(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(slice);
    } catch (_) {
      /* 放弃 */
    }
  }

  return null;
}

/**
 * POST /api/ai-plan
 * 代理调用火山方舟大模型生成行程方案
 * 请求体：{ origin, destination, days, people, transport, preference }
 * 成功返回：{ ok: true, plan: {...} }
 * 失败返回：422 { ok: false, error: "..." }
 */
app.post('/api/ai-plan', async (req, res) => {
  try {
    // ---------- 1. 校验 API Key ----------
    if (!VOLC_API_KEY) {
      console.error('[ai-plan] VOLC_API_KEY 未配置，无法调用大模型');
      return res.status(422).json({
        ok: false,
        error: '服务端未配置 API Key，前端请降级到本地模板',
      });
    }

    // ---------- 2. 校验与归一化入参 ----------
    const { origin, destination, days, people, transport, preference } = req.body || {};
    if (!origin || !days) {
      console.warn('[ai-plan] 入参缺失:', req.body);
      return res.status(422).json({
        ok: false,
        error: '缺少必要参数 origin/days',
      });
    }

    const systemPrompt = buildSystemPrompt({
      origin,
      destination: destination || '',
      days,
      people: people || 1,
      transport: transport || ['train'],
      preference: preference || '去海边发呆',
    });

    console.log(
      `[ai-plan] 收到请求 origin=${origin} destination=${destination || '(自由规划)'} days=${days} transport=${transportToText(transport)} preference=${preference}`,
    );

    // ---------- 3. 构造请求体 ----------
    const requestBody = {
      model: VOLC_MODEL_ID,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `请根据上述规则生成 ${days} 天的行程方案，直接输出 JSON。`,
        },
      ],
      temperature: 0.8,
      // 火山方舟兼容 OpenAI 风格 response_format，启用 JSON mode
      response_format: { type: 'json_object' },
      // 关闭 doubao-seed-2 系列的推理思维链，避免长 Prompt 导致超时
      thinking: { type: 'disabled' },
    };

    // ---------- 4. 超时控制（30s 自动 abort） ----------
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let upstreamResp;
    try {
      upstreamResp = await fetchImpl(VOLC_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${VOLC_API_KEY}`,
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });
    } catch (fetchErr) {
      clearTimeout(timer);
      const isTimeout =
        fetchErr && (fetchErr.name === 'AbortError' || /abort/i.test(String(fetchErr.message || '')));
      const errMsg = isTimeout
        ? `调用大模型超时（${REQUEST_TIMEOUT_MS / 1000}s）`
        : `网络错误：${fetchErr.message || fetchErr}`;
      console.error('[ai-plan] fetch 失败:', errMsg);
      return res.status(422).json({ ok: false, error: errMsg });
    }
    clearTimeout(timer);

    // ---------- 5. 处理上游响应 ----------
    if (!upstreamResp.ok) {
      const errText = await upstreamResp.text().catch(() => '');
      console.error(
        `[ai-plan] 上游返回非 2xx status=${upstreamResp.status} body=${errText.slice(0, 200)}`,
      );
      return res.status(422).json({
        ok: false,
        error: `大模型 API 返回错误（${upstreamResp.status}），请检查 Key/模型 ID 是否正确`,
      });
    }

    const data = await upstreamResp.json().catch(() => null);
    if (!data) {
      console.error('[ai-plan] 上游返回非 JSON');
      return res.status(422).json({ ok: false, error: '大模型返回格式异常' });
    }

    // 兼容 OpenAI 风格 choices[0].message.content
    const content =
      data?.choices?.[0]?.message?.content ??
      data?.choices?.[0]?.delta?.content ??
      '';

    const plan = extractJsonFromContent(content);
    if (!plan) {
      console.error('[ai-plan] JSON 解析失败，原始内容前 200 字符:', String(content).slice(0, 200));
      return res.status(422).json({
        ok: false,
        error: '大模型输出解析失败',
      });
    }

    console.log('[ai-plan] 生成成功 title=', plan?.title);
    return res.json({ ok: true, plan });
  } catch (err) {
    console.error('[ai-plan] 未捕获异常:', err);
    return res.status(422).json({
      ok: false,
      error: '服务端异常，请稍后重试或降级到本地模板',
    });
  }
});

// ---------- 健康检查 ----------
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'go-travel-proxy',
    configured: Boolean(VOLC_API_KEY),
    model: VOLC_MODEL_ID,
  });
});

// ---------- 启动服务 ----------
const server = app.listen(PORT, () => {
  console.log(`GO Travel Proxy running on http://127.0.0.1:${PORT}`);
  if (!VOLC_API_KEY) {
    console.warn(
      '[警告] 未检测到 VOLC_API_KEY，AI 接口将返回 422，前端会降级到本地模板。',
    );
    console.warn(`[警告] 请将 ${ENV_PATH} 配置完整后重启服务。`);
  } else {
    console.log(`[配置] 已加载 VOLC_API_KEY (长度=${VOLC_API_KEY.length})`);
    console.log(`[配置] 模型 ID: ${VOLC_MODEL_ID}`);
    console.log(`[配置] API 端点: ${VOLC_API_URL}`);
  }
});

// 端口被占用时给出友好提示（不静默退出）
server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`[启动失败] 端口 ${PORT} 已被占用。`);
    console.error(`[启动失败] 可执行：lsof -nP -iTCP:${PORT} -sTCP:LISTEN`);
    console.error(`[启动失败] 或修改 .env 中的 PORT 后重启。`);
  } else {
    console.error('[启动失败]', err);
  }
  process.exit(1);
});

// 捕获未处理的 Promise 异常，避免进程崩溃
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err);
});
