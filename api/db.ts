/**
 * 数据库初始化与连接管理
 * 使用 better-sqlite3 本地文件数据库，零配置，便于 demo 部署
 */
import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 数据库文件存放于项目根目录 data 子目录
const DB_PATH = path.resolve(__dirname, '..', 'data', 'go.sqlite')

/** 确保数据库目录存在 */
function ensureDir(): void {
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

let db: Database.Database

/**
 * 获取数据库单例
 * 懒加载，首次调用时初始化表结构
 */
export function getDb(): Database.Database {
  if (db) return db
  ensureDir()
  db = new Database(DB_PATH)
  db.pragma('journal_mode = WAL')
  initSchema(db)
  seedData(db)
  return db
}

/**
 * 初始化表结构
 */
function initSchema(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nickname TEXT NOT NULL,
      points INTEGER DEFAULT 0,
      level INTEGER DEFAULT 1,
      plan_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      template_key TEXT NOT NULL,
      title TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      destination TEXT,
      tags TEXT,
      likes INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      post_id INTEGER NOT NULL,
      UNIQUE(user_id, post_id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (post_id) REFERENCES posts(id)
    );

    CREATE TABLE IF NOT EXISTS achievement_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      achievement_id TEXT NOT NULL,
      unlocked INTEGER DEFAULT 0,
      progress INTEGER DEFAULT 0,
      UNIQUE(user_id, achievement_id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `)
}

/**
 * 写入示例社区数据，便于 demo 展示
 */
function seedData(database: Database.Database): void {
  const count = database.prepare('SELECT COUNT(*) as c FROM posts').get() as { c: number }
  if (count.c > 0) return

  const seedPosts = [
    { email: 'seed1@go.travel', nick: '海的旅人', title: '阿那亚的清晨，把风听完', content: '凌晨五点的海边只有我和海鸥，孤独图书馆开门时第一个走进去，光线从书架间漏下来。这是一次被 GO 安排好的浪漫。', destination: '阿那亚', tags: '["海边","文艺","短途"]' },
    { email: 'seed2@go.travel', nick: '街角吃货', title: '天津西北角，热气腾腾的清晨', content: '锅巴菜、煎饼果子、耳朵眼炸糕……跟着 GO 的路线一路吃过去，五大道的洋楼在午后阳光里特别好看。', destination: '天津', tags: '["美食","citywalk"]' },
    { email: 'seed3@go.travel', nick: '夜里看星', title: '古北水镇的夜，适合两个人', content: '灯火沿着水面亮起来，温泉池里的星空很近。司马台长城的轻徒步适合第二天上午，山风很清醒。', destination: '古北水镇', tags: '["情侣","夜景","温泉"]' },
    { email: 'seed4@go.travel', nick: '周末出逃', title: '周末两天，把自己交给山', content: '从北京自驾 2 小时就到了雾灵山，夜里没有光污染，银河肉眼可见。GO 帮我挑的民宿就在山脚，老板娘煮的粥很香。', destination: '雾灵山', tags: '["自然","自驾","星空"]' }
  ]

  for (const p of seedPosts) {
    // 写入虚拟用户
    const exist = database.prepare('SELECT id FROM users WHERE email = ?').get(p.email)
    let userId: number
    if (exist) {
      userId = (exist as { id: number }).id
    } else {
      const info = database.prepare('INSERT INTO users (email, password_hash, nickname) VALUES (?, ?, ?)').run(p.email, 'seed', p.nick)
      userId = Number(info.lastInsertRowid)
    }
    database.prepare('INSERT INTO posts (user_id, title, content, destination, tags, likes) VALUES (?, ?, ?, ?, ?, ?)')
      .run(userId, p.title, p.content, p.destination, p.tags, Math.floor(Math.random() * 20) + 3)
  }
}
