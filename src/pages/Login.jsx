import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Stethoscope, AlertCircle } from 'lucide-react'
import { Input, Button, Card, CardBody } from '@heroui/react'
import { EyeFilledIcon, EyeSlashFilledIcon } from '../components/ui/EyeIcons'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.email.trim())  return setError('Please enter your email address.')
    if (!form.password)      return setError('Please enter your password.')
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    const result = login({ email: form.email, password: form.password })
    setLoading(false)
    if (result.ok) {
      navigate(from, { replace: true })
    } else {
      setError(result.message)
    }
  }

  function fillDemo() {
    setForm({ email: 'sarah.mitchell@meddesk.health', password: 'demo1234' })
    setError('')
  }

  function fillPatientDemo() {
    setForm({ email: 'patient@meddesk.health', password: 'demo1234' })
    setError('')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
      <div className="w-full max-w-md">
        {/* Logo / Brand */}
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
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">Sign in to your account</h2>
            <p className="text-sm text-slate-400 mb-6">Enter your credentials to continue.</p>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm px-4 py-3 rounded-lg mb-5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                isRequired
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                variant="bordered"
                size="md"
                labelPlacement="outside"
              />

              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                isRequired
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                variant="bordered"
                size="md"
                labelPlacement="outside"
                endContent={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="focus:outline-none"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword
                      ? <EyeSlashFilledIcon className="text-default-400 w-5 h-5" />
                      : <EyeFilledIcon className="text-default-400 w-5 h-5" />
                    }
                  </button>
                }
              />

              <Button
                type="submit"
                isLoading={loading}
                className="w-full bg-clinical-600 hover:bg-clinical-700 text-white font-semibold mt-2"
                size="lg"
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </CardBody>
        </Card>

        {/* Demo credentials hint */}
        <Card shadow="none" className="mt-4 bg-clinical-50 dark:bg-clinical-950/30 border border-clinical-200 dark:border-clinical-800">
          <CardBody className="px-5 py-4">
            <p className="font-semibold text-sm text-clinical-800 dark:text-clinical-200 mb-3">Demo accounts</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-0.5">Doctor</p>
                  <p className="font-mono text-xs text-clinical-700 dark:text-clinical-300">sarah.mitchell@meddesk.health</p>
                </div>
                <Button size="sm" variant="light" className="text-clinical-600 font-semibold" onPress={fillDemo}>
                  Fill
                </Button>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-0.5">Patient</p>
                  <p className="font-mono text-xs text-clinical-700 dark:text-clinical-300">patient@meddesk.health</p>
                </div>
                <Button size="sm" variant="light" className="text-clinical-600 font-semibold" onPress={fillPatientDemo}>
                  Fill
                </Button>
              </div>
            </div>
            <p className="mt-3 text-xs text-clinical-600 dark:text-clinical-400 font-mono">Password: demo1234</p>
          </CardBody>
        </Card>

        {/* Sign up link */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-5">
          Don't have an account?{' '}
          <Link to="/signup" className="text-clinical-600 font-semibold hover:text-clinical-800 transition">
            Create account
          </Link>
        </p>
      </div>
    </div>
  )
}
