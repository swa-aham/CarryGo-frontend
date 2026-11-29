import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Box, CalendarDays, Check, Compass, MapPin, PackageCheck, Route, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { SiteLayout } from '../components/Layout'
import { Button, ErrorState, LinkButton, Spinner, StatusPill } from '../components/ui'
import { getErrorMessage } from '../lib/api'
import { tripService } from '../lib/services'
import type { Trip } from '../types'

export default function LandingPage() {
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    setLoadError('')
    tripService.list({ page: 0, size: 3 }).then((page) => setTrips(page.content))
      .catch((error: unknown) => setLoadError(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [reload])

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (source.trim()) params.set('source', source.trim())
    if (destination.trim()) params.set('destination', destination.trim())
    navigate(`/trips?${params.toString()}`)
  }

  return <SiteLayout>
    <main>
      <section className="relative overflow-hidden bg-[#f7f3ec]">
        <div className="pointer-events-none absolute -right-36 -top-20 h-[560px] w-[560px] rounded-full border border-stone-300/50"/>
        <div className="pointer-events-none absolute -right-14 top-12 h-[400px] w-[400px] rounded-full border border-stone-300/50"/>
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-14 pt-12 md:grid-cols-[1.05fr_.95fr] md:pb-24 md:pt-20 lg:px-8">
          <div className="relative z-10">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[.15em] text-coral-700"><Sparkles size={14}/>A better way to get it there</p>
            <h1 className="max-w-2xl font-display text-[clamp(3.3rem,7vw,6.3rem)] font-medium leading-[.99] tracking-[-.065em] text-ink">Good journeys<br/>have room for <span className="text-coral-500">one more.</span></h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-ink-muted md:text-lg">Send packages with travelers already heading your way. A little more connection, a lot less distance.</p>
            <form onSubmit={search} className="mt-9 grid max-w-2xl gap-2 rounded-2xl border border-line bg-white p-2 shadow-[0_16px_45px_rgba(47,45,38,.1)] sm:grid-cols-[1fr_1fr_auto]">
              <label className="flex items-center gap-3 rounded-xl px-3 py-2"><MapPin size={18} className="shrink-0 text-coral-500"/><span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted">From</span><input aria-label="Source city" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Source city" className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-ink outline-none placeholder:text-stone-400"/></span></label>
              <label className="flex items-center gap-3 rounded-xl border-line px-3 py-2 sm:border-l"><MapPin size={18} className="shrink-0 text-coral-500"/><span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted">To</span><input aria-label="Destination city" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Destination city" className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-ink outline-none placeholder:text-stone-400"/></span></label>
              <Button type="submit" className="h-full min-h-12">Find a traveler <ArrowRight size={16}/></Button>
            </form>
            <div className="mt-5 flex flex-wrap gap-5 text-xs font-semibold text-ink-muted"><span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} className="text-emerald-700"/>People-powered delivery</span><span className="inline-flex items-center gap-1.5"><Check size={15} className="text-emerald-700"/>Real trips, real routes</span></div>
          </div>
          <div className="relative min-h-[390px] md:min-h-[560px]">
            <div className="absolute inset-3 overflow-hidden rounded-[2rem] bg-[#d9d4c8] md:inset-0">
              <img src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85" alt="Golden-hour road stretching across a mountain valley" className="h-full w-full object-cover"/>
              <div className="absolute inset-0 bg-gradient-to-t from-[#171a19]/70 via-transparent to-[#171a19]/10"/>
              <div className="absolute left-6 top-6 rounded-2xl bg-white/95 p-4 shadow-xl backdrop-blur md:left-8 md:top-8">
                <p className="text-[10px] font-bold uppercase tracking-[.16em] text-ink-muted">{trips[0] ? 'On the way' : 'Find your route'}</p><p className="mt-2 flex items-center gap-2 font-display text-lg font-semibold text-ink">{trips[0] ? `${trips[0].sourceCity} → ${trips[0].destinationCity}` : 'A route that works for you'}</p><div className="mt-2 flex items-center gap-2 text-xs text-ink-muted"><CalendarDays size={13}/>{trips[0] ? new Date(`${trips[0].departureDate}T00:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) : 'Connect through the CarryGo marketplace'}</div>
              </div>
              <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between text-white md:bottom-9 md:left-9 md:right-9">
                <div><p className="text-xs font-bold uppercase tracking-[.16em] text-white/75">Travel together</p><p className="mt-2 max-w-xs font-display text-2xl font-medium leading-tight md:text-3xl">Your parcel is part of someone’s story.</p></div>
                <span className="hidden h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur sm:flex"><ArrowDownRight size={20}/></span>
              </div>
            </div>
            <div className="absolute -bottom-3 right-2 hidden rounded-2xl border border-line bg-white p-4 shadow-lg sm:block md:-right-3"><span className="flex items-center gap-2 text-sm font-bold text-ink"><PackageCheck size={17} className="text-coral-500"/>A thoughtful handoff</span><p className="mt-1 text-xs text-ink-muted">From one traveler to another</p></div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-coral-600">Simple by nature</p><h2 className="mt-4 font-display text-4xl font-medium tracking-tight text-ink md:text-5xl">Two journeys.<br/>One happy arrival.</h2><p className="mt-4 text-ink-muted">CarryGo brings senders and travelers together around routes that already exist.</p></div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="group rounded-[1.75rem] border border-line bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl md:p-9"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-coral-600"><Box size={22}/></span><p className="mt-7 text-xs font-bold uppercase tracking-[.16em] text-coral-600">For senders</p><h3 className="mt-2 font-display text-2xl font-semibold text-ink">Your package, already on its way.</h3><p className="mt-3 max-w-md text-sm leading-6 text-ink-muted">Share where it’s going, meet travelers on that route, and choose the offer that feels right.</p><Link to="/packages" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-ink">Browse package requests <ArrowUpRight size={16} className="text-coral-500"/></Link></div>
          <div className="group rounded-[1.75rem] border border-line bg-[#202321] p-7 text-white transition hover:-translate-y-1 hover:shadow-xl md:p-9"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-coral-300"><Route size={22}/></span><p className="mt-7 text-xs font-bold uppercase tracking-[.16em] text-coral-300">For travelers</p><h3 className="mt-2 font-display text-2xl font-semibold">Make your route mean a little more.</h3><p className="mt-3 max-w-md text-sm leading-6 text-white/65">Post your trip, find packages headed the same way, and make better use of space you already have.</p><Link to="/trips" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-white">Explore available trips <ArrowUpRight size={16} className="text-coral-300"/></Link></div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {[{ icon: Compass, title: 'Find your match', text: 'Routes, dates and space line up naturally.' }, { icon: ShieldCheck, title: 'Stay in the loop', text: 'Offers and delivery stages stay visible.' }, { icon: Truck, title: 'Make it count', text: 'Connect a package to a trip already planned.' }].map(({ icon: Icon, title, text }) => <div key={title} className="rounded-2xl bg-[#f5f2ec] p-5"><Icon size={20} className="text-coral-600"/><h3 className="mt-4 font-bold text-ink">{title}</h3><p className="mt-1 text-sm leading-5 text-ink-muted">{text}</p></div>)}
        </div>
      </section>

      <section className="bg-white py-20 lg:py-24"><div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-coral-600">Routes in motion</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">Trips shared by travelers</h2><p className="mt-2 text-sm text-ink-muted">Real listings from the CarryGo marketplace.</p></div><Link to="/trips" className="inline-flex items-center gap-2 text-sm font-bold text-ink">Explore all trips <ArrowRight size={16} className="text-coral-500"/></Link></div>
        {loading ? <Spinner label="Finding available trips"/> : loadError ? <ErrorState title="Featured trips are unavailable" description={loadError} onRetry={() => { setLoading(true); setReload((value) => value + 1) }}/> : trips.length === 0 ? <div className="rounded-3xl border border-dashed border-stone-300 p-10 text-center text-sm text-ink-muted">No public trips to feature just yet. Check back as travelers add their upcoming routes.</div> :
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{trips.map((trip) => <Link key={trip.id} to={`/trips/${trip.id}`} className="rounded-2xl border border-line bg-canvas p-5 transition hover:-translate-y-1 hover:border-stone-400 hover:shadow-lg"><div className="flex items-center justify-between"><StatusPill status={trip.status}/><span className="text-xs font-semibold text-ink-muted">{new Date(`${trip.departureDate}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div><div className="mt-5 flex items-center gap-3 font-display text-xl font-semibold text-ink"><span className="truncate">{trip.sourceCity}</span><span className="text-coral-500">→</span><span className="truncate">{trip.destinationCity}</span></div><div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs text-ink-muted"><span>With {trip.traveler.name}</span><span>{trip.availableWeightKg} kg available</span></div></Link>)}</div>}
      </div></section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8"><div className="grid items-center gap-10 rounded-[2rem] bg-[#ede9df] p-7 md:grid-cols-[.9fr_1.1fr] md:p-12"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-coral-700">Built around people</p><h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl">Fewer extra miles.<br/>More familiar faces.</h2><p className="mt-4 max-w-md text-sm leading-6 text-ink-muted">CarryGo helps make an existing journey more useful, with clear listings, transparent offers and delivery history shared between the people involved.</p><LinkButton to="/register" className="mt-6">Find your place on the route <ArrowRight size={16}/></LinkButton></div><div className="relative h-64 overflow-hidden rounded-3xl md:h-80"><img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=80" alt="Traveler looking over a mountain lake" className="h-full w-full object-cover"/><div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 p-4"><div className="flex items-center gap-1 text-amber-500"><Star size={15} fill="currentColor"/><span className="ml-1 text-xs font-bold text-ink">Community reviews</span></div><p className="mt-1 text-xs text-ink-muted">Available after completed deliveries</p></div></div></div></section>

      <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8"><div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-ink px-7 py-10 text-white md:flex-row md:items-center md:px-12 md:py-12"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-coral-300">Make the next move</p><h2 className="mt-3 max-w-xl font-display text-3xl font-medium tracking-tight md:text-4xl">A good trip can carry a good story.</h2></div><div className="flex flex-wrap gap-3"><LinkButton to="/packages" variant="secondary">Find a traveler</LinkButton><LinkButton to="/trips">Become a traveler <ArrowRight size={16}/></LinkButton></div></div></section>
    </main>
  </SiteLayout>
}
