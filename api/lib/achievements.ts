/**
 * 成就计算与积分服务
 * 负责检查用户行为、解锁成就、累计积分
 */
import { getDb } from '../db.js'
import { ACHIEVEMENTS, calcLevel } from '../plans-data.js'

/** 用户行为统计 */
interface UserStats {
  planCount: number
  postCount: number
  maxLikes: number
  favCount: number
}

/** 读取用户行为统计 */
export function getUserStats(userId: number): UserStats {
  const db = getDb()
  const user = db.prepare('SELECT plan_count FROM users WHERE id = ?').get(userId) as { plan_count: number } | undefined
  const postRow = db.prepare('SELECT COUNT(*) as c, COALESCE(MAX(likes), 0) as m FROM posts WHERE user_id = ?').get(userId) as { c: number; m: number }
  const favRow = db.prepare('SELECT COUNT(*) as c FROM user_plans WHERE user_id = ?').get(userId) as { c: number }
  return {
    planCount: user?.plan_count || 0,
    postCount: postRow.c,
    maxLikes: postRow.m,
    favCount: favRow.c
  }
}

/**
 * 检查并更新用户成就进度
 * 返回本次新解锁的成就列表（用于前端弹窗提示）
 */
export function refreshAchievements(userId: number): Array<{ id: string; name: string; points: number }> {
  const db = getDb()
  const stats = getUserStats(userId)
  const newlyUnlocked: Array<{ id: string; name: string; points: number }> = []

  for (const ach of ACHIEVEMENTS) {
    const { current, target } = ach.progress(stats)
    const progress = Math.min(100, Math.round((current / target) * 100))
    const unlocked = current >= target ? 1 : 0

    const existing = db.prepare('SELECT id, unlocked FROM achievement_progress WHERE user_id = ? AND achievement_id = ?')
      .get(userId, ach.id) as { id: number; unlocked: number } | undefined

    if (existing) {
      if (unlocked && !existing.unlocked) {
        // 首次解锁
        db.prepare('UPDATE achievement_progress SET unlocked = 1, progress = 100 WHERE id = ?').run(existing.id)
        newlyUnlocked.push({ id: ach.id, name: ach.name, points: ach.points })
      } else if (!unlocked) {
        db.prepare('UPDATE achievement_progress SET progress = ? WHERE id = ?').run(progress, existing.id)
      }
    } else {
      db.prepare('INSERT INTO achievement_progress (user_id, achievement_id, unlocked, progress) VALUES (?, ?, ?, ?)')
        .run(userId, ach.id, unlocked, unlocked ? 100 : progress)
      if (unlocked) {
        newlyUnlocked.push({ id: ach.id, name: ach.name, points: ach.points })
      }
    }
  }

  // 累加新解锁成就的积分
  if (newlyUnlocked.length > 0) {
    const total = newlyUnlocked.reduce((s, a) => s + a.points, 0)
    db.prepare('UPDATE users SET points = points + ? WHERE id = ?').run(total, userId)
  }

  return newlyUnlocked
}

/** 同步用户等级 */
export function refreshLevel(userId: number): void {
  const db = getDb()
  const user = db.prepare('SELECT points FROM users WHERE id = ?').get(userId) as { points: number } | undefined
  if (!user) return
  const { level } = calcLevel(user.points)
  db.prepare('UPDATE users SET level = ? WHERE id = ?').run(level, userId)
}

/** 累加用户规划次数 */
export function incrementPlanCount(userId: number): void {
  const db = getDb()
  db.prepare('UPDATE users SET plan_count = plan_count + 1 WHERE id = ?').run(userId)
}
