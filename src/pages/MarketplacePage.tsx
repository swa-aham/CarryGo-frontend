import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CalendarDays, UserRound } from 'lucide-react'
import { SiteLayout } from '../components/Layout'
import { Button, EmptyState, ErrorState, Field, PageHeader, Spinner, StatusPill } from '../components/ui'
import { getErrorMessage } from '../lib/api'
import { packageService, tripService } from '../lib/services'
import type { PackageRequest, Trip } from '../types'

type Listing = Trip | PackageRequest
type Mode = 'trips' | 'packages'

function isTrip(item: Listing): item is Trip {
  return 'departureDate' in item
}

export default function MarketplacePage({ mode }: { mode: Mode }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState<Listing[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  const [source, setSource] = useState(searchParams.get('source') ?? '')
  const [destination, setDestination] = useState(searchParams.get('destination') ?? '')
  const [date, setDate] = useState(searchParams.get(mode === 'trips' ? 'from' : 'before') ?? '')
  const [applied, setApplied] = useState({ source, destination, date })

  const load = useCallback(async (nextPage: number, filters: { source: string; destination: string; date: string }) => {
    setLoading(true)
    setLoadError('')
    try {
      const params = {
        source: filters.source.trim() || undefined,
        destination: filters.destination.trim() || undefined,
        [mode === 'trips' ? 'from' : 'before']: filters.date || undefined,
        page: nextPage,
        size: 12,
      }
      const result = mode === 'trips'
        ? await tripService.list(params)
        : await packageService.list(params)
      setItems(result.content)
      setTotalPages(result.totalPages)
      setPage(result.number)
    } catch (error) {
      setLoadError(getErrorMessage(error))
      setItems([])
    } finally { setLoading(false) }
  }, [mode])

  useEffect(() => { void load(page, applied) }, [load, page, applied, reload])

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (source.trim()) params.set('source', source.trim())
    if (destination.trim()) params.set('destination', destination.trim())
    if (date) params.set(mode === 'trips' ? 'from' : 'before', date)
    setSearchParams(params)
    setApplied({ source, destination, date })
    setPage(0)
  }

  function clearFilters() {
    setSource('')
    setDestination('')
    setDate('')
    setSearchParams({})
    setApplied({ source: '', destination: '', date: '' })
    setPage(0)
  }

  const title = mode === 'trips' ? 'Trips worth sharing' : 'Packages on the way'
  return <SiteLayout><main className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
    <PageHeader eyebrow="The marketplace" title={title} description={mode === 'trips' ? 'Find a traveler already heading in the right direction.' : 'Find the right traveler and route for your package.'} action={<div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-stone-100 px-4 py-2 text-xs font-bold text-ink-muted">{loading ? '…' : `${items.length} shown`}</span><Link to={mode === 'trips' ? '/trips/new' : '/packages/new'}><Button>{mode === 'trips' ? 'Post a trip' : 'Create a request'}</Button></Link></div>}/>
    <form onSubmit={applyFilters} className="mb-8 grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm md:grid-cols-[1fr_1fr_1fr_auto_auto] md:items-end">
      <Field label="From" placeholder="Source city" value={source} onChange={(e) => setSource(e.target.value)}/>
      <Field label="To" placeholder="Destination city" value={destination} onChange={(e) => setDestination(e.target.value)}/>
      <Field label={mode === 'trips' ? 'Leaving on or after' : 'Delivery deadline by'} type="date" value={date} onChange={(e) => setDate(e.target.value)}/>
      <Button type="submit" disabled={loading}>Search routes</Button>
      <Button type="button" variant="ghost" onClick={clearFilters}>Clear</Button>
    </form>

    {loading ? <Spinner label="Finding routes that fit"/> : loadError ? <ErrorState title="Marketplace listings are unavailable" description={loadError} onRetry={() => setReload((value) => value + 1)}/> : items.length === 0 ?
      <EmptyState title="No routes found for those filters" description="Try widening the route or date, or check back as new trips and package requests are posted." to={mode === 'trips' ? '/trips/new' : '/packages/new'} action={mode === 'trips' ? 'Share your trip' : 'Create a request'}/> :
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{items.map((item) => isTrip(item) ? <TripCard key={`trip-${item.id}`} trip={item}/> : <PackageCard key={`package-${item.id}`} request={item}/>)}</div>}
    {!loading && totalPages > 1 && <div className="mt-9 flex items-center justify-between border-t border-line pt-5"><p className="text-sm text-ink-muted">Page {page + 1} of {totalPages}</p><div className="flex gap-2"><Button variant="secondary" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>Previous</Button><Button variant="secondary" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>Next <ArrowRight size={15}/></Button></div></div>}
  </main></SiteLayout>
}

function TripCard({ trip }: { trip: Trip }) {
  return <Link to={`/trips/${trip.id}`} className="group overflow-hidden rounded-[1.5rem] border border-line bg-white transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(35,38,32,.09)]">
    <div className="relative h-40 overflow-hidden bg-[#e6e1d7]"><img src="https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=800&q=80" alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><div className="absolute left-4 top-4"><StatusPill status={trip.status}/></div><div className="absolute bottom-4 right-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink">{trip.availableWeightKg} kg space</div></div>
    <div className="p-5"><div className="flex items-center gap-2 text-xs font-semibold text-ink-muted"><CalendarDays size={14} className="text-coral-500"/>{new Date(`${trip.departureDate}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric' })}</div><h2 className="mt-4 flex items-center gap-2 font-display text-[21px] font-semibold tracking-tight text-ink"><span className="truncate">{trip.sourceCity}</span><span className="text-coral-500">→</span><span className="truncate">{trip.destinationCity}</span></h2><p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-ink-muted">{trip.description || 'A traveler has shared an upcoming route.'}</p><div className="mt-4 flex items-center justify-between border-t border-line pt-4"><span className="inline-flex items-center gap-2 text-xs font-semibold text-ink-muted"><UserRound size={15}/>{trip.traveler.name}</span><span className="inline-flex items-center gap-1 text-xs font-bold text-coral-600">View trip <ArrowRight size={14}/></span></div></div>
  </Link>
}

function PackageCard({ request }: { request: PackageRequest }) {
  return <Link to={`/packages/${request.id}`} className="group overflow-hidden rounded-[1.5rem] border border-line bg-white transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(35,38,32,.09)]">
    <div className="relative h-40 overflow-hidden bg-[#e6e1d7]">{request.images[0] ? <img src={request.images[0].imageUrl} alt="Package listing" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/> : <img src="https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=800&q=80" alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>}<div className="absolute left-4 top-4"><StatusPill status={request.status}/></div><div className="absolute bottom-4 right-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink">{request.weightKg} kg</div></div>
    <div className="p-5"><div className="flex items-center gap-2 text-xs font-semibold text-ink-muted"><CalendarDays size={14} className="text-coral-500"/>By {new Date(`${request.deliveryDeadline}T00:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</div><h2 className="mt-4 flex items-center gap-2 font-display text-[21px] font-semibold tracking-tight text-ink"><span className="truncate">{request.sourceCity}</span><span className="text-coral-500">→</span><span className="truncate">{request.destinationCity}</span></h2><p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-ink-muted">{request.description}</p><div className="mt-4 flex items-center justify-between border-t border-line pt-4"><span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink"><span className="text-xs font-medium text-ink-muted">Budget</span>₹{request.budget.toLocaleString()}</span><span className="inline-flex items-center gap-1 text-xs font-bold text-coral-600">View request <ArrowRight size={14}/></span></div></div>
  </Link>
}
