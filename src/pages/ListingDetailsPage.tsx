import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarDays, Check, ImagePlus, Package, Route, Star, Trash2, UserRound, Weight } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../auth/AuthProvider'
import { SiteLayout } from '../components/Layout'
import { Button, EmptyState, ErrorState, Field, PageHeader, Spinner, StatusPill, TextAreaField } from '../components/ui'
import { getErrorMessage } from '../lib/api'
import { offerService, packageService, tripService } from '../lib/services'
import type { Match, Offer, PackageRequest, Trip } from '../types'

export function TripDetailsPage() {
  const { id } = useParams()
  const tripId = Number(id)
  const { user } = useAuth()
  const navigate = useNavigate()
  const [trip, setTrip] = useState<Trip | null>(null)
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!Number.isInteger(tripId)) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    setLoadError('')
    tripService.get(tripId).then((details) => {
      if (!active) return
      setTrip(details)
      if (user) tripService.matches(tripId).then((routeMatches) => {
        if (active) setMatches(routeMatches)
      }).catch((error: unknown) => toast.error(getErrorMessage(error)))
    }).catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [tripId, user])

  async function cancel() {
    if (!trip || !window.confirm('Cancel this trip? It will no longer appear as an active route.')) return
    try { await tripService.cancel(trip.id); toast.success('Trip cancelled'); navigate('/dashboard/trips') }
    catch (error) { toast.error(getErrorMessage(error)) }
  }

  if (loading) return <SiteLayout><div className="mx-auto max-w-5xl px-5"><Spinner label="Loading trip details"/></div></SiteLayout>
  if (loadError) return <SiteLayout><main className="mx-auto max-w-4xl px-5 py-16"><ErrorState title="Trip details are unavailable" description={loadError}/></main></SiteLayout>
  if (!trip) return <SiteLayout><div className="mx-auto max-w-4xl px-5 py-16"><EmptyState title="Trip not found" description="This route may have been removed or is no longer available." to="/trips" action="Browse trips"/></div></SiteLayout>
  const isOwner = user?.id === trip.traveler.id

  return <SiteLayout><main className="mx-auto max-w-6xl px-5 py-10 lg:px-8">
    <Link to="/trips" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-ink-muted hover:text-ink"><ArrowLeft size={16}/>Back to trips</Link>
    <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
      <section><div className="relative h-72 overflow-hidden rounded-[2rem] bg-stone-200 md:h-[420px]"><img src="https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1400&q=85" alt="View of a road across a scenic landscape" className="h-full w-full object-cover"/><div className="absolute left-5 top-5"><StatusPill status={trip.status}/></div></div>
        <div className="mt-7"><p className="text-xs font-bold uppercase tracking-[.17em] text-coral-600">Traveler route</p><h1 className="mt-3 flex flex-wrap items-center gap-3 font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl"><span>{trip.sourceCity}</span><span className="text-coral-500">→</span><span>{trip.destinationCity}</span></h1><p className="mt-4 whitespace-pre-line text-sm leading-7 text-ink-muted">{trip.description || 'The traveler has not added extra route details.'}</p>
        </div>
      </section>
      <aside className="h-fit rounded-3xl border border-line bg-white p-6 shadow-sm md:p-7">
        <div className="flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-[.16em] text-ink-muted">Trip details</p><Route size={19} className="text-coral-500"/></div>
        <div className="mt-6 grid gap-5">
          <Info icon={<CalendarDays size={18}/>} label="Departure" value={new Date(`${trip.departureDate}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}/>
          <Info icon={<Weight size={18}/>} label="Available capacity" value={`${trip.availableWeightKg} kg`}/>
          <Info icon={<UserRound size={18}/>} label="Traveler" value={trip.traveler.name} to={`/profiles/${trip.traveler.id}`}/>
          {trip.traveler.averageRating !== null && <Info icon={<Star size={18}/>} label="Reviews" value={`${trip.traveler.averageRating.toFixed(1)} / 5 · ${trip.traveler.reviewCount}`}/>}
        </div>
        {isOwner ? <div className="mt-7 flex gap-2 border-t border-line pt-5"><Button variant="secondary" onClick={() => navigate(`/trips/${trip.id}/edit`)}>Edit trip</Button><Button variant="danger" onClick={cancel}>Cancel trip</Button></div> : <p className="mt-7 rounded-2xl bg-[#f7f4ee] p-4 text-xs leading-5 text-ink-muted">Have a package going the same way? Matching requests appear below when they fit this route.</p>}
      </aside>
    </div>
    <section className="mt-14"><PageHeader eyebrow="Matching packages" title={isOwner ? 'Packages along your way' : 'A route with possibilities'} description="Route, timing and available capacity are checked by CarryGo."/>
      {matches.length === 0 ? <EmptyState title="No matching package requests yet" description="Matching requests will show here when the route and capacity line up."/> :
        <div className="grid gap-4 md:grid-cols-2">{matches.map(({ packageRequest }) => <PackageMatch key={packageRequest.id} request={packageRequest} trip={trip} canOffer={Boolean(user?.roles.includes('TRAVELER'))}/>)}</div>}
    </section>
  </main></SiteLayout>
}

export function PackageDetailsPage() {
  const { id } = useParams()
  const packageId = Number(id)
  const { user } = useAuth()
  const navigate = useNavigate()
  const fileInput = useRef<HTMLInputElement>(null)
  const [request, setRequest] = useState<PackageRequest | null>(null)
  const [matches, setMatches] = useState<Match[]>([])
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (!Number.isInteger(packageId)) {
      setLoading(false)
      return
    }
    setLoadError('')
    setLoading(true)
    packageService.get(packageId).then(async (details) => {
      setRequest(details)
      const owner = user?.id === details.sender.id
      const result = await Promise.allSettled([
        packageService.matches(packageId),
        owner ? offerService.forPackage(packageId) : Promise.resolve([] as Offer[]),
      ])
      if (result[0].status === 'fulfilled') setMatches(result[0].value)
      if (result[1].status === 'fulfilled') setOffers(result[1].value)
    }).catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => setLoading(false))
  }, [packageId, user?.id])

  const isOwner = useMemo(() => Boolean(request && user?.id === request.sender.id), [request, user?.id])

  async function onFiles(files: FileList | null) {
    if (!request || !files?.length) return
    const accepted = Array.from(files)
    if (accepted.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      toast.error('Choose JPEG, PNG or WebP images no larger than 5 MB each.')
      return
    }
    if (request.images.length + accepted.length > 5) { toast.error('A package can include up to five images.'); return }
    setUploading(true)
    try {
      let updated = request
      for (const file of accepted) updated = await packageService.uploadImage(request.id, file)
      setRequest(updated)
      toast.success(`${accepted.length} image${accepted.length === 1 ? '' : 's'} uploaded`)
    } catch (error) { toast.error(getErrorMessage(error)) }
    finally { setUploading(false); if (fileInput.current) fileInput.current.value = '' }
  }

  async function deleteImage(imageId: number) {
    if (!request || !window.confirm('Remove this package image?')) return
    try { setRequest(await packageService.deleteImage(request.id, imageId)); toast.success('Image removed') }
    catch (error) { toast.error(getErrorMessage(error)) }
  }

  async function cancel() {
    if (!request || !window.confirm('Cancel this package request?')) return
    try { await packageService.cancel(request.id); toast.success('Package request cancelled'); navigate('/dashboard/packages') }
    catch (error) { toast.error(getErrorMessage(error)) }
  }

  if (loading) return <SiteLayout><div className="mx-auto max-w-5xl px-5"><Spinner label="Loading package details"/></div></SiteLayout>
  if (loadError) return <SiteLayout><main className="mx-auto max-w-4xl px-5 py-16"><ErrorState title="Package details are unavailable" description={loadError}/></main></SiteLayout>
  if (!request) return <SiteLayout><div className="mx-auto max-w-4xl px-5 py-16"><EmptyState title="Package request not found" description="This package may no longer be available." to="/packages" action="Browse packages"/></div></SiteLayout>

  return <SiteLayout><main className="mx-auto max-w-6xl px-5 py-10 lg:px-8">
    <Link to="/packages" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-ink-muted hover:text-ink"><ArrowLeft size={16}/>Back to packages</Link>
    <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
      <section>
        <div className="grid h-72 gap-2 overflow-hidden rounded-[2rem] bg-stone-200 md:h-[420px]" style={{ gridTemplateColumns: request.images.length > 1 ? '1.4fr .6fr' : '1fr' }}>
          {request.images.length > 0 ? <><img src={request.images[0].imageUrl} alt="Package contents" className="h-full w-full object-cover"/>{request.images.length > 1 && <div className="grid gap-2 overflow-hidden">{request.images.slice(1, 3).map((image) => <img key={image.id} src={image.imageUrl} alt="Package contents" className="h-full w-full object-cover"/>)}{request.images.length > 3 && <div className="flex items-center justify-center bg-stone-300 font-bold text-ink">+{request.images.length - 3} more</div>}</div>}</> : <div className="flex h-full flex-col items-center justify-center gap-3 text-ink-muted"><Package size={36}/><span className="text-sm font-semibold">No images added</span></div>}
        </div>
        <div className="mt-7"><p className="text-xs font-bold uppercase tracking-[.17em] text-coral-600">Package request</p><h1 className="mt-3 flex flex-wrap items-center gap-3 font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl"><span>{request.sourceCity}</span><span className="text-coral-500">→</span><span>{request.destinationCity}</span></h1><p className="mt-4 whitespace-pre-line text-sm leading-7 text-ink-muted">{request.description}</p></div>
      </section>
      <aside className="h-fit rounded-3xl border border-line bg-white p-6 shadow-sm md:p-7">
        <div className="flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-[.16em] text-ink-muted">Request details</p><StatusPill status={request.status}/></div>
        <div className="mt-6 grid gap-5"><Info icon={<CalendarDays size={18}/>} label="Delivery deadline" value={new Date(`${request.deliveryDeadline}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}/><Info icon={<Weight size={18}/>} label="Package weight" value={`${request.weightKg} kg`}/><Info icon={<Package size={18}/>} label="Budget" value={`₹${request.budget.toLocaleString()}`}/><Info icon={<UserRound size={18}/>} label="Sender" value={request.sender.name} to={`/profiles/${request.sender.id}`}/></div>
        {isOwner ? <div className="mt-7 flex flex-wrap gap-2 border-t border-line pt-5"><Button variant="secondary" onClick={() => navigate(`/packages/${request.id}/edit`)}>Edit request</Button><Button variant="danger" onClick={cancel}>Cancel request</Button></div> : null}
      </aside>
    </div>
    {isOwner && request.status === 'OPEN' && <section className="mt-8 rounded-3xl border border-dashed border-stone-300 bg-[#faf9f6] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold text-ink">Add package photos</p><p className="mt-1 text-xs text-ink-muted">JPEG, PNG or WebP · up to 5 MB each · 5 images max</p></div><Button variant="secondary" disabled={uploading || request.images.length >= 5} onClick={() => fileInput.current?.click()}><ImagePlus size={16}/>{uploading ? 'Uploading…' : 'Upload images'}</Button><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => void onFiles(e.target.files)}/></div>
      {request.images.length > 0 && <div className="mt-4 flex flex-wrap gap-3">{request.images.map((image) => <div key={image.id} className="group relative h-24 w-24 overflow-hidden rounded-xl"><img src={image.imageUrl} alt="Package upload" className="h-full w-full object-cover"/><button onClick={() => void deleteImage(image.id)} aria-label="Delete image" className="absolute right-1 top-1 rounded-full bg-white/95 p-1.5 text-red-600 opacity-0 shadow transition group-hover:opacity-100"><Trash2 size={13}/></button></div>)}</div>}
    </section>}
    {isOwner ? <section className="mt-14"><PageHeader eyebrow="Offers received" title="Travelers interested in this delivery"/>
      {offers.length === 0 ? <EmptyState title="No offers yet" description="Matching travelers can make an offer as they discover this request."/> : <div className="grid gap-3 md:grid-cols-2">{offers.map((offer) => <OfferCard key={offer.id} offer={offer} onChange={(changed) => setOffers((current) => current.map((item) => item.id === changed.id ? changed : item))}/>)}</div>}
    </section> : <section className="mt-14"><PageHeader eyebrow="Matching routes" title="Trips that fit this package" description="These trips match the route, deadline and available capacity."/>
      {matches.length === 0 ? <EmptyState title="No matching trips yet" description="Check back when a traveler shares a compatible route."/> : <div className="grid gap-4 md:grid-cols-2">{matches.map(({ trip }) => <TripMatch key={trip.id} trip={trip} packageId={request.id} canOffer={Boolean(user?.roles.includes('TRAVELER'))}/>)}</div>}
    </section>}
  </main></SiteLayout>
}

