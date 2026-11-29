import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowRight, Box, ChevronDown, Compass, LayoutDashboard, LogOut, Menu, Package, Route, UserRound, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAuth } from '../auth/AuthProvider'

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/trips', label: 'Explore trips' },
  { to: '/packages', label: 'Send a package' },
  { to: '/#how-it-works', label: 'How it works' },
]

export function SiteLayout({ children }: { children?: ReactNode }) {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  return <div className="min-h-screen bg-canvas">
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="CarryGo home">
          <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-ink text-coral-300"><Package size={20}/></span>
          <span className="font-display text-[22px] font-semibold tracking-tight text-ink">carrygo<span className="text-coral-500">.</span></span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {publicLinks.map((item) => <Link key={item.label} to={item.to} className="text-sm font-semibold text-ink-muted transition hover:text-ink">{item.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? <><Link to="/dashboard" className="rounded-xl px-4 py-2.5 text-sm font-bold text-ink hover:bg-stone-100">Dashboard</Link><button onClick={signOut} className="rounded-xl border border-line px-4 py-2.5 text-sm font-bold text-ink-muted hover:bg-white">Sign out</button></> :
            <><Link to="/login" className="rounded-xl px-4 py-2.5 text-sm font-bold text-ink hover:bg-stone-100">Log in</Link><Link to="/register" className="rounded-xl bg-coral-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-coral-600">Sign up <ArrowRight className="ml-1 inline" size={15}/></Link></>}
        </div>
        <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-line md:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X size={20}/> : <Menu size={20}/>}</button>
      </div>
      {open && <div className="border-t border-line bg-white px-5 py-4 md:hidden"><nav className="grid gap-1">{publicLinks.map((item) => <Link key={item.label} to={item.to} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-ink-muted hover:bg-stone-50">{item.label}</Link>)}
        {user ? <><Link onClick={() => setOpen(false)} to="/dashboard" className="rounded-xl px-3 py-3 text-sm font-semibold">Dashboard</Link><button onClick={signOut} className="text-left rounded-xl px-3 py-3 text-sm font-semibold text-ink-muted">Sign out</button></> : <div className="mt-2 flex gap-2"><Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-line px-3 py-3 text-center text-sm font-bold">Log in</Link><Link to="/register" onClick={() => setOpen(false)} className="flex-1 rounded-xl bg-coral-500 px-3 py-3 text-center text-sm font-bold text-white">Sign up</Link></div>}
      </nav></div>}
    </header>
    {children}
    <footer className="mt-20 border-t border-line bg-[#f4f1eb]"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
      <div><Link to="/" className="font-display text-xl font-semibold text-ink">carrygo<span className="text-coral-500">.</span></Link><p className="mt-3 max-w-sm text-sm leading-6 text-ink-muted">Good journeys have room for one more. A thoughtful way to send packages with travelers already on the way.</p></div>
      <div><p className="text-xs font-bold uppercase tracking-widest text-ink-muted">Explore</p><div className="mt-4 grid gap-3 text-sm font-semibold text-ink"><Link to="/trips">Available trips</Link><Link to="/packages">Package requests</Link><a href="/#how-it-works">How it works</a></div></div>
      <div><p className="text-xs font-bold uppercase tracking-widest text-ink-muted">Your CarryGo</p><div className="mt-4 grid gap-3 text-sm font-semibold text-ink"><Link to="/register">Create account</Link><Link to="/login">Log in</Link><a href="mailto:hello@carrygo.app">Contact us</a></div></div>
    </div><div className="border-t border-line"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-5 py-5 text-xs text-ink-muted lg:px-8"><span>© {new Date().getFullYear()} CarryGo. Built for the road ahead.</span><span>People-powered delivery, thoughtfully connected.</span></div></div></footer>
  </div>
}

const sidebarItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/trips', label: 'My trips', icon: Route },
  { to: '/dashboard/packages', label: 'My packages', icon: Box },
  { to: '/dashboard/offers/sent', label: 'Sent offers', icon: ArrowRight },
  { to: '/dashboard/offers/received', label: 'Received offers', icon: Compass },
  { to: '/dashboard/deliveries', label: 'Deliveries', icon: Package },
  { to: '/dashboard/profile', label: 'Profile & settings', icon: UserRound },
]

export function DashboardLayout() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const activeTitle = sidebarItems.find((item) => item.end ? location.pathname === item.to : location.pathname.startsWith(item.to))?.label ?? 'Your CarryGo'
  return <SiteLayout><div className="mx-auto max-w-[1440px] px-4 py-5 md:px-8 md:py-8">
    <div className="mb-6 flex items-center justify-between lg:hidden"><button onClick={() => setMobileOpen(!mobileOpen)} className="flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-bold"><Menu size={17}/>{activeTitle}<ChevronDown size={16}/></button><span className="text-sm font-semibold text-ink-muted">{user?.name}</span></div>
    <div className="grid gap-6 lg:grid-cols-[252px_1fr]">
      <aside className={`${mobileOpen ? 'block' : 'hidden'} h-fit rounded-3xl border border-line bg-white p-3 lg:sticky lg:top-24 lg:block`}>
        <div className="mb-4 rounded-2xl bg-[#f8f6f1] p-4"><p className="text-[11px] font-bold uppercase tracking-[.16em] text-ink-muted">Your workspace</p><p className="mt-2 truncate font-display text-lg font-semibold text-ink">{user?.name ?? 'Account'}</p><p className="mt-0.5 truncate text-xs text-ink-muted">{user?.email}</p></div>
        <nav className="grid gap-1">{sidebarItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-ink text-white' : 'text-ink-muted hover:bg-stone-50 hover:text-ink'}`}><Icon size={17}/>{label}</NavLink>)}</nav>
        <div className="my-3 border-t border-line"/>
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-ink-muted hover:bg-stone-50"><Compass size={17}/>Back to marketplace</Link>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-ink-muted hover:bg-stone-50"><LogOut size={17}/>Sign out</button>
      </aside>
      <main className="min-w-0 rounded-3xl border border-line bg-white p-5 shadow-[0_10px_36px_rgba(35,38,32,.035)] md:p-8"><Outlet/></main>
    </div>
  </div></SiteLayout>
}
