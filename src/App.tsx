import { useEffect, useRef, useState } from 'react'
import { Sidebar } from './components/layout/Sidebar'
import { Topbar } from './components/layout/Topbar'
import { AddActionModal } from './components/modals/AddActionModal'
import { MetricsGuideModal } from './components/modals/MetricsGuideModal'
import { FeedSettingsModal } from './components/modals/FeedSettingsModal'
import { SignalDetailDrawer } from './components/modals/SignalDetailDrawer'
import { Toast } from './components/ui/Toast'
import { ActionTrackerView } from './components/views/ActionTrackerView'
import { BriefingView } from './components/views/BriefingView'
import { CommandCenterView } from './components/views/CommandCenterView'
import { SignalsView } from './components/views/SignalsView'
import { EXCEL_SIGNALS, INITIAL_ACTIONS, SAMPLE_SIGNALS } from './data/mockSignals'
import { INITIAL_RSS_FEED } from './data/rssFeed'
import rssExportJson from './data/rssExport.json'
import { transformRssFeed } from './lib/rssTransformer'
import { findRelatedSignals } from './lib/storyGroups'
import { downloadFile } from './lib/utils'
import type {
  ActionItem,
  ActionStatus,
  NavView,
  SignalSourceFilter,
  SignalItem,
} from './types/intelligence'

