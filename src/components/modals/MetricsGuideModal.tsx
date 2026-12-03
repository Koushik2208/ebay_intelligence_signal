import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import excelMethod from '../../data/excelMethod.json'
import excelRanking from '../../data/excelRanking.json'
import rssExport from '../../data/rssExport.json'

interface MetricsGuideModalProps {
  open: boolean
  onClose: () => void
}

export function MetricsGuideModal({ open, onClose }: MetricsGuideModalProps) {
  const methodFormula = excelMethod.find((row) => row.Item === 'Formula')?.['Rule / Specification']
  const methodWeights = excelMethod.find((row) => row.Item === 'Weights Applied')?.['Rule / Specification']
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Dashboard KPI guide"
      footer={
        <Button variant="primary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-4 text-xs leading-relaxed">
        <div>
          <h3 className="font-bold text-[#172033]">Three demo data sources</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><strong>RSS export:</strong> {rssExport.matched_entries?.length ?? 0} matched entries and {rssExport.scored_summary?.ranked_stories_count ?? rssExport.metrics?.scored_summary?.ranked_stories_count ?? 0} ranked stories.</li>
            <li><strong>GDELT export:</strong> 23 ranked stories with source, language, relevance basis, impact basis, scope, and story key.</li>
            <li><strong>Excel export:</strong> {excelRanking.length} dashboard ranking rows, plus 164 article rows and the scoring methodology.</li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-[#172033]">Excel ranking formula</h3>
          <p className="mt-1">
            {methodFormula || 'Base score = 25% relevance + 25% impact + 20% reach + 15% credibility + 15% scope.'}
          </p>
          {methodWeights && <p className="mt-1">{methodWeights}</p>}
          <p className="mt-1">
            Recency is then applied with a half-life of 24 hours and a 0.60 recency floor.
            Related headlines are clustered with Jaccard similarity of at least 30%.
          </p>
        </div>

        <div>
          <h3 className="font-bold text-[#172033]">Ranked stories / matched RSS articles</h3>
          <p className="mt-1">
            Counts the records currently loaded in the dashboard. For the Excel
            dataset, that is the number of ranked story rows. For an RSS import
            or live feed, it is the number of matched entries provided to the
            app; it is not the upstream scan total.
          </p>
        </div>

        <div>
          <h3 className="font-bold text-[#172033]">High-impact stories</h3>
          <p className="mt-1">
            Counts records with a supplied Impact Rating of 4 or 5. This field
            comes from the ranked workbook and is not a custom RSS risk score.
            RSS rows do not currently supply Impact Rating, so they show as
            unavailable for this KPI.
          </p>
        </div>

        <div>
          <h3 className="font-bold text-[#172033]">Unique publishers</h3>
          <p className="mt-1">
            Counts distinct publisher names among the records currently loaded.
            Excel uses its <code>Source</code> field; RSS uses the publisher
            metadata when available.
          </p>
        </div>

        <div>
          <h3 className="font-bold text-[#172033]">Data updates</h3>
          <p className="mt-1">
            KPI values update when the active feed is replaced. The ranked
            workbook is an offline snapshot; connect a live endpoint or import
            RSS JSON from <strong>Feed</strong> to use newer entries.
          </p>
        </div>
      </div>
    </Modal>
  )
}
