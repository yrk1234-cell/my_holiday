/**
 * 全局状态管理（Zustand）
 * 管理：当前用户、token、未读成就、toast
 */
import { create } from 'zustand'
import type { User, UnlockedAchievement } from '@/lib/api'

interface AppState {
  user: User | null
  token: string | null
  // 待展示的成就解锁弹窗队列
  unlockedQueue: UnlockedAchievement[]
  // toast 提示
  toast: { type: 'success' | 'error' | 'info'; msg: string } | null

  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  logout: () => void
  enqueueUnlocked: (items: UnlockedAchievement[]) => void
  dequeueUnlocked: () => void
  showToast: (type: 'success' | 'error' | 'info', msg: string) => void
  clearToast: () => void
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  token: localStorage.getItem('go_token'),
  unlockedQueue: [],
  toast: null,

  setUser: (user) => set({ user }),
  setToken: (token) => {
    if (token) localStorage.setItem('go_token', token)
    else localStorage.removeItem('go_token')
    set({ token })
  },
  logout: () => {
    localStorage.removeItem('go_token')
    set({ user: null, token: null })
  },
  enqueueUnlocked: (items) => {
    if (!items || items.length === 0) return
    set((s) => ({ unlockedQueue: [...s.unlockedQueue, ...items] }))
  },
  dequeueUnlocked: () => set((s) => ({ unlockedQueue: s.unlockedQueue.slice(1) })),
  showToast: (type, msg) => set({ toast: { type, msg } }),
  clearToast: () => set({ toast: null }),
}))
