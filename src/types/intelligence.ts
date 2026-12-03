export type NavView = 'overview' | 'signals' | 'briefing' | 'tracking'

export type SignalGroup =
  | 'Defined Watchlist'
  | 'Adjacent Developments'
  | 'Expected Signals'

export type SourceType = 'News' | 'Blog' | 'Public statement'

export type Sentiment = 'Positive' | 'Negative' | 'Neutral' | 'Unknown'

export type RiskLevel = 'High' | 'Medium' | 'Opportunity' | 'Unknown'

export type Posture =
  | 'Investigate'
  | 'Engage'
  | 'Respond'
  | 'Amplify'
  | 'Monitor'
  | 'Not provided'

export type Urgency = 'Act Now' | 'Time Sensitive' | 'Routine'
export type Actor = 'Executives' | 'Comms Team'
export type SignalSourceFilter = 'all' | 'rss' | 'gdelt' | 'excel'

export interface SignalItem {
  id: string
  signalGroup: SignalGroup
  source: SourceType
  sourcePlatform: string
  sourceChannel: 'GDELT ranked export' | 'Excel ranked export' | 'RSS feed' | 'Live RSS feed'
  language: string
  ebayQuote: string
  ebayProminence: string
  independentOwners: number
  storyKey: string
  publisher: string
  publisherUrl?: string
  date: string
  ageDays: number
  publishedDate: string
  publishedIso: string
  title: string
  desc: string
  summaryIsInferred?: boolean
  imageUrl?: string
  contentText?: string | null
  tone: Sentiment
  risk: RiskLevel
  topic: string
  score: number
  rank: number
  sourceTypeLabel: string
  flag: string
  relevance: number
  credibility: number
  reach: number
  scope: number
  impact: number
  impactRating: number
  articlesInStory: number
  outletsInStory: number
  relevanceBasis: string
  impactBasis: string
  scopeBasis: string
  audience: string
  posture: Posture
  urgency: Urgency
  actor: Actor
  link: string
  matchCount: number
  matchedKeywords: string[]
}

export interface RssFeedEntry {
  id: string
  title: string
  subtitle: string | null
  link: string
  source_platform: string
  syndicated_sources?: string[]
  published_iso: string
  published_raw?: string
  updated_iso?: string
  summary_text?: string | null
  content_text?: string | null
  story_text?: string | null
  image_url?: string | null
  media?: Array<{ url?: string; href?: string }>
  signal_score?: {
    score?: number
    rank?: number
    flag?: string | null
    cluster_id?: string
    on_dashboard?: boolean
    relevance?: number
    impact?: number
    reach?: number
    credibility?: number
    scope?: number
    impact_rating?: number
    base_score?: number
    recency_mult?: number
    age_hours?: number
    source_tier?: number
    relevance_basis?: string
    impact_basis?: string
    scope_basis?: string
    audience?: string
  }
  keyword_match?: {
    matched_keywords?: string[]
    match_count?: number
    locations?: string[]
    snippets?: string[]
  }
  raw_fields?: {
    source?: {
      href?: string
      title?: string
    }
    google_news_redirect?: string
  }
}

export interface RssFeedResponse {
  status: string
  generated_at: string
  operation_mode?: string
  sources_queried: string[]
  source_breakdown: Record<string, number>
  deduplicated_count: number
  keywords_applied: string[]
  date_window: {
    from_date: string
    to_date: string
  }
  metrics: {
    all_entries_count: number
    matched_entries_count: number
    match_ratio_percent: number
    matched_by_source?: Record<string, number>
    fetch_latency_ms?: number
    parse_latency_ms?: number
    total_latency_ms?: number
  }
  metadata?: {
    title?: string
    description?: string
    updated_iso?: string
  }
  matched_entries: RssFeedEntry[]
}

export type ActionStatus =
  | 'In review'
  | 'Pending'
  | 'Draft ready'
  | 'Monitoring'
  | 'Done'

export interface ActionItem {
  id: string
  title: string
  signal: string
  team: string
  due: string
  status: ActionStatus
}

export type ResponseScenario =
  | 'Customer delivery concern'
  | 'Seller policy question'
  | 'Positive brand opportunity'
  | 'Product safety & compliance'
