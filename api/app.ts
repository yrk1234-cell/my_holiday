/**
 * Express 应用入口
 * 整合所有 API 路由、中间件、错误处理
 */
import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import morgan from 'morgan'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import plansRoutes from './routes/plans.js'
import postsRoutes from './routes/posts.js'
import achievementsRoutes from './routes/achievements.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
// HTTP 请求日志
app.use(morgan('dev'))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/plans', plansRoutes)
app.use('/api/posts', postsRoutes)
app.use('/api/achievements', achievementsRoutes)

/**
 * health check
 */
app.use('/api/health', (_req: Request, res: Response): void => {
  res.status(200).json({ success: true, message: 'ok' })
})

/**
 * error handler middleware
 */
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[error]', error.message)
  res.status(500).json({ success: false, error: '服务器内部错误' })
})

/**
 * 404 handler
 */
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'API 不存在' })
})

export default app
