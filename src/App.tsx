/**
 * 应用根组件
 * 路由表 + 全局组件（导航、Toast、成就弹窗）
 */
import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from '@/pages/Home'
import Login from '@/pages/Login'
import Plan from '@/pages/Plan'
import Community from '@/pages/Community'
import Achievements from '@/pages/Achievements'
import Navbar from '@/components/Navbar'
import Toast from '@/components/Toast'
import AchievementUnlockModal from '@/components/AchievementUnlockModal'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/lib/api'

export default function App() {
  const { token, setUser, showToast } = useAppStore()

  // 启动时若有 token，恢复用户信息
  useEffect(() => {
    if (!token) return
    api.me()
      .then((res) => setUser(res.user))
      .catch(() => {
        // token 失效，清理
        useAppStore.getState().setToken(null)
      })
  }, [token, setUser])

  return (
    <Router>
      <Navbar />
      <Toast />
      <AchievementUnlockModal />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/community" element={<Community />} />
        <Route path="/achievements" element={<Achievements />} />
      </Routes>
    </Router>
  )
}
