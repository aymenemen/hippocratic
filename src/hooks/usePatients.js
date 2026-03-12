/**
 * usePatients.js
 * Data hook — read-only access to the patient registry.
 * Swap loadPatients() with a blockchain/API fetch when the back-end is ready.
 */
import { useState, useCallback } from 'react'
import { MOCK_PATIENTS } from '../data/mockPatients'

const STORAGE_KEY = 'hc_patients'

function loadPatients() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : MOCK_PATIENTS
  } catch {
    return MOCK_PATIENTS
  }
}

function savePatients(patients) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients))
  } catch (e) {
    console.error('Failed to save patients to localStorage', e)
  }
}

export function usePatients() {
  const [patients, setPatients] = useState(loadPatients)

  const addPatient = useCallback((newPatient) => {
    const newId = `P-${Math.floor(Math.random() * 9000) + 1000}`
    const patientWithId = { ...newPatient, id: newId }
    setPatients((prev) => {
      const updated = [patientWithId, ...prev]
      savePatients(updated)
      return updated
    })
  }, [])

  /** Filter patients by name, ID, or primary condition. Returns all if query is empty. */
  const searchPatients = useCallback(
    (query) => {
      if (!query.trim()) return patients
      const q = query.trim().toLowerCase()
      return patients.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.primaryCondition.toLowerCase().includes(q),
      )
    },
    [patients],
  )

  const getPatientById = useCallback(
    (id) => patients.find((p) => p.id === id) ?? null,
    [patients],
  )

  return { patients, addPatient, searchPatients, getPatientById }
}
