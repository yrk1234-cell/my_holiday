/**
 * 行程路由：模板列表、生成行程、收藏管理
 */
import { Router, type Request, type Response } from 'express'
import { getDb } from '../db.js'
import { PLAN_TEMPLATES, PREFERENCE_LABELS } from '../plans-data.js'
import { requireAuth, getUserId } from '../lib/auth.js'
import { incrementPlanCount, refreshAchievements, refreshLevel } from '../lib/achievements.js'

const router = Router()

/**
 * 获取行程模板列表
 * GET /api/plans/templates
 */
router.get('/templates', (_req: Request, res: Response): void => {
  const list = Object.values(PLAN_TEMPLATES).map((t) => ({
    key: t.key,
    preference: t.preference,
    title: t.title,
    score: t.score,
    meta: t.meta
  }))
  res.json({ success: true, templates: list, preferences: PREFERENCE_LABELS })
})

/**
 * 生成行程（按偏好匹配模板）
 * POST /api/plans/generate
 * 需登录后才会累计规划次数与成就
 */
router.post('/generate', (req: Request, res: Response): void => {
  const { origin, days, people, transport, preference } = req.body || {}
  if (!origin || !days || !people || !transport || !preference) {
    res.status(400).json({ success: false, error: '请完整填写规划条件' })
    return
  }

  const template = PLAN_TEMPLATES[preference] || PLAN_TEMPLATES.nature
  console.log(`[plans] 生成行程 preference=${preference} origin=${origin} days=${days} people=${people} transport=${transport}`)

  // 已登录用户累计规划次数与成就
  const userId = getUserId(req)
  if (userId) {
    incrementPlanCount(userId)
    refreshAchievements(userId)
    refreshLevel(userId)
  }

  res.json({
    success: true,
    plan: {
      ...template,
      origin,
      days,
      people,
      transport
    }
  })
})

/**
 * 获取我的收藏行程
 * GET /api/plans/mine
 */
router.get('/mine', requireAuth, (req: Request, res: Response): void => {
  const userId = (req as any).userId as number
  const db = getDb()
  const rows = db.prepare('SELECT id, template_key, title, payload, created_at FROM user_plans WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as Array<{ id: number; template_key: string; title: string; payload: string; created_at: string }>
  res.json({
    success: true,
    plans: rows.map((r) => ({
      id: r.id,
      templateKey: r.template_key,
      title: r.title,
      createdAt: r.created_at,
      payload: JSON.parse(r.payload)
    }))
  })
})

/**
 * 收藏行程
 * POST /api/plans/favorite
 */
router.post('/favorite', requireAuth, (req: Request, res: Response): void => {
  const userId = (req as any).userId as number
  const { templateKey, title, payload } = req.body || {}
  if (!templateKey || !title || !payload) {
    res.status(400).json({ success: false, error: '参数缺失' })
    return
  }

  const db = getDb()
  // 同一模板只存一份
  const exist = db.prepare('SELECT id FROM user_plans WHERE user_id = ? AND template_key = ?').get(userId, templateKey)
  if (exist) {
    res.json({ success: true, message: '已收藏过', id: (exist as { id: number }).id })
    return
  }

  const info = db.prepare('INSERT INTO user_plans (user_id, template_key, title, payload) VALUES (?, ?, ?, ?)')
    .run(userId, templateKey, title, JSON.stringify(payload))
  const newlyUnlocked = refreshAchievements(userId)
  refreshLevel(userId)
  console.log(`[plans] 收藏行程 userId=${userId} templateKey=${templateKey} 新成就=${newlyUnlocked.length}`)

  res.json({
    success: true,
    id: Number(info.lastInsertRowid),
    newlyUnlocked
  })
})

export default router
