/**
 * MyHistory.jsx  (Patient feature #3)
 * Page — shows a patient's own blockchain-verified medical history.
 * Uses the logged-in user's `id` (which matches a patient ID in the registry)
 * to look up their visit records automatically — no search needed.
 */
import { useState } from 'react'
import { ShieldCheck, Activity } from 'lucide-react'

import PageHeader       from '../../components/ui/PageHeader'
import Card             from '../../components/ui/Card'
import VisitTimeline    from '../../components/visits/VisitTimeline'
import VisitDetailModal from '../../components/visits/VisitDetailModal'

import { useAuth }   from '../../context/AuthContext'
import { useVisits } from '../../hooks/useVisits'

export default function MyHistory() {
  const { user }               = useAuth()
  const { getVisitsByPatient } = useVisits()
  const [activeVisit, setActiveVisit] = useState(null)

  const visits = getVisitsByPatient(user.id)

  return (
    <div>
      <PageHeader
        title="My Medical History"
        subtitle="Your personal, blockchain-verified health record — read-only and tamper-proof."
      />

      {/* ── Trust banner ── */}
      <Card className="mb-5">
        <div className="flex items-center gap-4">
          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/30 shrink-0">
            <ShieldCheck size={20} className="text-emerald-600" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Blockchain-Secured Records</p>
            <p className="text-xs text-slate-400 mt-0.5">
              All entries are cryptographically signed and stored on-chain.
              No record can be altered or deleted after it is anchored.
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-end shrink-0">
            <div className="flex items-center gap-1.5">
              <Activity size={14} className="text-clinical-500" />
              <span className="text-2xl font-bold text-slate-800 dark:text-slate-100">{visits.length}</span>
            </div>
            <p className="text-xs text-slate-400">Total visits</p>
          </div>
        </div>
      </Card>

      {/* ── Visit timeline ── */}
      <VisitTimeline
        visits={visits}
        showPatient={false}
        onSelectVisit={setActiveVisit}
      />

      <VisitDetailModal visit={activeVisit} onClose={() => setActiveVisit(null)} />
    </div>
  )
}
