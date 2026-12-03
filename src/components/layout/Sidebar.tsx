import { useState } from 'react'
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Radio,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import type { NavView } from '../../types/intelligence'

interface SidebarProps {
  activeView: NavView
  onNavigate: (view: NavView) => void
  signalCount: number
  pinnedCount: number
  pendingActionsCount: number
  sourcesCount: number
  dateWindowLabel: string
}

export function Sidebar({
  activeView,
  onNavigate,
  signalCount,
  pinnedCount,
  pendingActionsCount,
  sourcesCount,
  dateWindowLabel,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  const workspaceItems: Array<{
    id: NavView
    label: string
    icon: typeof LayoutDashboard
    badge?: number
  }> = [
    { id: 'overview', label: 'Command Center', icon: LayoutDashboard },
    {
      id: 'signals',
      label: 'All Intelligence Signals',
      icon: Radio,
      badge: signalCount,
    },
    {
      id: 'briefing',
      label: 'Executive Briefing',
      icon: FileText,
      badge: pinnedCount > 0 ? pinnedCount : undefined,
    },
    {
      id: 'tracking',
      label: 'Action Tracker',
      icon: CheckSquare,
      badge: pendingActionsCount > 0 ? pendingActionsCount : undefined,
    },
  ]

  return (
    <aside
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-[#253450] bg-[#101b31] px-1 text-[#eaf0fb] md:relative md:inset-auto md:h-auto md:shrink-0 md:flex-col md:border-t-0 md:py-6',
        collapsed ? 'md:w-16 md:px-1' : 'md:w-64 md:px-4',
      )}
    >
      <div
        className={cn(
          'hidden items-center border-b border-[#253450] pb-5 md:flex',
          collapsed ? 'justify-between gap-1 px-0' : 'gap-3 px-2',
        )}
      >
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-lg font-black text-[#e53238] shadow-sm">
          e
        </div>
        {!collapsed && (
          <div className="hidden min-w-0 md:block">
            <div className="truncate text-xs font-extrabold tracking-wide text-white">
              GLOBAL INTELLIGENCE
            </div>
            <div className="truncate text-[11px] text-[#91a0ba]">
              eBay Communications Hub
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="ml-auto grid h-5 w-5 shrink-0 place-items-center rounded text-[#aebbd0] hover:bg-[#253552] hover:text-white"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="flex w-full md:mt-6 md:flex-1 md:flex-col md:gap-6">
        <div className="flex-1 md:flex-none">
          {!collapsed && (
            <div className="mb-2 hidden px-2.5 text-[11px] font-semibold tracking-wider text-[#7f8da8] uppercase md:block">
              Workspace
            </div>
          )}
          <nav className="grid h-full grid-cols-4 gap-1 md:flex md:h-auto md:flex-col">
            {workspaceItems.map((item) => {
              const Icon = item.icon
              const active = activeView === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  title={item.label}
                  className={cn(
                    'flex h-full min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 text-center text-[10px] font-medium transition-colors cursor-pointer md:h-auto md:flex-row md:justify-start md:gap-3 md:px-2.5 md:py-2.5 md:text-left md:text-[13px]',
                    collapsed && 'md:justify-center md:gap-0 md:px-1',
                    active
                      ? 'bg-[#253552] text-white'
                      : 'text-[#aebbd0] hover:bg-[#1b2944] hover:text-white',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span
                    className={cn(
                      'block max-w-full truncate md:flex-1',
                      collapsed && 'md:hidden',
                    )}
                  >
                    {item.label}
                  </span>
                  {!collapsed && item.badge !== undefined && (
                    <span className="hidden rounded-full bg-[#344663] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white md:inline-block">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>

      </div>

      {!collapsed && (
        <div className="hidden border-t border-[#253450] px-2.5 pt-4 text-[11px] leading-relaxed text-[#8998b2] md:block">
          News coverage dataset
          <br />
          {sourcesCount} publishers · {dateWindowLabel}
        </div>
      )}
    </aside>
  )
}
