/**
 * 成就解锁弹窗
 * 从 store.unlockedQueue 逐个展示新解锁的成就
 */
import { useEffect } from 'react'
import { Sparkles, X } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

export default function AchievementUnlockModal() {
  const { unlockedQueue, dequeueUnlocked } = useAppStore()
  const current = unlockedQueue[0]

  useEffect(() => {
    if (!current) return
    const timer = setTimeout(dequeueUnlocked, 3200)
    return () => clearTimeout(timer)
  }, [current, dequeueUnlocked])

  if (!current) return null

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-night/30 backdrop-blur-sm animate-[fadeIn_.3s_ease]" />
      <div
        className="relative pointer-events-auto bg-paper rounded-4xl p-8 max-w-sm mx-4 text-center shadow-card border border-accent/30 animate-[popIn_.4s_cubic-bezier(0.22,1,0.36,1)]"
      >
        <button
          onClick={dequeueUnlocked}
          className="absolute top-4 right-4 text-ink-soft hover:text-ink"
          aria-label="关闭"
        >
          <X size={18} />
        </button>
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-accent to-sun grid place-items-center shadow-glow mb-4">
          <Sparkles className="text-white" size={28} />
        </div>
        <div className="text-xs font-extrabold tracking-[0.16em] text-accent uppercase mb-2">成就解锁</div>
        <h3 className="text-2xl font-extrabold text-ink mb-2">{current.name}</h3>
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-sun/30 text-night text-sm font-bold">
          +{current.points} 积分
        </div>
        {unlockedQueue.length > 1 && (
          <div className="mt-4 text-xs text-ink-soft">还有 {unlockedQueue.length - 1} 个待展示</div>
        )}
      </div>
    </div>
  )
}
