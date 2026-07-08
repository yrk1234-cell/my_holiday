/**
 * 社区动态页
 * 列表、标签筛选、发布动态、点赞
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MapPin, PenLine, Send, X } from 'lucide-react'
import { api } from '@/lib/api'
import type { Post } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'
import { useReveal } from '@/hooks/useReveal'

const TAG_FILTERS = ['全部', '海边', '美食', '情侣', '自然', '夜景', 'citywalk', '自驾']

export default function Community() {
  useReveal<HTMLDivElement>()
  const { user, showToast, enqueueUnlocked } = useAppStore()
  const [posts, setPosts] = useState<Post[]>([])
  const [activeTag, setActiveTag] = useState('全部')
  const [loading, setLoading] = useState(true)
  const [showCompose, setShowCompose] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', destination: '', tags: '' })

  const loadPosts = async (tag: string) => {
    setLoading(true)
    try {
      const res = await api.getPosts(tag === '全部' ? undefined : tag)
      setPosts(res.posts)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPosts(activeTag)
  }, [activeTag])

  const handleLike = async (id: number) => {
    if (!user) {
      showToast('info', '请先登录后再点赞')
      return
    }
    try {
      const res = await api.likePost(id)
      setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, liked: res.liked, likes: res.likes } : p)))
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : '操作失败')
    }
  }

  const handleSubmit = async () => {
    if (!user) {
      showToast('info', '请先登录')
      return
    }
    if (!form.title.trim() || !form.content.trim()) {
      showToast('error', '请填写标题与正文')
      return
    }
    try {
      const tags = form.tags.split(/[,，\s]+/).filter(Boolean)
      const res = await api.createPost({
        title: form.title.trim(),
        content: form.content.trim(),
        destination: form.destination.trim(),
        tags,
      })
      showToast('success', '动态已发布')
      if (res.newlyUnlocked?.length) enqueueUnlocked(res.newlyUnlocked)
      setForm({ title: '', content: '', destination: '', tags: '' })
      setShowCompose(false)
      loadPosts(activeTag)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : '发布失败')
    }
  }

  return (
    <div className="pt-[68px] bg-paper min-h-screen">
      <div className="container py-10">
        {/* 标题 */}
        <div className="reveal flex justify-between items-end gap-4 flex-wrap mb-8">
          <div>
            <div className="text-[13px] font-extrabold tracking-[0.16em] uppercase text-accent mb-3">GO 社区</div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">在路上的人，正在分享</h1>
            <p className="mt-2 text-ink-soft">看看别人怎样把假期交给风。</p>
          </div>
          {user ? (
            <button
              onClick={() => setShowCompose(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-accent text-white font-bold shadow-glow hover:bg-accent-deep hover:-translate-y-0.5 transition-all"
            >
              <PenLine size={16} />
              发布动态
            </button>
          ) : (
            <Link to="/login" className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-ink text-white font-bold hover:-translate-y-0.5 transition-all">
              登录后发布
            </Link>
          )}
        </div>

        {/* 标签筛选 */}
        <div className="reveal flex flex-wrap gap-2 mb-6">
          {TAG_FILTERS.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTag(t)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-bold transition-all ${
                activeTag === t ? 'bg-accent text-white shadow-glow' : 'bg-white text-ink-soft border border-ink/10 hover:text-ink'
              }`}
            >
              {t === '全部' ? '✦ 全部' : `# ${t}`}
            </button>
          ))}
        </div>

        {/* 动态列表 */}
        {loading ? (
          <div className="grid md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-ink/8 animate-pulse">
                <div className="h-4 bg-paper-2 rounded w-1/3 mb-3" />
                <div className="h-6 bg-paper-2 rounded w-2/3 mb-4" />
                <div className="h-3 bg-paper-2 rounded mb-2" />
                <div className="h-3 bg-paper-2 rounded w-5/6" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 text-ink-soft">
            <div className="text-4xl mb-3">🌿</div>
            这里还没有动态，成为第一个分享旅途的人吧
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {posts.map((p) => (
              <div key={p.id} className="reveal bg-white rounded-3xl p-6 border border-ink/8 hover:shadow-soft transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-sun grid place-items-center text-white font-bold">
                      {p.nickname.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-ink">{p.nickname}</div>
                      <div className="text-xs text-ink-soft">{p.createdAt}</div>
                    </div>
                  </div>
                  {p.destination && (
                    <span className="flex items-center gap-1 text-xs font-bold text-accent bg-accent/10 px-2.5 py-1 rounded-full">
                      <MapPin size={11} /> {p.destination}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-extrabold mb-2">{p.title}</h3>
                <p className="text-ink-soft text-sm leading-relaxed line-clamp-3">{p.content}</p>
                {p.tags?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span key={t} className="text-xs font-semibold text-sea bg-sea/10 px-2 py-0.5 rounded-full">#{t}</span>
                    ))}
                  </div>
                )}
                <div className="mt-4 pt-4 border-t border-ink/8 flex items-center justify-between">
                  <button
                    onClick={() => handleLike(p.id)}
                    className={`flex items-center gap-1.5 text-sm font-bold transition-colors ${
                      p.liked ? 'text-accent' : 'text-ink-soft hover:text-accent'
                    }`}
                  >
                    <Heart size={16} className={p.liked ? 'fill-current' : ''} />
                    {p.likes}
                  </button>
                  <Link to="/plan" className="text-xs font-bold text-ink-soft hover:text-accent">
                    生成同款路线 →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 发布弹窗 */}
      {showCompose && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/40 backdrop-blur-sm" onClick={() => setShowCompose(false)} />
          <div className="relative bg-paper rounded-4xl p-7 max-w-lg w-full shadow-card border border-ink/10">
            <button onClick={() => setShowCompose(false)} className="absolute top-4 right-4 text-ink-soft hover:text-ink">
              <X size={18} />
            </button>
            <h3 className="text-xl font-extrabold mb-5">分享你的旅途</h3>
            <div className="space-y-3">
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="标题：一次值得回忆的出发"
                className="w-full px-4 py-3 rounded-2xl bg-paper-2 border border-ink/8 focus:outline-none focus:border-accent focus:bg-white text-ink"
              />
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="正文：写写你的路线、心情、值得记住的瞬间…"
                rows={5}
                className="w-full px-4 py-3 rounded-2xl bg-paper-2 border border-ink/8 focus:outline-none focus:border-accent focus:bg-white text-ink resize-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  placeholder="目的地（如：阿那亚）"
                  className="px-4 py-3 rounded-2xl bg-paper-2 border border-ink/8 focus:outline-none focus:border-accent focus:bg-white text-ink text-sm"
                />
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="标签（空格分隔）"
                  className="px-4 py-3 rounded-2xl bg-paper-2 border border-ink/8 focus:outline-none focus:border-accent focus:bg-white text-ink text-sm"
                />
              </div>
              <button
                onClick={handleSubmit}
                className="w-full py-3.5 rounded-full bg-accent text-white font-bold shadow-glow hover:bg-accent-deep hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                <Send size={16} />
                发布
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
