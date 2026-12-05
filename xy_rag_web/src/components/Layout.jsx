import { Link, Outlet, useLocation } from 'react-router-dom'
import { Database, Layers, Activity, Menu, X, ScanSearch, ScanText } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../lib/utils'

/**
 * 侧边栏导航项配置
 */
const navItems = [
  { path: '/', label: '概览', icon: Activity },
  { path: '/collections', label: '集合管理', icon: Database },
  { path: '/data-types', label: '数据类型', icon: Layers },
  { path: '/layout-analyze', label: '版面分析', icon: ScanSearch },
  { path: '/oxr', label: 'OXR 解析', icon: ScanText },
]

/**
 * 全局布局组件
 *
 * 提供左侧固定侧边栏、顶部标题栏与内容区域，支持移动端折叠。
 */
function Layout() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background flex">
      {/* 桌面端侧边栏 */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card">
        <div className="flex h-16 items-center border-b px-6">
          <span className="text-lg font-bold tracking-tight">XY RAG</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t p-4 text-xs text-muted-foreground">
          多租户向量库管理系统
        </div>
      </aside>

      {/* 移动端抽屉 */}
      <div className={cn('fixed inset-0 z-40 md:hidden', mobileOpen ? 'block' : 'hidden')}>
        <div className="absolute inset-0 bg-foreground/20" onClick={() => setMobileOpen(false)} />
        <aside className="absolute left-0 top-0 h-full w-64 bg-card border-r p-4">
          <div className="flex items-center justify-between mb-6">
            <span className="text-lg font-bold">XY RAG</span>
            <button onClick={() => setMobileOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-accent',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>
      </div>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur md:px-8">
          <button className="md:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold">多租户向量库管理</h1>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
