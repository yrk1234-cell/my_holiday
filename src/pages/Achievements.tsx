/**
 * 成就与排行榜页
 * 徽章墙、等级进度、积分排行
 */
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Compass, Bookmark, Sparkles, Heart, Award, Trophy, Star, Crown } from 'lucide-react'
import { api } from '@/lib/api'
import type { AchievementData, LeaderboardItem } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'
import { useReveal } from '@/hooks/useReveal'

const ACHIEVEMENT_ICONS: Record<string, React.ReactNode> = {
  compass: <Compass size={26} />,
  bookmark: <Bookmark size={26} />,
  sparkles: <Sparkles size={26} />,
  heart: <Heart size={26} />,
  award: <Award size={26} />,
}

export default function Achievements() {
  useReveal<HTMLDivElement>()
  const { token, user } = useAppStore()
  const [data, setData] = useState<AchievementData | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([])
  const [loading, setLoading] = useState(true)

  if (!token) return <Navigate to="/login" replace />

  useEffect(() => {
    Promise.all([api.getAchievements(), api.getLeaderboard()])
      .then(([a, b]) => {
        setData(a)
        setLeaderboard(b.leaderboard)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading || !data) {
    return (
      <div className="pt-[68px] min-h-screen bg-paper grid place-items-center">
        <div className="text-ink-soft">加载中…</div>
      </div>
    )
  }

  // 等级进度计算
  const nextMin = data.nextLevelPoints
  const currentLevelMin = data.levelList.find((l) => l.level === data.level)?.min || 0
  const progressInLevel = nextMin ? Math.round(((data.points - currentLevelMin) / (nextMin - currentLevelMin)) * 100) : 100

  return (
    <div className="pt-[68px] bg-paper min-h-screen">
      <div className="container py-10">
        {/* 顶部：等级卡 */}
        <div className="reveal relative overflow-hidden rounded-4xl bg-ink text-paper p-7 md:p-9 mb-8">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-accent/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-sea/15 blur-3xl" />
          <div className="relative grid md:grid-cols-[auto_1fr] gap-7 items-center">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent to-sun grid place-items-center shadow-glow">
                <span className="text-3xl font-extrabold text-white">Lv{data.level}</span>
              </div>
              <div>
                <div className="text-xs font-extrabold tracking-wider uppercase text-accent mb-1">当前等级</div>
                <div className="text-2xl font-extrabold text-white">{data.levelTitle}</div>
                <div className="text-sm text-paper/70 mt-0.5">{user?.nickname}</div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-bold text-white">{data.points} 积分</span>
                {nextMin ? <span className="text-paper/70">距 Lv{data.level + 1} 还差 {nextMin - data.points}</span> : <span className="text-sun font-bold">已达最高级</span>}
              </div>
              <div className="h-3 rounded-full bg-white/14 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent to-sun rounded-full transition-all duration-700"
                  style={{ width: `${progressInLevel}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {data.levelList.map((l) => (
                  <span
                    key={l.level}
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      l.level === data.level ? 'bg-accent text-white' : l.level < data.level ? 'bg-white/10 text-paper/70' : 'bg-white/5 text-paper/40'
                    }`}
                  >
                    Lv{l.level} · {l.title}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
          {/* 徽章墙 */}
          <div className="reveal bg-white rounded-4xl p-6 md:p-7 border border-ink/8">
            <div className="flex items-center gap-2 mb-5">
              <Trophy size={20} className="text-accent" />
              <h2 className="text-xl font-extrabold">徽章墙</h2>
              <span className="text-sm text-ink-soft ml-auto">
                已解锁 {data.achievements.filter((a) => a.unlocked).length} / {data.achievements.length}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {data.achievements.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-3xl p-4 border transition-all ${
                    a.unlocked
                      ? 'bg-gradient-to-br from-sun/20 to-accent/10 border-accent/30 shadow-soft'
                      : 'bg-paper-2 border-ink/8 opacity-70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-2xl grid place-items-center flex-none ${
                      a.unlocked ? 'bg-gradient-to-br from-accent to-sun text-white shadow-glow' : 'bg-ink/8 text-ink-soft'
                    }`}>
                      {ACHIEVEMENT_ICONS[a.icon] || <Star size={26} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <b className="text-[15px]">{a.name}</b>
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${a.unlocked ? 'bg-accent text-white' : 'bg-ink/8 text-ink-soft'}`}>
                          +{a.points}
                        </span>
                      </div>
                      <div className="text-xs text-ink-soft mt-0.5">{a.desc}</div>
                      {a.unlocked ? (
                        <div className="mt-2 text-xs font-bold text-accent flex items-center gap-1">
                          <Sparkles size={11} /> 已解锁
                        </div>
                      ) : (
                        <div className="mt-2">
                          <div className="flex justify-between text-[10px] text-ink-soft mb-1">
                            <span>{a.current}/{a.target}</span>
                            <span>{a.progress}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-ink/8 overflow-hidden">
                            <div className="h-full bg-accent rounded-full transition-all duration-500" style={{ width: `${a.progress}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 排行榜 */}
          <div className="reveal bg-white rounded-4xl p-6 md:p-7 border border-ink/8">
            <div className="flex items-center gap-2 mb-5">
              <Crown size={20} className="text-sun" />
              <h2 className="text-xl font-extrabold">积分排行</h2>
            </div>
            {leaderboard.length === 0 ? (
              <div className="text-center py-10 text-ink-soft text-sm">还没有排行榜数据</div>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((item, idx) => {
                  const isMe = user?.id === item.id
                  const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : null
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 p-3 rounded-2xl transition-colors ${
                        isMe ? 'bg-accent/10 border border-accent/30' : 'hover:bg-paper-2'
                      }`}
                    >
                      <div className="w-7 h-7 grid place-items-center text-sm font-extrabold flex-none">
                        {medal || <span className="text-ink-soft">{idx + 1}</span>}
                      </div>
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-sun grid place-items-center text-white font-bold flex-none">
                        {item.nickname.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold truncate">
                          {item.nickname}
                          {isMe && <span className="ml-1.5 text-xs text-accent">(我)</span>}
                        </div>
                        <div className="text-xs text-ink-soft">Lv{item.level} · 规划 {item.planCount} 次</div>
                      </div>
                      <div className="text-sm font-extrabold text-accent flex-none">{item.points}</div>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="mt-5 p-3.5 rounded-2xl bg-paper-2 text-xs text-ink-soft leading-relaxed">
              <b className="text-ink">提示</b>：生成行程、收藏路线、社区发帖与获赞都能积累积分，解锁徽章自动加成。
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
