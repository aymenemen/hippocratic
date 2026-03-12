/**
 * useVisits.js
 * Data hook — manages blockchain visit records via localStorage (mock layer).
 * Swap the load/save functions with smart-contract calls when the back-end is ready.
 */
import { useState, useCallback } from 'react'
import { MOCK_VISITS } from '../data/mockVisits'

const STORAGE_KEY = 'hc_visits'

function loadVisits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : MOCK_VISITS
  } catch {
    return MOCK_VISITS
  }
}

function saveVisits(visits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(visits))
}

export function useVisits() {
  const [visits, setVisits] = useState(loadVisits)

  /** Persist a new visit and simulate a blockchain anchor delay (handled by the caller). */
  const addVisit = useCallback((visitData) => {
    const newVisit = {
      ...visitData,
      id: `V-${Date.now()}`,
      blockchainTxHash: `0x${crypto.getRandomValues(new Uint8Array(32)).reduce((s, b) => s + b.toString(16).padStart(2, '0'), '')}`,
      blockNumber: Math.floor(18_400_000 + Math.random() * 100_000),
    }
    setVisits((prev) => {
      const updated = [newVisit, ...prev]
      saveVisits(updated)
      return updated
    })
    return newVisit
  }, [])

  /** Returns visits for one patient, sorted newest-first. */
  const getVisitsByPatient = useCallback(
    (patientId) =>
      visits
        .filter((v) => v.patientId === patientId)
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [visits],
  )

  return { visits, addVisit, getVisitsByPatient }
}
