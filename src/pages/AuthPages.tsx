import { useState } from 'react'
import { Eye, EyeOff, Package } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useAuth } from '../auth/AuthProvider'
import { getErrorMessage } from '../lib/api'
import { Button, Field } from '../components/ui'

const loginSchema = z.object({ email: z.email('Enter a valid email address'), password: z.string().min(1, 'Enter your password') })
const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.email('Enter a valid email address').max(150),
  password: z.string().min(8, 'Use at least 8 characters').max(72),
  phone: z.string().max(20).optional(),
  roles: z.array(z.enum(['SENDER', 'TRAVELER'])).min(1, 'Choose at least one way to use CarryGo'),
})
type LoginValues = z.infer<typeof loginSchema>
type RegisterValues = z.infer<typeof registerSchema>

function AuthFrame({ children, title, text }: { children: React.ReactNode; title: string; text: string }) {
  return <div className="min-h-screen bg-[#f5f2ec] p-4 md:p-8"><div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-[0_20px_70px_rgba(35,38,32,.08)] md:grid-cols-[.92fr_1.08fr]">
    <aside className="relative hidden min-h-[680px] overflow-hidden bg-ink p-10 text-white md:flex md:flex-col md:justify-between"><img className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity" src="https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80" alt="Mountain road at dusk"/><div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/20 to-ink/90"/><div className="relative"><Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold"><Package size={22} className="text-coral-300"/>carrygo<span className="text-coral-300">.</span></Link><p className="mt-28 max-w-sm font-display text-4xl font-medium leading-tight">{title}</p><p className="mt-4 max-w-sm text-sm leading-6 text-white/75">{text}</p></div><p className="relative text-xs font-semibold text-white/70">A more connected way to send and travel.</p></aside>
    <main className="flex items-center justify-center p-6 sm:p-10 md:p-14"><div className="w-full max-w-md"><Link to="/" className="mb-10 inline-flex items-center gap-2 font-display text-xl font-semibold text-ink md:hidden"><Package className="text-coral-500"/>carrygo<span className="text-coral-500">.</span></Link>{children}</div></main>
  </div></div>
}

export function LoginPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })
  if (user) return <Navigate to="/dashboard" replace/>
  async function submit(values: LoginValues) {
    setBusy(true)
    try { await signIn(values.email, values.password); toast.success('Welcome back'); navigate(location.state?.from?.pathname || '/dashboard', { replace: true }) }
    catch (error) { toast.error(getErrorMessage(error)) }
    finally { setBusy(false) }
  }
  return <AuthFrame title="The road ahead is better shared." text="Pick up where you left off. Your routes, requests and delivery updates are waiting.">
    <p className="text-xs font-bold uppercase tracking-[.18em] text-coral-600">Welcome back</p><h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Sign in to CarryGo</h1><p className="mt-2 text-sm text-ink-muted">Good to have you back on the route.</p>
    <form onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">
      <Field label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')}/>
      <label className="block text-sm font-semibold text-ink">Password<span className="relative mt-2 block"><input className={`field-control pr-12 ${errors.password ? 'border-red-400' : ''}`} type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" {...register('password')}/><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span>{errors.password && <span className="mt-1 block text-xs text-red-600">{errors.password.message}</span>}</label>
      <Button type="submit" disabled={busy} className="w-full">{busy ? 'Signing you in…' : 'Sign in'}</Button>
    </form>
    <p className="mt-7 text-center text-sm text-ink-muted">New to CarryGo? <Link to="/register" className="font-bold text-coral-600 hover:text-coral-700">Create an account</Link></p>
  </AuthFrame>
}

export function RegisterPage() {
  const { user, signUp } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { roles: ['SENDER'] } })
  if (user) return <Navigate to="/dashboard" replace/>
  async function submit(values: RegisterValues) {
    setBusy(true)
    try { await signUp({ ...values, roles: values.roles }); toast.success('Your CarryGo account is ready'); navigate('/dashboard') }
    catch (error) { toast.error(getErrorMessage(error)) }
    finally { setBusy(false) }
  }
  return <AuthFrame title="Every route starts somewhere." text="Join the community of senders and travelers finding a better way to move things.">
    <p className="text-xs font-bold uppercase tracking-[.18em] text-coral-600">Start your journey</p><h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Create your account</h1><p className="mt-2 text-sm text-ink-muted">One account, room for both sides of the journey.</p>
    <form onSubmit={handleSubmit(submit)} className="mt-7 space-y-4">
      <Field label="Your name" autoComplete="name" placeholder="Alex Morgan" error={errors.name?.message} {...register('name')}/>
      <Field label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')}/>
      <label className="block text-sm font-semibold text-ink">Password<span className="relative mt-2 block"><input className="field-control pr-12" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters" {...register('password')}/><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span>{errors.password && <span className="mt-1 block text-xs text-red-600">{errors.password.message}</span>}</label>
      <Field label="Phone (optional)" type="tel" autoComplete="tel" placeholder="+1 555 0100" {...register('phone')}/>
      <fieldset><legend className="mb-2 text-sm font-semibold text-ink">How will you use CarryGo?</legend><div className="grid grid-cols-2 gap-3">
        {([{ value: 'SENDER', label: 'Send a package' }, { value: 'TRAVELER', label: 'Travel & deliver' }] as const).map((role) => <label key={role.value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-3 text-xs font-semibold text-ink hover:border-coral-400"><input type="checkbox" value={role.value} className="accent-coral-500" {...register('roles')}/>{role.label}</label>)}
      </div>{errors.roles && <p className="mt-1 text-xs text-red-600">{errors.roles.message}</p>}</fieldset>
      <Button type="submit" disabled={busy} className="w-full">{busy ? 'Creating account…' : 'Create my account'}</Button>
    </form>
    <p className="mt-6 text-center text-sm text-ink-muted">Already have an account? <Link to="/login" className="font-bold text-coral-600">Sign in</Link></p>
  </AuthFrame>
}
