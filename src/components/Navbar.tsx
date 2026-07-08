/**
 * 顶部导航
 * 透明叠加，滚动后切换为磨砂浅色
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Compass, LogOut, User as UserIcon } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const { user, logout } = useAppStore()
  const navigate = useNavigate()
  const location = useLocation()

  // 仅首页透明叠加，其他页面默认浅色
  const isHome = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const solid = scrolled || !isHome

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[68px] flex items-center transition-all duration-300 ${
        solid ? 'bg-paper/86 backdrop-saturate-150 backdrop-blur-md border-b border-ink/10' : ''
      }`}
    >
      <div className="container w-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
          <span className="w-[26px] h-[26px] rounded-[9px] bg-accent grid place-items-center text-white text-sm shadow-glow">✦</span>
          <span className={`text-[17px] transition-colors ${solid ? 'text-ink' : 'text-white'}`}>GO</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {[
            { to: '/', label: '首页' },
            { to: '/plan', label: '行程规划' },
            { to: '/community', label: '社区' },
            { to: '/achievements', label: '成就' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                location.pathname === item.to
                  ? 'bg-accent text-white'
                  : solid ? 'text-ink hover:bg-ink/5' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                to="/achievements"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold transition-colors ${
                  solid ? 'text-ink hover:bg-ink/5' : 'text-white hover:bg-white/10'
                }`}
              >
                <UserIcon size={15} />
                <span className="hidden sm:inline">{user.nickname}</span>
                <span className="hidden md:inline text-xs px-1.5 py-0.5 rounded-full bg-accent/15 text-accent">Lv.{user.level}</span>
              </Link>
              <button
                onClick={handleLogout}
                className={`p-2 rounded-full transition-colors ${solid ? 'text-ink hover:bg-ink/5' : 'text-white hover:bg-white/10'}`}
                aria-label="退出登录"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full border transition-all hover:bg-accent hover:border-accent hover:text-white"
              style={solid ? { color: 'var(--ink)', borderColor: 'rgba(26,26,31,.12)' } : { color: '#fff', borderColor: 'rgba(255,255,255,.5)' }}
            >
              <Compass size={15} />
              登录 / 注册
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
