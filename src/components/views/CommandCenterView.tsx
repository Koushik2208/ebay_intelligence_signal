import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarDays,
  Frown,
  HelpCircle,
  Minus,
  Meh,
  Newspaper,
  Smile,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { estimateSentiment } from '../../lib/sentiment'
import { groupSignals, uniqueStoryArticles } from '../../lib/storyGroups'
import type { NavView, SignalItem, SignalSourceFilter } from '../../types/intelligence'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Modal } from '../ui/Modal'

const TREND_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

type CoverageTrend = 'up' | 'down' | 'steady' | 'unavailable'

function getCoverageTrend(articles: SignalItem[], referenceTime: number): CoverageTrend {
  if (!referenceTime) return 'unavailable'
  const publishedAt = articles
    .map((article) => new Date(article.publishedIso).getTime())
    .filter(Number.isFinite)
  if (publishedAt.length < 3) return 'unavailable'

  const recentStart = referenceTime - TREND_WINDOW_MS
  const previousStart = recentStart - TREND_WINDOW_MS
  const recentCount = publishedAt.filter(
    (date) => date >= recentStart && date <= referenceTime,
  ).length
  const previousCount = publishedAt.filter(
    (date) => date >= previousStart && date < recentStart,
  ).length

  if (recentCount > previousCount) return 'up'
  if (recentCount < previousCount) return 'down'
  return 'steady'
}

function trendDescription(trend: CoverageTrend): string {
  if (trend === 'up') return 'Rising'
  if (trend === 'down') return 'Falling'
  if (trend === 'steady') return 'Steady'
  return 'Insufficient data'
}

interface CommandCenterViewProps {
  signals: SignalItem[]
  sourceFilter: SignalSourceFilter
  onNavigate: (view: NavView) => void
  onNavigateToSignals: (posture?: string) => void
  onSelectSignal: (signal: SignalItem) => void
  onOpenMetricsGuide: () => void
}

