/**
 * API 请求封装
 * 统一处理 token、错误、JSON 解析
 */

const BASE = '/api'

export interface ApiError {
  success: false
  error: string
}

/** 提取本地 token */
function getToken(): string | null {
  return localStorage.getItem('go_token')
}

/** 统一请求方法 */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  try {
    const res = await fetch(`${BASE}${path}`, { ...options, headers })
    const data = await res.json().catch(() => ({ success: false, error: '响应解析失败' }))
    if (!res.ok || !data.success) {
      const msg = data.error || `请求失败 (${res.status})`
      // 401 清理 token
      if (res.status === 401) {
        localStorage.removeItem('go_token')
      }
      throw new Error(msg)
    }
    return data as T
  } catch (err) {
    if (err instanceof Error) throw err
    throw new Error('网络异常')
  }
}

/** API 集合 */
export const api = {
  // 认证
  register: (body: { email: string; password: string; nickname: string }) =>
    request<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request<{ user: User }>('/auth/me'),

  // 行程
  getTemplates: () => request<{ templates: TemplateSummary[]; preferences: Record<string, string> }>('/plans/templates'),
  generatePlan: (body: GeneratePlanRequest) =>
    request<{ plan: Plan }>('/plans/generate', { method: 'POST', body: JSON.stringify(body) }),
  getMyPlans: () => request<{ plans: SavedPlan[] }>('/plans/mine'),
  favoritePlan: (body: { templateKey: string; title: string; payload: Plan }) =>
    request<{ id: number; newlyUnlocked: UnlockedAchievement[] }>('/plans/favorite', { method: 'POST', body: JSON.stringify(body) }),

  // 社区
  getPosts: (tag?: string) => request<{ posts: Post[] }>(`/posts${tag ? `?tag=${encodeURIComponent(tag)}` : ''}`),
  createPost: (body: { title: string; content: string; destination?: string; tags?: string[] }) =>
    request<{ id: number; newlyUnlocked: UnlockedAchievement[] }>('/posts', { method: 'POST', body: JSON.stringify(body) }),
  likePost: (id: number) => request<{ liked: boolean; likes: number }>(`/posts/${id}/like`, { method: 'POST' }),

  // 成就
  getAchievements: () => request<AchievementData>('/achievements'),
  getLeaderboard: () => request<{ leaderboard: LeaderboardItem[] }>('/achievements/leaderboard'),
}

// ----- 类型定义 -----
export interface User {
  id: number
  email: string
  nickname: string
  points: number
  level: number
  planCount: number
}

export interface TemplateSummary {
  key: string
  preference: string
  title: string
  score: string
  meta: string[]
}

export interface GeneratePlanRequest {
  origin: string
  days: number
  people: number
  transport: 'train' | 'car' | 'bus' | 'plane'
  preference: string
}

export type MapPointType = 'start' | 'end' | 'transport' | 'scenic' | 'food' | 'stay'
export type MapPoint = [string, number, number, MapPointType, string]

export interface Plan {
  key: string
  preference: string
  title: string
  score: string
  meta: string[]
  route: Array<{ time: string; desc: string }>
  outputs: Array<{ label: string; value: string }>
  mapSummary: string
  amapUrl: string
  mapPoints: MapPoint[]
  origin?: string
  days?: number
  people?: number
  transport?: string
}

export interface SavedPlan {
  id: number
  templateKey: string
  title: string
  createdAt: string
  payload: Plan
}

export interface Post {
  id: number
  userId: number
  nickname: string
  title: string
  content: string
  destination: string
  tags: string[]
  likes: number
  liked: boolean
  createdAt: string
}

export interface UnlockedAchievement {
  id: string
  name: string
  points: number
}

export interface AchievementItem {
  id: string
  name: string
  desc: string
  icon: string
  points: number
  unlocked: boolean
  progress: number
  current: number
  target: number
}

export interface AchievementData {
  level: number
  levelTitle: string
  points: number
  nextLevelPoints: number | null
  levelList: Array<{ level: number; title: string; min: number }>
  achievements: AchievementItem[]
}

export interface LeaderboardItem {
  rank: number
  id: number
  nickname: string
  points: number
  level: number
  planCount: number
}
