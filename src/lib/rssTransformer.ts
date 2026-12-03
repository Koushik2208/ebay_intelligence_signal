import type {
  Actor,
  Posture,
  RiskLevel,
  RssFeedEntry,
  RssFeedResponse,
  SignalGroup,
  SignalItem,
  Urgency,
} from '../types/intelligence'

function cleanTitle(rawTitle: string, publisher?: string): string {
  if (!publisher) return rawTitle.trim()
  const suffix = ` - ${publisher}`
  if (rawTitle.endsWith(suffix)) {
    return rawTitle.slice(0, -suffix.length).trim()
  }
  const idx = rawTitle.lastIndexOf(' - ')
  if (idx > 20) {
    return rawTitle.slice(0, idx).trim()
  }
  return rawTitle.trim()
}

function classifyRiskAndPosture(): { risk: RiskLevel; posture: Posture; group: SignalGroup } {
  return {
    risk: 'Unknown',
    posture: 'Not provided',
    group: 'Expected Signals',
  }
}

function formatDates(iso: string, referenceIso: string) {
  const pub = new Date(iso)
  const ref = new Date(referenceIso)
  const diffMs = Math.max(0, ref.getTime() - pub.getTime())
  const ageDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  const timeStr = pub.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  })
  const publishedDate = pub.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })

  let dateLabel = `${publishedDate} · ${timeStr} UTC`
  if (ageDays === 0) dateLabel = `Today · ${timeStr} UTC`
  else if (ageDays === 1) dateLabel = `Yesterday · ${timeStr} UTC`

  return { ageDays, dateLabel, publishedDate }
}

export function transformRssFeed(
  feed: RssFeedResponse,
  sourceChannel: 'RSS feed' | 'Live RSS feed' = 'RSS feed',
): SignalItem[] {
  const referenceIso = feed.generated_at || new Date().toISOString()

  const items = feed.matched_entries.map((entry: RssFeedEntry, idx) => {
    const publisher =
      entry.raw_fields?.source?.title?.replace(/^www\./, '') ||
      entry.source_platform
    const title = cleanTitle(entry.title, entry.raw_fields?.source?.title)
    const signalScore = entry.signal_score
    const topic = signalScore?.impact_basis || 'General coverage'
    const tone: 'Unknown' = 'Unknown'
    const { risk, posture, group } = classifyRiskAndPosture()
    const { ageDays, dateLabel, publishedDate } = formatDates(
      entry.published_iso,
      referenceIso,
    )

    const matchCount = entry.keyword_match?.match_count ?? 1
    const score = signalScore?.score ?? 0
    const rank = signalScore?.rank ?? idx + 1
    const urgency: Urgency =
      (signalScore?.impact_rating ?? 0) >= 5
        ? 'Act Now'
        : (signalScore?.impact_rating ?? 0) >= 3
          ? 'Time Sensitive'
          : 'Routine'
    const actor: Actor = signalScore?.audience?.toLowerCase().includes('executive')
      ? 'Executives'
      : 'Comms Team'

    const rawDesc =
      entry.subtitle?.trim() ||
      entry.summary_text?.trim() ||
      'Article matched eBay monitoring keywords in federated RSS feed.'

    return {
      id: `rss:${entry.id}`,
      signalGroup: group,
      source: 'News' as const,
      sourcePlatform: entry.source_platform,
      publisher,
      publisherUrl: entry.raw_fields?.source?.href,
      sourceChannel,
      language: 'Unknown',
      ebayQuote: '',
      ebayProminence: '',
      independentOwners: Number(entry.syndicated_sources?.length ?? 1),
      storyKey: signalScore?.cluster_id || entry.id,
      date: dateLabel,
      ageDays,
      publishedDate,
      publishedIso: entry.published_iso,
      title,
      desc: rawDesc,
      imageUrl:
        entry.image_url ||
        entry.media?.find((media) => media.url || media.href)?.url ||
        entry.media?.find((media) => media.href)?.href,
      contentText: entry.content_text ?? null,
      tone,
      risk,
      topic,
      score,
      rank,
      sourceTypeLabel: 'RSS feed',
      flag: '',
      relevance: signalScore?.relevance ?? 0,
      credibility: signalScore?.credibility ?? 0,
      reach: signalScore?.reach ?? 0,
      scope: signalScore?.scope ?? 0,
      impact: signalScore?.impact ?? 0,
      impactRating: signalScore?.impact_rating ?? 0,
      articlesInStory: 1,
      outletsInStory: entry.syndicated_sources?.length ?? 1,
      relevanceBasis: signalScore?.relevance_basis || 'RSS keyword match',
      impactBasis: signalScore?.impact_basis || 'Not supplied by RSS feed',
      scopeBasis: signalScore?.scope_basis || 'Not supplied by RSS feed',
      audience: signalScore?.audience || 'General public',
      posture,
      urgency,
      actor,
      link: entry.link,
      matchCount,
      matchedKeywords: entry.keyword_match?.matched_keywords ?? ['ebay'],
    }
  })

  return items
    .sort((a, b) => b.score - a.score || a.ageDays - b.ageDays)
    .map((item, i) => ({ ...item, rank: i + 1 }))
}