export function CommandCenterView({
  signals,
  sourceFilter,
  onNavigate,
  onNavigateToSignals,
  onSelectSignal,
  onOpenMetricsGuide,
}: CommandCenterViewProps) {
  const [storyWindow, setStoryWindow] = useState<'day' | 'week' | 'month' | 'year'>('month')
  const [referenceTime, setReferenceTime] = useState(0)
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  useEffect(() => {
    const updateReferenceTime = () => setReferenceTime(Date.now())
    updateReferenceTime()
    const timer = window.setInterval(updateReferenceTime, 60_000)
    return () => window.clearInterval(timer)
  }, [])
  const distinctPublishers = new Set(signals.map((s) => s.publisher)).size
  const priorityCount = signals.filter((s) => s.risk === 'High').length
  const storyCountLabel =
    sourceFilter === 'gdelt'
      ? 'GDELT ranked stories'
      : sourceFilter === 'excel'
        ? 'Excel ranked stories'
        : sourceFilter === 'rss'
          ? 'Matched RSS articles'
          : 'Articles across all sources'

  const windowMs: Record<typeof storyWindow, number> = {
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
    year: 365 * 24 * 60 * 60 * 1000,
  }
  const storySignals = signals.filter((signal) => {
    if (!referenceTime) return true
    const publishedAt = new Date(signal.publishedIso).getTime()
    return (
      Number.isFinite(publishedAt) &&
      publishedAt >= referenceTime - windowMs[storyWindow] &&
      publishedAt <= referenceTime
    )
  })
  const allStoryGroups = groupSignals(signals)
  const trendArticlesById = new Map<string, SignalItem[]>()
  for (const group of allStoryGroups) {
    const articles = uniqueStoryArticles(group)
    for (const article of group) trendArticlesById.set(article.id, articles)
  }
  const rawStoryGroups = groupSignals(storySignals)
  const storyGroups = rawStoryGroups
    .map((articles) => uniqueStoryArticles(articles).sort((a, b) => b.score - a.score))
    .filter((articles) => articles.length > 0)
    .sort((a, b) => b[0].score - a[0].score)
  const topStories = storyGroups.slice(0, 3)
  const storyWindowLabel = {
    day: 'daily',
    week: 'weekly',
    month: 'monthly',
    year: 'yearly',
  }[storyWindow]
  const rankedStories = [...storySignals]
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((story) => ({
      story,
      articles: trendArticlesById.get(story.id) ?? [story],
    }))

  const topicMap = new Map<string, number>()
  for (const item of storySignals) {
    if (!item.topic.trim()) continue
    topicMap.set(item.topic, (topicMap.get(item.topic) ?? 0) + 1)
  }
  const topics = [...topicMap.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
  const topicArticles = selectedTopic
    ? storySignals.filter((signal) => signal.topic === selectedTopic)
    : []

  const maxTopicCount = Math.max(1, ...topics.map((t) => t.count))

  return (
    <div className="min-h-full">
      <div className="flex h-16 items-center justify-between gap-3">
        <div>
          <div className="hidden text-[11px] font-extrabold tracking-widest text-[#315efb] uppercase md:block">
            Ebay Global Communications 
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[#172033] md:mt-1 md:text-2xl">
            Command Center
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <Button size="sm" onClick={() => onNavigate('signals')}>
            <span className="hidden sm:inline">Browse all</span>
            <span className="sm:hidden">All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="primary" onClick={() => onNavigate('briefing')}>
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Create briefing</span>
            <span className="sm:hidden">Brief</span>
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-3 gap-2.5">
        <Card
          className="cursor-pointer p-2.5 transition-shadow hover:shadow-[0_8px_24px_rgba(22,34,58,0.10)] md:p-3"
          role="button"
          tabIndex={0}
          onClick={() => onNavigateToSignals()}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') onNavigateToSignals()
          }}
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#64748b]">
            <span>{storyCountLabel}</span>
            <Newspaper className="h-4 w-4 text-[#94a3b8]" />
          </div>
          <div className="mt-1 text-2xl font-bold tracking-tight text-[#172033] tabular-nums md:text-3xl">
            {signals.length}
          </div>
          <div className="mt-0.5 hidden text-xs text-[#64748b] md:block">
            {sourceFilter === 'gdelt'
              ? 'Rows in GDELT ranked export'
              : sourceFilter === 'excel'
                ? 'Rows in Excel ranked export'
                : sourceFilter === 'rss'
                  ? 'Matched entries in RSS export'
                  : 'Combined RSS, GDELT, and Excel records'}
          </div>
        </Card>

        <Card
          className="cursor-pointer p-2.5 transition-shadow hover:shadow-[0_8px_24px_rgba(22,34,58,0.10)] md:p-3"
          role="button"
          tabIndex={0}
          onClick={() => onNavigate('signals')}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') onNavigate('signals')
          }}
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#64748b]">
            <span>High-impact stories</span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onOpenMetricsGuide()
              }}
              className="rounded-md p-0.5 text-[#94a3b8] hover:bg-[#f1f5f9] hover:text-[#315efb] cursor-pointer"
              title="How high-impact stories are counted"
              aria-label="How high-impact stories are counted"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-[#172033] tabular-nums md:text-3xl">
              {priorityCount}
            </span>
            <AlertTriangle className="h-4 w-4 text-[#d97706]" />
          </div>
          <div className="mt-0.5 hidden text-xs text-[#64748b] md:block">
            Impact rating 4–5
          </div>
        </Card>

        <Card
          className="cursor-pointer p-2.5 transition-shadow hover:shadow-[0_8px_24px_rgba(22,34,58,0.10)] md:p-3"
          role="button"
          tabIndex={0}
          onClick={() => onNavigateToSignals()}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') onNavigateToSignals()
          }}
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#64748b]">
            <span>Unique publishers</span>
            <Building2 className="h-4 w-4 text-[#94a3b8]" />
          </div>
          <div className="mt-1 text-2xl font-bold tracking-tight text-[#172033] tabular-nums md:text-3xl">
            {distinctPublishers}
          </div>
          <div className="mt-0.5 hidden text-xs text-[#64748b] md:block">
            Across the active feed
          </div>
        </Card>
      </div>

      <section className="mt-4" aria-label="Top three stories">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-[#172033]">
              Top 3 stories
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">
              Top 3 of {storyGroups.length} stories in the selected {storyWindowLabel} range
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-[#e2e8f0] bg-white p-1">
            <CalendarDays className="ml-1 h-4 w-4 text-[#64748b]" aria-hidden="true" />
            {([
              ['day', 'Daily', 'Day'],
              ['week', 'Weekly', 'Week'],
              ['month', 'Monthly', 'Month'],
              ['year', 'Yearly', 'Year'],
            ] as const).map(([value, label, compactLabel]) => (
              <button
                key={value}
                type="button"
                aria-pressed={storyWindow === value}
                onClick={() => setStoryWindow(value)}
                className={cn(
                  'rounded-md px-1.5 py-1 text-[10px] font-semibold transition-colors sm:px-2 sm:text-[11px]',
                  storyWindow === value
                    ? 'bg-[#315efb] text-white'
                    : 'text-[#64748b] hover:bg-[#f1f5f9]',
                )}
              >
                <span className="sm:hidden">{compactLabel}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {topStories.map((articles, index) => {
            const story = articles[0]
            return (
            <button
              key={story.id}
              type="button"
              onClick={() => onSelectSignal(story)}
              className="group relative flex min-h-40 flex-col overflow-hidden rounded-2xl border border-[#e3e9f4] bg-gradient-to-br from-white to-[#f8faff] p-4 text-left shadow-[0_3px_14px_rgba(22,34,58,0.05)] transition-all hover:-translate-y-0.5 hover:border-[#b8c8ff] hover:shadow-[0_10px_26px_rgba(22,34,58,0.10)]"
            >
              <span
                className={cn(
                  'absolute inset-x-0 top-0 h-1',
                  index === 0 && 'bg-[#315efb]',
                  index === 1 && 'bg-[#0f9f83]',
                  index === 2 && 'bg-[#e2a13b]',
                )}
              />
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold',
                    index === 0 && 'bg-[#eaf0ff] text-[#315efb]',
                    index === 1 && 'bg-[#e8f7f3] text-[#087f6b]',
                    index === 2 && 'bg-[#fff5e5] text-[#b7791f]',
                  )}
                >
                  0{index + 1}
                </span>
                <span className="truncate pt-1 text-right text-[11px] font-semibold text-[#475569]">
                  {story.publisher}
                </span>
              </div>
              <div className="mt-3 line-clamp-3 text-sm font-bold leading-snug text-[#172033] group-hover:text-[#244bd0]">
                {story.title}
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <span className="inline-flex items-center gap-1.5 text-[10px] text-[#64748b]">
                  <Newspaper className="h-3.5 w-3.5" />
                  {articles.length} article{articles.length === 1 ? '' : 's'} in story
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#315efb]">
                  View details
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
            )
          })}
          {topStories.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#dbe4f2] p-3 text-xs text-[#64748b]">
              No stories match this time range and source.
            </div>
          )}
        </div>
      </section>

      {/* Main Panels */}
      <div className="mt-2 grid grid-cols-1 gap-3 lg:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader className="py-2.5">
            <CardTitle>Top-ranked stories</CardTitle>
            <Button size="sm" onClick={() => onNavigate('signals')}>
              View all
              <ArrowRight className="h-3 w-3" />
            </Button>
          </CardHeader>
          <div className="overflow-x-auto">
            <div className="grid min-w-[560px] grid-cols-[minmax(190px,1fr)_72px_140px_100px] items-center gap-3 border-b border-[#e6eaf1] px-4 py-2 text-[10px] font-bold uppercase tracking-wide text-[#64748b]">
              <span>Story</span>
              <span>Sentiment</span>
              <span title="Trend uses grouped article volume as a proxy; historical audience-reach data is unavailable.">
                Reach trajectory
              </span>
              <span>Overall ranking</span>
            </div>
            <div className="divide-y divide-[#e6eaf1] px-4">
              {rankedStories.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#64748b]">
                  No stories match this time range and source.
                </div>
              ) : (
                rankedStories.map(({ story, articles }) => {
                  const sentiment =
                    story.tone === 'Unknown'
                      ? estimateSentiment(story.title, story.desc, story.contentText)
                      : { label: story.tone, score: undefined }
                  const SentimentIcon =
                    sentiment.label === 'Positive'
                      ? Smile
                      : sentiment.label === 'Negative'
                        ? Frown
                        : Meh
                  const trend = getCoverageTrend(articles, referenceTime)
                  const TrendIcon =
                    trend === 'up'
                        ? TrendingUp
                        : trend === 'down'
                          ? TrendingDown
                          : Minus
                  const hasImpactRating = story.impactRating > 0
                  const hasScore = Number.isFinite(story.score) && story.score > 0
                  const statusLabel = hasImpactRating
                    ? story.impactRating >= 4
                      ? 'High'
                      : story.impactRating >= 3
                        ? 'Medium'
                        : 'Low'
                    : hasScore
                      ? story.score >= 60
                        ? 'High'
                        : story.score >= 45
                          ? 'Medium'
                          : 'Low'
                      : story.risk === 'Unknown'
                        ? 'Unranked'
                        : story.risk === 'Opportunity'
                          ? 'Low'
                          : story.risk
                  const statusVariant = hasImpactRating
                    ? story.impactRating >= 4
                      ? 'danger'
                      : story.impactRating >= 3
                        ? 'warning'
                        : 'default'
                    : hasScore
                      ? story.score >= 60
                        ? 'danger'
                        : story.score >= 45
                          ? 'warning'
                          : 'default'
                      : story.risk === 'High'
                        ? 'danger'
                        : story.risk === 'Opportunity'
                          ? 'success'
                          : 'warning'

                  return (
                    <div
                      key={story.id}
                      className="grid min-w-[560px] grid-cols-[minmax(190px,1fr)_72px_140px_100px] items-center gap-3 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSignal(story)}
                        className="group min-w-0 border-l-4 border-[#dbe4f2] pl-2 text-left"
                      >
                        <div className="line-clamp-1 text-[13px] font-semibold text-[#172033] group-hover:text-[#315efb]">
                          {story.title}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[#64748b]">
                          {story.publisher} · {story.date}
                        </div>
                      </button>
                      <span
                        className="inline-flex items-center justify-center text-xs font-medium text-[#475569]"
                        title={
                          sentiment.score === undefined
                            ? `Source sentiment: ${sentiment.label}`
                            : `Estimated sentiment: ${sentiment.label} (${sentiment.score}%)`
                        }
                        role="img"
                        aria-label={`Sentiment: ${sentiment.label}`}
                      >
                        <SentimentIcon
                          className={cn(
                            'h-4 w-4',
                            sentiment.label === 'Positive' && 'text-[#15803d]',
                            sentiment.label === 'Negative' && 'text-[#b91c1c]',
                            sentiment.label === 'Neutral' && 'text-[#a16207]',
                          )}
                        />
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 text-xs font-medium',
                          trend === 'up' && 'text-[#15803d]',
                          trend === 'down' && 'text-[#b91c1c]',
                          (trend === 'steady' || trend === 'unavailable') &&
                            'text-[#94a3b8]',
                        )}
                        title={`Related-article volume proxy: ${trendDescription(trend).toLowerCase()} across consecutive 7-day periods. Current reach score: ${story.reach > 0 ? `${Math.round(story.reach * 100)}%` : 'not provided'}. Historical audience-reach data is unavailable.`}
                        role="img"
                        aria-label={`Reach trajectory proxy: ${trendDescription(trend)}`}
                      >
                        <TrendIcon className="h-4 w-4" />
                      </span>
                      <Badge
                        variant={statusVariant}
                        title={`Overall rank uses ${hasImpactRating ? `impact rating ${story.impactRating}/5` : hasScore ? `article score ${story.score.toFixed(1)}/100` : 'source risk classification'}.`}
                      >
                        {statusLabel}
                      </Badge>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader className="py-2.5">
            <div>
              <CardTitle>Topics in coverage</CardTitle>
              <p className="mt-0.5 text-xs text-[#64748b]">
                Topics derived from the active stories
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 p-4">
            {topics.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#dbe4f2] p-3 text-xs text-[#64748b]">
                No topics in the selected {storyWindowLabel} range.
              </p>
            ) : topics.map((t) => (
                <button
                  key={t.topic}
                  type="button"
                  onClick={() => setSelectedTopic(t.topic)}
                  aria-label={`Show ${t.count} articles for ${t.topic}`}
                  className="w-full space-y-1 rounded-md p-1 text-left transition-colors hover:bg-[#f8faff] focus-visible:outline-2 focus-visible:outline-[#315efb]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#172033]">
                      {t.topic}
                    </span>
                    <span className="text-[#64748b] tabular-nums">
                      {t.count} article{t.count === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f1f5f9]">
                    <div
                      className="h-full rounded-full bg-[#315efb]/80"
                      style={{ width: `${(t.count / maxTopicCount) * 100}%` }}
                    />
                  </div>
                </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={selectedTopic !== null}
        onClose={() => setSelectedTopic(null)}
        title={`${selectedTopic ?? 'Topic'} · ${topicArticles.length} article${topicArticles.length === 1 ? '' : 's'}`}
      >
        {selectedTopic && (
          <div>
            <p className="mb-3 text-xs text-[#64748b]">
              Articles for this topic in the selected {storyWindowLabel} range.
            </p>
            {topicArticles.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#dbe4f2] p-4 text-xs text-[#64748b]">
                No articles match this topic and date range.
              </p>
            ) : (
              <div className="space-y-2">
                {topicArticles.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => {
                      setSelectedTopic(null)
                      onSelectSignal(article)
                    }}
                    className="w-full rounded-lg border border-[#e6eaf1] p-3 text-left transition-colors hover:border-[#b8c8ff] hover:bg-[#f8faff]"
                  >
                    <span className="block text-xs font-semibold text-[#172033]">
                      {article.title}
                    </span>
                    <span className="mt-1 block text-[11px] text-[#64748b]">
                      {article.publisher} · {article.date}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
