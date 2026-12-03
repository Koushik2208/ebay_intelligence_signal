import { Download, HelpCircle, RefreshCw, Settings2 } from 'lucide-react'
import type { NavView, SignalSourceFilter } from '../../types/intelligence'
import { Button } from '../ui/Button'

interface TopbarProps {
  activeView: NavView
  generatedAt: string
  sourceFilter: SignalSourceFilter
  hasLiveEndpoint: boolean
  isRefreshing: boolean
  onRefreshNow: () => void
  onOpenFeedSettings: () => void
  onOpenMetricsGuide: () => void
  onExportSnapshot: () => void
}

const VIEW_LABELS: Record<NavView, string> = {
  overview: 'Command Center',
  signals: 'All Intelligence Signals',
  briefing: 'Executive Briefing & Response',
  tracking: 'Action Tracker',
}

export function Topbar({
  activeView,
  generatedAt,
  sourceFilter,
  hasLiveEndpoint,
  isRefreshing,
  onRefreshNow,
  onOpenFeedSettings,
  onOpenMetricsGuide,
  onExportSnapshot,
}: TopbarProps) {
  const updatedLabel = new Date(generatedAt).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const sourceLabel =
    sourceFilter === 'all'
      ? 'ALL SOURCES · RSS + GDELT + EXCEL'
      : sourceFilter === 'rss'
        ? 'RSS'
        : sourceFilter === 'excel'
          ? 'EXCEL RANKED EXPORT'
          : 'GDELT RANKED EXPORT'

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#e6eaf1] bg-white/95 px-4 backdrop-blur-sm md:px-8">
      <div className="hidden truncate text-xs text-[#64748b] sm:block">
        eBay / Global Communications /{' '}
        <span className="font-semibold text-[#172033]">
          {VIEW_LABELS[activeView]}
        </span>
      </div>
      <div className="min-w-0 flex-1 truncate text-xs font-semibold text-[#172033] sm:hidden">
        {VIEW_LABELS[activeView]}
      </div>

      <div className="flex items-center gap-2">
        <span
          className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#f1f5f9] px-2.5 py-1 text-[11px] font-bold text-[#64748b] sm:inline-flex"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#94a3b8]" />
          {sourceLabel} · {updatedLabel}
        </span>

        {hasLiveEndpoint && (
          <Button
            variant="default"
            size="sm"
            onClick={onRefreshNow}
            disabled={isRefreshing}
            title="Refresh live feed"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenFeedSettings}
          title="Configure live RSS endpoint or import JSON"
        >
          <Settings2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Feed</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenMetricsGuide}
          title="Metrics guide"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Guide</span>
        </Button>

        <Button
          variant="default"
          size="sm"
          onClick={onExportSnapshot}
          title="Export JSON snapshot"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Export</span>
        </Button>

        <div
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e9efff] text-xs font-bold text-[#315efb]"
          title="Global Communications"
        >
          GC
        </div>
      </div>
    </header>
  )
}
