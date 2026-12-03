import rankedNews from './rankedNews.json'
import excelRanking from './excelRanking.json'
import type { ActionItem, ResponseScenario, SignalItem } from '../types/intelligence'

export const INITIAL_ACTIONS: ActionItem[] = []

export const SCENARIO_TEMPLATES: Record<ResponseScenario, string> = {
  'Product safety & compliance':
    'eBay is committed to protecting our marketplace community. We regularly review our policies, engage with regulators, and require sellers to comply with all applicable safety laws and standards.',
  'Customer delivery concern':
    'Thank you for sharing your feedback on the delivery experience. We understand how important clear and reliable shipping updates are for buyers and sellers.',
  'Seller policy question':
    'We want our seller community to have clear, actionable guidance on marketplace policies and tools, including our Authenticity Guarantee and AI listing capabilities.',
  'Positive brand opportunity':
    'We are proud to see buyers and collectors connecting around recommerce, authenticated luxury, and unique finds across eBay.',
}

type RankedRow = Record<string, string>

function topicFor(row: RankedRow): string {
  return row.Impact_basis ?? row['Impact basis'] ?? 'General coverage'
}

function toneFor(row: RankedRow): 'Positive' | 'Negative' | 'Neutral' | 'Unknown' {
  const raw = row.Tone ?? row.Sentiment ?? ''
  const normalized = raw.toLowerCase()
  if (normalized.includes('positive')) return 'Positive'
  if (normalized.includes('negative')) return 'Negative'
  if (normalized.includes('neutral')) return 'Neutral'
  return 'Unknown'
}

function publishedIso(raw: string): string {
  if (!raw) return new Date().toISOString()
  const gdeltDate = /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}:\d{2})$/.exec(raw)
  if (gdeltDate) {
    const [, month, day, year, time] = gdeltDate
    const [hour, minute] = time.split(':')
    const date = new Date(
      `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${hour.padStart(2, '0')}:${minute}:00Z`,
    )
    if (!Number.isNaN(date.getTime())) return date.toISOString()
  }
  const normalized = raw.replace(' ', 'T') + (raw.includes('T') ? '' : 'Z')
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
}

function rankedSummary(row: RankedRow): { text: string; inferred: boolean } {
  const sourceSummary = row.Summary?.trim() || row.Description?.trim()
  if (sourceSummary) return { text: sourceSummary, inferred: false }

  const headline = row.Headline?.trim() ?? ''
  return { text: headline, inferred: Boolean(headline) }
}

function publisherUrlFor(link: string): string | undefined {
  try {
    return link ? new URL(link).origin : undefined
  } catch {
    return undefined
  }
}

export const SAMPLE_SIGNALS: SignalItem[] = (rankedNews as RankedRow[]).map((row, index) => {
  const topic = topicFor(row)
  const tone = toneFor(row)
  const impact = Number(row.Impact ?? 0)
  const impactRating = Number(row.Impact_rating_1_5 ?? row['Impact rating (1-5)'] ?? 0)
  const rank = Number(row.Rank ?? index + 1)
  const score = Number(row.Score ?? row.Base_0_100 ?? row['Base (0-100)'] ?? 48)
  const risk =
    impactRating >= 4
      ? 'High'
      : impactRating >= 3
        ? 'Medium'
        : 'Opportunity'
  const posture: 'Investigate' | 'Engage' | 'Respond' | 'Amplify' | 'Monitor' | 'Not provided' =
    impactRating >= 5
      ? 'Respond'
      : impactRating >= 4
        ? 'Engage'
        : impactRating >= 3
          ? 'Investigate'
          : 'Monitor'
  const urgency =
    impactRating >= 5 ? 'Act Now' : impactRating >= 3 ? 'Time Sensitive' : 'Routine'
  const actor =
    /executive|investor|regulator/i.test(row.Audience ?? '') ? 'Executives' : 'Comms Team'
  const iso = publishedIso(row.Published_UTC ?? row['Published (UTC)'] ?? '')
  const summary = rankedSummary(row)

  return {
    id: `gdelt:${row.Story || rank}`,
    signalGroup: risk === 'Opportunity' ? 'Adjacent Developments' : risk === 'High' ? 'Defined Watchlist' : 'Expected Signals',
    source: 'News',
    sourcePlatform: row.Source ?? 'GDELT ranked export',
    publisher: row.Source ?? 'Unknown source',
    publisherUrl: publisherUrlFor(row.Link ?? ''),
    sourceChannel: 'GDELT ranked export',
    language: row.Language ?? row.language ?? 'Unknown',
    ebayQuote: row['eBay quote'] ?? row['eBay Quote'] ?? '',
    ebayProminence: row['eBay prominence'] ?? row['eBay Prominence'] ?? '',
    independentOwners: Number(row.Independent_owners ?? 1),
    storyKey: row.Story_key ?? '',
    date: row.Published_UTC ? `${row.Published_UTC} UTC` : 'Published date unavailable',
    ageDays: Math.floor(Number(row.Age_h ?? row['Age (h)'] ?? 0) / 24),
    publishedDate: row.Published_UTC ?? row['Published (UTC)'] ?? 'Date unavailable',
    publishedIso: iso,
    title: row.Headline ?? 'Untitled article',
    desc: summary.text,
    summaryIsInferred: summary.inferred,
    tone,
    risk,
    topic,
    score,
    rank,
    sourceTypeLabel: row.Source_type ?? row['Source type'] ?? 'Unclassified',
    flag: row.Flag || '',
    relevance: Number(row.Relevance ?? 0),
    credibility: Number(row.Credibility ?? 0),
    reach: Number(row.Reach ?? 0),
    scope: Number(row.Scope ?? 0),
    impact,
    impactRating,
    articlesInStory: Number(row.Articles_in_story ?? row['Articles in story'] ?? 1),
    outletsInStory: Number(row.Outlets_in_story ?? row['Outlets in story'] ?? 1),
    relevanceBasis: row.Relevance_basis ?? row['Relevance basis'] ?? '',
    impactBasis: row.Impact_basis ?? row['Impact basis'] ?? '',
    scopeBasis: row.Scope_basis ?? row['Scope basis'] ?? '',
    audience: row.Audience || 'General public',
    posture,
    urgency,
    actor,
    link: row.Link ?? '',
    matchCount: Number(row['Articles in story'] ?? 1),
    matchedKeywords: ['ebay'],
  }
})

