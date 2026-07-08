# Checklist

- [x] `holiday_trip_app.html` 中 `ORIGIN_CITIES` 对象已删除（Grep 无匹配）
- [x] `holiday_trip_app.html` 中 `DESTINATIONS` 对象已删除（Grep 无匹配）
- [x] `holiday_trip_app.html` 中 `TRANSPORT_LABELS`、`PREFERENCE_LABELS` 映射已删除（Grep 无匹配）
- [x] `holiday_trip_app.html` 中 `haversine`、`estimateTravelHours`、`estimateBudget`、`calcScore`、`pickDestinations`、`buildPlan` 六个函数已删除（Grep 无匹配）
- [x] 出发地快速选择按钮（依赖 `ORIGIN_CITIES` 的 IIFE）已删除（仅残留空 div 容器，无功能影响）
- [x] `<input id="ai-toggle">` 的 `checked` 属性已移除，默认关闭（第 1076 行确认无 checked）
- [x] AI 开关下方提示文案改为"开启后由 AI 生成，需启动代理服务"（第 1073 行）
- [x] `formState.origin` 默认值改为空字符串（第 1456 行 `origin: ''`）
- [x] `generatePlan` 中 `ORIGIN_CITIES[origin]` 校验分支已移除（函数内无引用）
- [x] AI 开关关闭时点击生成，Toast 提示"请开启 AI 智能生成并启动代理服务"（第 1497-1500 行）
- [x] AI 失败时（catch 分支）不再调用 `buildPlan`，改为 Toast 提示错误并恢复按钮（第 1509-1514 行）
- [x] `finishGenerate` 函数已移除 `isFallback` 参数（第 1563 行 `function finishGenerate(plan)`）
- [x] 代码中无残留的 `buildPlan`、`DESTINATIONS`、`ORIGIN_CITIES` 引用（Grep 全部无匹配）
- [x] README.md 中"AI 模式 vs 本地模板"对比表已移除（Grep 无匹配）
- [x] README.md 使用指南已更新为纯 AI 模式说明（Grep "纯 AI 模式" 4 处匹配、"默认关闭" 2 处匹配）
- [x] 原 spec `integrate-volcengine-ai-planner/checklist.md` 中降级相关检查点已标记废弃（6 处 `[已废弃]` + 1 处 `[部分废弃]`）
