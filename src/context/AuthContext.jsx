import { createContext, useContext, useState } from 'react'

// Seed accounts — always available for demo purposes
const SEED_DOCTOR = {
  id: 'usr_001',
  name: 'Dr. Sarah Mitchell',
  userType: 'doctor',
  role: 'Senior Cardiologist',
  email: 'sarah.mitchell@meddesk.health',
  password: 'demo1234',
  clinic: 'Riverside Medical Center',
  avatar: null,
}

// id must match a patient record in mockPatients so MyHistory can look up visits
const SEED_PATIENT = {
  id: 'P-1002',
  name: 'Emma Torres',
  userType: 'patient',
  role: 'Patient',
  email: 'patient@meddesk.health',
  password: 'demo1234',
  clinic: 'Riverside Medical Center',
  avatar: null,
}

const USER_STORAGE_KEY = 'hc_user'         // currently signed-in user
const ACCOUNTS_STORAGE_KEY = 'hc_accounts' // registered accounts list

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

/**
 * Returns the accounts array, always ensuring both seed accounts are present
 * and have the correct fields — even if older localStorage data is cached.
 */
function loadAccounts() {
  const stored = loadJSON(ACCOUNTS_STORAGE_KEY, null) ?? []
  const seeds = [SEED_DOCTOR, SEED_PATIENT]
  let list = [...stored]
  let dirty = stored.length === 0

  for (const seed of seeds) {
    const idx = list.findIndex((a) => a.email === seed.email)
    if (idx === -1) {
      list.push(seed)
      dirty = true
    } else if (!list[idx].userType) {
      // Patch old accounts that pre-date the userType field
      list[idx] = { ...list[idx], userType: seed.userType }
      dirty = true
    }
  }

  if (dirty) saveJSON(ACCOUNTS_STORAGE_KEY, list)
  return list
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [accounts, setAccounts] = useState(loadAccounts)

  // Patch any cached logged-in user that is missing the userType field
  const [user, setUser] = useState(() => {
    const cached = loadJSON(USER_STORAGE_KEY, null)
    if (cached && !cached.userType) {
      const match = [SEED_DOCTOR, SEED_PATIENT].find((s) => s.email === cached.email)
      if (match) {
        const patched = { ...cached, userType: match.userType }
        saveJSON(USER_STORAGE_KEY, patched)
        return patched
      }
    }
    return cached
  })

  function login({ email, password }) {
    const match = accounts.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password,
    )
    if (match) {
      const { password: _omit, ...safeUser } = match
      saveJSON(USER_STORAGE_KEY, safeUser)
      setUser(safeUser)
      return { ok: true }
    }
    return { ok: false, message: 'Invalid email or password.' }
  }

  function register({ name, email, password, role = '', clinic = '', userType = 'doctor' }) {
    const emailLower = email.trim().toLowerCase()
    const exists = accounts.some((a) => a.email.toLowerCase() === emailLower)
    if (exists) return { ok: false, message: 'An account with that email already exists.' }

    const newAccount = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      userType,
      role: role.trim(),
      email: emailLower,
      password,
      clinic: clinic.trim(),
      avatar: null,
    }
    const updated = [...accounts, newAccount]
    setAccounts(updated)
    saveJSON(ACCOUNTS_STORAGE_KEY, updated)

    const { password: _omit, ...safeUser } = newAccount
    saveJSON(USER_STORAGE_KEY, safeUser)
    setUser(safeUser)
    return { ok: true }
  }

  function logout() {
    localStorage.removeItem(USER_STORAGE_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
