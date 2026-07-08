/**
 * 成就与排行榜路由
 */
import { Router, type Request, type Response } from 'express'
import { getDb } from '../db.js'
import { requireAuth } from '../lib/auth.js'
import { ACHIEVEMENTS, calcLevel, LEVEL_THRESHOLDS } from '../plans-data.js'
import { getUserStats, refreshAchievements, refreshLevel } from '../lib/achievements.js'

const router = Router()

/**
 * 获取当前用户的成就列表与等级
 * GET /api/achievements
 */
router.get('/', requireAuth, (req: Request, res: Response): void => {
  const userId = (req as any).userId as number
  const db = getDb()

  // 先刷新一次，确保进度最新
  refreshAchievements(userId)
  refreshLevel(userId)

  const stats = getUserStats(userId)
  const user = db.prepare('SELECT points, level FROM users WHERE id = ?').get(userId) as { points: number; level: number }
  const { level, title, nextMin } = calcLevel(user.points)

  // 读取已记录的进度
  const progressRows = db.prepare('SELECT achievement_id, unlocked, progress FROM achievement_progress WHERE user_id = ?')
    .all(userId) as Array<{ achievement_id: string; unlocked: number; progress: number }>
  const progressMap = new Map(progressRows.map((r) => [r.achievement_id, r]))

  const list = ACHIEVEMENTS.map((a) => {
    const def = a.progress(stats)
    const current = Math.min(def.current, def.target)
    const recorded = progressMap.get(a.id)
    return {
      id: a.id,
      name: a.name,
      desc: a.desc,
      icon: a.icon,
      points: a.points,
      unlocked: recorded ? recorded.unlocked === 1 : current >= def.target,
      progress: recorded ? recorded.progress : Math.min(100, Math.round((current / def.target) * 100)),
      current,
      target: def.target
    }
  })

  res.json({
    success: true,
    level,
    levelTitle: title,
    points: user.points,
    nextLevelPoints: nextMin,
    levelList: LEVEL_THRESHOLDS,
    achievements: list
  })
})

/**
 * 积分排行榜
 * GET /api/leaderboard
 */
router.get('/leaderboard', (_req: Request, res: Response): void => {
  const db = getDb()
  const rows = db.prepare(`
    SELECT id, nickname, points, level, plan_count
    FROM users
    WHERE password_hash != 'seed'
    ORDER BY points DESC, id ASC
    LIMIT 20
  `).all() as Array<{ id: number; nickname: string; points: number; level: number; plan_count: number }>

  res.json({
    success: true,
    leaderboard: rows.map((r, i) => ({
      rank: i + 1,
      id: r.id,
      nickname: r.nickname,
      points: r.points,
      level: r.level,
      planCount: r.plan_count
    }))
  })
})

export default router
