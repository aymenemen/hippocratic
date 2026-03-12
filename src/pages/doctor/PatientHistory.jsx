/**
 * PatientHistory.jsx  (Doctor feature #2)
 * Page — lets a doctor search for any patient and browse their full
 * blockchain-verified visit timeline.
 *
 * Supports a `?p=P-XXXX` URL query param so the Patients directory can
 * deep-link directly to a specific patient's history.
 */
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { UserSearch } from 'lucide-react'

import PageHeader       from '../../components/ui/PageHeader'
import Card             from '../../components/ui/Card'
import PatientSearchBar from '../../components/patients/PatientSearchBar'
import PatientInfoCard  from '../../components/patients/PatientInfoCard'
import VisitTimeline    from '../../components/visits/VisitTimeline'
import VisitDetailModal from '../../components/visits/VisitDetailModal'

import { usePatients } from '../../hooks/usePatients'
import { useVisits }   from '../../hooks/useVisits'

export default function PatientHistory() {
  const { searchPatients, getPatientById } = usePatients()
  const { getVisitsByPatient }             = useVisits()
  const [searchParams]                     = useSearchParams()

  const [selectedPatient, setSelectedPatient] = useState(null)
  const [activeVisit, setActiveVisit]         = useState(null)

  // Auto-select patient when navigated here with ?p=P-XXXX
  useEffect(() => {
    const id = searchParams.get('p')
    if (id) {
      const patient = getPatientById(id)
      if (patient) setSelectedPatient(patient)
    }
  }, [searchParams, getPatientById])

  const visits = selectedPatient ? getVisitsByPatient(selectedPatient.id) : []

  return (
    <div>
      <PageHeader
        title="Patient Medical History"
        subtitle="Search for a patient to view their full, blockchain-verified visit history."
      />

      <div className="space-y-5">

        {/* ── Patient search ── */}
        <Card>
          <PatientSearchBar
            label="Find Patient"
            selectedPatient={selectedPatient}
            onSelect={setSelectedPatient}
            searchFn={searchPatients}
          />
        </Card>

        {/* ── Patient demographics card ── */}
        {selectedPatient && <PatientInfoCard patient={selectedPatient} />}

        {/* ── Visit timeline ── */}
        {selectedPatient ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {visits.length} Visit{visits.length !== 1 ? 's' : ''} on Record
              </h2>
              <span className="text-xs text-slate-400">Sorted newest first</span>
            </div>
            <VisitTimeline
              visits={visits}
              showPatient={false}
              onSelectVisit={setActiveVisit}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
              <UserSearch size={24} className="text-slate-300" />
            </div>
            <p className="text-sm text-slate-500 font-medium">No patient selected</p>
            <p className="text-xs text-slate-400 mt-1">
              Use the search above to find a patient and view their history.
            </p>
          </div>
        )}
      </div>

      <VisitDetailModal visit={activeVisit} onClose={() => setActiveVisit(null)} />
    </div>
  )
}
