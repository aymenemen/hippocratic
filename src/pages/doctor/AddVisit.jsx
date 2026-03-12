/**
 * AddVisit.jsx  (Doctor feature #1)
 * Page — composes useAddVisitForm + AddVisitForm + PatientSearchBar.
 * Simulates a blockchain anchor delay before showing the success screen.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, ClipboardPlus } from 'lucide-react'
import { Button } from '@heroui/react'

import PageHeader       from '../../components/ui/PageHeader'
import AddVisitForm     from '../../components/visits/AddVisitForm'
import PatientSearchBar from '../../components/patients/PatientSearchBar'

import { useAddVisitForm, VISIT_TYPES, SPECIALTIES } from '../../hooks/useAddVisitForm'
import { useVisits }   from '../../hooks/useVisits'
import { usePatients } from '../../hooks/usePatients'
import { useAuth }     from '../../context/AuthContext'

export default function AddVisit() {
  const { user }           = useAuth()
  const navigate           = useNavigate()
  const { addVisit }       = useVisits()
  const { searchPatients } = usePatients()
  const form               = useAddVisitForm()

  const [submitting, setSubmitting]         = useState(false)
  const [savedVisitId, setSavedVisitId]     = useState(null)
  const [selectedPatient, setSelectedPatient] = useState(null)

  function handlePatientSelect(patient) {
    setSelectedPatient(patient)
    form.setField('patientId',   patient?.id   ?? '')
    form.setField('patientName', patient?.name ?? '')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.validate()) return

    setSubmitting(true)
    // Simulate blockchain transaction latency
    await new Promise((r) => setTimeout(r, 1200))

    const newVisit = addVisit({ ...form.preparePayload(), doctor: user.name })
    setSavedVisitId(newVisit.id)
    setSubmitting(false)
  }

  /* ── Success screen ── */
  if (savedVisitId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/30 flex items-center justify-center mb-4">
          <CheckCircle2 size={32} className="text-emerald-600" />
        </div>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Visit recorded successfully</h2>
        <p className="text-sm text-slate-500 mt-2 max-w-sm">
          Record <span className="font-mono font-medium text-slate-700 dark:text-slate-200">{savedVisitId}</span> has
          been submitted and anchored to the blockchain.
        </p>
        <div className="flex gap-3 mt-6">
          <Button
            variant="bordered"
            onPress={() => { form.reset(); setSelectedPatient(null); setSavedVisitId(null) }}
          >
            Add another visit
          </Button>
          <Button
            className="bg-clinical-600 hover:bg-clinical-700 text-white"
            onPress={() => navigate('/patients')}
          >
            Back to Patients
          </Button>
        </div>
      </div>
    )
  }

  /* ── Form ── */
  return (
    <div>
      <PageHeader
        title="Log New Visit"
        subtitle="Record a patient visit — the entry will be anchored to the blockchain."
      />

      <form onSubmit={handleSubmit} noValidate>
        <AddVisitForm
          fields={form.fields}
          errors={form.errors}
          setField={form.setField}
          setListItem={form.setListItem}
          addListItem={form.addListItem}
          removeListItem={form.removeListItem}
          visitTypes={VISIT_TYPES}
          specialties={SPECIALTIES}
          patientSelectorSlot={
            <PatientSearchBar
              selectedPatient={selectedPatient}
              onSelect={handlePatientSelect}
              searchFn={searchPatients}
            />
          }
        />

        {/* ── Actions ── */}
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="bordered"
            onPress={() => navigate(-1)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-clinical-600 hover:bg-clinical-700 text-white"
            isLoading={submitting}
            startContent={!submitting && <ClipboardPlus size={15} />}
            spinnerPlacement="start"
          >
            {submitting ? 'Anchoring to blockchain…' : 'Submit Visit Record'}
          </Button>
        </div>
      </form>
    </div>
  )
}
