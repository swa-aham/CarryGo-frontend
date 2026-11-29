import { Link } from 'react-router-dom'
import { AlertCircle, ArrowRight, LoaderCircle, PackageOpen, RefreshCw } from 'lucide-react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

export function Button({ children, className = '', variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  const styles = {
    primary: 'bg-coral-500 text-white hover:bg-coral-600 shadow-[0_8px_20px_rgba(236,104,75,.18)]',
    secondary: 'bg-white text-ink border border-line hover:border-ink/30',
    ghost: 'text-ink-muted hover:bg-stone-100',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }
  return <button className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${styles[variant]} ${className}`} {...props}>{children}</button>
}

export function LinkButton({ to, children, variant = 'primary', className = '' }: { to: string; children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost'; className?: string }) {
  const styles = {
    primary: 'bg-coral-500 text-white hover:bg-coral-600 shadow-[0_8px_20px_rgba(236,104,75,.18)]',
    secondary: 'bg-white text-ink border border-line hover:border-ink/30',
    ghost: 'text-ink-muted hover:bg-stone-100',
  }
  return <Link to={to} className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition duration-200 ${styles[variant]} ${className}`}>{children}</Link>
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return <div className="flex items-center justify-center gap-3 py-12 text-sm font-medium text-ink-muted"><LoaderCircle className="animate-spin text-coral-500" size={20}/>{label}</div>
}

export function EmptyState({ title, description, to, action }: { title: string; description: string; to?: string; action?: string }) {
  return <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-coral-600"><PackageOpen size={24}/></span>
    <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">{description}</p>
    {to && action && <Link to={to} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-coral-600 hover:text-coral-700">{action}<ArrowRight size={16}/></Link>}
  </div>
}

export function ErrorState({ title = 'Something went wrong', description, onRetry }: { title?: string; description: string; onRetry?: () => void }) {
  return <div role="alert" className="rounded-3xl border border-red-200 bg-red-50/60 px-6 py-12 text-center">
    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-red-600"><AlertCircle size={24}/></span>
    <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">{description}</p>
    {onRetry && <Button className="mt-5" variant="secondary" onClick={onRetry}><RefreshCw size={15}/>Try again</Button>}
  </div>
}

export function StatusPill({ status }: { status: string }) {
  const tone = status === 'ACTIVE' || status === 'OPEN' || status === 'ACCEPTED' || status === 'IN_TRANSIT'
    ? 'bg-emerald-50 text-emerald-700'
    : status === 'DELIVERED' || status === 'COMPLETED'
      ? 'bg-sky-50 text-sky-700'
      : status === 'CANCELLED' || status === 'REJECTED' || status === 'WITHDRAWN'
        ? 'bg-stone-100 text-stone-600'
        : 'bg-orange-50 text-orange-700'
  return <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${tone}`}>{status.replaceAll('_', ' ')}</span>
}

export function Field({ label, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return <label className="block text-sm font-semibold text-ink">{label}<input className={`field-control mt-2 ${error ? 'border-red-400 focus:border-red-500' : ''}`} {...props}/>{error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}</label>
}

export function TextAreaField({ label, error, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  return <label className="block text-sm font-semibold text-ink">{label}<textarea className={`field-control mt-2 min-h-28 resize-y ${error ? 'border-red-400 focus:border-red-500' : ''}`} {...props}/>{error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}</label>
}

export function SelectField({ label, error, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold text-ink">{label}<select className={`field-control mt-2 ${error ? 'border-red-400 focus:border-red-500' : ''}`} {...props}>{children}</select>{error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}</label>
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div>{eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-coral-600">{eyebrow}</p>}<h1 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">{description}</p>}</div>{action}</div>
}
