import type { SignalItem } from '../types/intelligence'

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'for',
  'from',
  'in',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
])

function headlineTokens(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter((token) => !STOP_WORDS.has(token)) ?? [],
  )
}

function headlinesAreSimilar(first: SignalItem, second: SignalItem): boolean {
  const firstTokens = headlineTokens(first.title)
  const secondTokens = headlineTokens(second.title)
  if (firstTokens.size === 0 || secondTokens.size === 0) return false

  let intersection = 0
  for (const token of firstTokens) {
    if (secondTokens.has(token)) intersection += 1
  }
  const union = firstTokens.size + secondTokens.size - intersection
  return union > 0 && intersection / union >= 0.3
}

function shareCluster(first: SignalItem, second: SignalItem): boolean {
  return Boolean(
    first.storyKey &&
      second.storyKey &&
      first.sourceChannel === second.sourceChannel &&
      first.storyKey === second.storyKey,
  )
}

function articleIdentity(signal: SignalItem): string {
  try {
    const url = new URL(signal.link)
    return `${url.origin}${url.pathname.replace(/\/$/, '')}`.toLowerCase()
  } catch {
    return `${signal.publisher.toLowerCase()}|${headlineTokens(signal.title).size ? [...headlineTokens(signal.title)].sort().join(' ') : signal.title.toLowerCase()}`
  }
}

export function uniqueStoryArticles(signals: SignalItem[]): SignalItem[] {
  const seen = new Set<string>()
  return signals.filter((signal) => {
    const identity = articleIdentity(signal)
    if (seen.has(identity)) return false
    seen.add(identity)
    return true
  })
}

export function groupSignals(signals: SignalItem[]): SignalItem[][] {
  const parents = signals.map((_, index) => index)
  const find = (index: number): number => {
    if (parents[index] !== index) parents[index] = find(parents[index])
    return parents[index]
  }
  const union = (first: number, second: number) => {
    const firstRoot = find(first)
    const secondRoot = find(second)
    if (firstRoot !== secondRoot) parents[secondRoot] = firstRoot
  }

  for (let first = 0; first < signals.length; first += 1) {
    for (let second = first + 1; second < signals.length; second += 1) {
      if (
        shareCluster(signals[first], signals[second]) ||
        headlinesAreSimilar(signals[first], signals[second])
      ) {
        union(first, second)
      }
    }
  }

  const groups = new Map<number, SignalItem[]>()
  signals.forEach((signal, index) => {
    const root = find(index)
    const group = groups.get(root) ?? []
    group.push(signal)
    groups.set(root, group)
  })

  return [...groups.values()]
}

export function findRelatedSignals(
  signal: SignalItem,
  signals: SignalItem[],
): SignalItem[] {
  const group = groupSignals(signals).find((items) =>
    items.some((item) => item.id === signal.id),
  )
  return group
    ? uniqueStoryArticles(group).filter((item) => item.id !== signal.id)
    : []
}
