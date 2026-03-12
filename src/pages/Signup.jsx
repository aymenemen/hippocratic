import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Stethoscope, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Input, Button, Card, CardBody } from '@heroui/react'
import { EyeFilledIcon, EyeSlashFilledIcon } from '../components/ui/EyeIcons'

const FIELDS = [
  { id: 'name',     label: 'Full name',          type: 'text',     placeholder: 'Dr. Jane Smith',               autoComplete: 'name',               required: true },
  { id: 'email',    label: 'Email address',       type: 'email',    placeholder: 'you@example.com',              autoComplete: 'email',              required: true },
  { id: 'role',     label: 'Role / Specialty',    type: 'text',     placeholder: 'e.g. General Practitioner',    autoComplete: 'organization-title', required: false },
  { id: 'clinic',   label: 'Clinic / Hospital',   type: 'text',     placeholder: 'e.g. Riverside Medical Center', autoComplete: 'organization',       required: false },
]

function PasswordStrength({ password }) {
  const checks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'Contains a number',     pass: /\d/.test(password) },
    { label: 'Contains a letter',     pass: /[a-zA-Z]/.test(password) },
  ]
  if (!password) return null
  return (
    <ul className="mt-2 space-y-1">
      {checks.map(({ label, pass }) => (
        <li key={label} className={`flex items-center gap-1.5 text-xs ${pass ? 'text-emerald-600' : 'text-slate-400'}`}>
          <CheckCircle2 className={`w-3.5 h-3.5 ${pass ? 'text-emerald-500' : 'text-slate-300'}`} />
          {label}
        </li>
      ))}
    </ul>
  )
}

export default function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', role: '', clinic: '', password: '', confirm: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!form.name.trim())    return setError('Please enter your full name.')
    if (!form.email.trim())   return setError('Please enter your email address.')
    if (form.password.length < 8)        return setError('Password must be at least 8 characters.')
    if (!/\d/.test(form.password))       return setError('Password must contain at least one number.')
    if (!/[a-zA-Z]/.test(form.password)) return setError('Password must contain at least one letter.')
    if (form.password !== form.confirm)   return setError('Passwords do not match.')

    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))

    const result = register({
      name:     form.name,
      email:    form.email,
      password: form.password,
      role:     form.role,
      clinic:   form.clinic,
    })

    setLoading(false)

    if (result.ok) {
      navigate('/', { replace: true })
    } else {
      setError(result.message)
    }
  }

  const eyeToggle = (show, setShow) => (
    <button
      type="button"
      onClick={() => setShow((v) => !v)}
      className="focus:outline-none"
      aria-label={show ? 'Hide password' : 'Show password'}
    >
      {show
        ? <EyeSlashFilledIcon className="text-default-400 w-5 h-5" />
        : <EyeFilledIcon className="text-default-400 w-5 h-5" />
      }
    </button>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 py-10">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-clinical-600 mb-4 shadow-lg">
            <Stethoscope className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">MedDesk</h1>
          <p className="text-sm text-slate-500 mt-1">Clinical management platform</p>
        </div>

        {/* Card */}
        <Card shadow="sm" className="border border-slate-200 dark:border-slate-700">
          <CardBody className="p-8">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">Create your account</h2>
            <p className="text-sm text-slate-400 mb-6">Fill in the details below to get started.</p>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm px-4 py-3 rounded-lg mb-5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {FIELDS.map(({ id, label, type, placeholder, autoComplete, required }) => (
                <Input
                  key={id}
                  name={id}
                  label={required ? label : `${label} (optional)`}
                  type={type}
                  autoComplete={autoComplete}
                  isRequired={required}
                  value={form[id]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  variant="bordered"
                  size="md"
                  labelPlacement="outside"
                />
              ))}

              <div>
                <Input
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  isRequired
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  variant="bordered"
                  size="md"
                  labelPlacement="outside"
                  endContent={eyeToggle(showPassword, setShowPassword)}
                />
                <PasswordStrength password={form.password} />
              </div>

              <div>
                <Input
                  name="confirm"
                  label="Confirm password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  isRequired
                  value={form.confirm}
                  onChange={handleChange}
                  placeholder="••••••••"
                  variant="bordered"
                  size="md"
                  labelPlacement="outside"
                  endContent={eyeToggle(showConfirm, setShowConfirm)}
                  isInvalid={!!form.confirm && form.password !== form.confirm}
                  errorMessage={form.confirm && form.password !== form.confirm ? 'Passwords do not match.' : undefined}
                />
              </div>

              <Button
                type="submit"
                isLoading={loading}
                className="w-full bg-clinical-600 hover:bg-clinical-700 text-white font-semibold mt-2"
                size="lg"
              >
                {loading ? 'Creating account…' : 'Create account'}
              </Button>
            </form>
          </CardBody>
        </Card>

        {/* Sign in link */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-clinical-600 font-semibold hover:text-clinical-800 transition">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