function Info({ icon, label, value, to }: { icon: React.ReactNode; label: string; value: string; to?: string }) {
  return <div className="flex items-start gap-3"><span className="mt-0.5 text-coral-500">{icon}</span><div><p className="text-[11px] font-bold uppercase tracking-widest text-ink-muted">{label}</p>{to ? <Link to={to} className="mt-1 inline-block text-sm font-semibold text-ink hover:text-coral-600">{value}</Link> : <p className="mt-1 text-sm font-semibold text-ink">{value}</p>}</div></div>
}

function TripMatch({ trip, packageId, canOffer }: { trip: Trip; packageId: number; canOffer: boolean }) {
  const [formOpen, setFormOpen] = useState(false)
  const [price, setPrice] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    try { await offerService.create(packageId, { tripId: trip.id, proposedPrice: Number(price), message }); toast.success('Offer sent to the sender'); setFormOpen(false) }
    catch (error) { toast.error(getErrorMessage(error)) }
    finally { setBusy(false) }
  }
  return <article className="rounded-2xl border border-line bg-white p-5"><div className="flex items-center justify-between"><StatusPill status={trip.status}/><span className="text-xs text-ink-muted">{new Date(`${trip.departureDate}T00:00:00`).toLocaleDateString()}</span></div><h3 className="mt-4 font-display text-xl font-semibold text-ink">{trip.sourceCity} <span className="text-coral-500">→</span> {trip.destinationCity}</h3><div className="mt-2 flex items-center justify-between text-xs text-ink-muted"><span>{trip.traveler.name}</span><span>{trip.availableWeightKg} kg capacity</span></div>
    {canOffer && trip.status === 'ACTIVE' && <div className="mt-4">{!formOpen ? <Button variant="secondary" onClick={() => setFormOpen(true)}>Make an offer <ArrowRight size={15}/></Button> : <form onSubmit={submit} className="grid gap-3 border-t border-line pt-4"><Field label="Your price (₹)" type="number" min="0" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)}/><TextAreaField label="Message (optional)" rows={2} value={message} onChange={(e) => setMessage(e.target.value)}/><div className="flex gap-2"><Button disabled={busy} type="submit">{busy ? 'Sending…' : 'Send offer'}</Button><Button variant="ghost" type="button" onClick={() => setFormOpen(false)}>Cancel</Button></div></form>}</div>}
  </article>
}

