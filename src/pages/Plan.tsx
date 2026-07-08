/**
 * 行程规划页
 * 条件输入 + AI 行程生成 + 地图标注 + 收藏
 */
import { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { MapPin, Train, Car, Bus, Plane, Sparkles, Bookmark, ExternalLink, Users, Calendar, Compass } from 'lucide-react'
import { api } from '@/lib/api'
import type { Plan as PlanType } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'
import { useReveal } from '@/hooks/useReveal'
import TravelMap from '@/components/TravelMap'

const TRANSPORTS = [
  { key: 'train', label: '高铁/火车', icon: Train },
  { key: 'car', label: '自驾', icon: Car },
  { key: 'bus', label: '大巴', icon: Bus },
  { key: 'plane', label: '飞机', icon: Plane },
] as const

const PREFERENCES = [
  { key: 'nature', label: '去海边发呆' },
  { key: 'food', label: '在人间烟火里走走' },
  { key: 'couple', label: '和喜欢的人看夜色' },
] as const

export default function Plan() {
  useReveal<HTMLDivElement>()
  const { user, token, showToast, enqueueUnlocked } = useAppStore()
  const [origin, setOrigin] = useState('北京')
  const [days, setDays] = useState(2)
  const [people, setPeople] = useState(2)
  const [transport, setTransport] = useState<typeof TRANSPORTS[number]['key']>('train')
  const [preference, setPreference] = useState<string>('nature')
  const [plan, setPlan] = useState<PlanType | null>(null)
  const [loading, setLoading] = useState(false)
  const [favorited, setFavorited] = useState(false)

  // 未登录引导
  if (!token) {
    return <Navigate to="/login" replace />
  }

  const handleGenerate = async () => {
    if (!origin.trim()) {
      showToast('error', '请填写出发地')
      return
    }
    setLoading(true)
    try {
      const res = await api.generatePlan({
        origin: origin.trim(),
        days,
        people,
        transport,
        preference,
      })
      setPlan(res.plan)
      setFavorited(false)
      showToast('success', '行程已生成')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : '生成失败')
    } finally {
      setLoading(false)
    }
  }

  const handleFavorite = async () => {
    if (!plan) return
    try {
      const res = await api.favoritePlan({
        templateKey: plan.key,
        title: plan.title,
        payload: plan,
      })
      setFavorited(true)
      showToast('success', '已收藏到我的行程')
      if (res.newlyUnlocked?.length) enqueueUnlocked(res.newlyUnlocked)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : '收藏失败')
    }
  }

  // 首次进入自动生成一次
  useEffect(() => {
    handleGenerate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="pt-[68px] bg-radial-glow min-h-screen">
      <div className="container py-10">
        {/* 标题 */}
        <div className="reveal mb-8">
          <div className="text-[13px] font-extrabold tracking-[0.16em] uppercase text-accent mb-3">GO 为你写一条路</div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">行程规划</h1>
          <p className="mt-2 text-ink-soft">告诉 GO 你的时间、人数、交通和心情，它会把目的地、景点、吃住整理成清晰的旅程。</p>
        </div>

        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-6 items-start">
          {/* 输入面板 */}
          <aside className="reveal glass rounded-4xl p-6 border border-ink/10 shadow-card lg:sticky lg:top-[84px]">
            <h3 className="text-lg font-extrabold mb-5">这次，想靠近什么？</h3>

            <div className="space-y-3">
              {/* 出发地 */}
              <div className="bg-paper-2/72 rounded-2xl p-3.5 border border-ink/8">
                <label className="block text-xs font-extrabold text-ink-soft tracking-wider mb-1.5">出发地</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-0 top-1/2 -translate-y-1/2 text-accent" />
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="如：北京"
                    className="w-full pl-6 text-sm font-semibold text-ink bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* 天数 + 人数 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-paper-2/72 rounded-2xl p-3.5 border border-ink/8">
                  <label className="block text-xs font-extrabold text-ink-soft tracking-wider mb-1.5">
                    <Calendar size={11} className="inline mr-1" />假期天数
                  </label>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setDays(Math.max(1, days - 1))} className="w-7 h-7 rounded-full bg-white text-ink font-bold hover:bg-accent hover:text-white transition-colors">−</button>
                    <span className="flex-1 text-center text-lg font-extrabold">{days}</span>
                    <button onClick={() => setDays(Math.min(7, days + 1))} className="w-7 h-7 rounded-full bg-white text-ink font-bold hover:bg-accent hover:text-white transition-colors">+</button>
                  </div>
                </div>
                <div className="bg-paper-2/72 rounded-2xl p-3.5 border border-ink/8">
                  <label className="block text-xs font-extrabold text-ink-soft tracking-wider mb-1.5">
                    <Users size={11} className="inline mr-1" />人数
                  </label>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setPeople(Math.max(1, people - 1))} className="w-7 h-7 rounded-full bg-white text-ink font-bold hover:bg-accent hover:text-white transition-colors">−</button>
                    <span className="flex-1 text-center text-lg font-extrabold">{people}</span>
                    <button onClick={() => setPeople(Math.min(10, people + 1))} className="w-7 h-7 rounded-full bg-white text-ink font-bold hover:bg-accent hover:text-white transition-colors">+</button>
                  </div>
                </div>
              </div>

              {/* 交通方式 */}
              <div className="bg-paper-2/72 rounded-2xl p-3.5 border border-ink/8">
                <label className="block text-xs font-extrabold text-ink-soft tracking-wider mb-2">交通方式</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {TRANSPORTS.map((t) => {
                    const Icon = t.icon
                    const active = transport === t.key
                    return (
                      <button
                        key={t.key}
                        onClick={() => setTransport(t.key)}
                        className={`flex flex-col items-center gap-1 py-2 rounded-xl text-[11px] font-bold transition-all ${
                          active ? 'bg-accent text-white shadow-glow' : 'bg-white text-ink-soft hover:text-ink'
                        }`}
                      >
                        <Icon size={16} />
                        {t.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 心情偏好 */}
              <div className="bg-paper-2/72 rounded-2xl p-3.5 border border-ink/8">
                <label className="block text-xs font-extrabold text-ink-soft tracking-wider mb-2">心情偏好</label>
                <div className="flex flex-wrap gap-1.5">
                  {PREFERENCES.map((p) => (
                    <button
                      key={p.key}
                      onClick={() => setPreference(p.key)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all ${
                        preference === p.key ? 'bg-accent text-white shadow-glow' : 'bg-ink text-white hover:opacity-90'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="mt-5 w-full py-3.5 rounded-full bg-accent text-white font-bold shadow-glow hover:bg-accent-deep hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
            >
              <Sparkles size={18} />
              {loading ? '生成中…' : '生成行程方案'}
            </button>
          </aside>

          {/* 行程展示 */}
          <article className="reveal glass rounded-4xl p-6 md:p-8 border border-ink/10 shadow-card">
            {!plan ? (
              <div className="h-[400px] grid place-items-center text-ink-soft">
                <div className="text-center">
                  <Compass size={40} className="mx-auto mb-3 text-accent animate-pulse-slow" />
                  <div>正在为你辨认远方…</div>
                </div>
              </div>
            ) : (
              <>
                {/* 顶部 */}
                <div className="flex justify-between gap-4 items-start">
                  <div>
                    <h3 className="text-xl md:text-2xl font-extrabold tracking-tight">{plan.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {plan.meta.map((m, i) => (
                        <span key={i} className="text-xs font-extrabold text-night bg-sea/14 px-2.5 py-1 rounded-full">{m}</span>
                      ))}
                    </div>
                  </div>
                  <span className="flex-none px-3 py-2 rounded-full text-xs font-extrabold bg-sun text-night">{plan.score}</span>
                </div>

                {/* 路线时间轴 */}
                <div className="relative mt-7 pl-6 space-y-4">
                  <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-gradient-to-b from-sea to-accent" />
                  {plan.route.map((r, i) => (
                    <div key={i} className="relative">
                      <div className="absolute -left-[22px] top-1.5 w-3 h-3 rounded-full bg-white border-[3px] border-accent" />
                      <div className="font-bold text-[15px]">{r.time}</div>
                      <div className="text-ink-soft text-sm">{r.desc}</div>
                    </div>
                  ))}
                </div>

                {/* 吃住提醒 */}
                <div className="mt-6 grid grid-cols-3 gap-2.5">
                  {plan.outputs.map((o, i) => (
                    <div key={i} className="bg-night/94 text-white rounded-2xl p-3.5">
                      <small className="block text-white/58 font-extrabold mb-1.5 text-[11px] uppercase tracking-wider">{o.label}</small>
                      <b className="text-sm">{o.value}</b>
                    </div>
                  ))}
                </div>

                {/* 地图标注 */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <small className="block text-ink-soft text-xs font-extrabold tracking-wider uppercase">地图路线</small>
                      <b className="block text-base">{plan.mapSummary}</b>
                    </div>
                    <a
                      href={plan.amapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-extrabold text-accent hover:underline flex items-center gap-1"
                    >
                      高德地图打开 <ExternalLink size={12} />
                    </a>
                  </div>
                  <TravelMap points={plan.mapPoints} />

                  {/* 图例 */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      { c: '#14b8a6', l: '出发/返程' },
                      { c: '#5b8cff', l: '交通' },
                      { c: '#ff6b35', l: '景点' },
                      { c: '#ffd166', l: '餐饮' },
                      { c: '#8b5cf6', l: '住宿' },
                    ].map((x) => (
                      <span key={x.l} className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: x.c }} />
                        {x.l}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 收藏 */}
                <div className="mt-5 flex gap-2.5">
                  <button
                    onClick={handleFavorite}
                    disabled={favorited}
                    className={`flex-1 py-3 rounded-full font-bold flex items-center justify-center gap-2 transition-all ${
                      favorited ? 'bg-paper-2 text-ink-soft cursor-not-allowed' : 'bg-ink text-white hover:-translate-y-0.5'
                    }`}
                  >
                    <Bookmark size={16} className={favorited ? 'fill-current' : ''} />
                    {favorited ? '已收藏' : '收藏行程'}
                  </button>
                  <Link
                    to="/community"
                    className="flex-1 py-3 rounded-full bg-accent text-white font-bold flex items-center justify-center gap-2 shadow-glow hover:bg-accent-deep hover:-translate-y-0.5 transition-all"
                  >
                    去社区分享 →
                  </Link>
                </div>
              </>
            )}
          </article>
        </div>

        {/* 未登录提示（user 为空但 token 存在的边缘场景） */}
        {!user && (
          <div className="mt-6 text-center text-sm text-ink-soft">
            正在加载用户信息…如持续卡住请 <Link to="/login" className="text-accent font-bold">重新登录</Link>
          </div>
        )}
      </div>
    </div>
  )
}
