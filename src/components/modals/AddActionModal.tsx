import { useState, type FormEvent } from 'react'
import type { ActionItem, ActionStatus } from '../../types/intelligence'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface AddActionModalProps {
  open: boolean
  onClose: () => void
  onAdd: (item: Omit<ActionItem, 'id'>) => void
}

export function AddActionModal({ open, onClose, onAdd }: AddActionModalProps) {
  const [title, setTitle] = useState('')
  const [signal, setSignal] = useState('Manual follow-up')
  const [team, setTeam] = useState('Communications')
  const [due, setDue] = useState('Today')
  const [status, setStatus] = useState<ActionStatus>('Pending')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onAdd({
      title: title.trim(),
      signal: signal.trim() || 'Manual follow-up',
      team: team.trim() || 'Communications',
      due: due.trim() || 'Today',
      status,
    })
    setTitle('')
    setSignal('Manual follow-up')
    setTeam('Communications')
    setDue('Today')
    setStatus('Pending')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Add communications action">
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div>
          <label className="mb-1 block font-semibold text-[#334155]">
            Follow-up action *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Confirm delivery SLA metrics with Ops"
            className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-[#172033] focus:border-[#315efb] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-[#334155]">
              Related signal
            </label>
            <input
              type="text"
              value={signal}
              onChange={(e) => setSignal(e.target.value)}
              className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-[#172033] focus:border-[#315efb] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#334155]">
              Owner team
            </label>
            <input
              type="text"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-[#172033] focus:border-[#315efb] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-[#334155]">
              Due date
            </label>
            <input
              type="text"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-[#172033] focus:border-[#315efb] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#334155]">
              Initial status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ActionStatus)}
              className="w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-[#172033] focus:border-[#315efb] focus:outline-none"
            >
              <option value="Pending">Pending</option>
              <option value="In review">In review</option>
              <option value="Draft ready">Draft ready</option>
              <option value="Monitoring">Monitoring</option>
              <option value="Done">Done</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save action
          </Button>
        </div>
      </form>
    </Modal>
  )
}
