import { useState } from 'react'
import { Check, Copy, Plus } from 'lucide-react'
import { copyToClipboard } from '../../lib/utils'
import type { SignalItem } from '../../types/intelligence'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Drawer } from '../ui/Drawer'

interface SignalDetailDrawerProps {
  signal: SignalItem | null
  relatedSignals: SignalItem[]
  isPinned: boolean
  onClose: () => void
  onTogglePin: (id: string) => void
  onSelectRelated: (signal: SignalItem) => void
  onToast: (msg: string) => void
}

export function SignalDetailDrawer({
  signal,
  relatedSignals,
  isPinned,
  onClose,
  onTogglePin,
  onSelectRelated,
  onToast,
}: SignalDetailDrawerProps) {
  const [responseFormat, setResponseFormat] = useState('statement')
  const storyOutletCount = signal
    ? new Set([signal, ...relatedSignals].map((item) => item.publisher)).size
    : 0

  const responseText = () => {
    if (!signal) return
    const topic = signal.topic.toLowerCase()
    if (responseFormat === 'talking-points') {
      return [
        `Coverage: ${signal.title}`,
        `Why it matters: ${signal.impactBasis || signal.relevanceBasis || 'Review the story and its relevance to eBay.'}`,
        `Audience: ${signal.audience}`,
        'Next step: Validate the article and relevant facts with the appropriate subject-matter team before responding.',
      ].join('\n')
    }
    if (responseFormat === 'social') {
      return `We’re aware of coverage regarding ${topic}. We’re reviewing the details and will share verified information through the appropriate channels if needed.`
    }
    return signal.tone === 'Negative'
        ? `We are reviewing the coverage about ${topic} and validating the details with the appropriate teams. We will share verified information through the relevant communications channels.`
        : signal.tone === 'Positive'
          ? `We appreciate the coverage of ${topic} and will continue to share verified information about our marketplace and community.`
          : `We are monitoring the coverage about ${topic} and checking the details to ensure any response is accurate and useful.`
  }

  const handleCopyResponse = async () => {
    const text = responseText()
    if (!text) return
    await copyToClipboard(text)
    onToast('Draft copied. Verify and approve before external use.')
  }

  return (
    <Drawer
      open={Boolean(signal)}
      onClose={onClose}
      eyebrow="Intelligence Signal · Ranked Data"
      title={signal?.title ?? ''}
      footer={
        signal && (
          <>
            <Button onClick={onClose}>Close</Button>
            <Button onClick={handleCopyResponse}>
              <Copy className="h-3.5 w-3.5" />
              Copy response draft
            </Button>
            <Button
              variant="primary"
              onClick={() => onTogglePin(signal.id)}
            >
              {isPinned ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Pinned to briefing
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  Pin to briefing
                </>
              )}
            </Button>
          </>
        )
      }
    >
      {signal && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge>{signal.publisher}</Badge>
            <Badge>{signal.publishedDate}</Badge>
            <Badge>{signal.sourceChannel}</Badge>
            {signal.language !== 'Unknown' && <Badge>{signal.language}</Badge>}
            {signal.tone !== 'Unknown' && (
              <Badge
                variant={
                  signal.tone === 'Positive'
                    ? 'success'
                    : signal.tone === 'Negative'
                      ? 'danger'
                      : 'default'
                }
              >
                {signal.tone === 'Positive'
                  ? '↑ Positive sentiment'
                  : signal.tone === 'Negative'
                    ? '↓ Negative sentiment'
                    : '• Neutral sentiment'}
              </Badge>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wide text-[#172033] uppercase">
              Article summary
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              {signal.desc}
            </p>
          </div>

          {relatedSignals.length > 0 && (
            <section aria-label="Related coverage">
              <h3 className="text-xs font-bold tracking-wide text-[#172033] uppercase">
                Related coverage · {relatedSignals.length} other article
                {relatedSignals.length === 1 ? '' : 's'}
              </h3>
              <div className="mt-2 space-y-2">
                {relatedSignals.map((related) => (
                  <button
                    key={related.id}
                    type="button"
                    onClick={() => onSelectRelated(related)}
                    className="w-full rounded-lg border border-[#e6eaf1] p-3 text-left transition-colors hover:border-[#b8c8ff] hover:bg-[#f8faff]"
                  >
                    <span className="block text-xs font-semibold text-[#172033]">
                      {related.title}
                    </span>
                    <span className="mt-1 block text-[11px] text-[#64748b]">
                      {related.publisher} · {related.publishedDate}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div>
            <h3 className="text-xs font-bold tracking-wide text-[#172033] uppercase">
              Intelligence assessment
            </h3>
            <div
              className={`mt-2.5 grid ${
                signal.tone === 'Unknown' ? 'grid-cols-1' : 'grid-cols-2'
              } gap-2.5`}
            >
              <div className="rounded-xl border border-[#e6eaf1] bg-[#f8fafc] p-3">
                <div className="text-[11px] text-[#64748b]">Impact rating</div>
                <div className="mt-1 text-lg font-bold text-[#172033]">
                  {signal.impactRating > 0 ? `${signal.impactRating} / 5` : 'Not provided'}
                </div>
              </div>
              {signal.tone !== 'Unknown' && (
                <div
                  className={`rounded-xl border p-3 ${
                    signal.tone === 'Positive'
                      ? 'border-[#bbf7d0] bg-[#f0fdf4]'
                      : signal.tone === 'Negative'
                        ? 'border-[#fecaca] bg-[#fef2f2]'
                        : 'border-[#e6eaf1] bg-[#f8fafc]'
                  }`}
                >
                  <div className="text-[11px] text-[#64748b]">Sentiment</div>
                  <div
                    className={`mt-1 text-sm font-bold ${
                      signal.tone === 'Positive'
                        ? 'text-[#15803d]'
                        : signal.tone === 'Negative'
                          ? 'text-[#b91c1c]'
                          : 'text-[#475569]'
                    }`}
                  >
                    {signal.tone === 'Positive'
                      ? '↑ Positive'
                      : signal.tone === 'Negative'
                        ? '↓ Negative'
                        : '• Neutral'}
                  </div>
                </div>
              )}
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-[#e6eaf1] p-3 text-xs">
              <dt className="text-[#64748b]">Relevance</dt>
              <dd className="text-right font-semibold text-[#172033]">
                {signal.relevance > 0 ? `${Math.round(signal.relevance * 100)}%` : 'Not provided'}
              </dd>
              <dt className="text-[#64748b]">Source credibility</dt>
              <dd className="text-right font-semibold text-[#172033]">
                {signal.credibility > 0 ? `${Math.round(signal.credibility * 100)}%` : 'Not provided'}
              </dd>
              <dt className="text-[#64748b]">Reach</dt>
              <dd className="text-right font-semibold text-[#172033]">
                {signal.reach > 0 ? `${Math.round(signal.reach * 100)}%` : 'Not provided'}
              </dd>
              <dt className="text-[#64748b]">Scope</dt>
              <dd className="text-right font-semibold text-[#172033]">
                {signal.scope > 0 ? `${Math.round(signal.scope * 100)}%` : 'Not provided'}
              </dd>
              <dt className="text-[#64748b]">Impact score</dt>
              <dd className="text-right font-semibold text-[#172033]">
                {signal.impact > 0 ? `${Math.round(signal.impact * 100)}%` : 'Not provided'}
              </dd>
              <dt className="text-[#64748b]">Articles in story</dt>
              <dd className="text-right font-semibold text-[#172033]">{relatedSignals.length + 1}</dd>
              <dt className="text-[#64748b]">Outlets in story</dt>
              <dd className="text-right font-semibold text-[#172033]">{storyOutletCount}</dd>
              <dt className="text-[#64748b]">Source type</dt>
              <dd className="text-right font-semibold text-[#172033]">{signal.sourceTypeLabel}</dd>
              <dt className="text-[#64748b]">Source channel</dt>
              <dd className="text-right font-semibold text-[#172033]">{signal.sourceChannel}</dd>
              <dt className="text-[#64748b]">Independent owners</dt>
              <dd className="text-right font-semibold text-[#172033]">{signal.independentOwners}</dd>
              <dt className="text-[#64748b]">Story cluster key</dt>
              <dd className="break-all text-right font-semibold text-[#172033]">{signal.storyKey || 'Not provided'}</dd>
              {signal.language !== 'Unknown' && (
                <>
                  <dt className="text-[#64748b]">Language</dt>
                  <dd className="text-right font-semibold text-[#172033]">{signal.language}</dd>
                </>
              )}
              <dt className="text-[#64748b]">Audience</dt>
              <dd className="text-right font-semibold text-[#172033]">{signal.audience}</dd>
            </dl>
          </div>

            {(signal.ebayQuote || signal.ebayProminence) && (
              <div className="rounded-xl border border-[#e6eaf1] p-4">
                <h3 className="text-xs font-bold tracking-wide text-[#172033] uppercase">
                  eBay-specific metadata
                </h3>
                {signal.ebayQuote ? (
                  <blockquote className="mt-2 border-l-2 border-[#315efb] pl-3 text-xs text-[#475569]">
                    “{signal.ebayQuote}”
                  </blockquote>
                ) : (
                  <p className="mt-2 text-xs text-[#64748b]">No eBay quotation was captured.</p>
                )}
                {signal.ebayProminence && (
                  <p className="mt-2 text-xs text-[#64748b]">
                    <strong className="text-[#172033]">eBay prominence:</strong> {signal.ebayProminence}
                  </p>
                )}
              </div>
            )}

          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-xs leading-relaxed text-[#475569]">
            <p><strong className="text-[#172033]">Relevance basis:</strong> {signal.relevanceBasis || 'Not provided by this source.'}</p>
            <p className="mt-2"><strong className="text-[#172033]">Impact basis:</strong> {signal.impactBasis || 'Not provided by this source.'}</p>
            <p className="mt-2"><strong className="text-[#172033]">Scope basis:</strong> {signal.scopeBasis || 'Not provided by this source.'}</p>
            <p className="mt-2 text-[11px] text-[#64748b]">
              Sentiment and impact labels are shown only when supplied by the data source.
            </p>
          </div>

          <div>
            <label htmlFor="response-format" className="text-xs font-bold tracking-wide text-[#172033] uppercase">
              Response draft format
            </label>
            <select
              id="response-format"
              value={responseFormat}
              onChange={(event) => setResponseFormat(event.target.value)}
              className="mt-2 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-xs text-[#172033]"
            >
              <option value="statement">Reactive statement</option>
              <option value="talking-points">Internal talking points</option>
              <option value="social">Social response</option>
            </select>
            <p className="mt-2 whitespace-pre-wrap rounded-xl border border-[#e6eaf1] bg-[#f8fafc] p-3 text-xs leading-relaxed text-[#475569]">
              {responseText()}
            </p>
          </div>

          {signal.link ? (
            <a
              href={signal.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-xs font-semibold text-[#315efb] hover:underline"
            >
              Open original article
            </a>
          ) : (
            <p className="text-xs text-[#94a3b8]">No original article link was provided.</p>
          )}
        </div>
      )}
    </Drawer>
  )
}
