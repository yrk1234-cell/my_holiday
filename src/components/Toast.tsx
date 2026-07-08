/**
 * 全局 Toast 提示
 * 监听 store.toast 自动显示与消失
 */
import { useEffect } from 'react'
import { CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

export default function Toast() {
  const { toast, clearToast } = useAppStore()

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(clearToast, 2600)
    return () => clearTimeout(timer)
  }, [toast, clearToast])

  if (!toast) return null

  const icon = toast.type === 'success' ? <CheckCircle2 size={18} className="text-sea" />
    : toast.type === 'error' ? <AlertCircle size={18} className="text-accent" />
    : <Info size={18} className="text-night/60" />

  return (
    <div className="fixed top-[84px] left-1/2 -translate-x-1/2 z-[100] animate-[fadeDown_.3s_ease]">
      <div className="glass shadow-card rounded-full px-5 py-2.5 flex items-center gap-2 text-sm font-semibold text-ink">
        {icon}
        <span>{toast.msg}</span>
      </div>
    </div>
  )
}