function matchesSourceFilter(signal: SignalItem, sourceFilter: SignalSourceFilter) {
  if (sourceFilter === 'all') return true
  if (sourceFilter === 'gdelt') return signal.sourceChannel === 'GDELT ranked export'
  if (sourceFilter === 'excel') return signal.sourceChannel === 'Excel ranked export'
  return signal.sourceChannel === 'RSS feed' || signal.sourceChannel === 'Live RSS feed'
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function App() {
  const [activeView, setActiveView] = useState<NavView>('overview')
  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    readStorage<string[]>('ebayBriefPinned', []),
  )
  const [actions, setActions] = useState<ActionItem[]>(() =>
    readStorage<ActionItem[]>('ebayActions', INITIAL_ACTIONS),
  )
  const [selectedSignal, setSelectedSignal] = useState<SignalItem | null>(null)
  const [metricsOpen, setMetricsOpen] = useState(false)
  const [feedSettingsOpen, setFeedSettingsOpen] = useState(false)
  const [addActionOpen, setAddActionOpen] = useState(false)
  const [feedUrl, setFeedUrl] = useState('')
  const [autoRefreshSec, setAutoRefreshSec] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [feedGeneratedAt, setFeedGeneratedAt] = useState(
    rssExportJson.generated_at ?? INITIAL_RSS_FEED.generated_at,
  )
  const [sourceFilter, setSourceFilter] = useState<SignalSourceFilter>('all')
  const [signals, setSignals] = useState<SignalItem[]>(() => {
    const initialRssSignals = transformRssFeed(
      rssExportJson as unknown as import('./types/intelligence').RssFeedResponse,
      'RSS feed',
    )
    return [...initialRssSignals, ...SAMPLE_SIGNALS, ...EXCEL_SIGNALS]
  })
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const mainRef = useRef<HTMLElement | null>(null)
  const sourceCounts = {
    all: signals.length,
    rss: signals.filter(
      (signal) =>
        signal.sourceChannel === 'RSS feed' ||
        signal.sourceChannel === 'Live RSS feed',
    ).length,
    gdelt: signals.filter(
      (signal) => signal.sourceChannel === 'GDELT ranked export',
    ).length,
    excel: signals.filter(
      (signal) => signal.sourceChannel === 'Excel ranked export',
    ).length,
  }
  const visibleSignals = signals.filter((signal) =>
    matchesSourceFilter(signal, sourceFilter),
  )

  const showToast = (msg: string) => {
    setToastMsg(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800)
  }

  useEffect(() => {
    try {
      localStorage.setItem('ebayBriefPinned', JSON.stringify(pinnedIds))
    } catch {
      // ignore storage errors
    }
  }, [pinnedIds])

  useEffect(() => {
    try {
      localStorage.setItem('ebayActions', JSON.stringify(actions))
    } catch {
      // ignore storage errors
    }
  }, [actions])

  useEffect(() => {
    if (!feedUrl.trim() || autoRefreshSec <= 0) return
    const timer = window.setInterval(() => {
      void handleRefreshNow()
    }, autoRefreshSec * 1000)
    return () => window.clearInterval(timer)
  }, [feedUrl, autoRefreshSec])

  const handleTogglePin = (id: string) => {
    setPinnedIds((prev) => {
      const exists = prev.includes(id)
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id]
      showToast(
        exists
          ? 'Article removed from your briefing selection.'
          : 'Article added to your briefing selection.',
      )
      return next
    })
  }

  const handleClearPinned = () => {
    setPinnedIds([])
    showToast('Briefing selection cleared.')
  }

  const handleNavigateToSignals = () => {
    setActiveView('signals')
  }

  const handleAddAction = (item: Omit<ActionItem, 'id'>) => {
    const newItem: ActionItem = {
      ...item,
      id: `act-${Date.now()}`,
    }
    setActions((prev) => [newItem, ...prev])
    showToast('Action added to Action Tracker.')
  }

  const handleUpdateActionStatus = (id: string, status: ActionStatus) => {
    setActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a)),
    )
    showToast(`Status updated to "${status}".`)
  }

  const applyFeedJson = (rawJson: string, source: 'rss-import' | 'live-rss' = 'rss-import') => {
    try {
      const parsed = JSON.parse(rawJson)
      if (!Array.isArray(parsed.matched_entries)) {
        throw new Error('Missing matched_entries array')
      }
      const nextSignals = transformRssFeed(
        parsed,
        source === 'live-rss' ? 'Live RSS feed' : 'RSS feed',
      )
      setSignals((current) => [
        ...current.filter(
          (signal) =>
            signal.sourceChannel !== 'RSS feed' &&
            signal.sourceChannel !== 'Live RSS feed',
        ),
        ...nextSignals,
      ])
      setFeedGeneratedAt(parsed.generated_at ?? new Date().toISOString())
      setSourceFilter('rss')
      showToast(`${nextSignals.length} real RSS articles loaded.`)
    } catch (error) {
      showToast(
        error instanceof Error
          ? `Feed import failed: ${error}`
          : 'Feed import failed.',
      )
    }
  }

  const handleSaveFeedUrl = (url: string, intervalSec: number) => {
    setFeedUrl(url)
    setAutoRefreshSec(intervalSec)
  }

  const handleLoadGdeltRankedData = () => {
    setSourceFilter('gdelt')
    showToast(`Showing ${SAMPLE_SIGNALS.length} GDELT ranked stories. Other sources remain loaded.`)
  }

  const handleLoadExcelData = () => {
    setSourceFilter('excel')
    showToast(`Showing ${EXCEL_SIGNALS.length} Excel-ranked stories. Other sources remain loaded.`)
  }

  const handleLoadBundledRssData = () => {
    setSourceFilter('rss')
    showToast('Showing bundled RSS articles. GDELT and Excel data remain loaded.')
  }

  const handleShowAllSources = () => {
    setSourceFilter('all')
    showToast(`Showing all ${signals.length} articles across RSS, GDELT, and Excel.`)
  }

  const handleRefreshNow = async () => {
    if (!feedUrl.trim()) {
      setFeedSettingsOpen(true)
      return
    }
    setIsRefreshing(true)
    try {
      const response = await fetch(feedUrl)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      applyFeedJson(await response.text(), 'live-rss')
    } catch (error) {
      showToast(
        error instanceof Error
          ? `Live feed refresh failed: ${error.message}`
          : 'Live feed refresh failed.',
      )
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleExportSnapshot = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      demo: false,
      source: 'Combined RSS, GDELT, and Excel exports',
      signals,
      activeSourceFilter: sourceFilter,
      pinnedArticles: signals.filter((s) => pinnedIds.includes(s.id)),
      actions,
      note: 'Real ranked/RSS article records. Verify content and approvals before external use.',
    }
    downloadFile(
      'ebay-intelligence-snapshot.json',
      JSON.stringify(snapshot, null, 2),
      'application/json',
    )
    showToast('Snapshot JSON downloaded.')
  }

  const pendingActionsCount = actions.filter((a) => a.status !== 'Done').length

  return (
    <div className="flex h-[100dvh] min-h-0 bg-[#f4f6fa] pb-16 text-[#172033] md:pb-0">
      <Sidebar
        activeView={activeView}
        onNavigate={(v) => {
          setActiveView(v)
          mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        signalCount={visibleSignals.length}
        pinnedCount={pinnedIds.length}
        pendingActionsCount={pendingActionsCount}
        sourcesCount={new Set(visibleSignals.map((signal) => signal.publisher)).size}
        dateWindowLabel={
          sourceFilter === 'all'
            ? 'All sources'
            : sourceFilter === 'gdelt'
              ? 'GDELT ranked export'
              : sourceFilter === 'excel'
                ? 'Excel ranked export'
                : 'RSS feed'
        }
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Topbar
          activeView={activeView}
          generatedAt={feedGeneratedAt}
          sourceFilter={sourceFilter}
          hasLiveEndpoint={Boolean(feedUrl)}
          isRefreshing={isRefreshing}
          onRefreshNow={() => void handleRefreshNow()}
          onOpenFeedSettings={() => setFeedSettingsOpen(true)}
          onOpenMetricsGuide={() => setMetricsOpen(true)}
          onExportSnapshot={handleExportSnapshot}
        />

        <main
          ref={mainRef}
          className="mx-auto min-h-0 w-full max-w-[1440px] flex-1 overflow-x-hidden overflow-y-auto px-4 py-4 md:px-6 md:py-5"
        >
          {activeView === 'overview' && (
            <CommandCenterView
              signals={visibleSignals}
              sourceFilter={sourceFilter}
              onNavigate={(view) => {
                setActiveView(view)
                mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onNavigateToSignals={handleNavigateToSignals}
              onSelectSignal={setSelectedSignal}
              onOpenMetricsGuide={() => setMetricsOpen(true)}
            />
          )}

          {activeView === 'signals' && (
            <SignalsView
              signals={signals}
              sourceFilter={sourceFilter}
              onSourceFilterChange={setSourceFilter}
              pinnedIds={pinnedIds}
              onTogglePin={handleTogglePin}
              onSelectSignal={setSelectedSignal}
            />
          )}

          {activeView === 'briefing' && (
            <BriefingView
              signals={signals}
              pinnedIds={pinnedIds}
              onTogglePin={handleTogglePin}
              onClearPinned={handleClearPinned}
              onToast={showToast}
            />
          )}

          {activeView === 'tracking' && (
            <ActionTrackerView
              actions={actions}
              onOpenAddModal={() => setAddActionOpen(true)}
              onUpdateStatus={handleUpdateActionStatus}
            />
          )}
        </main>
      </div>

      <SignalDetailDrawer
        signal={selectedSignal}
        relatedSignals={
          selectedSignal ? findRelatedSignals(selectedSignal, signals) : []
        }
        isPinned={selectedSignal ? pinnedIds.includes(selectedSignal.id) : false}
        onClose={() => setSelectedSignal(null)}
        onTogglePin={handleTogglePin}
        onSelectRelated={setSelectedSignal}
        onToast={showToast}
      />

      <MetricsGuideModal
        open={metricsOpen}
        onClose={() => setMetricsOpen(false)}
      />

      <FeedSettingsModal
        open={feedSettingsOpen}
        feedUrl={feedUrl}
        autoRefreshSec={autoRefreshSec}
        isRefreshing={isRefreshing}
        sourceCounts={sourceCounts}
        onClose={() => setFeedSettingsOpen(false)}
        onSaveUrl={handleSaveFeedUrl}
        onImportJson={applyFeedJson}
        onRefreshNow={() => void handleRefreshNow()}
        onLoadGdeltRankedData={handleLoadGdeltRankedData}
        onLoadExcelData={handleLoadExcelData}
        onLoadBundledRssData={handleLoadBundledRssData}
        onShowAllSources={handleShowAllSources}
      />

      <AddActionModal
        open={addActionOpen}
        onClose={() => setAddActionOpen(false)}
        onAdd={handleAddAction}
      />

      <Toast message={toastMsg} />
    </div>
  )
}

export default App
