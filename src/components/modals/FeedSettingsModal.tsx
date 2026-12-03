import { useState, type FormEvent } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface FeedSettingsModalProps {
  open: boolean
  feedUrl: string
  autoRefreshSec: number
  isRefreshing: boolean
  sourceCounts: { all: number; rss: number; gdelt: number; excel: number }
  onClose: () => void
  onSaveUrl: (url: string, autoRefreshSec: number) => void
  onImportJson: (rawJson: string) => void
  onRefreshNow: () => void
  onLoadGdeltRankedData: () => void
  onLoadExcelData: () => void
  onLoadBundledRssData: () => void
  onShowAllSources: () => void
}

export function FeedSettingsModal({
  open,
  feedUrl,
  autoRefreshSec,
  isRefreshing,
  sourceCounts,
  onClose,
  onSaveUrl,
  onImportJson,
  onRefreshNow,
  onLoadGdeltRankedData,
  onLoadExcelData,
  onLoadBundledRssData,
  onShowAllSources,
}: FeedSettingsModalProps) {
  const [url, setUrl] = useState(feedUrl)
  const [intervalSec, setIntervalSec] = useState(autoRefreshSec)
  const [jsonInput, setJsonInput] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (jsonInput.trim()) {
      onImportJson(jsonInput.trim())
      setJsonInput('')
    } else {
      onSaveUrl(url.trim(), intervalSec)
    }
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Live RSS Feed Connection">
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <p className="text-[11px] leading-relaxed text-[#64748b]">
          The dashboard keeps all bundled datasets loaded together. Choose a source to filter the dashboard without removing the others.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-[#dbe4f2] bg-[#f8fafc] p-3">
            <div className="font-semibold text-[#172033]">All sources</div>
            <p className="mt-1 text-[11px] text-[#64748b]">
              {sourceCounts.all} records from RSS, GDELT, and Excel together.
            </p>
            <Button type="button" size="sm" variant="primary" className="mt-3" onClick={() => { onShowAllSources(); onClose() }}>
              Show all sources
            </Button>
          </div>
          <div className="rounded-lg border border-[#dbe4f2] bg-[#f8fafc] p-3">
            <div className="font-semibold text-[#172033]">RSS export</div>
            <p className="mt-1 text-[11px] text-[#64748b]">
              {sourceCounts.rss} matched entries with signal scores.
            </p>
            <Button type="button" size="sm" className="mt-3" onClick={() => { onLoadBundledRssData(); onClose() }}>
              Show RSS only
            </Button>
          </div>
          <div className="rounded-lg border border-[#dbe4f2] bg-[#f8fafc] p-3">
            <div className="font-semibold text-[#172033]">GDELT export</div>
            <p className="mt-1 text-[11px] text-[#64748b]">
              {sourceCounts.gdelt} ranked GDELT stories.
            </p>
            <Button type="button" size="sm" variant="primary" className="mt-3" onClick={() => { onLoadGdeltRankedData(); onClose() }}>
              Show GDELT only
            </Button>
          </div>
          <div className="rounded-lg border border-[#dbe4f2] bg-[#f8fafc] p-3">
            <div className="font-semibold text-[#172033]">Excel export</div>
            <p className="mt-1 text-[11px] text-[#64748b]">
              {sourceCounts.excel} ranked stories plus scoring method.
            </p>
            <Button type="button" size="sm" className="mt-3" onClick={() => { onLoadExcelData(); onClose() }}>
              Show Excel only
            </Button>
          </div>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#334155]">
            Federated RSS Endpoint URL (GET JSON)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-api.internal/rss?keyword=ebay"
              className="flex-1 rounded-lg border border-[#e2e8f0] px-3 py-2 text-[#172033] focus:border-[#315efb] focus:outline-none"
            />
            <Button
              type="button"
              onClick={onRefreshNow}
              disabled={!url.trim() || isRefreshing}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              Fetch
            </Button>
          </div>
          <p className="mt-1 text-[11px] text-[#64748b]">
            Point to your live federated RSS endpoint to poll real-time updates.
          </p>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#334155]">
            Auto-refresh interval
          </label>
          <select
            value={intervalSec}
            onChange={(e) => setIntervalSec(Number(e.target.value))}
            className="w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-[#172033] focus:border-[#315efb] focus:outline-none"
          >
            <option value={0}>Manual only</option>
            <option value={30}>Every 30 seconds</option>
            <option value={60}>Every 1 minute</option>
            <option value={300}>Every 5 minutes</option>
          </select>
        </div>

        <div className="border-t border-[#e6eaf1] pt-3">
          <label className="mb-1 block font-semibold text-[#334155]">
            Or paste updated RSS Feed JSON directly
          </label>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='Paste JSON with "matched_entries" array...'
            className="min-h-[100px] w-full resize-y rounded-lg border border-[#e2e8f0] p-3 font-mono text-[11px] text-[#172033] focus:border-[#315efb] focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Apply &amp; Save
          </Button>
        </div>
      </form>
    </Modal>
  )
}
