import { useId, useMemo, useState } from 'react'
import { Check, Image as ImageIcon, Plus, RotateCcw, Search } from 'lucide-react'
import { estimateSentiment } from '../../lib/sentiment'
import { groupSignals, uniqueStoryArticles } from '../../lib/storyGroups'
import type { SignalItem, SignalSourceFilter } from '../../types/intelligence'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Modal } from '../ui/Modal'

interface SignalsViewProps {
  signals: SignalItem[]
  pinnedIds: string[]
  sourceFilter: SignalSourceFilter
  onSourceFilterChange: (source: SignalSourceFilter) => void
  onTogglePin: (id: string) => void
  onSelectSignal: (signal: SignalItem) => void
}

function faviconUrl(signal: SignalItem): string | undefined {
  try {
    const host = new URL(signal.publisherUrl || signal.link).hostname
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`
  } catch {
    return undefined
  }
}

function PublisherLogo({
  signal,
}: {
  signal: SignalItem
}) {
  const [failed, setFailed] = useState(false)
  const src = faviconUrl(signal)
  const logoSize = 'h-6 w-6'
  const fallbackStyle = 'rounded-sm bg-[#e9efff] text-[10px]'
  const initials = signal.publisher
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()

  if (!src || failed) {
    return (
      <span
        className={`grid ${logoSize} shrink-0 place-items-center ${fallbackStyle} font-bold text-[#315efb]`}
        aria-label={`${signal.publisher} source mark`}
      >
        {initials}
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={`${signal.publisher} logo`}
      className="h-6 w-6 shrink-0 rounded-sm border border-[#e6eaf1] bg-white p-[3px] object-contain"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

function ArticleThumbnail({ signal }: { signal: SignalItem }) {
  const [failed, setFailed] = useState(false)

  if (signal.imageUrl && !failed) {
    return (
      <img
        src={signal.imageUrl}
        alt={`${signal.title} thumbnail`}
        className="h-24 w-32 rounded-lg object-cover"
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={`No thumbnail available for ${signal.title}`}
      className="flex h-24 w-32 flex-col items-center justify-center gap-1 rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] text-[#64748b]"
    >
      <ImageIcon className="h-5 w-5" aria-hidden="true" />
      <span className="text-[10px] font-medium">Image unavailable</span>
    </div>
  )
}

function SentimentGauge({ signal }: { signal: SignalItem }) {
  const gradientId = useId().replace(/:/g, '')
  const { score, label } = estimateSentiment(
    signal.title,
    signal.desc,
    signal.contentText,
  )
  const angle = Math.PI - (score / 100) * Math.PI
  const needleX = 32 + 22 * Math.cos(angle)
  const needleY = 30 - 22 * Math.sin(angle)
  const labelColor =
    label === 'Positive'
      ? 'text-[#15803d]'
      : label === 'Negative'
        ? 'text-[#b91c1c]'
        : 'text-[#a16207]'

  return (
    <div
      role="img"
      className="inline-flex h-10 items-center gap-1 rounded-lg border border-[#e6eaf1] bg-[#f8fafc] px-2"
      title="Estimated from the article title and available summary text"
      aria-label={`Estimated sentiment: ${label}, ${score}%`}
    >
      <svg viewBox="0 0 64 36" className="h-9 w-14" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>
        <path
          d="M 10 30 A 22 22 0 0 1 54 30"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="32"
          y1="30"
          x2={needleX}
          y2={needleY}
          stroke="#172033"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="30" r="2.5" fill="#172033" />
      </svg>
      <span className="whitespace-nowrap leading-tight">
        <span className="block text-[9px] font-semibold uppercase tracking-wide text-[#64748b]">
          Estimated sentiment
        </span>
        <span className={`block text-xs font-bold ${labelColor}`}>
          {label} · {score}%
        </span>
      </span>
    </div>
  )
}

export function SignalsView({
  signals,
  pinnedIds,
  sourceFilter,
  onSourceFilterChange,
  onTogglePin,
  onSelectSignal,
}: SignalsViewProps) {
  const [search, setSearch] = useState('')
  const [signalGroup, setSignalGroup] = useState('')
  const [sourceType, setSourceType] = useState('')
  const [sortBy, setSortBy] = useState('relevance')
  const [posture, setPosture] = useState('')
  const [relatedSignal, setRelatedSignal] = useState<SignalItem | null>(null)

  const sourceFilteredSignals = signals.filter((signal) => {
    if (sourceFilter === 'gdelt') return signal.sourceChannel === 'GDELT ranked export'
    if (sourceFilter === 'excel') return signal.sourceChannel === 'Excel ranked export'
    if (sourceFilter === 'rss') {
      return signal.sourceChannel === 'RSS feed' || signal.sourceChannel === 'Live RSS feed'
    }
    return true
  })
  const sourceTypes = [...new Set(sourceFilteredSignals.map((signal) => signal.sourceTypeLabel))]
  const storyArticlesBySignalId = useMemo(() => {
    const storyArticles = new Map<string, SignalItem[]>()
    for (const group of groupSignals(signals)) {
      const uniqueArticles = uniqueStoryArticles(group)
      for (const signal of group) {
        storyArticles.set(signal.id, uniqueArticles)
      }
    }
    return storyArticles
  }, [signals])

  const filteredByOtherFilters = useMemo(() => {
    const q = search.trim().toLowerCase()
    return sourceFilteredSignals.filter((d) => {
      if (
        q &&
        !`${d.title} ${d.desc} ${d.topic} ${d.publisher}`
          .toLowerCase()
          .includes(q)
      ) {
        return false
      }
      if (signalGroup && d.signalGroup !== signalGroup) return false
      if (sourceType && d.sourceTypeLabel !== sourceType) return false
      if (d.ageDays > 90) return false
      return true
    })
  }, [sourceFilteredSignals, search, signalGroup, sourceType])

  const filtered = useMemo(() => {
    const filteredSignals = posture
      ? filteredByOtherFilters.filter((signal) => signal.posture === posture)
      : filteredByOtherFilters
    return [...filteredSignals].sort((a, b) => {
      if (sortBy === 'risk') return b.impactRating - a.impactRating || b.score - a.score
      if (sortBy === 'opportunity') {
        return Number(b.tone === 'Positive') - Number(a.tone === 'Positive') || b.score - a.score
      }
      if (sortBy === 'newest') return b.publishedIso.localeCompare(a.publishedIso)
      return b.score - a.score
    })
  }, [filteredByOtherFilters, posture, sortBy])

  const hasFilters = Boolean(
    search || signalGroup || sourceType || sourceFilter !== 'all' || posture,
  )

  const clearFilters = () => {
    setSearch('')
    setSignalGroup('')
    setSourceType('')
    onSourceFilterChange('all')
    setSortBy('relevance')
    setPosture('')
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-extrabold tracking-widest text-[#315efb] uppercase">
          Listen · Discover · Understand
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#172033]">
          All Intelligence Signals
        </h1>
      </div>

      {/* Filters */}
      <Card className="p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94a3b8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search article, topic or keyword…"
              className="w-full rounded-lg border border-[#e2e8f0] bg-white py-2 pr-3 pl-8 text-xs text-[#172033] placeholder:text-[#94a3b8] focus:border-[#315efb] focus:outline-none"
            />
          </div>

          <select
            aria-label="Story category"
            value={signalGroup}
            onChange={(e) => setSignalGroup(e.target.value)}
            className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-xs text-[#334155] focus:border-[#315efb] focus:outline-none"
          >
            <option value="">All story categories</option>
            <option value="Defined Watchlist">High-priority watchlist</option>
            <option value="Adjacent Developments">Related developments</option>
            <option value="Expected Signals">Routine signals</option>
          </select>

          <select
            aria-label="Filter by data source"
            value={sourceFilter}
            onChange={(e) => onSourceFilterChange(e.target.value as SignalSourceFilter)}
            className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-xs text-[#334155] focus:border-[#315efb] focus:outline-none"
          >
            <option value="all">All sources</option>
            <option value="rss">RSS</option>
            <option value="gdelt">GDELT</option>
            <option value="excel">Other sources (Excel)</option>
          </select>

          <select
            aria-label="Source type"
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value)}
            className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-xs text-[#334155] focus:border-[#315efb] focus:outline-none"
          >
            <option value="">All source types</option>
            {sourceTypes.map((source) => (
              <option key={source} value={source}>{source}</option>
            ))}
          </select>

          <select
            aria-label="Sort articles"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-xs text-[#334155] focus:border-[#315efb] focus:outline-none"
          >
            <option value="relevance">Sort: Most relevant</option>
            <option value="risk">Sort: Highest impact</option>
            <option value="newest">Sort: Newest first</option>
          </select>

          {hasFilters && (
            <Button size="sm" onClick={clearFilters}>
              <RotateCcw className="h-3 w-3" />
              Clear
            </Button>
          )}
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        {[
          { value: '', label: 'All postures' },
          { value: 'Investigate', label: 'Investigate', color: 'border-[#7c3aed] text-[#6d28d9] bg-[#f5f3ff]' },
          { value: 'Engage', label: 'Engage', color: 'border-[#2563eb] text-[#1d4ed8] bg-[#eff6ff]' },
          { value: 'Respond', label: 'Respond', color: 'border-[#dc2626] text-[#b91c1c] bg-[#fef2f2]' },
          { value: 'Amplify', label: 'Amplify', color: 'border-[#059669] text-[#047857] bg-[#ecfdf5]' },
        ].map((tab) => {
          const count = tab.value
            ? filteredByOtherFilters.filter((item) => item.posture === tab.value).length
            : filteredByOtherFilters.length
          return (
            <button
              key={tab.value || 'all-postures'}
              type="button"
              onClick={() => setPosture(tab.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${posture === tab.value ? 'border-[#315efb] bg-[#315efb] text-white' : tab.color || 'border-[#e2e8f0] bg-white text-[#475569]'}`}
            >
              {tab.label} <span className="ml-1 tabular-nums">{count}</span>
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-[#64748b]">
        <span>
          Showing <strong className="text-[#172033]">{filtered.length}</strong>{' '}
          of {sourceFilteredSignals.length} articles in selected source
          {' '}· Last 90 days
          {signalGroup ? ` · ${signalGroup}` : ''}
        </span>
        <span className="tabular-nums">
          {pinnedIds.length} pinned to briefing
        </span>
      </div>

      {/* Signal Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card className="p-10 text-center text-sm text-[#64748b]">
            No articles match your filters.
          </Card>
        ) : (
          filtered.map((item) => {
            const isPinned = pinnedIds.includes(item.id)
            const storyArticleCount =
              storyArticlesBySignalId.get(item.id)?.length ?? 1
            return (
              <Card
                key={item.id}
                className="p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#64748b] uppercase">
                      <PublisherLogo signal={item} />
                      <span className="truncate">{item.publisher} · {item.date}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectSignal(item)}
                      className="mt-1.5 text-left text-base font-semibold text-[#172033] transition-colors hover:text-[#315efb] cursor-pointer"
                    >
                      {item.title}
                    </button>

                    {item.desc && (
                      <p className="mt-2 max-w-4xl line-clamp-2 text-sm leading-relaxed text-[#475569]">
                        {item.summaryIsInferred && (
                          <span className="mr-1 font-semibold text-[#64748b]">Inferred from headline:</span>
                        )}
                        {item.desc}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {item.posture !== 'Not provided' && (
                        <Badge variant="info" title="Communications posture">
                          {item.posture}
                        </Badge>
                      )}
                      <Badge
                        variant={item.urgency === 'Time Sensitive' ? 'warning' : 'default'}
                        title="Urgency"
                      >
                        {item.urgency}
                      </Badge>
                      <Badge
                        variant={item.actor === 'Comms Team' ? 'success' : 'default'}
                        title="Who needs to act"
                      >
                        {item.actor}
                      </Badge>
                      <SentimentGauge signal={item} />
                    </div>

                    <div className="mt-3">
                      <Button size="sm" onClick={() => onSelectSignal(item)}>
                        View details →
                      </Button>
                    </div>
                    {storyArticleCount > 1 && (
                      <button
                        type="button"
                        onClick={() => setRelatedSignal(item)}
                        className="mt-3 text-xs font-semibold text-[#315efb] hover:underline"
                      >
                        View all {storyArticleCount} articles in story →
                      </button>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2 sm:self-start">
                    <div className="flex items-center justify-end gap-2">
                      <span className="shrink-0 text-xs font-semibold text-[#172033]">
                        Rank {item.rank}/{storyArticleCount}
                      </span>
                      <Button
                        size="sm"
                        variant={isPinned ? 'primary' : 'default'}
                        aria-pressed={isPinned}
                        onClick={() => onTogglePin(item.id)}
                      >
                        {isPinned ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Pinned
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            Pin to brief
                          </>
                        )}
                      </Button>
                    </div>
                    <ArticleThumbnail signal={item} />
                  </div>
                </div>
              </Card>
            )
          })
        )}
      </div>

      <Modal
        open={Boolean(relatedSignal)}
        onClose={() => setRelatedSignal(null)}
        title={`Story articles · ${relatedSignal ? storyArticlesBySignalId.get(relatedSignal.id)?.length ?? 0 : 0}`}
      >
        {relatedSignal && (
          <div>
            <p className="mb-3 text-xs text-[#64748b]">
              Articles grouped with “{relatedSignal.title}”
            </p>
            <div className="space-y-2">
              {(storyArticlesBySignalId.get(relatedSignal.id) ?? [relatedSignal]).map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => {
                    setRelatedSignal(null)
                    onSelectSignal(article)
                  }}
                  className="w-full rounded-lg border border-[#e6eaf1] p-3 text-left transition-colors hover:border-[#b8c8ff] hover:bg-[#f8faff]"
                >
                  <span className="block text-xs font-semibold text-[#172033]">
                    {article.title}
                  </span>
                  <span className="mt-1 block text-[11px] text-[#64748b]">
                    {article.publisher} · {article.publishedDate}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