function PackageMatch({ request, trip, canOffer }: { request: PackageRequest; trip: Trip; canOffer: boolean }) {
  const [formOpen, setFormOpen] = useState(false)
  const [price, setPrice] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    try { await offerService.create(request.id, { tripId: trip.id, proposedPrice: Number(price), message }); toast.success('Offer sent to the sender'); setFormOpen(false) }
    catch (error) { toast.error(getErrorMessage(error)) }
    finally { setBusy(false) }
  }
  return <article className="rounded-2xl border border-line bg-white p-5"><div className="flex items-center justify-between"><StatusPill status={request.status}/><span className="text-xs text-ink-muted">By {new Date(`${request.deliveryDeadline}T00:00:00`).toLocaleDateString()}</span></div><h3 className="mt-4 font-display text-xl font-semibold text-ink">{request.sourceCity} <span className="text-coral-500">→</span> {request.destinationCity}</h3><p className="mt-2 line-clamp-2 text-sm text-ink-muted">{request.description}</p><div className="mt-3 flex items-center justify-between text-xs text-ink-muted"><span>{request.weightKg} kg · ₹{request.budget}</span><span>{request.sender.name}</span></div>
    {canOffer && request.status === 'OPEN' && <div className="mt-4">{!formOpen ? <Button variant="secondary" onClick={() => setFormOpen(true)}>Make an offer <ArrowRight size={15}/></Button> : <form onSubmit={submit} className="grid gap-3 border-t border-line pt-4"><Field label="Your price (₹)" type="number" min="0" max="99999999.99" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)}/><TextAreaField label="Message (optional)" rows={2} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)}/><div className="flex gap-2"><Button disabled={busy} type="submit">{busy ? 'Sending…' : 'Send offer'}</Button><Button variant="ghost" type="button" onClick={() => setFormOpen(false)}>Cancel</Button></div></form>}</div>}
  </article>
}

