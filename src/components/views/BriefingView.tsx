import { useState } from 'react'
import { Copy, Download, Sparkles, Trash2 } from 'lucide-react'
import { copyToClipboard, downloadFile } from '../../lib/utils'
import type { SignalItem } from '../../types/intelligence'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'

interface BriefingViewProps {
  signals: SignalItem[]
  pinnedIds: string[]
  onTogglePin: (id: string) => void
  onClearPinned: () => void
  onToast: (msg: string) => void
}

export function BriefingView({
  signals,
  pinnedIds,
  onTogglePin,
  onClearPinned,
  onToast,
}: BriefingViewProps) {
  const pinnedSignals = signals.filter((s) => pinnedIds.includes(s.id))
  const [generatedAt, setGeneratedAt] = useState<string | null>(null)
  const [emailPreviewOpen, setEmailPreviewOpen] = useState(false)
  const [emailPreviewTime, setEmailPreviewTime] = useState('')
  const [deliveryStatus, setDeliveryStatus] = useState<'Draft' | 'Prepared'>('Draft')

  const emailDigest = [
    'eBay Global Communications — Daily Intelligence Briefing',
    `Prepared: ${emailPreviewTime || 'Preview not opened yet'}`,
    '',
    'SELECTED INTELLIGENCE',
    ...pinnedSignals.map(
      (item) => `• ${item.title} — ${item.publisher} (${item.publishedDate}). ${item.desc}`,
    ),
    '',
    'Internal briefing only. Validate facts and obtain approval before distribution.',
  ].join('\n')

  const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (char) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }
      return entities[char]
    })

  const handleGenerateBrief = () => {
    if (pinnedSignals.length === 0) {
      onToast('Pin at least one article from All Intelligence Signals first.')
      return
    }
    setGeneratedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    onToast('Briefing preview updated from your selected articles.')
  }

  const handleToggleEmailPreview = () => {
    if (!emailPreviewOpen) setEmailPreviewTime(new Date().toLocaleString())
    setEmailPreviewOpen(!emailPreviewOpen)
  }

  const handleDownloadBrief = () => {
    const lines = [
      '<h1>eBay Global Communications — Executive Briefing</h1>',
      `<p>Generated: ${generatedAt ?? 'Attached export edition'}</p>`,
      '<h2>Selected Intelligence</h2>',
      pinnedSignals.length > 0
        ? `<ul>${pinnedSignals
            .map(
              (d) =>
                `<li><strong>${escapeHtml(d.title)}</strong> — ${escapeHtml(d.publisher)} (${escapeHtml(d.publishedDate)}). ${escapeHtml(d.desc)}</li>`,
            )
            .join('')}</ul>`
        : '<p>No articles pinned.</p>',
    ].join('\n')

    downloadFile(
      'ebay-executive-briefing.html',
      `<!doctype html><html><head><meta charset="utf-8"><title>eBay Executive Briefing</title></head><body>${lines}</body></html>`,
      'text/html',
    )
    onToast('Briefing HTML downloaded.')
  }

  const handleCopyBrief = async () => {
    await copyToClipboard(emailDigest)
    onToast('Briefing text copied.')
  }

  const handleOpenEmailDraft = () => {
    const subject = encodeURIComponent('eBay Global Communications — Daily Intelligence Briefing')
    const body = encodeURIComponent(emailDigest)
    window.location.href = `mailto:?subject=${subject}&body=${body}`
    setDeliveryStatus('Prepared')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-[11px] font-extrabold tracking-widest text-[#315efb] uppercase">
            Leadership-Ready Intelligence
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#172033]">
            Executive Briefing
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Turn validated signals into a concise, decision-ready summary for
            leadership.
          </p>
        </div>

        <Button variant="primary" onClick={handleGenerateBrief}>
          <Sparkles className="h-3.5 w-3.5" />
          Generate briefing
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={handleToggleEmailPreview}>
          {emailPreviewOpen ? 'Hide email preview' : 'Email digest preview'}
        </Button>
        <Button size="sm" onClick={handleDownloadBrief}>
          <Download className="h-3.5 w-3.5" />
          Download briefing
        </Button>
        <Button size="sm" onClick={handleOpenEmailDraft}>
          Open email draft
        </Button>
        <Badge variant={deliveryStatus === 'Prepared' ? 'success' : 'default'}>
          {deliveryStatus === 'Prepared' ? 'Email draft prepared' : 'No email sent'}
        </Badge>
      </div>

      {emailPreviewOpen && (
        <Card>
          <CardHeader>
            <CardTitle>Email digest preview</CardTitle>
            <Badge variant="warning">Preview only · not sent</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-xs text-[#64748b]">
              <strong className="text-[#172033]">Subject:</strong> eBay Global
              Communications — Daily Intelligence Briefing
            </div>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-[#f8fafc] p-4 font-sans text-xs leading-relaxed text-[#475569]">
              {emailDigest}
            </pre>
            <Button size="sm" onClick={() => void handleCopyBrief()}>
              <Copy className="h-3.5 w-3.5" />
              Copy email digest
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pinned articles */}
      <div className="grid grid-cols-1 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Selected articles for briefing</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="info">{pinnedSignals.length} selected</Badge>
              {pinnedSignals.length > 0 && (
                <Button size="sm" variant="ghost" onClick={onClearPinned}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {pinnedSignals.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#64748b]">
                Pin articles from <strong>All Intelligence Signals</strong> to
                curate your briefing.
              </div>
            ) : (
              <div className="divide-y divide-[#e6eaf1]">
                {pinnedSignals.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#172033]">
                        {item.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#64748b]">
                        {item.publisher} · {item.publishedDate}
                      </div>
                    </div>
                    <Button size="sm" onClick={() => onTogglePin(item.id)}>
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* Briefing Preview */}
      <Card>
        <CardHeader>
          <CardTitle>
            Daily communications intelligence ·{' '}
            {generatedAt ? `Curated (${generatedAt})` : 'Attached export edition'}
          </CardTitle>
          <Badge variant="info">Real ranked article feed</Badge>
        </CardHeader>
        <CardContent className="space-y-4 text-xs leading-relaxed text-[#475569]">
          {generatedAt && pinnedSignals.length > 0 ? (
            <>
              <div>
                <h4 className="text-sm font-bold text-[#172033]">
                  Executive summary · Curated ranked briefing
                </h4>
                <p className="mt-1">
                  The communications team selected {pinnedSignals.length}{' '}
                  article(s) for leadership review. This briefing is based on
                  selected ranked records and requires verification before
                  distribution.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#172033]">
                  Selected intelligence
                </h4>
                <ul className="mt-1.5 list-disc space-y-2 pl-5">
                  {pinnedSignals.map((d) => (
                    <li key={d.id}>
                      <strong className="text-[#172033]">{d.title}</strong> —{' '}
                      {d.publisher}, {d.publishedDate}. {d.desc}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <>
              <div>
                <h4 className="text-sm font-bold text-[#172033]">
                  Executive summary
                </h4>
                <p className="mt-1">
                  Select and pin source stories to build this edition. The preview
                  uses the attached data; it is not an
                  AI-generated synthesis.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#172033]">
                  Top-ranked coverage
                </h4>
                <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                  {[...signals]
                    .sort((a, b) => b.score - a.score)
                    .slice(0, 3)
                    .map((item) => (
                      <li key={item.id}>
                        <strong className="text-[#172033]">{item.title}</strong>
                        {' — '}{item.publisher}. {item.impactBasis || item.relevanceBasis}
                      </li>
                    ))}
                </ul>
              </div>
            </>
          )}
        </CardContent>
      </Card>

    </div>
  )
}
