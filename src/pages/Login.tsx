/**
 * 登录/注册页
 * 切换模式、表单校验、写入 token、跳转
 */
import { useState, FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, User as UserIcon, Compass } from 'lucide-react'
import { api } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { setToken, setUser, showToast } = useAppStore()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      showToast('error', '请填写邮箱与密码')
      return
    }
    if (mode === 'register' && !nickname) {
      showToast('error', '请填写昵称')
      return
    }
    if (password.length < 6) {
      showToast('error', '密码至少 6 位')
      return
    }

    setLoading(true)
    try {
      const res = mode === 'login'
        ? await api.login({ email, password })
        : await api.register({ email, password, nickname })
      setToken(res.token)
      setUser(res.user)
      showToast('success', mode === 'login' ? '欢迎回来' : '注册成功，启程吧')
      navigate('/plan')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : '操作失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pt-[68px] min-h-screen bg-radial-glow flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-6 font-extrabold">
          <span className="w-9 h-9 rounded-xl bg-accent grid place-items-center text-white shadow-glow"><Compass size={18} /></span>
          <span className="text-xl text-ink">GO</span>
        </Link>

        <div className="glass rounded-4xl p-8 shadow-card border border-ink/10">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-extrabold text-ink mb-1">
              {mode === 'login' ? '欢迎回来' : '加入 GO'}
            </h1>
            <p className="text-ink-soft text-sm">
              {mode === 'login' ? '继续规划你的下一段旅程' : '从一句话开始，长出一段旅程'}
            </p>
          </div>

          {/* 模式切换 */}
          <div className="flex bg-paper-2 rounded-full p-1 mb-6">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${
                  mode === m ? 'bg-accent text-white shadow-glow' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {m === 'login' ? '登录' : '注册'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-extrabold text-ink-soft tracking-wider mb-1.5">昵称</label>
                <div className="relative">
                  <UserIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="你想被怎么称呼"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-paper-2 border border-ink/8 text-ink placeholder:text-ink-soft/60 focus:outline-none focus:border-accent focus:bg-white transition-colors"
                  />
                </div>
              </div>
            )}
            <div>
              <label className="block text-xs font-extrabold text-ink-soft tracking-wider mb-1.5">邮箱</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-paper-2 border border-ink/8 text-ink placeholder:text-ink-soft/60 focus:outline-none focus:border-accent focus:bg-white transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-extrabold text-ink-soft tracking-wider mb-1.5">密码</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少 6 位"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-paper-2 border border-ink/8 text-ink placeholder:text-ink-soft/60 focus:outline-none focus:border-accent focus:bg-white transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-accent text-white font-bold shadow-glow hover:bg-accent-deep hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? '处理中…' : mode === 'login' ? '登录' : '注册并开始'}
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-ink-soft">
            Demo 提示：可使用任意邮箱注册，数据存于本地 SQLite
          </div>
        </div>
      </div>
    </div>
  )
}