function OfferCard({ offer, onChange }: { offer: Offer; onChange: (offer: Offer) => void }) {
  const [busy, setBusy] = useState(false)
  async function decide(action: 'accept' | 'reject') {
    if (!window.confirm(`${action === 'accept' ? 'Accept' : 'Reject'} this offer?`)) return
    setBusy(true)
    try {
      const updated = action === 'accept' ? await offerService.accept(offer.id) : await offerService.reject(offer.id)
      onChange(updated)
      toast.success(`Offer ${action === 'accept' ? 'accepted' : 'rejected'}`)
    } catch (error) { toast.error(getErrorMessage(error)) }
    finally { setBusy(false) }
  }
  return <div className="rounded-2xl border border-line bg-white p-5"><div className="flex items-start justify-between"><div><Link to={`/profiles/${offer.traveler.id}`} className="font-bold text-ink hover:text-coral-600">{offer.traveler.name}</Link><p className="mt-1 text-xs text-ink-muted">Trip #{offer.tripId} · {new Date(offer.createdAt).toLocaleDateString()}</p></div><StatusPill status={offer.status}/></div><p className="mt-4 font-display text-2xl font-semibold text-ink">₹{offer.proposedPrice.toLocaleString()}</p>{offer.message && <p className="mt-2 text-sm leading-5 text-ink-muted">{offer.message}</p>}{offer.status === 'PENDING' && <div className="mt-4 flex gap-2"><Button disabled={busy} onClick={() => void decide('accept')}><Check size={15}/>Accept</Button><Button disabled={busy} variant="secondary" onClick={() => void decide('reject')}>Decline</Button></div>}</div>
}
