/**
 * 认证路由：注册、登录、获取当前用户
 */
import { Router, type Request, type Response } from 'express'
import { getDb } from '../db.js'
import { hashPassword, verifyPassword, signToken, getUserId } from '../lib/auth.js'

const router = Router()

/**
 * 注册
 * POST /api/auth/register
 */
router.post('/register', (req: Request, res: Response): void => {
  const { email, password, nickname } = req.body || {}
  if (!email || !password || !nickname) {
    res.status(400).json({ success: false, error: '请填写邮箱、密码与昵称' })
    return
  }
  if (typeof password !== 'string' || password.length < 6) {
    res.status(400).json({ success: false, error: '密码至少 6 位' })
    return
  }

  const db = getDb()
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (exists) {
    res.status(409).json({ success: false, error: '该邮箱已注册' })
    return
  }

  const hash = hashPassword(password)
  const info = db.prepare('INSERT INTO users (email, password_hash, nickname) VALUES (?, ?, ?)').run(email, hash, nickname)
  const userId = Number(info.lastInsertRowid)
  const token = signToken({ id: userId, email })

  console.log(`[auth] 注册成功 userId=${userId} email=${email}`)
  res.json({
    success: true,
    token,
    user: { id: userId, email, nickname, points: 0, level: 1, planCount: 0 }
  })
})

/**
 * 登录
 * POST /api/auth/login
 */
router.post('/login', (req: Request, res: Response): void => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    res.status(400).json({ success: false, error: '请填写邮箱与密码' })
    return
  }

  const db = getDb()
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
    | { id: number; email: string; password_hash: string; nickname: string; points: number; level: number; plan_count: number }
    | undefined
  if (!user || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ success: false, error: '邮箱或密码错误' })
    return
  }

  const token = signToken({ id: user.id, email: user.email })
  console.log(`[auth] 登录成功 userId=${user.id} email=${email}`)
  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      points: user.points,
      level: user.level,
      planCount: user.plan_count
    }
  })
})

/**
 * 获取当前登录用户
 * GET /api/auth/me
 */
router.get('/me', (req: Request, res: Response): void => {
  const userId = getUserId(req)
  if (!userId) {
    res.status(401).json({ success: false, error: '未登录' })
    return
  }
  const db = getDb()
  const user = db.prepare('SELECT id, email, nickname, points, level, plan_count FROM users WHERE id = ?').get(userId) as
    | { id: number; email: string; nickname: string; points: number; level: number; plan_count: number }
    | undefined
  if (!user) {
    res.status(404).json({ success: false, error: '用户不存在' })
    return
  }
  res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      points: user.points,
      level: user.level,
      planCount: user.plan_count
    }
  })
})

export default router