export const EXCEL_SIGNALS: SignalItem[] = (excelRanking as unknown as RankedRow[]).map((row, index) => {
  const impactRating = Number(row['Impact rating (1-5)'] ?? 0)
  const rank = Number(row.Rank ?? index + 1)
  const tone = toneFor(row)
  const summary = rankedSummary(row)

  return {
    id: `excel:${row.Story || rank}`,
    signalGroup:
      impactRating >= 4
        ? 'Defined Watchlist'
        : impactRating >= 3
          ? 'Expected Signals'
          : 'Adjacent Developments',
    source: 'News',
    sourcePlatform: row.Source ?? 'Excel ranking export',
    publisher: row.Source ?? 'Unknown source',
    publisherUrl: publisherUrlFor(row.Link ?? ''),
    sourceChannel: 'Excel ranked export',
    language: 'eng',
    ebayQuote: '',
    ebayProminence: row['Relevance basis'] ?? '',
    independentOwners: 1,
    storyKey: row.Story || `excel-${rank}`,
    date: row['Published (UTC)'] ? `${row['Published (UTC)']} UTC` : 'Published date unavailable',
    ageDays: Math.floor(Number(row['Age (h)'] ?? 0) / 24),
    publishedDate: row['Published (UTC)'] ?? 'Date unavailable',
    publishedIso: publishedIso(row['Published (UTC)'] ?? ''),
    title: row.Headline ?? 'Untitled article',
    desc: summary.text,
    summaryIsInferred: summary.inferred,
    tone,
    risk: impactRating >= 4 ? 'High' : impactRating >= 3 ? 'Medium' : 'Opportunity',
    topic: row['Impact basis'] ?? 'General coverage',
    score: Number(row.Score ?? row['Base (0-100)'] ?? 0),
    rank,
    sourceTypeLabel: row['Source type'] ?? 'Unclassified',
    flag: row.Flag ?? '',
    relevance: Number(row.Relevance ?? 0),
    credibility: Number(row.Credibility ?? 0),
    reach: Number(row.Reach ?? 0),
    scope: Number(row.Scope ?? 0),
    impact: Number(row.Impact ?? 0),
    impactRating,
    articlesInStory: Number(row['Articles in story'] ?? 1),
    outletsInStory: Number(row['Outlets in story'] ?? 1),
    relevanceBasis: row['Relevance basis'] ?? '',
    impactBasis: row['Impact basis'] ?? '',
    scopeBasis: row['Scope basis'] ?? '',
    audience: row.Audience ?? '',
    posture: impactRating >= 5 ? 'Respond' : impactRating >= 4 ? 'Engage' : impactRating >= 3 ? 'Investigate' : 'Monitor',
    urgency: impactRating >= 5 ? 'Act Now' : impactRating >= 3 ? 'Time Sensitive' : 'Routine',
    actor: /executive|investor|regulator/i.test(row.Audience ?? '') ? 'Executives' : 'Comms Team',
    link: row.Link ?? '',
    matchCount: Number(row['Articles in story'] ?? 1),
    matchedKeywords: ['ebay'],
  }
})
