export type SentimentLabel = 'Positive' | 'Neutral' | 'Negative'

export interface SentimentEstimate {
  score: number
  label: SentimentLabel
}

const POSITIVE_TERMS = new Set([
  'benefit',
  'benefits',
  'best',
  'better',
  'boost',
  'growth',
  'gain',
  'gains',
  'good',
  'great',
  'improve',
  'improved',
  'improves',
  'increase',
  'increased',
  'increases',
  'opportunity',
  'outperform',
  'outperformed',
  'popular',
  'profit',
  'profits',
  'record',
  'rise',
  'rises',
  'rising',
  'strong',
  'success',
  'successful',
  'surge',
  'surges',
  'win',
  'wins',
])

const NEGATIVE_TERMS = new Set([
  'bad',
  'ban',
  'banned',
  'bans',
  'breach',
  'concern',
  'concerns',
  'crisis',
  'damage',
  'danger',
  'dangerous',
  'decline',
  'declined',
  'declines',
  'drop',
  'dropped',
  'drops',
  'fail',
  'failed',
  'failure',
  'fraud',
  'harm',
  'harmful',
  'harass',
  'harassed',
  'harassment',
  'lawsuit',
  'loss',
  'losses',
  'negative',
  'poor',
  'pressure',
  'risk',
  'risks',
  'risky',
  'scam',
  'sue',
  'sued',
  'sues',
  'threat',
  'threats',
  'unsafe',
  'warn',
  'warned',
  'warning',
  'warns',
  'weak',
  'weaker',
])

const NEGATIONS = new Set(['cannot', 'hardly', 'never', 'no', 'not', 'without'])

export function estimateSentiment(
  title: string,
  summary: string,
  contentText?: string | null,
): SentimentEstimate {
  const distinctSummary = summary.trim() === title.trim() ? '' : summary
  const text = `${title} ${distinctSummary} ${(contentText ?? '').slice(0, 1600)}`
  const words = text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? []
  let positive = 0
  let negative = 0

  words.forEach((word, index) => {
    let polarity = POSITIVE_TERMS.has(word) ? 1 : NEGATIVE_TERMS.has(word) ? -1 : 0
    if (polarity === 0) return

    const precedingWords = words.slice(Math.max(0, index - 3), index)
    if (precedingWords.some((precedingWord) => NEGATIONS.has(precedingWord))) {
      polarity *= -1
    }

    if (polarity > 0) positive += polarity
    else negative -= polarity
  })

  // The neutral prior keeps a single matching word from forcing an extreme score.
  const score = Math.round(50 + (50 * (positive - negative)) / (positive + negative + 2))
  const label = score <= 42 ? 'Negative' : score >= 58 ? 'Positive' : 'Neutral'

  return { score, label }
}
