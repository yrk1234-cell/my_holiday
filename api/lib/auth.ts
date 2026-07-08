/**
 * 认证工具：JWT 签发/校验、密码哈希、中间件
 */
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import type { Request, Response, NextFunction } from 'express'

const JWT_SECRET = process.env.JWT_SECRET || 'go-travel-demo-secret-2026'
const JWT_EXPIRES = '7d'

/** 密码哈希 */
export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10)
}

/** 校验密码 */
export function verifyPassword(plain: string, hash: string): boolean {
  return bcrypt.compareSync(plain, hash)
}

/** 签发 JWT */
export function signToken(payload: { id: number; email: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES })
}

/** 校验 JWT，返回 payload 或 null */
export function verifyToken(token: string): { id: number; email: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: number; email: string }
  } catch {
    return null
  }
}

/** 从请求头提取用户 ID，未登录返回 null */
export function getUserId(req: Request): number | null {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) return null
  const payload = verifyToken(auth.slice(7))
  return payload ? payload.id : null
}

/** 强制登录中间件，未登录返回 401 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const userId = getUserId(req)
  if (!userId) {
    res.status(401).json({ success: false, error: '请先登录' })
    return
  }
  ;(req as any).userId = userId
  next()
}
