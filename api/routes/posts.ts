/**
 * 社区动态路由：列表、发布、点赞
 */
import { Router, type Request, type Response } from 'express'
import { getDb } from '../db.js'
import { requireAuth, getUserId } from '../lib/auth.js'
import { refreshAchievements, refreshLevel } from '../lib/achievements.js'

const router = Router()

/**
 * 社区动态列表
 * GET /api/posts?tag=xxx
 */
router.get('/', (req: Request, res: Response): void => {
  const tag = req.query.tag as string | undefined
  const db = getDb()
  const currentUserId = getUserId(req)

  let rows: any[]
  if (tag && tag !== '全部') {
    rows = db.prepare(`
      SELECT p.id, p.title, p.content, p.destination, p.tags, p.likes, p.created_at,
             u.id as user_id, u.nickname
      FROM posts p JOIN users u ON p.user_id = u.id
      WHERE p.tags LIKE ?
      ORDER BY p.created_at DESC
    `).all(`%${tag}%`)
  } else {
    rows = db.prepare(`
      SELECT p.id, p.title, p.content, p.destination, p.tags, p.likes, p.created_at,
             u.id as user_id, u.nickname
      FROM posts p JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `).all()
  }

  // 标记当前用户是否已点赞
  const likedSet = new Set<number>()
  if (currentUserId) {
    const likes = db.prepare('SELECT post_id FROM likes WHERE user_id = ?').all(currentUserId) as Array<{ post_id: number }>
    likes.forEach((l) => likedSet.add(l.post_id))
  }

  res.json({
    success: true,
    posts: rows.map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      nickname: r.nickname,
      title: r.title,
      content: r.content,
      destination: r.destination,
      tags: r.tags ? JSON.parse(r.tags) : [],
      likes: r.likes,
      liked: likedSet.has(r.id),
      createdAt: r.created_at
    }))
  })
})

/**
 * 发布动态
 * POST /api/posts
 */
router.post('/', requireAuth, (req: Request, res: Response): void => {
  const userId = (req as any).userId as number
  const { title, content, destination, tags } = req.body || {}
  if (!title || !content) {
    res.status(400).json({ success: false, error: '请填写标题与正文' })
    return
  }

  const db = getDb()
  const info = db.prepare('INSERT INTO posts (user_id, title, content, destination, tags) VALUES (?, ?, ?, ?, ?)')
    .run(userId, title, content, destination || '', JSON.stringify(tags || []))

  const newlyUnlocked = refreshAchievements(userId)
  refreshLevel(userId)
  console.log(`[posts] 发布动态 userId=${userId} postId=${info.lastInsertRowid} 新成就=${newlyUnlocked.length}`)

  res.json({ success: true, id: Number(info.lastInsertRowid), newlyUnlocked })
})

/**
 * 点赞 / 取消点赞
 * POST /api/posts/:id/like
 */
router.post('/:id/like', requireAuth, (req: Request, res: Response): void => {
  const userId = (req as any).userId as number
  const postId = Number(req.params.id)
  const db = getDb()

  const exist = db.prepare('SELECT id FROM likes WHERE user_id = ? AND post_id = ?').get(userId, postId)
  if (exist) {
    db.prepare('DELETE FROM likes WHERE user_id = ? AND post_id = ?').run(userId, postId)
    db.prepare('UPDATE posts SET likes = MAX(0, likes - 1) WHERE id = ?').run(postId)
    res.json({ success: true, liked: false, likes: (db.prepare('SELECT likes FROM posts WHERE id = ?').get(postId) as { likes: number }).likes })
  } else {
    db.prepare('INSERT INTO likes (user_id, post_id) VALUES (?, ?)').run(userId, postId)
    db.prepare('UPDATE posts SET likes = likes + 1 WHERE id = ?').run(postId)
    // 通知被点赞动态作者刷新成就
    const post = db.prepare('SELECT user_id, likes FROM posts WHERE id = ?').get(postId) as { user_id: number; likes: number }
    refreshAchievements(post.user_id)
    refreshLevel(post.user_id)
    res.json({ success: true, liked: true, likes: post.likes })
  }
})

export default router
