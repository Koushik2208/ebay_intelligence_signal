import { Plus } from 'lucide-react'
import type { ActionItem, ActionStatus } from '../../types/intelligence'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'

interface ActionTrackerViewProps {
  actions: ActionItem[]
  onOpenAddModal: () => void
  onUpdateStatus: (id: string, status: ActionStatus) => void
}

const STATUS_OPTIONS: ActionStatus[] = [
  'Pending',
  'In review',
  'Draft ready',
  'Monitoring',
  'Done',
]

function statusVariant(status: ActionStatus) {
  switch (status) {
    case 'In review':
      return 'danger'
    case 'Pending':
      return 'warning'
    case 'Draft ready':
    case 'Monitoring':
    case 'Done':
      return 'success'
  }
}

export function ActionTrackerView({
  actions,
  onOpenAddModal,
  onUpdateStatus,
}: ActionTrackerViewProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-[11px] font-extrabold tracking-widest text-[#315efb] uppercase">
            Close The Loop
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#172033]">
            Action Tracker
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Follow intelligence signals through validation, review, approval
            and communication.
          </p>
        </div>

        <Button variant="primary" onClick={onOpenAddModal}>
          <Plus className="h-3.5 w-3.5" />
          Add action
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Communications actions</CardTitle>
          <span className="text-xs text-[#64748b]">
            Saved locally in your browser
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e6eaf1] bg-[#f8fafc] text-[#64748b]">
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="px-5 py-3 font-semibold">Related signal</th>
                  <th className="px-5 py-3 font-semibold">Team</th>
                  <th className="px-5 py-3 font-semibold">Due</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6eaf1]">
                {actions.map((action) => (
                  <tr key={action.id} className="hover:bg-[#f8fafc]/70">
                    <td className="px-5 py-3.5 font-semibold text-[#172033]">
                      {action.title}
                    </td>
                    <td className="px-5 py-3.5 text-[#475569]">
                      {action.signal}
                    </td>
                    <td className="px-5 py-3.5 text-[#475569]">
                      {action.team}
                    </td>
                    <td className="px-5 py-3.5 text-[#475569]">{action.due}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Badge variant={statusVariant(action.status)}>
                          {action.status}
                        </Badge>
                        <select
                          aria-label={`Change status for ${action.title}`}
                          value={action.status}
                          onChange={(e) =>
                            onUpdateStatus(
                              action.id,
                              e.target.value as ActionStatus,
                            )
                          }
                          className="rounded-md border border-[#e2e8f0] bg-white px-2 py-1 text-[11px] text-[#475569] focus:border-[#315efb] focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
